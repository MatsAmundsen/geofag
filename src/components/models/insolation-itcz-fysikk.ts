/**
 * Regnemotor for figur 3.1, solinnstråling, årstider og ITCZ.
 * Daglig middelinnstråling ved toppen av atmosfæren følger standard formel
 * med solkonstant 1361 W/m², deklinasjon og jord–sol-avstand.
 */

export const SOLKONSTANT = 1361;
export const HELNING = 23.44;
export const PI = Math.PI;

export const MANEDER = [
  "Januar",
  "Februar",
  "Mars",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export const MANED_KORT = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"] as const;

/**
 * Fast dag i hver måned. Mars og september er jevndøgn, juni og desember er solverv.
 * Øvrige måneder ligger midt i måneden.
 */
export const MANED_DAG = [15, 46, 80, 105, 135, 172, 196, 227, 266, 288, 319, 355] as const;

export const BREDDER = [0, 15, 30, 45, 60, 75, 90] as const;

export type Fane = "areal" | "inn" | "itcz";

export const klem = (v: number, min: number, maks: number) => Math.min(maks, Math.max(min, v));

export function tall(v: number, desimaler = 1): string {
  const faktor = 10 ** desimaler;
  let avrundet = Math.round(v * faktor) / faktor;
  if (avrundet === 0) avrundet = 0;
  return avrundet.toFixed(desimaler).replace(".", ",").replace("-", "−");
}

export function tallGrad(v: number): string {
  const avrundet = Math.round(v * 10) / 10;
  return `${tall(avrundet, Number.isInteger(avrundet) ? 0 : 1)}°`;
}

export function breddeTekst(lat: number): string {
  if (Math.abs(lat) < 0.05) return "0°";
  return `${tallGrad(Math.abs(lat))} ${lat > 0 ? "N" : "S"}`;
}

/** Vist deklinasjon. Jevndøgn vises som 0°, og solverv vises som 23,4°. */
export function deklinasjonTekst(dekl: number): string {
  if (Math.abs(dekl) < 0.3) return "0°";
  if (Math.abs(dekl) >= 23.35) return dekl > 0 ? "23,4° N" : "23,4° S";
  return breddeTekst(dekl);
}

export function dagForPosisjon(pos: number): number {
  const p = ((pos % 12) + 12) % 12;
  const i = Math.floor(p);
  const f = p - i;
  const d0 = MANED_DAG[i];
  const d1 = i === 11 ? MANED_DAG[0] + 365 : MANED_DAG[i + 1];
  return d0 + (d1 - d0) * f;
}

export function manedFraPosisjon(pos: number): number {
  return Math.round(((pos % 12) + 12) % 12) % 12;
}

/** Deklinasjon i grader. Spencer-tilnærming, dag 1 er 1. januar. */
export function deklinasjon(dag: number): number {
  const g = (2 * PI * (dag - 1)) / 365;
  const rad =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  return (rad * 180) / PI;
}

/** (middelavstand / avstand)². */
export function avstandsfaktor(dag: number): number {
  const g = (2 * PI * (dag - 1)) / 365;
  return 1.00011 + 0.034221 * Math.cos(g) + 0.00128 * Math.sin(g) + 0.000719 * Math.cos(2 * g) + 0.000077 * Math.sin(2 * g);
}

export function timevinkelSolnedgang(bredde: number, dekl: number): number {
  const x = -Math.tan((bredde * PI) / 180) * Math.tan((dekl * PI) / 180);
  if (x <= -1) return PI;
  if (x >= 1) return 0;
  return Math.acos(x);
}

/** Daglig middelinnstråling ved toppen av atmosfæren, W/m². */
export function dagligInnstraling(bredde: number, dag: number): number {
  const dekl = deklinasjon(dag);
  const H = timevinkelSolnedgang(bredde, dekl);
  if (H <= 0) return 0;
  const phi = (bredde * PI) / 180;
  const delta = (dekl * PI) / 180;
  const verdi =
    (SOLKONSTANT / PI) *
    avstandsfaktor(dag) *
    (H * Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.sin(H));
  return Math.max(0, verdi);
}

export function dagligInnstralingManed(bredde: number, pos: number): number {
  return dagligInnstraling(bredde, dagForPosisjon(pos));
}

export function solhoydeMiddag(bredde: number, dekl: number): number {
  return 90 - Math.abs(bredde - dekl);
}

export function relativtAreal(hoyde: number): number {
  if (hoyde < -1) return Infinity;
  return 1 / Math.sin((Math.max(hoyde, 0.2) * PI) / 180);
}

/** Solen står i horisonten når middagshøyden er mellom −1° og 1°. */
export function solIHorisonten(hoyde: number): boolean {
  return hoyde >= -1 && hoyde <= 1;
}

export function solUnderHorisonten(hoyde: number): boolean {
  return hoyde < -1;
}

export function senitBredde(dekl: number): number {
  return dekl;
}

export function polarSirkel(dekl: number): number {
  return 90 - Math.abs(dekl);
}

/** Sesongsteg følger måneden. April, august og oktober er overgang. */
export function sesongSteg(maned: number): number {
  if (maned === 2) return 1;
  if (maned === 3 || maned === 7 || maned === 9) return 5;
  if (maned >= 4 && maned <= 6) return 2;
  if (maned === 8) return 3;
  return 4;
}

export function sesongNavn(steg: number): string {
  if (steg === 1) return "Marsjevndøgn";
  if (steg === 2) return "Nordlig sommer";
  if (steg === 3) return "Septemberjevndøgn";
  if (steg === 5) return "Overgang";
  return "Nordlig vinter";
}

function glatt(t: number): number {
  const x = klem(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function lengdeVekt(lon: number, midt: number, bredde: number): number {
  let d = Math.abs(lon - midt);
  if (d > 180) d = 360 - d;
  return Math.exp(-((d / bredde) ** 2));
}

/**
 * Skjematisk ITCZ-bredde. Over hav følger sonen deklinasjonen med etterslep.
 * Over Afrika og Sør-Asia flytter den seg lenger fra ekvator.
 * Monsuntrauet over Sør-Asia ligger lengst nord i juli, om lag 20–22° N.
 * Juni ligger litt sør for juli.
 */
export function itczBredde(lon: number, pos: number): number {
  const dag = dagForPosisjon(pos);
  const dekl = deklinasjon(dag);
  const hav = 0.42 * dekl;
  // Toppen ligger ved julidagen, ikke ved junisolverv.
  const sommer = Math.sin((2 * PI * (dag - 111)) / 365);
  const afrika = lengdeVekt(lon, 20, 28);
  const asia = lengdeVekt(lon, 80, 22);
  const amerika = lengdeVekt(lon, -60, 24);
  const australia = lengdeVekt(lon, 135, 18);
  const land = Math.max(afrika, asia, amerika * 0.7, australia * 0.8);
  const ekstraNord = (asia * 14 + afrika * 8 + amerika * 4) * Math.max(0, sommer);
  const ekstraSor = (afrika * 7 + australia * 8 + amerika * 5) * Math.max(0, -sommer);
  return hav + land * (ekstraNord - ekstraSor) * 0.92;
}

export function monsunFase(maned: number): "sommer" | "vinter" | "skifte" {
  if (maned >= 5 && maned <= 7) return "sommer";
  if (maned === 11 || maned <= 1) return "vinter";
  return "skifte";
}

/** WMO-normaler 1991–2020, månedlig nedbør i mm. */
export const REGN_NORD = [0.1, 0.4, 4.7, 23.8, 60.8, 83.4, 202.4, 232.1, 142.5, 32, 0.6, 0];
export const REGN_SOR = [301.4, 236.0, 169.6, 26.0, 3.3, 0.1, 0.3, 0.0, 1.6, 18.5, 107.8, 262.9];
export const REGN_INDIA = [0.6, 0.4, 0.7, 0.2, 15.9, 506, 768.5, 471.9, 355.6, 81.7, 8.5, 3.4];
export const REGN_MAKS = 800;

export function savanneStatus(nord: boolean, maned: number): "Regntid" | "Tørketid" | "Overgangstid" {
  const sommer = maned >= 5 && maned <= 7;
  const vinter = maned === 11 || maned <= 1;
  if (nord) return sommer ? "Regntid" : vinter ? "Tørketid" : "Overgangstid";
  return sommer ? "Tørketid" : vinter ? "Regntid" : "Overgangstid";
}

/** Lineær fargeskala for innstråling, 0–560 W/m². */
export function innstralingFarge(q: number): string {
  const a = klem(q / 560, 0, 1);
  const kald = [30, 64, 110];
  const varm = [253, 224, 71];
  const bland = (i: number) => Math.round(kald[i] + (varm[i] - kald[i]) * a);
  return `rgb(${bland(0)}, ${bland(1)}, ${bland(2)})`;
}
