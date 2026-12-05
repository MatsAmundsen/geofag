/**
 * Geometri, farger og etiketthjelpere for trinnfigurene i Geofag 1, kapitlet «Platetektonikk» (pt-*-figur.tsx).
 * Bygger på fargene fra Geografi kap. 2 (indre-kit), med noen ekstra farger for Geofag 1-nivået
 * (eklogitt, magnetiske striper, alder på havbunnen). Egen fil uten komponenter, så hurtigoppdatering virker.
 *
 * Fargekoden er den samme i alle figurene: rødt og oransje er varmt materiale som stiger, blått er kaldt
 * materiale som synker, og gult er jordskjelv.
 */
import type { Lab } from "./steg-figur";
import { r1 } from "./steg-kit";
import { IK } from "./indre-kit";

export type P = [number, number];

export const PT = {
  ...IK,
  eklogitt: "#3f5f86",
  normal: "#f59e0b",
  revers: "#475569",
  skala: "#cbd5e1",
  vannLys: "#bae6fd",
  gul: "#fde68a",
  oransjeLys: "#fed7aa",
  hvit: "#f8fafc",
  halo: "#0b1620",
} as const;

/** Etikett med felles stil. Standard er sentrert, hvit tekst med mørk kontur. */
export const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({
  text,
  x,
  y,
  anchor: "middle",
  color: PT.tekst,
  weight: 700,
  size: 14,
  halo: PT.halo,
  ...extra,
});

/** Liten skalaetikett (dybde, alder) som bare vises på bred skjerm. */
export const Skala = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab =>
  L(text, x, y, { size: 12, weight: 600, color: PT.skala, narrowHide: true, ...extra });

/** Punkt på en sirkel (vinkel i grader, 0° mot høyre, positiv med klokka som i SVG). */
export const pol = (c: P, r: number, a: number): P => [c[0] + Math.cos((a * Math.PI) / 180) * r, c[1] + Math.sin((a * Math.PI) / 180) * r];

export const bueP = (c: P, r: number, a0: number, a1: number, n = 24): P[] =>
  Array.from({ length: n + 1 }, (_, i) => pol(c, r, a0 + ((a1 - a0) * i) / n));

/** Kvadratisk bezier som punktliste (for piler og stråler). */
export function bez(a: P, k: P, b: P, n = 24): P[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [r1(u * u * a[0] + 2 * u * t * k[0] + t * t * b[0]), r1(u * u * a[1] + 2 * u * t * k[1] + t * t * b[1])] as P;
  });
}

/** Første del av en punktliste (andel 0–1 av punktene), for stråler og piler som tegnes ut over tid. */
export function del(pts: P[], t: number): P[] {
  if (t >= 0.999) return pts;
  const n = Math.max(2, Math.round(pts.length * Math.max(0, t)));
  return pts.slice(0, n);
}

/** Lukket sti fra en øvre og en nedre kant (nedre kant tegnes baklengs). */
export function baand(topp: P[], bunn: P[]): string {
  const f = (p: P) => `${r1(p[0])} ${r1(p[1])}`;
  return `M${topp.map(f).join(" L")} L${bunn.slice().reverse().map(f).join(" L")} Z`;
}

/** Lineær interpolasjon mellom to farger på formen #rrggbb. */
export function blandFarge(a: string, b: string, t: number): string {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = h(a);
  const y = h(b);
  const u = Math.max(0, Math.min(1, t));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join(",")})`;
}
