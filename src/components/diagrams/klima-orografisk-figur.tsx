/**
 * Figur 4.7 (geografi kap. 4, «Orografisk nedbør»): nedbør når fjell løfter fuktig luft.
 *
 * Et konstruert tverrsnitt fra Atlanterhavet over Vestlandet og fjellet til en tørr dal på Østlandet.
 * Vestavind fører fuktig luft inn mot kysten. Fjellet tvinger lufta opp (losiden), lufta utvider seg og avkjøles
 * (adiabatisk avkjøling), vanndamp kondenserer til skyer og det faller mye nedbør i fjellsida mot havet. På lesiden
 * synker lufta, varmes og blir tørrere: regnskygge og fønvind. Siste steg viser nedbørmengden langs profilet,
 * størst i losiden og minst innerst i dalen (kapitteltekst: Dannevig et al., u.å.; Dannevig & Harstveit, 2026;
 * Harstveit, 2024). Kvalitativt, uten temperaturer, høyder eller millimeter. Terrenget viser ikke en bestemt strekning.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Skog, Sky, Sol, Strom } from "./klima-modell-kit";
import { K, flateUnder, linjeD, op, ruProfil, yPaa, type P } from "./klima-modell-geo";

const ID = "kor";
const TOPP_X = 440;
const SKYBASE = 292;
const STRIPE_Y = 496;

const PROFIL = ruProfil(
  [
    [0, 448], [150, 448], [180, 440], [230, 420], [280, 384], [330, 326], [380, 250], [415, 186], [440, 156],
    [470, 170], [520, 214], [580, 268], [640, 322], [700, 372], [760, 404], [820, 420], [960, 426],
  ],
  13, 7, 8,
).map(([x, y]) => [x, x < 160 ? 448 : y] as P);
const BAK = ruProfil([[0, 410], [140, 360], [260, 290], [360, 236], [460, 214], [560, 250], [700, 300], [830, 340], [960, 360]], 8, 8, 10);

/** Lufta følger terrenget i en viss avstand. */
const BANE: P[] = (() => {
  const pts: P[] = [];
  for (let i = 0; i <= 47; i++) {
    const x = 10 + i * 20;
    pts.push([x, Math.min(410, yPaa(PROFIL, x) - 46 - (Math.abs(x - TOPP_X) < 60 ? 16 : 0))]);
  }
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 2)];
    const b = pts[Math.min(pts.length - 1, i + 2)];
    return [p[0], (a[1] + p[1] * 2 + b[1]) / 4] as P;
  });
})();
const OPP = BANE.filter((p) => p[0] >= 150 && p[0] <= TOPP_X + 10);
const NED = BANE.filter((p) => p[0] >= TOPP_X - 10 && p[0] <= 900);

/** Kvalitativ nedbørmengde langs profilet: lite over havet, mest i losiden like under toppen, minst i dalen. */
const nedbor = (x: number) => {
  if (x < 160) return 0.32;
  if (x <= TOPP_X - 20) return 0.32 + 0.68 * Math.sin(((x - 160) / (TOPP_X - 20 - 160)) * (Math.PI / 2));
  if (x <= 640) return 1 - 0.82 * ((x - (TOPP_X - 20)) / (640 - (TOPP_X - 20)));
  return 0.18 - 0.08 * Math.min(1, (x - 640) / 200);
};

const Landskap = memo(function Landskap() {
  const fjell = flateUnder(PROFIL, 540);
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-himmel)`} data-nocheck="" />
      <path d={flateUnder(BAK, 540)} fill="#4d6275" opacity={0.5} data-nocheck="" />
      <path d={fjell} fill={`url(#${ID}-fjell)`} />
      <clipPath id={`${ID}-klipp`}>
        <path d={fjell} />
      </clipPath>
      <g clipPath={`url(#${ID}-klipp)`} data-nocheck="">
        <rect x={0} y={250} width={600} height={290} fill={`url(#${ID}-gront)`} />
        <rect x={600} y={330} width={360} height={210} fill="#a48a52" opacity={0.35} />
        <path d={`M370 0 L520 0 L520 ${232} Q 470 214 440 206 Q 400 214 370 246 Z`} fill="#eef4f8" opacity={0.9} />
      </g>
      <rect x={0} y={448} width={168} height={92} fill={`url(#${ID}-hav)`} data-nocheck="" />
      {[460, 478, 498].map((y, i) => (
        <path key={y} d={`M${6 + i * 9} ${y} q 18 -5 36 0 t 36 0 t 36 0`} stroke="#9bd2f0" strokeOpacity={0.35} strokeWidth={1.6} fill="none" data-nocheck="" />
      ))}
      <Skog pr={PROFIL} fra={176} til={300} tett={12} seed={5} h={24} />
      <Skog pr={PROFIL} fra={600} til={700} tett={20} seed={8} h={18} farge="#4b6b3a" />
      {[800, 828, 866, 900].map((x, i) => (
        <g key={x} data-nocheck="">
          <rect x={x} y={yPaa(PROFIL, x) - 12} width={16} height={11} fill={i % 2 ? "#c9a27a" : "#b4483c"} />
          <polygon points={`${x - 2},${yPaa(PROFIL, x) - 12} ${x + 8},${yPaa(PROFIL, x) - 20} ${x + 18},${yPaa(PROFIL, x) - 12}`} fill="#3a2b25" />
        </g>
      ))}
      <path d={linjeD(PROFIL)} fill="none" stroke="#0b141d" strokeOpacity={0.6} strokeWidth={2} data-nocheck="" />
    </g>
  );
});

