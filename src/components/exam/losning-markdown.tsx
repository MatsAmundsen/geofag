import { Children, cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { TableScroll } from "@/components/scroll-frame";
import { cn } from "@/lib/utils";

/**
 * Viser ferdig løsningsforslag eller oppgavetekst fra markdown, ordrett.
 * `baseLevel` er overskriftsnivået som «##» i markdown skal få på siden, slik at
 * rekkefølgen blir riktig inne i et oppgavekort (h2) eller i helsidevisningen.
 */
export function LosningMarkdown({
  markdown,
  baseLevel = 3,
  className,
  skipTitle = false,
  tableLabel,
  headingShift = 0,
  figurkort = false,
}: {
  markdown: string;
  baseLevel?: 2 | 3;
  /**
   * Flytter det semantiske overskriftsnivået (h-taggen) uten å endre utseendet.
   * -1 gjør en h4 til h3, slik at overskriftene følger h2 → h3 inne i et oppgavekort.
   */
  headingShift?: number;
  className?: string;
  /** Hopp over en «# Tittel» øverst (siden har tittelen fra før). */
  skipTitle?: boolean;
  /** Grunnlag for tilgjengelig navn på tabeller, f.eks. «Oppgave 5». */
  tableLabel?: string;
  /** Vis blockquote som et lite figurkort (figurplass med Udirs bildetekst og kilde). */
  figurkort?: boolean;
}) {
  const level = (depth: number) => Math.min(6, Math.max(2, baseLevel + depth - 2));
  const heading = (depth: number) =>
    function Heading({ children }: { children?: ReactNode }) {
      const visual = level(depth);
      const n = Math.min(6, Math.max(2, visual + headingShift));
      const cls =
        visual <= 3
          ? "mt-6 font-display text-xl font-medium tracking-tight text-foreground first:mt-0"
          : "mt-5 text-base font-semibold text-foreground first:mt-0";
      if (n === 2) return <h2 className={cls}>{children}</h2>;
      if (n === 3) return <h3 className={cls}>{children}</h3>;
      if (n === 4) return <h4 className={cls}>{children}</h4>;
      if (n === 5) return <h5 className={cls}>{children}</h5>;
      return <h6 className={cls}>{children}</h6>;
    };
  const source = skipTitle ? markdown.replace(/^#\s[^\n]*\n+/, "") : markdown;
  const tableNames = tableCaptionMap(source, tableLabel);
  const figurkortNavn = figurkort ? figurkortNavnMap(source, tableLabel) : new Map<number, string>();
  return (
    <div className={cn("losning-md space-y-3 text-[0.95rem] leading-relaxed text-foreground/95", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: heading(1),
          h2: heading(2),
          h3: heading(3),
          h4: heading(4),
          a: ({ href, children }) => (
            <a
              href={href}
              className="break-words text-primary underline decoration-1 underline-offset-[0.18em] hover:decoration-2"
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noreferrer" : undefined}
            >
              {children}
            </a>
          ),
          ...(figurkort
            ? {
                blockquote: ({ children, node }: { children?: ReactNode; node?: MdNode }) => (
                  <Figurkort figurkortTillegg={figurkortNavn} forsteLinje={firstParagraphLine(node)}>
                    {children}
                  </Figurkort>
                ),
              }
            : {}),
          ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-6">{children}</ul>,
          ol: ({ children, start }) => (
            <ol className="list-decimal space-y-1.5 pl-6" start={start}>
              {children}
            </ol>
          ),
          hr: () => <hr className="my-6 border-border" />,
          table: ({ children, node }: { children?: ReactNode; node?: { position?: { start: { line: number } } } }) => (
            <TableScroll
              caption={tableNames.get(node?.position?.start.line ?? -1) ?? (tableLabel ? `Tabell, ${tableLabel}` : "Tabell")}
              visuallyHiddenCaption
              className="my-4"
              fade="var(--color-card)"
              tableClassName="w-full border-collapse text-left text-sm"
            >
              {children}
            </TableScroll>
          ),
          th: ({ children }: { children?: ReactNode }) => (
            <th className="border border-border bg-muted/50 px-2 py-1.5 align-top font-medium break-words">
              {children}
            </th>
          ),
          td: ({ children }: { children?: ReactNode }) => (
            <td className="border border-border px-2 py-1.5 align-top break-words">{children}</td>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}

/** Ren tekst fra en overskriftslinje i markdown (uten #, **, * og lenker). */
function headingText(line: string) {
  return line
    .replace(/^#+\s*/, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .trim();
}

/**
 * Gir hver tabell i markdown et eget tilgjengelig navn: «Tabell, <nærmeste overskrift over>»
 * eller grunnlaget, f.eks. «Tabell, Oppgave 5». Flere tabeller under samme overskrift nummereres.
 * Nøkkelen er linjenummeret der tabellen starter (1-indeksert).
 */
function tableCaptionMap(md: string, base?: string): Map<number, string> {
  const out = new Map<number, string>();
  const counts = new Map<string, number>();
  let heading = "";
  let inTable = false;
  md.split("\n").forEach((line, i) => {
    if (/^#{1,6}\s/.test(line)) heading = headingText(line);
    const isRow = /^\s*\|/.test(line);
    if (isRow && !inTable) {
      const ctx = heading || base || "";
      let name = ctx ? `Tabell, ${ctx}` : "Tabell";
      const n = (counts.get(name) ?? 0) + 1;
      counts.set(name, n);
      if (n > 1) name = `${name} (${n})`;
      out.set(i + 1, name);
    }
    inTable = isRow;
  });
  // Hvis flere tabeller deler navn, får også den første nummeret (1).
  const multi = new Set([...counts.entries()].filter(([, n]) => n > 1).map(([k]) => k));
  for (const [line, name] of out) if (multi.has(name)) out.set(line, `${name} (1)`);
  return out;
}

/**
 * Figurplass i Udir-boksen: et figurkort (role="figure"), så skjermleseren sier «figur» i stedet
 * for «sitat». Navnet kommer fra den synlige første linjen i kortet («Figurplass: …»), med et
 * visuelt skjult tillegg («, oppgave N», og «(1)», «(2)» … når like kort står i samme oppgave).
 * Den synlige linjen (med tillegget inni) skjules for skjermleseren med aria-hidden, slik at den
 * bare leses én gang, som navnet på figuren. aria-labelledby bruker også aria-hidden innhold.
 * Den stiplede kanten bruker muted-foreground (≥ 3:1 mot boksens bakgrunn).
 * Synlig tekst er uendret.
 */
function Figurkort({
  children,
  figurkortTillegg,
  forsteLinje,
}: {
  children?: ReactNode;
  figurkortTillegg: Map<number, string>;
  forsteLinje?: number;
}) {
  const id = useId();
  const tillegg = (forsteLinje !== undefined && figurkortTillegg.get(forsteLinje)) || "";
  const synligId = `${id}-synlig`;
  let fant = false;
  const innhold = Children.map(children, (child) => {
    if (!fant && isValidElement(child)) {
      fant = true;
      const el = child as ReactElement<{ id?: string; "aria-hidden"?: boolean; children?: ReactNode }>;
      return cloneElement(
        el,
        { id: synligId, "aria-hidden": true },
        el.props.children,
        tillegg ? (
          <span key="tillegg" className="sr-only">
            {tillegg}
          </span>
        ) : null,
      );
    }
    return child;
  });
  return (
    <div
      role="figure"
      aria-labelledby={synligId}
      className="my-1 space-y-2 rounded-lg border border-dashed border-muted-foreground bg-background/60 px-3 py-2 text-sm leading-relaxed text-foreground/90 [overflow-wrap:anywhere]"
    >
      {fant ? null : (
        <span id={synligId} className="sr-only">
          Figurplass{tillegg}
        </span>
      )}
      {innhold}
    </div>
  );
}

type MdNode = {
  position?: { start?: { line?: number } };
  children?: { type?: string; position?: { start?: { line?: number } } }[];
};

/** Linjenummeret i markdown der det første avsnittet i blockquote starter. */
function firstParagraphLine(node?: MdNode): number | undefined {
  const p = node?.children?.find((c) => c.type === "paragraph") ?? node?.children?.[0];
  return p?.position?.start?.line ?? node?.position?.start?.line;
}

/**
 * Tilgjengelig navn for hvert figurkort: første tekstlinje i blockquote («Figurplass: …»)
 * pluss oppgaven (tableLabel, f.eks. «oppgave 21»). Like kort i samme oppgave nummereres (1), (2) …
 * Nøkkelen er linjenummeret der det første avsnittet i blockquote starter.
 */
function figurkortNavnMap(md: string, base?: string): Map<number, string> {
  const blocks: { line: number; text: string }[] = [];
  let cur: string[] | null = null;
  let curStart = 0;
  const flush = () => {
    if (!cur) return;
    const idx = cur.findIndex((l) => l.replace(/^>\s?/, "").trim());
    if (idx >= 0) {
      const text = cur[idx]
        .replace(/^>\s?/, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[*_`]/g, "")
        .trim();
      blocks.push({ line: curStart + idx, text });
    }
    cur = null;
  };
  md.split("\n").forEach((line, i) => {
    if (/^\s*>/.test(line)) {
      if (!cur) {
        cur = [];
        curStart = i + 1;
      }
      cur.push(line.trimStart());
    } else flush();
  });
  flush();
  const counts = new Map<string, number>();
  for (const b of blocks) counts.set(b.text, (counts.get(b.text) ?? 0) + 1);
  const seen = new Map<string, number>();
  const out = new Map<number, string>();
  for (const b of blocks) {
    let tillegg = "";
    if ((counts.get(b.text) ?? 0) > 1) {
      const k = (seen.get(b.text) ?? 0) + 1;
      seen.set(b.text, k);
      tillegg = ` (${k})`;
    }
    if (base) tillegg = `${tillegg}, ${base}`;
    out.set(b.line, tillegg);
  }
  return out;
}
