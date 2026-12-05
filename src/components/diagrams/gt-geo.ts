/**
 * Farger og etiketthjelpere for trinnfigurene i Geofag 1, kapitlet «Geologisk tid og datering» (gt-*-figur.tsx).
 * Bygger på de samme fargene som trinnfigurene i Platetektonikk (indre-kit), slik at fargekoden er lik:
 * rødt og oransje er varmt materiale (magma, ganger og lava), blått er kaldt, og gult er jordskjelv og forkastninger.
 * Tidsskalaen bruker fargene fra den internasjonale tidsskalaen (ICS-kartet, Cohen mfl., 2026).
 * Egen fil uten komponenter, så hurtigoppdatering virker.
 */
import type { Lab } from "./steg-figur";
import { IK } from "./indre-kit";

export type P = [number, number];

export const GT = {
  ...IK,
  skala: "#cbd5e1",
  gul: "#fde68a",
  oransjeLys: "#fed7aa",
  hvit: "#f8fafc",
  halo: "#0b1620",
  bakgrunn: "#16222e",
  /** Bergarter i snittene. */
  grunnfjell: "#8a7088",
  grunnfjellMork: "#5e4a5c",
  sandstein: "#e3c47e",
  skifer: "#5f6e7c",
  kalkstein: "#b7c4cb",
  konglomerat: "#c99a68",
  leire: "#9a8b74",
  lava: "#a8442a",
  /** Fossilgruppene i korrelasjonsfiguren. */
  artA: "#c084fc",
  artB: "#34d399",
  artC: "#f472b6",
  artD: "#38bdf8",
  /** Isotoper i halveringstidsfiguren. */
  mor: "#ff7a45",
  datter: "#60a5fa",
} as const;

/** Farger fra ICS-kartet for eoner, æraer og perioder (Cohen mfl., 2026). */
export const ICS = {
  hadeikum: "#ae027e",
  arkeikum: "#f0047f",
  proterozoikum: "#f73563",
  fanerozoikum: "#9ad9dd",
  paleozoikum: "#99c08d",
  mesozoikum: "#67c5ca",
  kenozoikum: "#f2f91d",
  kambrium: "#7fa056",
  ordovicium: "#009270",
  silur: "#b3e1b6",
  devon: "#cb8c37",
  karbon: "#67a599",
  perm: "#f04028",
  trias: "#812b92",
  jura: "#34b2c9",
  kritt: "#7fc64e",
  paleogen: "#fd9a52",
  neogen: "#ffe619",
  kvartaer: "#f9f97f",
  pleistocen: "#fff2ae",
  holocen: "#fef2ec",
} as const;

/** Etikett med felles stil. Standard er sentrert, hvit tekst med mørk kontur. */
export const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({
  text,
  x,
  y,
  anchor: "middle",
  color: GT.tekst,
  weight: 700,
  size: 14,
  halo: GT.halo,
  ...extra,
});

/** Lineær interpolasjon mellom to farger på formen #rrggbb. */
export function blandFarge(a: string, b: string, t: number): string {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = h(a);
  const y = h(b);
  const u = Math.max(0, Math.min(1, t));
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * u)).join(",")})`;
}

/** Lukket polygon som SVG-sti. */
export const poly = (pts: P[]) => `M${pts.map((p) => `${Math.round(p[0] * 10) / 10} ${Math.round(p[1] * 10) / 10}`).join(" L")} Z`;
