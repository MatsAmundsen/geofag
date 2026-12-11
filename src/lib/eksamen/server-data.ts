/**
 * Bare for serveren. Eksamenssett og løsningsforslag skal aldri havne i
 * klientkoden under /assets/ — de sendes fra /eksamen/* (bak Cloudflare Access).
 */
import { EXAM_SETS, examSet } from "./index";
import { SOLUTIONS } from "./solutions";
import { LOSNING_MD } from "./losning";
import { parseLosning } from "./losning-md";
import type { ExamLosning, ExamMeta, ExamPayload } from "./load";

function losningFor(slug: string): ExamLosning | null {
  const md = LOSNING_MD[slug];
  if (!md) return null;
  const doc = parseLosning(md);
  return { full: md, perTask: doc.perTask, order: doc.order };
}

export function examPayload(slug: string): ExamPayload | null {
  const set = examSet(slug);
  if (!set) return null;
  const losning = losningFor(slug);
  const old = SOLUTIONS[slug] ?? {};
  if (!losning) return { set, solutions: old, losning: null };
  // Settene med ferdig løsningsforslag i markdown bruker bare det. De gamle illustrasjonene
  // er ikke sjekket mot de nye løsningene og vises ikke (GeoBOT2, 8.12.2026).
  return { set, solutions: {}, losning };
}

export function examMetaList(): ExamMeta[] {
  return EXAM_SETS.map((s) => ({
    slug: s.slug,
    label: s.label,
    kind: s.kind,
    complete: s.complete,
    fasitSource: s.fasitSource,
    themes: s.themes,
    taskCount: s.tasks.length,
    solutionCount: LOSNING_MD[s.slug]
      ? s.tasks.filter((t) => losningFor(s.slug)?.perTask[t.number]).length
      : Object.keys(SOLUTIONS[s.slug] ?? {}).length,
  }));
}
