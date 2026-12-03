/**
 * Figur 5.6 (geografi kap. 5, «Skred i Norge»): slik løsner et flakskred.
 *
 * Tverrsnitt av en snødekt fjellside på om lag 35 grader. Snødekket bygges lagvis: gammel snø, et svakt lag av løse
 * krystaller og et fast flak over. Når ny snø og snøfokk legger seg på flaket, øker belastningen. Et brudd i det
 * svake laget forplanter seg, og flaket glir ut og brekker opp. De fleste snøskred løsner i heng mellom 30 og 45
 * grader (Varsom, u.å.-c, u.å.-d; NVE, 2024b). Konstruert fjellside, ikke opplæring i ferdsel i skredterreng.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Pil, Sky } from "./klima-modell-kit";
import { K, linjeD, op, type P } from "./klima-modell-geo";

const ID = "nfsn";
const A: P = [-60, 30];
const VINKEL = (35 * Math.PI) / 180;
const LEN = 740;
const U: P = [Math.cos(VINKEL), Math.sin(VINKEL)];
const N: P = [Math.sin(VINKEL), -Math.cos(VINKEL)];
const B: P = [A[0] + U[0] * LEN, A[1] + U[1] * LEN];
/** Punkt langs bakken (andel t) løftet d enheter ut fra bakken. */
const pkt = (t: number, d: number): P => [A[0] + U[0] * LEN * t + N[0] * d, A[1] + U[1] * LEN * t + N[1] * d];
/** Lag mellom høyde d0 og d1 fra t0 til t1. */
const lag = (t0: number, t1: number, d0: number, d1: number) => linjeD([pkt(t0, d0), pkt(t1, d0), pkt(t1, d1), pkt(t0, d1)]) + " Z";

const GAMMEL = 30;
const SVAKT = 42;
const FLAK = 82;
const NY = 100;
const T0 = 0.18;
const T1 = 0.58;

const Fjell = memo(function Fjell() {
  return (
    <g aria-hidden="true">
      <path d={`M0 540 L0 ${A[1] - 10} L${A[0]} ${A[1]} L${B[0]} ${B[1]} L960 ${B[1] + 4} L960 540 Z`} fill={`url(#${ID}-berg)`} />
      <path d={lag(0, 1, 0, GAMMEL)} fill="#9fb3c8" data-nocheck="" />
      <path d={`M${B[0]} ${B[1]} L960 ${B[1] + 4} L960 ${B[1] - 18} L${pkt(1, GAMMEL)[0]} ${pkt(1, GAMMEL)[1]} Z`} fill="#9fb3c8" data-nocheck="" />
    </g>
  );
});

type S = { lagvis: number; svakt: number; ny: number; brudd: number; glid: number; vinkel: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });
const ANG = L("ca. 35°", 400, 428, { color: "#fde68a", weight: 800, at: [462, 430], badge: [400, 428] });
const fl = pkt(0.42, (SVAKT + FLAK) / 2);
const sv = pkt(0.5, (GAMMEL + SVAKT) / 2);
const gm = pkt(0.75, GAMMEL / 2);

const etiketter: Lab[][] = [
  [ANG, L("fast flak", 600, 150, { color: "#f8fafc", weight: 800, at: fl, badge: [600, 150] }), L("gammel snø", 640, 300, { color: "#cbd5e1", at: gm, badge: [640, 300] }), L("de fleste snøskred løsner mellom 30 og 45 grader", 330, 470, { color: "#fde68a", size: 13, badge: [330, 470] })],
  [ANG, L("svakt lag: løse, kantete krystaller", 640, 230, { color: "#c4b5fd", weight: 800, at: sv, badge: [640, 230] }), L("dannes ofte i kaldt, klart vær", 640, 252, { color: "#ddd6fe", size: 13, badge: [640, 252] })],
  [ANG, L("ny snø og snøfokk gir mer vekt på flaket", 560, 70, { color: "#e0f2fe", weight: 800, at: pkt(0.4, NY + 6), badge: [560, 70] })],
  [ANG, L("bruddkant", 230, 150, { color: "#fca5a5", weight: 800, at: pkt(T0, FLAK), badge: [230, 150] }), L("bruddet forplanter seg i det svake laget", 640, 230, { color: "#fca5a5", weight: 800, at: sv, badge: [640, 230] })],
  [ANG, L("flaket glir ut og brekker opp", 560, 120, { color: "#f8fafc", weight: 800, at: pkt(0.62, FLAK), badge: [560, 120] }), L("snømassene stopper der terrenget flater ut", 760, 390, { color: K.kald, size: 13, at: [B[0] + 130, B[1] - 26], badge: [760, 390] })],
];

