/**
 * Figur 4.7 (geografi kap. 4, «Når den avbøyde vinden når land»): to kyster, samme årsakskjede.
 *
 * Et konstruert tverrsnitt med fjellrike kontinenter på hver side av et hav. Til venstre en østkyst som tar imot
 * passaten, til høyre en vestkyst som tar imot vestavinden. De to kystene ligger på ulike breddegrader, så snittet er
 * satt sammen av to deler, som i kartet i figur 4.6. Fuktig luft fra havet tvinges opp fjellsida (losiden), avkjøles,
 * og det dannes skyer og nedbør. På lesiden synker lufta, varmes og blir tørrere: regnskygge. Siste steg viser
 * nedbøren langs profilet, størst i losiden og minst på lesiden (kapitteltekst: Dannevig et al., u.å.; Covell, u.å.;
 * Dannevig & Harstveit, 2026). Kvalitativt, uten temperaturer, høyder eller millimeter.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Skog, Sky, Strom } from "./klima-modell-kit";
import { K, flateUnder, linjeD, op, ruProfil, yPaa, type P } from "./klima-modell-geo";

const ID = "kkp";
const SKYBASE = 300;
const STRIPE_Y = 496;
const TOPP_V = 120;
const TOPP_H = 840;
const KYST_V = 300;
const KYST_H = 660;

const PROFIL = ruProfil(
  [
    [0, 352], [30, 318], [70, 262], [100, 226], [120, 212], [145, 224], [190, 282], [235, 356], [270, 416], [300, 448],
    [660, 448], [690, 420], [728, 364], [770, 300], [815, 236], [840, 212], [860, 222], [890, 252], [930, 300], [960, 336],
  ],
  11, 7, 7,
).map(([x, y]) => [x, x >= 296 && x <= 664 ? 448 : y] as P);

/** Lufta følger terrenget i en viss avstand, fra havet og innover. */
function bane(retning: 1 | -1, fra: number, topp: number): P[] {
  const pts: P[] = [];
  for (let x = fra; retning > 0 ? x <= 950 : x >= 10; x += retning * 20) {
    pts.push([x, Math.min(404, yPaa(PROFIL, x) - 46 - (Math.abs(x - topp) < 60 ? 16 : 0))]);
  }
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 2)];
    const b = pts[Math.min(pts.length - 1, i + 2)];
    return [p[0], (a[1] + p[1] * 2 + b[1]) / 4] as P;
  });
}
const BANE_V = bane(-1, 470, TOPP_V);
const BANE_H = bane(1, 490, TOPP_H);
const OPP_V = BANE_V.filter((p) => p[0] <= KYST_V + 10 && p[0] >= TOPP_V - 10);
const OPP_H = BANE_H.filter((p) => p[0] >= KYST_H - 10 && p[0] <= TOPP_H + 10);
const NED_V = BANE_V.filter((p) => p[0] <= TOPP_V + 10);
const NED_H = BANE_H.filter((p) => p[0] >= TOPP_H - 10);

/** Kvalitativ nedbørmengde, målt fra kysten: lite over havet, mest i losiden like under toppen, minst på lesiden. */
const nedbor = (x: number) => {
  const venstre = x < 480;
  const k = 272 / 185;
  const o = venstre
    ? x >= TOPP_V
      ? 168 + (KYST_V - x) * k
      : 440 + (TOPP_V - x) * k
    : x <= TOPP_H
      ? 168 + (x - KYST_H) * k
      : 440 + (x - TOPP_H) * k;
  if (o <= 440 - 20) return 0.32 + 0.68 * Math.sin(((o - 168) / (440 - 20 - 168)) * (Math.PI / 2));
  if (o <= 640) return 1 - 0.82 * ((o - 420) / 220);
  return 0.18;
};

