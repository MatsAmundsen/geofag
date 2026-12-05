/**
 * Farger og etiketthjelpere for trinnfigurene i Geofag 1, kapitlet «Bergarter og det geologiske kretsløpet»
 * (bg-*-figur.tsx). Bygger på fargene fra indre-kit, slik som figurene i «Platetektonikk».
 *
 * Fargekoden er den samme som i «Platetektonikk»: rødt og oransje er varmt materiale og magma som stiger,
 * blått er kaldt materiale og vann, og gult er jordskjelv. Bergartsgruppene har faste farger i alle figurene:
 * magmatisk er rødbrun, sedimentær er sandgul og metamorf er fiolett.
 */
import type { Lab } from "./steg-figur";
import { IK } from "./indre-kit";

export type P = [number, number];

export const BG = {
  ...IK,
  magmatisk: "#b9614a",
  magmatiskLys: "#f0a58f",
  sedimentaer: "#d9c48f",
  sedimentaerLys: "#f3e3b5",
  metamorf: "#8f7bb8",
  metamorfLys: "#c9b8ee",
  grus: "#9b8a74",
  sand: "#e3cf96",
  silt: "#b7a37a",
  leire: "#7d6f5c",
  kvarts: "#eef0f2",
  feltspat: "#e7a98f",
  glimmer: "#3a3340",
  sement: "#7fd1c7",
  skala: "#cbd5e1",
  gul: "#fde68a",
  halo: "#0b1620",
} as const;

/** Etikett med felles stil. Standard er sentrert, hvit tekst med mørk kontur. */
export const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({
  text,
  x,
  y,
  anchor: "middle",
  color: BG.tekst,
  weight: 700,
  size: 14,
  halo: BG.halo,
  ...extra,
});

/** Liten skalaetikett (dybde, temperatur) som bare vises på bred skjerm. */
export const Skala = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab =>
  L(text, x, y, { size: 12, weight: 600, color: BG.skala, narrowHide: true, ...extra });

/** Enkel deterministisk tallrekke (0–1) for korn og krystaller, så tegningen er lik ved hver visning. */
export function tilfeldig(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Polygon med `n` hjørner rundt (cx, cy), litt ujevn, for korn og krystaller. */
export function korn(cx: number, cy: number, r: number, n: number, rnd: () => number, kantet = 0.35): string {
  const pts: string[] = [];
  const rot = rnd() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    const rr = r * (1 - kantet / 2 + rnd() * kantet);
    pts.push(`${Math.round((cx + Math.cos(a) * rr) * 10) / 10},${Math.round((cy + Math.sin(a) * rr) * 10) / 10}`);
  }
  return pts.join(" ");
}