const def: Def<S> = {
  id: "naturfare-snoskred",
  tekst: {
    heading: "Slik løsner et flakskred",
    title:
      "Tverrsnitt av en snødekt fjellside på om lag 35 grader. Snødekket består av gammel snø nederst, et tynt svakt lag av løse krystaller og et fast flak øverst. Ny snø og snøfokk gir mer vekt på flaket. Et brudd oppstår i det svake laget og forplanter seg langs skråningen, med en bruddkant øverst. Flaket glir ut, brekker opp og stopper der terrenget flater ut. De fleste snøskred løsner i heng mellom 30 og 45 grader.",
    caption: "",
  },
  faser: ["Snødekket bygges lagvis", "Svakt lag", "Mer last", "Bruddet", "Flaket glir ut"],
  status: [
    "1. Snødekket bygges opp lag for lag gjennom vinteren. Her ligger et fast flak over eldre snø i en fjellside på om lag 35 grader.",
    "2. Mellom lagene kan det finnes et svakt lag av løse, kantete krystaller som henger dårlig sammen. Slike lag dannes ofte i perioder med kaldt, klart vær.",
    "3. Ny snø, snøfokk eller regn legger mer vekt på flaket. Belastningen på det svake laget øker.",
    "4. Når belastningen blir større enn det svake laget tåler, kollapser det. Bruddet forplanter seg langs laget, og flaket får en bruddkant øverst.",
    "5. Flaket glir ut på det svake laget, brekker opp og stopper der terrenget flater ut. Også slakt terreng under en bratt fjellside kan bli tatt av skredet.",
  ],
  bilder: [
    { lagvis: 0.4, svakt: 0, ny: 0, brudd: 0, glid: 0, vinkel: 0 },
    { lagvis: 1, svakt: 0, ny: 0, brudd: 0, glid: 0, vinkel: 1 },
    { lagvis: 1, svakt: 1, ny: 0, brudd: 0, glid: 0, vinkel: 1 },
    { lagvis: 1, svakt: 0.6, ny: 1, brudd: 0, glid: 0, vinkel: 1 },
    { lagvis: 1, svakt: 0.6, ny: 1, brudd: 1, glid: 0, vinkel: 1 },
    { lagvis: 1, svakt: 0.4, ny: 1, brudd: 1, glid: 1, vinkel: 1 },
  ],
  etiketter,
  keys: [
    { text: "fast flak", color: "#f1f5f9", kind: "fill" },
    { text: "svakt lag", color: "#8b5cf6", kind: "fill" },
    { text: "brudd", color: "#ef4444", kind: "line" },
    { text: "ny snø og snøfokk", color: "#bae6fd", kind: "fill" },
  ],
  notes: ["Konstruert fjellside, ikke i målestokk", "Ikke en veiledning for ferdsel i skredterreng"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const g = Math.min(1, s.glid);
    const flytt = 250 * g * g;
    const tB = T0 + (T1 - T0) * Math.min(1, s.brudd);
    const zig: P[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = T0 + ((tB - T0) * i) / 24;
      zig.push(pkt(t, (GAMMEL + SVAKT) / 2 + (i % 2 ? 3 : -3)));
    }
    const blokker = 4;
    const fokk = (sek * 0.6) % 1;
    const P0 = pkt(0.86, 0);
    const r = 70;
    const bueD = `M${P0[0] - r} ${P0[1]} A ${r} ${r} 0 0 1 ${P0[0] - r * Math.cos(VINKEL)} ${P0[1] - r * Math.sin(VINKEL)}`;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2f4f6e" />
            <stop offset="100%" stopColor="#a9c4d8" />
          </linearGradient>
          <linearGradient id={`${ID}-berg`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5b6470" />
            <stop offset="100%" stopColor="#2f353d" />
          </linearGradient>
          <pattern id={`${ID}-krys`} width="10" height="10" patternUnits="userSpaceOnUse">
            <rect width="10" height="10" fill="#7c3aed" />
            <path d="M2 2 L5 6 L8 2 M5 6 L5 9" stroke="#ddd6fe" strokeWidth="1" fill="none" />
          </pattern>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <Fjell />
        {/* svakt lag over hele skråningen */}
        <path d={lag(0, 1, GAMMEL, SVAKT)} fill={`url(#${ID}-krys)`} opacity={op(0.55 + 0.45 * s.svakt)} stroke="#c4b5fd" strokeWidth={op(s.svakt) * 2} />
        {/* flak og ny snø utenfor det som glir */}
        <path d={lag(0, T0, SVAKT, FLAK + 16 * s.ny)} fill="#f1f5f9" opacity={op(s.lagvis)} />
        <path d={lag(T1, 1, SVAKT, FLAK + 16 * s.ny)} fill="#f1f5f9" opacity={op(s.lagvis * (1 - 0.75 * Math.min(1, s.glid)))} />
        {/* flaket som glir, delt i blokker */}
        {Array.from({ length: blokker }, (_, i) => {
          const a = T0 + ((T1 - T0) * i) / blokker;
          const b = T0 + ((T1 - T0) * (i + 1)) / blokker - g * 0.012;
          const ekstra = flytt * (1 + i * 0.08 * g);
          const løft = g * (i % 2 ? 6 : 0);
          return (
            <g key={i} transform={`translate(${U[0] * ekstra + N[0] * løft} ${U[1] * ekstra + N[1] * løft}) rotate(${g * (i % 2 ? 6 : -4)} ${pkt((a + b) / 2, FLAK)[0]} ${pkt((a + b) / 2, FLAK)[1]})`}>
              <path d={lag(a, b, SVAKT, FLAK)} fill="#f8fafc" stroke="#94a3b8" strokeWidth={1} opacity={op(s.lagvis)} />
              <path d={lag(a, b, FLAK, FLAK + 16)} fill="#bae6fd" opacity={op(s.ny)} />
            </g>
          );
        })}
        {/* snøfokk og ny snø */}
        <g opacity={op(s.ny * (1 - g))}>
          {[0, 0.2, 0.4, 0.6, 0.8].map((o, i) => {
            const t = (fokk + o) % 1;
            return <circle key={i} cx={260 + t * 360} cy={130 + t * 60 + (i % 2) * 20} r={3} fill="#f8fafc" />;
          })}
          <Pil pts={[[200, 110], [360, 150]]} farge="#e0f2fe" w={3} dash="8 6" />
        </g>
        {/* brudd */}
        <path d={linjeD(zig)} fill="none" stroke="#ef4444" strokeWidth={3} opacity={op(s.brudd * (1 - g * 0.7))} />
        <path d={linjeD([pkt(T0, SVAKT - 2), pkt(T0 + 0.006, FLAK + 18)])} stroke="#ef4444" strokeWidth={4} opacity={op(s.brudd)} />
        {/* avsetning i utløpet */}
        <path d={`M${B[0] + 20} ${B[1] + 2} Q ${B[0] + 120} ${B[1] - 44} ${B[0] + 210} ${B[1] + 2} Z`} fill="#f1f5f9" stroke="#94a3b8" opacity={op(Math.max(0, g - 0.6) * 2.5)} />
        <Pil pts={[pkt(0.5, FLAK + 30), pkt(0.75, FLAK + 30)]} farge="#f8fafc" w={4} opacity={op(g)} />
        {/* helningsvinkel */}
        <g opacity={op(s.vinkel)}>
          <line x1={P0[0] - 110} y1={P0[1]} x2={P0[0] + 10} y2={P0[1]} stroke="#fde68a" strokeWidth={2} strokeDasharray="6 5" />
          <path d={bueD} fill="none" stroke="#fde68a" strokeWidth={3} />
        </g>
        <Sky id={ID} x={300} y={46} s={0.6} regn={0} opacity={op(s.ny * (1 - g))} />
      </>
    );
  },
};

export const NaturfareSnoskredFigur = lagFigur(def);
