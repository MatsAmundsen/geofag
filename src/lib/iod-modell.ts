/** Rene beregninger for IOD-modellen. Avvikene er elevens innstilling, ikke måledata. */

export type IodFase = "positiv" | "noytral" | "negativ";

export const IOD_MIN = -1.5;
export const IOD_MAKS = 1.5;
export const IOD_STEG = 0.1;
export const DMI_GRENSE = 0.4;

export const IOD_BOKS_VEST = {
  navn: "Vestlig boks",
  latNord: 10,
  latSor: -10,
  lonVest: 50,
  lonOst: 70,
  koordinater: "10° N–10° S, 50° Ø–70° Ø",
} as const;

export const IOD_BOKS_OST = {
  navn: "Østlig boks",
  latNord: 0,
  latSor: -10,
  lonVest: 90,
  lonOst: 110,
  koordinater: "ekvator–10° S, 90° Ø–110° Ø",
} as const;

export const IOD_FORVALG = {
  noytral: { vest: 0, ost: 0 },
  positiv: { vest: 0.3, ost: -0.2 },
  negativ: { vest: -0.3, ost: 0.3 },
} as const;

export function avrundTidels(verdi: number): number {
  const avrundet = Math.round(verdi * 10) / 10;
  return avrundet === 0 ? 0 : avrundet;
}

export function klemAvvik(verdi: number): number {
  if (!Number.isFinite(verdi)) return 0;
  return avrundTidels(Math.min(IOD_MAKS, Math.max(IOD_MIN, verdi)));
}

export function dmi(vest: number, ost: number): number {
  return avrundTidels(klemAvvik(vest) - klemAvvik(ost));
}

/** Bokas ordlyd: over +0,4 °C er positiv, under −0,4 °C er negativ. ±0,4 er nøytral. */
export function klassifiserDmi(verdi: number): IodFase {
  const v = avrundTidels(verdi);
  if (v > DMI_GRENSE) return "positiv";
  if (v < -DMI_GRENSE) return "negativ";
  return "noytral";
}

export function iodFaseNavn(fase: IodFase): string {
  if (fase === "positiv") return "Positiv";
  if (fase === "negativ") return "Negativ";
  return "Nøytral";
}

export function formaterAvvik(verdi: number): string {
  const v = avrundTidels(verdi);
  if (v === 0) return "0,0";
  const tall = Math.abs(v).toFixed(1).replace(".", ",");
  return v > 0 ? `+${tall}` : `−${tall}`;
}

export function formaterDmiRegnestykke(vest: number, ost: number): string {
  const v = klemAvvik(vest);
  const o = klemAvvik(ost);
  const indeks = dmi(v, o);
  const ostLedd = o === 0 ? formaterAvvik(o) : `(${formaterAvvik(o)})`;
  return `DMI = ${formaterAvvik(v)} − ${ostLedd} = ${formaterAvvik(indeks)} °C`;
}

export function sammeFortegn(vest: number, ost: number): boolean {
  const v = klemAvvik(vest);
  const o = klemAvvik(ost);
  return v !== 0 && o !== 0 && Math.sign(v) === Math.sign(o);
}

export function boksFarge(avvik: number): "varm" | "kald" | "noytral" {
  const v = klemAvvik(avvik);
  if (v > 0) return "varm";
  if (v < 0) return "kald";
  return "noytral";
}

export function boksTegn(avvik: number): string {
  const v = klemAvvik(avvik);
  if (v > 0) return "+";
  if (v < 0) return "−";
  return "0";
}

export type Vindretning = "vestavind" | "svak-vestavind" | "ostavind" | "sterk-vestavind";

export function vindretning(fase: IodFase): Vindretning {
  if (fase === "positiv") return "ostavind";
  if (fase === "negativ") return "sterk-vestavind";
  return "vestavind";
}

export function vindTekst(fase: IodFase): string {
  if (fase === "positiv") return "Vestavinden svekkes og kan snu til østavind";
  if (fase === "negativ") return "Sterkere vestavind langs ekvator";
  return "Vestavind langs ekvator";
}

export type Oppvelling = "sterk" | "vanlig" | "svak";

export function oppvellingVedIndonesia(fase: IodFase): Oppvelling {
  if (fase === "positiv") return "sterk";
  if (fase === "negativ") return "svak";
  return "vanlig";
}

export function stigendeLuft(fase: IodFase): "vest" | "ost" {
  return fase === "positiv" ? "vest" : "ost";
}

export type Nedborfelt = {
  ostAfrika: string;
  indonesia: string;
  australia: string;
};

export function nedborTekst(fase: IodFase, vest: number, ost: number): Nedborfelt {
  if (sammeFortegn(vest, ost)) {
    return {
      ostAfrika:
        "DMI viser bare forskjellen mellom boksene. Nedbøren følger ikke det typiske fasemønsteret når begge boksene har samme fortegn.",
      indonesia:
        "Se merknaden om samme fortegn. Det typiske mønsteret har motsatte avvik i vest og øst.",
      australia: "Se merknaden om samme fortegn. DMI alene sier ikke hvordan nedbøren blir.",
    };
  }
  if (fase === "positiv") {
    return {
      ostAfrika: "Mer regn og større fare for flom.",
      indonesia: "Ofte tørrere vær enn normalt.",
      australia:
        "Store deler får ofte mindre regn og høyere temperaturer om vinteren og våren på den sørlige halvkulen.",
    };
  }
  if (fase === "negativ") {
    return {
      ostAfrika: "Større fare for tørke.",
      indonesia:
        "Ofte mer skyer og regn enn normalt over Indonesia og havet nordvest for Australia.",
      australia: "Deler av Sør-Australia får mer regn.",
    };
  }
  return {
    ostAfrika: "Dipolen påvirker været lite.",
    indonesia: "Lufta stiger vanligvis over det varme vannet ved Indonesia.",
    australia: "Dipolen påvirker været lite.",
  };
}

export function erBokasPositiveEksempel(vest: number, ost: number): boolean {
  return klemAvvik(vest) === 0.3 && klemAvvik(ost) === -0.2;
}

export function erNegativtRegneeksempel(vest: number, ost: number): boolean {
  return klemAvvik(vest) === -0.3 && klemAvvik(ost) === 0.3;
}

/** DMI-tallinjen dekker hele området som kan oppstå: −3,0 til +3,0 °C. */
export const DMI_LINJE_MIN = -3;
export const DMI_LINJE_MAKS = 3;

export function dmiLinjeAndel(verdi: number): number {
  const v = Math.min(DMI_LINJE_MAKS, Math.max(DMI_LINJE_MIN, avrundTidels(verdi)));
  return (v - DMI_LINJE_MIN) / (DMI_LINJE_MAKS - DMI_LINJE_MIN);
}
