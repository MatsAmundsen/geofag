/** Rene beregninger for ENSO-modellen. Skyveren går fra 0 (svak eller snudd passat) til 100 (sterk passat). */

export type EnsoFase = "el-nino" | "noytral" | "la-nina";

export const ENSO_START = 50;
export const ENSO_MIN = 0;
export const ENSO_MAX = 100;
/** Nøytralt midtfelt: passaten er nær normalen. */
export const ENSO_NOYTRAL_MIN = 38;
export const ENSO_NOYTRAL_MAX = 62;
/** Bare i den ytterste El Niño-stillingen snur vinden i vest. */
export const ENSO_SNUDD_MAKS = 8;

export const ENSO_FORVALG: Record<EnsoFase, number> = {
  "el-nino": 16,
  noytral: 50,
  "la-nina": 84,
};

export function klemEnso(styrke: number): number {
  if (!Number.isFinite(styrke)) return ENSO_START;
  return Math.min(ENSO_MAX, Math.max(ENSO_MIN, Math.round(styrke)));
}

export function ensoFase(styrke: number): EnsoFase {
  const s = klemEnso(styrke);
  if (s < ENSO_NOYTRAL_MIN) return "el-nino";
  if (s > ENSO_NOYTRAL_MAX) return "la-nina";
  return "noytral";
}

export function ensoFaseNavn(fase: EnsoFase): string {
  if (fase === "el-nino") return "El Niño";
  if (fase === "la-nina") return "La Niña";
  return "Nøytral";
}

export function passatEtikett(styrke: number): string {
  const s = klemEnso(styrke);
  if (s <= ENSO_SNUDD_MAKS) return "svak eller snudd";
  if (s < ENSO_NOYTRAL_MIN) return "svakere enn normalt";
  if (s <= ENSO_NOYTRAL_MAX) return "nær normalt";
  return "sterkere enn normalt";
}

/** 0 ved ytterste El Niño, 1 ved ytterste La Niña. */
export function ensoAndel(styrke: number): number {
  return klemEnso(styrke) / ENSO_MAX;
}

/**
 * Skjematisk dyp av termoklinen, som andel av havdypet i figuren.
 * 0 er overflaten, 1 er bunnen. Tallene er tegneverdier, ikke målte dybder.
 */
export function termoklinDypVest(styrke: number): number {
  return 0.42 + 0.36 * ensoAndel(styrke);
}

export function termoklinDypOst(styrke: number): number {
  return 0.44 - 0.34 * ensoAndel(styrke);
}

/** Større tall betyr at termoklinen heller mer fra vest mot øst. */
export function termoklinHelling(styrke: number): number {
  return termoklinDypVest(styrke) - termoklinDypOst(styrke);
}

/** Skjematisk oppvellingsstyrke, 0–1. */
export function oppvellingStyrke(styrke: number): number {
  return 0.12 + 0.88 * ensoAndel(styrke);
}

export function vindSnuddIVest(styrke: number): boolean {
  return klemEnso(styrke) <= ENSO_SNUDD_MAKS;
}

export type StigendeLuft = "vest" | "sentrum-ost" | "vest-forsterket";

export function stigendeLuft(styrke: number): StigendeLuft {
  const fase = ensoFase(styrke);
  if (fase === "el-nino") return "sentrum-ost";
  if (fase === "la-nina") return "vest-forsterket";
  return "vest";
}

export function nedborSted(styrke: number): string {
  const sted = stigendeLuft(styrke);
  if (sted === "sentrum-ost") return "sentrale og østlige Stillehavet";
  if (sted === "vest-forsterket") return "Indonesia";
  return "vestlige Stillehavet ved Indonesia";
}

/** Relativ tykkelse på passatpilen, 0–1. */
export function passatTykkelse(styrke: number): number {
  if (vindSnuddIVest(styrke)) return 0.18;
  return 0.28 + 0.72 * ensoAndel(styrke);
}

export function bjerknesKjede(fase: EnsoFase): string[] {
  if (fase === "el-nino") {
    return [
      "svakere passatvinder",
      "mindre oppvelling",
      "varmere hav i øst",
      "mindre temperaturforskjell mellom vest og øst",
      "enda svakere passatvinder",
    ];
  }
  if (fase === "la-nina") {
    return [
      "sterkere passatvinder",
      "mer oppvelling",
      "kaldere hav i øst",
      "større temperaturforskjell mellom vest og øst",
      "enda sterkere passatvinder",
    ];
  }
  return ["Passatvind, oppvelling og temperaturforskjeller er nær normalen."];
}

export function bjerknesTekst(fase: EnsoFase): string {
  if (fase === "el-nino") {
    return "Passatvindene blir svakere. Da blir oppvellingen mindre, og havet i øst blir varmere. Temperaturforskjellen mellom vest og øst blir mindre, og passatvindene blir enda svakere.";
  }
  if (fase === "la-nina") {
    return "Passatvindene blir sterkere. Da blir oppvellingen større, og havet i øst blir kaldere. Temperaturforskjellen mellom vest og øst blir større, og passatvindene blir enda sterkere.";
  }
  return "Passatvind, oppvelling og temperaturforskjeller er nær normalen.";
}

export function termoklinTekst(styrke: number): string {
  const fase = ensoFase(styrke);
  if (fase === "la-nina") {
    return "Termoklinen heller enda brattere. Den ligger enda dypere i vest og enda grunnere i øst.";
  }
  if (fase === "el-nino") {
    return "Termoklinen er flatere enn normalt. Den er grunnere i vest og dypere i øst enn i nøytral fase.";
  }
  return "Termoklinen ligger dypt i vest og grunt i øst.";
}

/** Synlig tykkelse på passatpilen i piksler. */
export function passatBreddePx(styrke: number): number {
  if (vindSnuddIVest(styrke)) return 2;
  const fase = ensoFase(styrke);
  if (fase === "el-nino") return 2;
  if (fase === "la-nina") return 7;
  return 4;
}

/** Andel av havbredden som passatpilen dekker. */
export function passatLengdeAndel(styrke: number): number {
  if (vindSnuddIVest(styrke)) return 0.28;
  const fase = ensoFase(styrke);
  if (fase === "el-nino") return 0.42;
  if (fase === "la-nina") return 0.92;
  return 0.7;
}

export function oppvellingAntall(styrke: number): number {
  const fase = ensoFase(styrke);
  if (fase === "el-nino") return 1;
  if (fase === "la-nina") return 3;
  return 2;
}

export function oppvellingLengde(styrke: number): number {
  const fase = ensoFase(styrke);
  if (fase === "el-nino") return 22;
  if (fase === "la-nina") return 62;
  return 40;
}