const Landskap = memo(function Landskap() {
  const fjell = flateUnder(PROFIL, 540);
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-himmel)`} data-nocheck="" />
      <path d={fjell} fill={`url(#${ID}-fjell)`} />
      <clipPath id={`${ID}-klipp`}>
        <path d={fjell} />
      </clipPath>
      <g clipPath={`url(#${ID}-klipp)`} data-nocheck="">
        <rect x={0} y={250} width={960} height={290} fill={`url(#${ID}-gront)`} />
        <rect x={0} y={200} width={TOPP_V - 6} height={340} fill="#a48a52" opacity={0.4} />
        <rect x={TOPP_H + 6} y={200} width={960 - TOPP_H - 6} height={340} fill="#a48a52" opacity={0.4} />
      </g>
      <rect x={296} y={448} width={368} height={92} fill={`url(#${ID}-hav)`} data-nocheck="" />
      {[460, 478, 498].map((y, i) => (
        <g key={y} data-nocheck="">
          <path d={`M${306 + i * 9} ${y} q 18 -5 36 0 t 36 0 t 36 0 t 36 0 t 36 0 t 36 0 t 36 0 t 36 0 t 36 0`} stroke="#9bd2f0" strokeOpacity={0.35} strokeWidth={1.6} fill="none" />
        </g>
      ))}
      <Skog pr={PROFIL} fra={150} til={290} tett={12} seed={5} h={24} farge="#2f7a4a" />
      <Skog pr={PROFIL} fra={672} til={800} tett={12} seed={9} h={24} />
      <path d={linjeD(PROFIL)} fill="none" stroke="#0b141d" strokeOpacity={0.6} strokeWidth={2} data-nocheck="" />
    </g>
  );
});

/** Nedbørstripen nederst: søyler som viser relativ nedbørmengde over land. */
function Stripe({ o }: { o: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={op(o)} aria-hidden="true">
      <rect x={8} y={STRIPE_Y - 44} width={944} height={84} rx={8} fill="#0b1520" opacity={0.82} data-nocheck="" />
      {Array.from({ length: 46 }, (_, i) => {
        const x = 20 + i * 20;
        if (x > KYST_V - 6 && x < KYST_H + 6) return null;
        const h = nedbor(x) * 52;
        return <rect key={i} x={x - 7} y={STRIPE_Y + 28 - h} width={14} height={h} rx={2} fill={K.regn} opacity={0.85} data-nocheck="" />;
      })}
    </g>
  );
}

