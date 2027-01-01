/**
 * Regnemotor for figur 2.3, lavtrykk, høytrykk og luftpakker.
 * Formlene er flyttet uendret fra den tidligere modellen. Tegningen skal bruke disse verdiene.
 */

export type Modus = "lav" | "hoy";
export type Sesong = "sommer" | "vinter";

export const MAKS = 3000;
export const TRYKK_YTTERST = 1012;
export const ISOBAR_STEG = 4;

export const klem = (v: number, min: number, maks: number) => Math.min(maks, Math.max(min, v));

export function tall(v: number, desimaler = 1): string {
  const faktor = 10 ** desimaler;
  let avrundet = Math.round(v * faktor) / faktor;
  if (avrundet === 0) avrundet = 0;
  return avrundet.toFixed(desimaler).replace(".", ",").replace("-", "−");
}

export const metning = (t: number) => 6.112 * Math.exp((17.62 * t) / (243.12 + t));
export const fuktighet = (t: number, td: number) => klem((100 * metning(td)) / metning(t), 0, 100);

export const FARGESTOPP: readonly (readonly [number, number, number, number])[] = [
  [-25, 96, 165, 250],
  [-10, 56, 189, 248],
  [0, 103, 232, 249],
  [6, 186, 230, 253],
  [11, 254, 240, 138],
  [18, 251, 191, 36],
  [25, 251, 146, 60],
];

export function temperaturfarge(t: number): string {
  const v = klem(t, FARGESTOPP[0][0], FARGESTOPP[FARGESTOPP.length - 1][0]);
  const i = Math.max(1, FARGESTOPP.findIndex((s) => s[0] >= v));
  const [t0, r0, g0, b0] = FARGESTOPP[i - 1];
  const [t1, r1, g1, b1] = FARGESTOPP[i];
  const a = (v - t0) / (t1 - t0);
  const bland = (fra: number, til: number) => Math.round(fra + (til - fra) * a);
  return `rgb(${bland(r0, r1)}, ${bland(g0, g1)}, ${bland(b0, b1)})`;
}

export function styrkeFraTrykk(trykk: number): number {
  return (trykk - 4) / 20;
}

/** Fart på luftpakken, meter per sekund, samme uttrykk som i den tidligere animasjonen. */
export function pakkeFart(styrke: number): number {
  return 250 * (0.8 + 0.4 * styrke);
}

/** Fasehastighet for vinden i kartet, omdreininger per sekund. */
export function vindFart(styrke: number): number {
  return 0.12 + 0.4 * styrke;
}

export function trykkIMidten(modus: Modus, trykk: number): number {
  return modus === "lav" ? TRYKK_YTTERST - trykk : TRYKK_YTTERST + trykk;
}

export function isobarAntall(trykk: number): number {
  return trykk / ISOBAR_STEG;
}

export type LuftpakkeInn = {
  modus: Modus;
  sesong: Sesong;
  fuktig: boolean;
  starttemp: number;
  vintertemp: number;
  duggLav: number;
  avstandTopp: number;
  h: number;
};

export type LuftpakkeUt = {
  lav: boolean;
  vinter: boolean;
  sommer: boolean;
  duggMin: number;
  duggMaks: number;
  dugg0: number;
  skybase: number;
  toppTemp: number;
  duggTopp: number;
  temp: number;
  dugg: number;
  rf: number;
  mettetLav: boolean;
  skyrest: number;
  tilstand: string;
  forklaring: string;
};

