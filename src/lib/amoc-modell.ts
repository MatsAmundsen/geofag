/** Rene beregninger for AMOC-modellen. Terskler og styrke er skjematiske modellverdier. */

export type AmocTilstand = "sterk" | "svak";
export type AmocStyrkeord = "sterk" | "svekket" | "svak (av)";

export const AMOC_VIPPEPUNKT = 0.2;
export const AMOC_GJENOPPSTART = 0.08;
export const AMOC_START_FERSK = 0.02;
export const AMOC_MIN = 0;
export const AMOC_MAKS = 0.35;
export const AMOC_STEG = 0.01;
export const AMOC_START_TILSTAND: AmocTilstand = "sterk";

export const AMOC_FORVALG = [
  { id: "sterk", navn: "Sterk sirkulasjon", fersk: 0.02, tilstand: "sterk" as const },
  { id: "svekket", navn: "Svekket sirkulasjon", fersk: 0.12, tilstand: "sterk" as const },
  { id: "over", navn: "Over vippepunktet", fersk: 0.25, tilstand: "svak" as const },
  {
    id: "fortsatt-svak",
    navn: "Mindre ferskvann, fortsatt svak",
    fersk: 0.12,
    tilstand: "svak" as const,
  },
] as const;

export function avrundSv(verdi: number): number {
  if (!Number.isFinite(verdi)) return AMOC_START_FERSK;
  return Math.round(verdi * 100) / 100;
}

export function klemFersk(verdi: number): number {
  return Math.min(AMOC_MAKS, Math.max(AMOC_MIN, avrundSv(verdi)));
}

export function formaterSv(verdi: number): string {
  return klemFersk(verdi).toFixed(2).replace(".", ",");
}

/**
 * Ekte hysterese: sterk tilstand tipper ved vippepunktet.
 * Svak tilstand blir værende svak til ferskvannet er senket til gjenoppstartsterskelen.
 */
export function nesteAmocTilstand(fersk: number, forrige: AmocTilstand): AmocTilstand {
  const f = klemFersk(fersk);
  if (forrige === "sterk") return f >= AMOC_VIPPEPUNKT ? "svak" : "sterk";
  return f <= AMOC_GJENOPPSTART ? "sterk" : "svak";
}

export function amocStyrkeord(fersk: number, tilstand: AmocTilstand): AmocStyrkeord {
  if (tilstand === "svak") return "svak (av)";
  return klemFersk(fersk) >= AMOC_GJENOPPSTART ? "svekket" : "sterk";
}

/** Skjematisk modellstyrke 0–1, bare til plassering i diagrammet. */
export function skjematiskStyrke(fersk: number, tilstand: AmocTilstand): number {
  const f = klemFersk(fersk);
  if (tilstand === "sterk") {
    const andel = Math.min(1, f / AMOC_VIPPEPUNKT);
    return 0.92 - 0.34 * andel * andel;
  }
  const spenn = AMOC_MAKS - AMOC_GJENOPPSTART;
  const andel = Math.min(1, Math.max(0, (f - AMOC_GJENOPPSTART) / spenn));
  return 0.22 - 0.08 * andel;
}

export function visDypvannSorover(tilstand: AmocTilstand): boolean {
  return tilstand === "sterk";
}

export function forvalgTreff(fersk: number, tilstand: AmocTilstand) {
  const f = klemFersk(fersk);
  return AMOC_FORVALG.find((p) => p.fersk === f && p.tilstand === tilstand) ?? null;
}
