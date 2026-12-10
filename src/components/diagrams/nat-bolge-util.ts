/**
 * Farger og hjelpefunksjoner for bølgefigurene i Naturfag kapittel 6 (nat-*-figur.tsx). Ligger i egen fil slik at
 * nat-bolge-kit.tsx bare eksporterer komponenter.
 */
import { NAT } from "./nat-kit";

/** Farger for bølgefigurene. Kontrast mot figurflaten (#141d24) er minst 4,5:1 for tekst. */
export const BK = {
  bolge: "#7dd3fc",
  bolge2: "#fdba74",
  sum: "#f8fafc",
  gul: "#fde68a",
  gronn: "#86efac",
  rod: "#fca5a5",
  lilla: "#c4b5fd",
  dempet: NAT.dempet,
  tekst: NAT.tekst,
  flate: NAT.flate,
  flate2: NAT.flate2,
  kant: NAT.kant,
  akse: "#8a9aa8",
} as const;

export const r1 = (v: number) => Math.round(v * 10) / 10;

/** Sinuskurve som SVG-sti: y = y0 − A · sin(2π((x − x0)/λ − fase)). */
export function sinusSti({
  x0,
  x1,
  y0,
  A,
  lambda,
  fase = 0,
  steg = 4,
  amp,
}: {
  x0: number;
  x1: number;
  y0: number;
  A: number;
  lambda: number;
  fase?: number;
  steg?: number;
  /** Valgfri amplitude som varierer langs x (for AM og dempede bølger). */
  amp?: (x: number) => number;
}): string {
  const deler: string[] = [];
  for (let x = x0; x <= x1 + 0.01; x += steg) {
    const a = amp ? amp(x) : A;
    const y = y0 - a * Math.sin(2 * Math.PI * ((x - x0) / lambda - fase));
    deler.push((deler.length === 0 ? "M" : "L") + r1(x) + " " + r1(y));
  }
  return deler.join(" ");
}

/** Sti fra en funksjon y(x). */
export function kurveSti(x0: number, x1: number, f: (x: number) => number, steg = 3): string {
  const deler: string[] = [];
  for (let x = x0; x <= x1 + 0.01; x += steg) {
    deler.push((deler.length === 0 ? "M" : "L") + r1(x) + " " + r1(f(x)));
  }
  return deler.join(" ");
}