export function beregnLuftpakke(inn: LuftpakkeInn): LuftpakkeUt {
  const { modus, sesong, fuktig, starttemp, vintertemp, duggLav, avstandTopp, h } = inn;
  const lav = modus === "lav";
  const vinter = !lav && sesong === "vinter";
  const sommer = !lav && sesong === "sommer";

  const duggMin = fuktig ? -20 : -30;
  const duggMaks = fuktig ? starttemp : starttemp - 25;
  const dugg0 = klem(duggLav, duggMin, duggMaks);
  const skybase = (starttemp - dugg0) * 125;
  const toppTemp = vinter ? vintertemp + 8 - 26 : starttemp - 30;
  const duggTopp = toppTemp - avstandTopp;

  let temp: number;
  let dugg: number;
  if (lav) {
    if (h < skybase) {
      temp = starttemp - h / 100;
      dugg = dugg0 - (0.2 * h) / 100;
    } else {
      temp = starttemp - skybase / 100 - (0.6 * (h - skybase)) / 100;
      dugg = temp;
    }
  } else if (sommer) {
    temp = starttemp - h / 100;
    dugg = duggTopp + (0.2 * (MAKS - h)) / 100;
  } else if (h >= 400) {
    temp = vintertemp + 8 - (h - 400) / 100;
    dugg = duggTopp + (0.2 * (MAKS - h)) / 100;
  } else {
    temp = vintertemp + (8 * h) / 400;
    dugg = temp - (fuktig ? h / 200 : 8);
  }
  dugg = Math.min(dugg, temp);
  const rf = fuktighet(temp, dugg);

  const mettetLav = lav && h >= skybase;
  const skyrest = sommer && fuktig && avstandTopp === 0 ? klem((h - 2500) / 500, 0, 1) : 0;

  let tilstand: string;
  if (lav) tilstand = mettetLav ? "Mettet, sky dannes" : "Umettet, stiger";
  else if (vinter && h < 400) tilstand = "Kaldt bakkelag";
  else if (skyrest > 0) tilstand = "Skyresten løses opp";
  else tilstand = rf >= 99.5 ? "Mettet øverst" : "Umettet, synker";

  let forklaring: string;
  if (lav) {
    if (mettetLav) {
      forklaring =
        "Vanndampen kondenserer til små dråper, og skyen vokser over den flate skybasen. Kondensasjonen frigjør varme, så luftpakken avkjøles bare ca. 0,6 °C per 100 m.";
    } else {
      forklaring = `Luftpakken utvider seg når lufttrykket avtar, og avkjøles 1,0 °C per 100 m. ${
        !fuktig
          ? "Lufta er tørr, så himmelen holder seg klar."
          : skybase <= MAKS
            ? `Skyen begynner å vokse når pakken når skybasen ${tall(skybase, 0)} m over bakken.`
            : "Skybasen ligger over 3000 m, så det dannes ingen sky i figuren."
      }`;
    }
  } else if (sommer) {
    forklaring = `Luftpakken synker, presses sammen og varmes opp 1,0 °C per 100 m. ${
      skyrest > 0 ? "Den lille skyresten øverst fordamper gradvis." : "Relativ fuktighet faller, og derfor gir høytrykk ofte klarvær."
    }`;
  } else if (h >= 400) {
    forklaring =
      "Den synkende luftpakken presses sammen, varmes opp og blir tørrere ned til 400 m. Under ligger et kaldt lag der temperaturen øker oppover, en bakkeinversjon.";
  } else {
    forklaring = `Nå følger vi en annen luftpakke, som er avkjølt av den kalde bakken og ikke av at den synker. ${
      fuktig ? "Når lufta blir mettet, kan det dannes lav tåke." : "Lufta er tørr, så det dannes ingen tåke."
    }`;
  }

  return {
    lav,
    vinter,
    sommer,
    duggMin,
    duggMaks,
    dugg0,
    skybase,
    toppTemp,
    duggTopp,
    temp,
    dugg,
    rf,
    mettetLav,
    skyrest,
    tilstand,
    forklaring,
  };
}

/** Samme størrelsesforhold som i den tidligere tegningen. */
export function pakkeStorrelse(h: number): { andel: number; rx: number; ry: number } {
  const andel = h / MAKS;
  return { andel, rx: 46 + 38 * andel, ry: 28 + 28 * andel };
}

export function skyVekst(h: number, skybase: number): number {
  return klem((h - skybase) / 2000, 0, 1);
}

export function vinterprofil(vintertemp: number): readonly (readonly [number, number])[] {
  return [
    [0, vintertemp],
    [400, vintertemp + 8],
    [1000, vintertemp + 2],
  ];
}
