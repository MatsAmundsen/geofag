/**
 * Deler et ferdig løsningsforslag (markdown) i blokker per oppgavenummer.
 * Teksten endres ikke: hver linje havner i nøyaktig én del, og delene kan settes
 * sammen igjen til originalen (se losning-md.test.ts). Det eneste som fjernes ved
 * visning per oppgave, er nummermerket «N. » foran et listepunkt, fordi oppgavenummeret
 * allerede står i overskriften på oppgavekortet.
 *
 * Regler:
 * - «## Oppgave 21a – …» / «### Oppgave 6 – …» starter (eller fortsetter) blokken for oppgave 21 / 6.
 * - Under en seksjonsoverskrift (Kategori, Tema, Del) starter et listepunkt «N. » i kolonne 0
 *   blokken for oppgave N. Innrykkede linjer og tomme linjer hører til punktet.
 * - Innledningen under en seksjon som bare inneholder én oppgave, regnes som del av den oppgaven.
 * - Alt annet (tittel, Om eksamen, temainnledninger, skillelinjer, Kilder) er felles for settet.
 */

export type LosningLine = { text: string; task: number | null; marker?: boolean };

export type LosningDoc = {
  /** Markdown per oppgavenummer, i dokumentrekkefølge. */
  perTask: Record<number, string>;
  /** Oppgavenumrene i rekkefølgen de står i dokumentet. */
  order: number[];
  /** Hver linje med eieren sin (null = felles). Brukes av testene. */
  lines: LosningLine[];
};

const TASK_HEADING = /^#{2,4}\s+Oppgave\s+(\d+)[a-z]?\b/i;
const ANY_HEADING = /^#{1,6}\s/;
const LIST_ITEM = /^(\d+)\.\s/;
const RULE = /^-{3,}\s*$/;

export function parseLosning(md: string): LosningDoc {
  const src = md.replace(/\r\n/g, "\n").split("\n");
  const lines: LosningLine[] = [];
  type Mode = { kind: "felles" } | { kind: "heading"; task: number } | { kind: "item"; task: number };
  let mode: Mode = { kind: "felles" };

  for (const text of src) {
    const taskHeading = text.match(TASK_HEADING);
    if (taskHeading) {
      mode = { kind: "heading", task: Number(taskHeading[1]) };
      lines.push({ text, task: mode.task });
      continue;
    }
    if (ANY_HEADING.test(text) || RULE.test(text)) {
      mode = { kind: "felles" };
      lines.push({ text, task: null });
      continue;
    }
    const item = text.match(LIST_ITEM);
    if (item && mode.kind !== "heading") {
      mode = { kind: "item", task: Number(item[1]) };
      lines.push({ text, task: mode.task, marker: true });
      continue;
    }
    if (mode.kind === "item") {
      if (text.trim() === "" || /^\s/.test(text)) {
        lines.push({ text, task: mode.task });
        continue;
      }
      mode = { kind: "felles" };
    }
    lines.push({ text, task: mode.kind === "heading" ? mode.task : null });
  }

  // Tomme linjer på slutten av et listepunkt hører til fellesdelen (skilletegn mellom punkter).
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const line = lines[i];
    if (line.task === null || line.text.trim() !== "") continue;
    const next = lines[i + 1];
    if (!next || next.task !== line.task) line.task = null;
  }

  // Seksjoner med bare én oppgave: innledningen hører til oppgaven.
  const sections: Array<[number, number]> = [];
  let start = 0;
  lines.forEach((line, i) => {
    if (i > 0 && ANY_HEADING.test(line.text) && !TASK_HEADING.test(line.text)) {
      sections.push([start, i]);
      start = i;
    }
  });
  sections.push([start, lines.length]);
  for (const [a, b] of sections) {
    const tasks = new Set<number>();
    for (let i = a; i < b; i += 1) if (lines[i].task !== null) tasks.add(lines[i].task as number);
    if (tasks.size !== 1) continue;
    const only = [...tasks][0];
    const first = lines.findIndex((l, i) => i >= a && i < b && l.task !== null);
    for (let i = a + 1; i < first; i += 1) {
      if (!RULE.test(lines[i].text)) lines[i].task = only;
    }
  }

  const perTask: Record<number, string[]> = {};
  const order: number[] = [];
  for (const line of lines) {
    if (line.task === null) continue;
    if (!perTask[line.task]) {
      perTask[line.task] = [];
      order.push(line.task);
    }
    perTask[line.task].push(line.marker ? stripMarker(line.text) : line.text);
  }
  const out: Record<number, string> = {};
  for (const n of order) out[n] = dedentItem(perTask[n]).join("\n").trim();
  return { perTask: out, order, lines };
}

function stripMarker(text: string): string {
  return text.replace(LIST_ITEM, "");
}

/** Fjerner innrykket som listepunktet ga fortsettelseslinjene (samme bredde som «N. »). */
function dedentItem(block: string[]): string[] {
  const indents = block
    .slice(1)
    .filter((l) => l.trim() !== "")
    .map((l) => (l.match(/^ */)?.[0].length ?? 0));
  const min = indents.length ? Math.min(...indents) : 0;
  if (min === 0) return block;
  return block.map((l, i) => (i === 0 ? l : l.slice(Math.min(min, l.match(/^ */)?.[0].length ?? 0))));
}
