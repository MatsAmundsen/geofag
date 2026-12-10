import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Oppgavetekst i ren tekst (som <pre>), der alternativene i nedtrekksmenyer vises som en tydelig
 * valgliste: en ramme rundt alternativene og en liten nedtrekksboks foran hvert alternativ.
 * Bare visning. Tegnene i teksten er de samme som i kildeteksten (linjeskift mellom alternativene
 * blir værende), så «finn på siden» og kopiering gir samme tekst.
 */
export function NedtrekkPrompt({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  let gruppe = 0;
  while (i < lines.length) {
    if (lines[i].trim() === "la stå tom") {
      // Alternativene er linjene etter «la stå tom» fram til en tom linje eller en tekstlinje
      // som fortsetter setningen (lang, eller starter med tegnsetting/liten bokstav).
      let j = i + 1;
      while (j < lines.length && erAlternativ(lines[j])) j++;
      const antall = j - i; // «la stå tom» + alternativer
      gruppe++;
      out.push(
        <span
          key={`g${gruppe}`}
          role="list"
          aria-label={`Alternativer i nedtrekksmeny ${gruppe}`}
          className="my-1 inline-block max-w-full rounded-md border border-muted-foreground px-2 py-0.5 align-top"
        >
          {lines.slice(i, j).map((l, k) => (
            <span key={k} role="listitem" className="flex items-baseline gap-2">
              <span
                aria-hidden="true"
                className="inline-flex size-4 shrink-0 translate-y-[0.15em] items-center justify-center rounded-[3px] border border-muted-foreground text-muted-foreground"
              >
                <ChevronDown aria-hidden="true" focusable="false" strokeWidth={2.5} className="size-3" />
              </span>
              <span className="min-w-0">{l}</span>
              {k < antall - 1 ? "\n" : null}
            </span>
          ))}
        </span>,
      );
      if (j < lines.length) out.push("\n");
      i = j;
      continue;
    }
    out.push(lines[i]);
    if (i < lines.length - 1) out.push("\n");
    i++;
  }
  return <div className={className}>{out}</div>;
}

function erAlternativ(line: string): boolean {
  const t = line.replace(/\u00a0/g, " ").trim();
  if (!t) return false;
  if (t.length > 45) return false;
  if (/^[\p{P}]/u.test(t)) return false;
  if (/^\p{Ll}/u.test(t)) return false;
  return true;
}
