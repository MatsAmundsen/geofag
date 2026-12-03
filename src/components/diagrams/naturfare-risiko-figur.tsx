/**
 * Figur 5.2 (geografi kap. 5, «Risiko og sårbarhet»): samme naturfare, ulik risiko.
 *
 * Et tverrsnitt av en elvedal. Samfunn A ligger på en høy terrasse, samfunn B på den lave elvesletten. Den samme
 * flommen (naturfaren) treffer begge, men eksponering og sårbarhet er forskjellig, og dermed risikoen. Til slutt
 * viser figuren at tiltak (flomvoll, varsling, beredskap) kan senke risikoen uten at selve faren endres.
 * Bygger på UNDRRs begreper (UNDRR, 2017b, 2017f). Tenkte samfunn, ingen tall og ingen risikoberegning.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Skog, Sky } from "./klima-modell-kit";
import { K, flateUnder, op, ruProfil, type P } from "./klima-modell-geo";
import { Hus, Skilt, Varsel } from "./naturfare-kit";

const ID = "nfr";
const FLOM = 393;
const SLETTE = 410;

const TERRENG: P[] = ruProfil([[0, 288], [250, 292], [300, 300], [372, 382], [410, 430], [430, 446], [520, 446], [540, 418], [560, SLETTE], [960, SLETTE]], 4, 8, 2.5);

const HUS_A: [number, number][] = [[60, 291], [110, 290], [160, 291], [210, 292]];
const HUS_B: [number, number][] = [[600, SLETTE], [650, SLETTE], [700, SLETTE], [750, SLETTE], [800, SLETTE], [850, SLETTE], [900, SLETTE]];

const Landskap = memo(function Landskap() {
  return (
    <g aria-hidden="true">
      <path d={flateUnder(TERRENG, 540)} fill={`url(#${ID}-jord)`} />
      <path d="M0 330 L250 334 L300 342 L360 420 L400 470 L560 470 L960 450 L960 540 L0 540 Z" fill="#3b2f24" opacity={0.55} data-nocheck="" />
      <Skog pr={TERRENG} fra={250} til={300} tett={14} seed={5} h={24} />
      <Skog pr={TERRENG} fra={930} til={958} tett={14} seed={8} h={22} />
    </g>
  );
});

type S = { flom: number; ekspA: number; ekspB: number; saarb: number; risiko: number; voll: number; varselA: number; varselB: number; vB: number; rA: number; rB: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });
const A = L("samfunn A: høy terrasse", 150, 236, { color: "#d9f99d", size: 13, badge: [150, 236] });
const B = L("samfunn B: lav elveslette", 760, 470, { color: "#fde68a", size: 13, badge: [760, 470] });
const FARE = L("naturfare: flom i elven", 470, 150, { color: K.regn, weight: 800, at: [470, FLOM - 6], badge: [470, 150] });

const etiketter: Lab[][] = [
  [A, B, FARE, L("samme flom treffer hele dalen", 470, 176, { color: K.dempet, size: 13, badge: [470, 176] })],
  [A, B, FARE, L("få hus der vannet når", 150, 200, { color: K.gronn, at: [150, 262], badge: [150, 200] }), L("mange hus der vannet når", 760, 300, { color: K.varmSterk, at: [760, 372], badge: [760, 300] })],
  [
    A, B, FARE,
    L("solide hus, varsling når fram", 150, 200, { color: K.gronn, at: [254, 252], badge: [150, 200] }),
    L("lette hus, ingen varsling", 760, 300, { color: K.varmSterk, at: [760, 372], badge: [760, 300] }),
  ],
  [A, B, FARE, L("lav risiko", 150, 200, { color: K.gronn, weight: 800, size: 16, badge: [150, 200] }), L("høy risiko", 760, 300, { color: "#fca5a5", weight: 800, size: 16, badge: [760, 300] })],
  [
    A, B, FARE,
    L("flomvoll holder vannet ute", 560, 262, { color: K.teal, at: [556, 360], badge: [560, 262] }),
    L("varsling og evakueringsplan", 830, 300, { color: "#facc15", at: [905, 330], badge: [830, 300] }),
    L("faren er den samme, risikoen er lavere", 760, 210, { color: K.tekst, weight: 800, badge: [760, 210] }),
  ],
];

const def: Def<S> = {
  id: "naturfare-risiko",
  tekst: {
    heading: "Samme fare, ulik risiko",
    title:
      "Tverrsnitt av en elvedal. Samfunn A ligger på en høy terrasse til venstre, samfunn B på den lave elvesletten til høyre. Den samme flommen treffer dalen. I samfunn A ligger få hus der vannet når, husene er solide og varslingen når fram, så risikoen er lav. I samfunn B ligger mange lette hus lavt uten varsling, så risikoen er høy. Til slutt bygges en flomvoll og det innføres varsling i B. Faren er den samme, men risikoen blir lavere. Ingen tall.",
    caption: "",
  },
  faser: ["Naturfaren", "Eksponering", "Sårbarhet", "Risiko", "Tiltak"],
  status: [
    "1. Naturfaren er den samme for begge samfunnene: elven går over sine bredder og vannet stiger i hele dalen.",
    "2. Eksponering er hvem og hva som befinner seg der faren kan ramme. I samfunn B står mange hus på den lave elvesletten, i samfunn A ligger husene over flomnivået.",
    "3. Sårbarhet er forhold som gjør mennesker og verdier utsatt for skade. Lette hus, ingen varsling og lite hjelp gjør B mer sårbart enn A.",
    "4. Risiko er de mulige tapene når fare, eksponering og sårbarhet ses i sammenheng. Risikoen er høy i B og lav i A, selv om flommen er den samme.",
    "5. Tiltak kan senke risikoen uten å endre faren: en flomvoll reduserer eksponeringen, og varsling og evakueringsplaner reduserer sårbarheten.",
  ],
  bilder: [
    { flom: 0, ekspA: 0, ekspB: 0, saarb: 0, risiko: 0, voll: 0, varselA: 0, varselB: 0, vB: 0, rA: 0.05, rB: 0.05 },
    { flom: 1, ekspA: 0, ekspB: 0, saarb: 0, risiko: 0, voll: 0, varselA: 0, varselB: 0, vB: 1, rA: 0.05, rB: 0.05 },
    { flom: 1, ekspA: 1, ekspB: 1, saarb: 0, risiko: 0, voll: 0, varselA: 0, varselB: 0, vB: 1, rA: 0.15, rB: 0.5 },
    { flom: 1, ekspA: 0, ekspB: 0, saarb: 1, risiko: 0, voll: 0, varselA: 1, varselB: 0, vB: 1, rA: 0.15, rB: 0.7 },
    { flom: 1, ekspA: 0, ekspB: 0, saarb: 1, risiko: 1, voll: 0, varselA: 1, varselB: 0, vB: 1, rA: 0.15, rB: 0.95 },
    { flom: 1, ekspA: 0, ekspB: 0, saarb: 0, risiko: 0, voll: 1, varselA: 1, varselB: 1, vB: 0, rA: 0.15, rB: 0.4 },
  ],
  etiketter,
  keys: [
    { text: "flomvann (naturfaren)", color: K.regn, kind: "fill" },
    { text: "eksponert hus", color: K.varmSterk, kind: "dash" },
    { text: "varsling", color: "#facc15", kind: "fill" },
    { text: "flomvoll (tiltak)", color: K.teal, kind: "fill" },
  ],
  notes: ["Tenkte samfunn, ikke i målestokk", "Ingen tall: figuren er ikke en risikoberegning"],
  viewBox: "0 0 960 540",
  under: (s) => (
    <Maalere
      rader={[
        { navn: "Risiko, samfunn A", verdi: s.rA, farge: "linear-gradient(90deg,#7bd88f,#facc15,#ef4444)", tekst: s.rA > 0.1 ? "lav" : "–" },
        { navn: "Risiko, samfunn B", verdi: s.rB, farge: "linear-gradient(90deg,#7bd88f,#facc15,#ef4444)", tekst: s.rB > 0.8 ? "høy" : s.rB > 0.45 ? "økende" : s.rB > 0.3 ? "lavere etter tiltak" : "–" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const bolge = Math.sin(sek * 1.6) * 2;
    const vann = FLOM + (1 - s.flom) * 52 + bolge * s.flom;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2c4a66" />
            <stop offset="100%" stopColor="#6d8fa8" />
          </linearGradient>
          <linearGradient id={`${ID}-jord`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5d7a43" />
            <stop offset="18%" stopColor="#4a5a34" />
            <stop offset="100%" stopColor="#2e2a20" />
          </linearGradient>
          <linearGradient id={`${ID}-vann`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f8fbf" />
            <stop offset="100%" stopColor="#1d4566" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <Sky id={ID} x={300} y={70} s={0.8} regn={s.flom} fase={sek} mork={0.6} />
        <Sky id={ID} x={640} y={60} s={0.9} regn={s.flom} fase={sek + 0.4} mork={0.6} />
        {/* elven: vannflate fra venstre skråning og over sletten */}
        <rect x={360} y={vann} width={190} height={540 - vann} fill={`url(#${ID}-vann)`} data-nocheck="" />
        <Landskap />
        {/* flomvoll */}
        <path d={`M532 ${SLETTE + 2} L546 ${FLOM - 18} L566 ${FLOM - 18} L580 ${SLETTE + 2} Z`} fill="#6b8f71" stroke={K.teal} strokeWidth={3} opacity={op(s.voll)} />
        {HUS_A.map(([x, y], i) => (
          <Hus key={i} x={x} y={y} farge="#d6b48a" ring={s.ekspA > 0.05 ? K.gronn : undefined} />
        ))}
        {HUS_B.map(([x, y], i) => (
          <Hus key={i} x={x} y={y} w={24} farge="#cbbfa6" tak="#7a5a48" svak={s.saarb + s.risiko > 0.5 && s.voll < 0.5} ring={s.ekspB > 0.05 ? K.varmSterk : undefined} />
        ))}
        {/* flomvann over sletten (mellom husene) */}
        <rect x={545} y={vann} width={415} height={Math.max(0, SLETTE + 2 - vann)} fill="#3b7bb0" opacity={op(0.66 * s.vB)} data-nocheck="" />
        {/* rødt skjær over B ved høy risiko */}
        <rect x={580} y={250} width={370} height={170} rx={20} fill="#ef4444" opacity={op(0.18 * s.risiko)} data-nocheck="" />
        <rect x={20} y={230} width={240} height={80} rx={20} fill="#22c55e" opacity={op(0.14 * s.risiko)} data-nocheck="" />
        <Varsel x={254} y={292} opacity={s.varselA} />
        <Varsel x={905} y={SLETTE} opacity={s.varselB} />
        <Skilt x={30} y={262} tekst="A" farge="#d9f99d" />
        <Skilt x={590} y={360} tekst="B" farge="#fde68a" />
        <Pil pts={[[470, 446], [470, FLOM + 8]]} farge={K.regn} w={3} opacity={op(s.flom * (1 - s.voll * 0.5))} />
      </>
    );
  },
};

export const NaturfareRisikoFigur = lagFigur(def);