/** Nedbørstripen nederst: søyler som viser relativ nedbørmengde langs profilet. */
function Stripe({ o }: { o: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={op(o)} aria-hidden="true">
      <rect x={8} y={STRIPE_Y - 44} width={944} height={84} rx={8} fill="#0b1520" opacity={0.82} data-nocheck="" />
      {Array.from({ length: 46 }, (_, i) => {
        const x = 20 + i * 20;
        const h = nedbor(x) * 52;
        return <rect key={i} x={x - 7} y={STRIPE_Y + 28 - h} width={14} height={h} rx={2} fill={K.regn} opacity={0.85} data-nocheck="" />;
      })}
    </g>
  );
}

type S = { vind: number; opp: number; sky: number; regn: number; ned: number; stripe: number; tT: number; tR: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#1f3346", ...extra });
const VEST = L("Vestlandet", 240, 478, { color: "#d9f99d", size: 13, badge: [210, 478] });
const OST = L("Østlandet", 850, 470, { color: "#fde68a", size: 13, badge: [880, 470] });
const HAV = L("Atlanterhavet", 84, 528, { color: "#bae6fd", size: 13, badge: [60, 520] });
const LO = L("losiden", 300, 300, { color: K.kald, weight: 800, at: [310, 360], badge: [262, 300] });
const LE = L("lesiden", 600, 300, { color: K.varm, weight: 800, at: [590, 290], badge: [640, 300] });
const BUNN = [VEST, OST, HAV];

const etiketter: Lab[][] = [
  [...BUNN, L("vestavind med fuktig luft fra havet", 210, 330, { color: K.tekst, at: [90, 400], badge: [150, 330] })],
  [...BUNN, LO, LE, L("fjellet tvinger lufta opp", 230, 200, { color: K.kald, at: [350, 260], badge: [250, 210] }), L("adiabatisk avkjøling: lufta utvider seg og blir kaldere", 480, 60, { color: K.kald, size: 13, at: [400, 160], badge: [480, 60] })],
  [
    ...BUNN, LO, LE,
    L("vanndamp kondenserer: skyer", 220, 150, { color: K.tekst, at: [320, 236], badge: [220, 160] }),
    L("mye nedbør i fjellsida mot havet", 250, 420, { color: K.regn, size: 13, at: [320, 360], badge: [210, 420] }),
    L("kondensasjonsnivå", 900, SKYBASE - 10, { color: K.dempet, size: 12, anchor: "end", at: [790, SKYBASE], badge: [910, SKYBASE - 18] }),
  ],
  [
    ...BUNN, LO, LE,
    L("lufta synker, presses sammen og varmes", 690, 190, { color: K.varmSterk, at: [560, 238], badge: [700, 200] }),
    L("regnskygge: lite nedbør", 820, 360, { color: "#fde68a", size: 13, at: [820, 400], badge: [880, 360] }),
    L("tørr og mild fønvind", 690, 228, { color: K.varm, size: 13, badge: [700, 236] }),
  ],
  [
    LO, LE,
    L("nedbørmengde langs profilet", 480, STRIPE_Y - 26, { color: K.dempet, size: 13, badge: [480, STRIPE_Y - 26] }),
    L("mest", TOPP_X - 40, STRIPE_Y - 26, { color: K.regn, size: 13, at: [TOPP_X - 40, STRIPE_Y - 22], badge: [TOPP_X - 70, STRIPE_Y - 26] }),
    L("minst", 850, STRIPE_Y - 26, { color: "#fde68a", size: 13, at: [850, STRIPE_Y + 14], badge: [880, STRIPE_Y - 26] }),
  ],
];

const def: Def<S> = {
  id: "klima-orografisk",
  tekst: {
    heading: "Orografisk nedbør: fjellet løfter lufta",
    title:
      "Konstruert tverrsnitt fra Atlanterhavet over Vestlandet og fjellet til en dal på Østlandet. Vestavind fører fuktig luft mot kysten. Fjellet tvinger lufta opp på losiden, der den utvider seg og avkjøles. Vanndamp kondenserer til skyer, og det faller mye nedbør i fjellsida mot havet. På lesiden synker lufta og varmes, og det blir regnskygge og tørr fønvind. Siste steg viser at nedbøren er størst i losiden og minst innerst i dalen. Ingen tall.",
    caption: "",
  },
  faser: ["Fuktig luft fra havet", "Lufta tvinges opp", "Skyer og nedbør", "Regnskygge og føn", "Nedbør langs profilet"],
  status: [
    "1. Vestavinden fører fuktig luft fra Atlanterhavet inn mot kysten. Lufta har tatt opp mye vanndamp over havet.",
    "2. Fjellet stenger, og lufta tvinges opp langs fjellsida. Den kommer under lavere trykk, utvider seg og avkjøles. Det kalles adiabatisk avkjøling.",
    "3. Når lufta er avkjølt til den er mettet, kondenserer vanndampen til skyer. Dråpene vokser, og det faller mye nedbør på losiden.",
    "4. På lesiden synker lufta. Den presses sammen, varmes og blir tørrere. Skyene løses opp, og dalen ligger i regnskygge, ofte med tørr fønvind.",
    "5. Nedbøren er størst i fjellsida mot havet og minst innerst i dalene bak fjellet. Slik får Vestlandet mye mer nedbør enn indre strøk på Østlandet.",
  ],
  bilder: [
    { vind: 0.4, opp: 0, sky: 0, regn: 0, ned: 0, stripe: 0, tT: 0.6, tR: 0.55 },
    { vind: 1, opp: 0, sky: 0, regn: 0, ned: 0, stripe: 0, tT: 0.6, tR: 0.65 },
    { vind: 1, opp: 1, sky: 0.25, regn: 0, ned: 0, stripe: 0, tT: 0.35, tR: 0.9 },
    { vind: 1, opp: 1, sky: 1, regn: 1, ned: 0, stripe: 0, tT: 0.25, tR: 1 },
    { vind: 1, opp: 1, sky: 1, regn: 0.7, ned: 1, stripe: 0, tT: 0.75, tR: 0.25 },
    { vind: 1, opp: 1, sky: 0.8, regn: 0.6, ned: 1, stripe: 1, tT: 0.75, tR: 0.25 },
  ],
  etiketter,
  keys: [
    { text: "luft som stiger og avkjøles", color: K.kald, kind: "line" },
    { text: "luft som synker og varmes", color: K.varmSterk, kind: "line" },
    { text: "nedbør", color: K.regn, kind: "dash" },
  ],
  notes: ["Konstruert tverrsnitt, ikke i målestokk", "Kvalitativt: ingen temperaturer, høyder eller millimeter"],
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
    const xs = [250, 300, 350, 400, 446];
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-himmel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2a3f55" />
            <stop offset="50%" stopColor="#35546f" />
            <stop offset="100%" stopColor="#5a8bb0" />
          </linearGradient>
          <linearGradient id={`${ID}-fjell`} x1="0" y1="0" x2="960" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#323f37" />
            <stop offset="45%" stopColor="#4a564e" />
            <stop offset="60%" stopColor="#6f7468" />
            <stop offset="100%" stopColor="#7a7258" />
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
        <Sol id={ID} x={880} y={74} r={26} opacity={0.35 + 0.65 * s.ned} />
        {xs.map((x, i) => (
          <Sky key={x} id={ID} x={x} y={Math.min(yPaa(PROFIL, x) - 50, SKYBASE - 8) - i * 4} s={1 - i * 0.06} opacity={Math.max(0.001, s.sky)} regn={i < 4 ? s.regn : 0} fase={sek + i * 0.3} mork={0.85} />
        ))}
        <Sky id={ID} x={170} y={250} s={0.7} opacity={Math.max(0.001, s.sky * 0.7)} regn={s.regn * 0.5} fase={sek + 0.9} mork={0.6} />
        <line x1={160} y1={SKYBASE} x2={800} y2={SKYBASE} stroke="#cbd5e1" strokeOpacity={0.35 * s.sky} strokeDasharray="6 8" strokeWidth={1.5} data-nocheck="" />
        <Pil pts={[[10, 404], [140, 404]]} farge={K.kald} w={6} opacity={s.vind} />
        <Pil pts={OPP} farge={K.kald} w={5} opacity={s.opp} />
        <Pil pts={NED} farge={K.varmSterk} w={5} opacity={s.ned} />
        <Strom pts={s.ned > 0.5 ? BANE : BANE.filter((p) => p[0] <= TOPP_X + 10)} farge="#f8fafc" fase={f} antall={7} opacity={s.vind} />
        <Stripe o={s.stripe} />
      </>
    );
  },
};

export const KlimaOrografiskFigur = lagFigur(def);