type S = { vind: number; damp: number; opp: number; sky: number; regn: number; ned: number; stripe: number; tT: number; tR: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#1f3346", ...extra });
const BUNN = [
  L("østkyst", 150, 528, { color: "#d9f99d", size: 13, badge: [60, 520] }),
  L("hav", 480, 528, { color: "#bae6fd", size: 13, badge: [480, 520] }),
  L("vestkyst", 810, 528, { color: "#d9f99d", size: 13, badge: [900, 520] }),
];
const LO = [
  L("losiden", 232, 330, { color: K.kald, weight: 800, at: [246, 390], badge: [270, 340] }),
  L("losiden", 728, 330, { color: K.kald, weight: 800, at: [714, 390], badge: [690, 340] }),
];
const LE = [
  L("lesiden", 52, 214, { color: K.varm, weight: 800, at: [50, 300], badge: [36, 214] }),
  L("lesiden", 908, 214, { color: K.varm, weight: 800, at: [910, 300], badge: [924, 214] }),
];

const etiketter: Lab[][] = [
  [
    ...BUNN,
    L("passat fra øst", 400, 360, { color: "#5eead4", at: [400, 404], badge: [400, 360] }),
    L("vestavind fra vest", 570, 360, { color: K.kald, at: [570, 404], badge: [570, 360] }),
    L("havet gir fra seg vanndamp", 480, 470, { color: "#bae6fd", size: 13, at: [480, 452], badge: [480, 482] }),
  ],
  [
    ...BUNN, ...LO, ...LE,
    L("fjellet tvinger lufta opp", 170, 110, { color: K.kald, at: [215, 318], badge: [170, 110] }),
    L("fjellet tvinger lufta opp", 790, 110, { color: K.kald, at: [745, 318], badge: [790, 110] }),
  ],
  [
    ...BUNN, ...LO, ...LE,
    L("skyer og mye nedbør", 190, 460, { color: K.regn, size: 13, at: [220, 360], badge: [190, 440] }),
    L("skyer og mye nedbør", 770, 460, { color: K.regn, size: 13, at: [740, 360], badge: [770, 440] }),
    L("kondensasjonsnivå", 480, SKYBASE - 12, { color: K.dempet, size: 12, at: [300, SKYBASE], badge: [480, SKYBASE - 12] }),
  ],
  [
    ...BUNN, ...LO, ...LE,
    L("lufta synker og varmes", 62, 120, { color: K.varmSterk, at: [70, 250], badge: [62, 120] }),
    L("lufta synker og varmes", 898, 120, { color: K.varmSterk, at: [890, 250], badge: [898, 120] }),
    L("regnskygge", 70, 420, { color: "#fde68a", size: 13, at: [60, 360], badge: [50, 420] }),
    L("regnskygge", 890, 420, { color: "#fde68a", size: 13, at: [900, 360], badge: [910, 420] }),
  ],
  [
    ...LO, ...LE,
    L("våt kyst, f.eks. Madagaskar", 190, 80, { color: K.regn, size: 13, at: [220, 360], badge: [190, 80] }),
    L("våt og mild kyst, f.eks. Vestlandet", 770, 80, { color: K.regn, size: 13, at: [740, 360], badge: [770, 80] }),
    L("nedbørmengde over land", 480, STRIPE_Y - 26, { color: K.dempet, size: 13, badge: [480, STRIPE_Y - 26] }),
  ],
];

const def: Def<S> = {
  id: "klima-kystprofil",
  tekst: {
    heading: "To kyster, samme årsakskjede",
    title:
      "Konstruert tverrsnitt med fjellrike kontinenter på hver side av et hav. Til venstre en østkyst som tar imot passaten, til høyre en vestkyst som tar imot vestavinden. Fuktig luft fra havet tvinges opp fjellsida på losiden, avkjøles, og det dannes skyer og mye nedbør. På lesiden synker lufta, varmes og blir tørrere, og det blir regnskygge. Siste steg viser at nedbøren er størst i losiden og minst på lesiden. Ingen tall.",
    caption: "",
  },
  faser: ["Vind fra havet", "Lufta tvinges opp", "Skyer og nedbør", "Regnskygge", "Våt kyst, tørr leside"],
  status: [
    "1. Passaten til venstre og vestavinden til høyre blåser inn fra havet. Lufta har tatt opp vanndamp fra havoverflaten og er fuktig.",
    "2. Kysten og fjellet stenger veien, og lufta tvinges opp losiden. Den kommer under lavere trykk, utvider seg og avkjøles.",
    "3. Når lufta er avkjølt til den er mettet, kondenserer vanndampen til skyer. Dråpene vokser, og det faller mye nedbør i losiden.",
    "4. På lesiden synker lufta. Den presses sammen, varmes og blir tørrere. Skyene løses opp, og lesiden ligger i regnskygge.",
    "5. Nedbøren er størst i fjellsida mot havet og minst på lesiden. Samme kjede gjelder begge kystene, selv om vindene har ulik retning.",
  ],
  bilder: [
    { vind: 0.4, damp: 0, opp: 0, sky: 0, regn: 0, ned: 0, stripe: 0, tT: 0.6, tR: 0.55 },
    { vind: 1, damp: 1, opp: 0, sky: 0, regn: 0, ned: 0, stripe: 0, tT: 0.6, tR: 0.65 },
    { vind: 1, damp: 0.5, opp: 1, sky: 0.25, regn: 0, ned: 0, stripe: 0, tT: 0.35, tR: 0.9 },
    { vind: 1, damp: 0.3, opp: 1, sky: 1, regn: 1, ned: 0, stripe: 0, tT: 0.25, tR: 1 },
    { vind: 1, damp: 0.3, opp: 1, sky: 1, regn: 0.7, ned: 1, stripe: 0, tT: 0.75, tR: 0.25 },
    { vind: 1, damp: 0.3, opp: 1, sky: 0.8, regn: 0.6, ned: 1, stripe: 1, tT: 0.75, tR: 0.25 },
  ],
  etiketter,
  keys: [
    { text: "luft som stiger og avkjøles", color: K.kald, kind: "line" },
    { text: "luft som synker og varmes", color: K.varmSterk, kind: "line" },
    { text: "nedbør", color: K.regn, kind: "dash" },
  ],
  notes: ["Konstruert tverrsnitt av to kyster på ulike breddegrader", "Kvalitativt: ingen temperaturer, høyder eller millimeter"],
  viewBox: "0 0 960 540",
  under: (s, fase) => (
    <Maalere
      rader={[
        { navn: "Temperatur i lufta som følges", verdi: s.tT, farge: "linear-gradient(90deg,#7cc4ff,#f4a259)", tekst: fase <= 1 ? "som ved havet" : fase <= 3 ? "synker" : "stiger igjen" },
        { navn: "Relativ luftfuktighet", verdi: s.tR, farge: "#93c5fd", tekst: fase <= 1 ? "fuktig luft" : fase === 2 ? "stiger" : fase === 3 ? "mettet" : "lav" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const f = (sek * 0.07) % 1;
    const xv = [262, 224, 186, 150];
    const xh = [698, 736, 774, 810];
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-himmel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#35546f" />
            <stop offset="50%" stopColor="#2a3f55" />
            <stop offset="100%" stopColor="#35546f" />
          </linearGradient>
          <linearGradient id={`${ID}-fjell`} x1="0" y1="0" x2="960" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6f7468" />
            <stop offset="12%" stopColor="#4a564e" />
            <stop offset="30%" stopColor="#323f37" />
            <stop offset="70%" stopColor="#323f37" />
            <stop offset="88%" stopColor="#4a564e" />
            <stop offset="100%" stopColor="#6f7468" />
          </linearGradient>
          <linearGradient id={`${ID}-gront`} x1="0" y1="250" x2="0" y2="540" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2c5a35" stopOpacity="0" />
            <stop offset="55%" stopColor="#2c5a35" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#24482b" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={`${ID}-hav`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f5a7a" />
            <stop offset="100%" stopColor="#0c2b40" />
          </linearGradient>
        </KlimaDefs>
        <Landskap />
        {xv.map((x, i) => (
          <Sky key={x} id={ID} x={x} y={Math.min(yPaa(PROFIL, x) - 50, SKYBASE - 8) - i * 4} s={1 - i * 0.06} opacity={Math.max(0.001, s.sky)} regn={i < 3 ? s.regn : 0} fase={sek + i * 0.3} mork={0.85} />
        ))}
        {xh.map((x, i) => (
          <Sky key={x} id={ID} x={x} y={Math.min(yPaa(PROFIL, x) - 50, SKYBASE - 8) - i * 4} s={1 - i * 0.06} opacity={Math.max(0.001, s.sky)} regn={i < 3 ? s.regn : 0} fase={sek + i * 0.3 + 0.5} mork={0.85} />
        ))}
        <line x1={20} y1={SKYBASE} x2={KYST_V + 20} y2={SKYBASE} stroke="#cbd5e1" strokeOpacity={0.35 * s.sky} strokeDasharray="6 8" strokeWidth={1.5} data-nocheck="" />
        <line x1={KYST_H - 20} y1={SKYBASE} x2={940} y2={SKYBASE} stroke="#cbd5e1" strokeOpacity={0.35 * s.sky} strokeDasharray="6 8" strokeWidth={1.5} data-nocheck="" />
        {[372, 420, 540, 588].map((x) => (
          <Pil key={x} pts={[[x, 446], [x, 420]]} farge="#bae6fd" w={3} opacity={0.8 * s.damp} spiss />
        ))}
        <Pil pts={[[470, 404], [345, 404]]} farge="#5eead4" w={6} opacity={s.vind} />
        <Pil pts={[[490, 404], [615, 404]]} farge={K.kald} w={6} opacity={s.vind} />
        <Pil pts={OPP_V} farge={K.kald} w={5} opacity={s.opp} />
        <Pil pts={OPP_H} farge={K.kald} w={5} opacity={s.opp} />
        <Pil pts={NED_V} farge={K.varmSterk} w={5} opacity={s.ned} />
        <Pil pts={NED_H} farge={K.varmSterk} w={5} opacity={s.ned} />
        <Strom pts={s.ned > 0.5 ? BANE_V : BANE_V.filter((p) => p[0] >= TOPP_V - 10)} farge="#f8fafc" fase={f} antall={6} opacity={s.vind} />
        <Strom pts={s.ned > 0.5 ? BANE_H : BANE_H.filter((p) => p[0] <= TOPP_H + 10)} farge="#f8fafc" fase={(f + 0.4) % 1} antall={6} opacity={s.vind} />
        <Stripe o={s.stripe} />
      </>
    );
  },
};

export const KlimaKystprofilFigur = lagFigur(def);
