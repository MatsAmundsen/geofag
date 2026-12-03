/**
 * Figur 4.1 (geografi kap. 4, «Trykk, vind og nedbør»): hvordan lavtrykk og høytrykk dannes.
 *
 * Et forenklet tverrsnitt med varm bakke til venstre og kald bakke til høyre (termisk lavtrykk og høytrykk).
 * Over den varme bakken stiger lufta, trykket ved bakken synker (L), lufta avkjøles, vanndamp kondenserer til
 * skyer og nedbør kan falle. Over den kalde bakken synker lufta, presses sammen og varmes, skyene løses opp
 * og trykket ved bakken stiger (H). Langs bakken blåser vinden fra høytrykket mot lavtrykket, og høyt oppe går
 * lufta motsatt vei. Siste steg viser systemene sett ovenfra: på nordlig halvkule virvler vinden inn mot
 * lavtrykket mot klokka og ut fra høytrykket med klokka (kapitteltekst: UCAR, u.å.-a, u.å.-b; Dannevig et al., u.å.).
 * Kvalitativt, uten trykkverdier, temperaturer eller vindstyrke.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Sky, Sol, Strom } from "./klima-modell-kit";
import { K, bue, op, type P } from "./klima-modell-geo";

const ID = "ktr";
const BAKKE = 440;
const XL = 250;
const XH = 710;
const SKYBASE = 210;
/** Fargekode: stigende luft er rød, synkende luft er blå (også i etiketter og tegnforklaring). */
const STIGER = "#ff4d4d";
const STIGER_TEKST = "#ffa8a8";
const SYNKER = "#4da3ff";
const SYNKER_TEKST = "#a9d0ff";

/** Fast bakgrunn: himmel, varm bakke til venstre og kald, snødekt bakke til høyre. */
const Landskap = memo(function Landskap() {
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-himmel)`} data-nocheck="" />
      <rect x={0} y={BAKKE} width={480} height={100} fill={`url(#${ID}-varm)`} />
      <rect x={480} y={BAKKE} width={480} height={100} fill={`url(#${ID}-kald)`} />
      {[60, 130, 330, 400].map((x, i) => (
        <path key={x} d={`M${x - 26} ${BAKKE + 1} Q ${x} ${BAKKE - 14 - (i % 2) * 6} ${x + 26} ${BAKKE + 1} Z`} fill="#8a6a3e" data-nocheck="" />
      ))}
      {[540, 610, 800, 880].map((x, i) => (
        <path key={x} d={`M${x - 30} ${BAKKE + 1} Q ${x} ${BAKKE - 10 - (i % 2) * 5} ${x + 30} ${BAKKE + 1} Z`} fill="#e8f1f7" data-nocheck="" />
      ))}
      <line x1={0} y1={BAKKE} x2={960} y2={BAKKE} stroke="#0b141d" strokeOpacity={0.5} strokeWidth={2} data-nocheck="" />
    </g>
  );
});

function Trykk({ x, y, kind, o }: { x: number; y: number; kind: "H" | "L"; o: number }) {
  if (o <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(o)}>
      <circle cx={x} cy={y} r={22} fill={kind === "H" ? "#1e3a5f" : "#5f1e2a"} stroke={kind === "H" ? "#93c5fd" : "#fca5a5"} strokeWidth={3} />
      <text x={x} y={y + 10} textAnchor="middle" fontSize={28} fontWeight={800} fill={kind === "H" ? "#dbeafe" : "#fee2e2"} data-nocheck="">
        {kind}
      </text>
    </g>
  );
}

/** Varmeflimmer over den varme bakken. */
function Flimmer({ o, sek }: { o: number; sek: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={op(o)} aria-hidden="true" data-nocheck="">
      {[90, 170, 330, 410].map((x, i) => {
        const dy = ((sek * 18 + i * 9) % 30) - 15;
        return <path key={x} d={`M${x} ${BAKKE - 8 + dy * 0.2} q 6 -10 0 -20 q -6 -10 0 -20`} stroke="#ffb27a" strokeOpacity={0.55} strokeWidth={2.2} fill="none" />;
      })}
    </g>
  );
}

/** Regnstriper fra skya til bakken. */
function Regn({ o, sek }: { o: number; sek: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={op(o)} aria-hidden="true" data-nocheck="">
      {Array.from({ length: 16 }, (_, i) => {
        const x = XL - 105 + i * 14;
        const off = ((sek * 160 + i * 37) % 60) - 30;
        return <line key={i} x1={x} y1={SKYBASE + 40 + off} x2={x - 12} y2={SKYBASE + 80 + off} stroke={K.regn} strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />;
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const x = XL - 100 + i * 14;
        const off = ((sek * 160 + i * 23) % 60) - 30;
        return <line key={`b${i}`} x1={x} y1={SKYBASE + 130 + off} x2={x - 12} y2={SKYBASE + 170 + off} stroke={K.regn} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />;
      })}
    </g>
  );
}

/** Sett ovenfra: isobarer og virvlende vind rundt L (inn, mot klokka) og H (ut, med klokka). Nordlig halvkule. */
function spiral(cx: number, cy: number, r0: number, th0: number, inn: boolean): P[] {
  const pts: P[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = (i / 14) * 0.95;
    const r = inn ? r0 - t * 42 : r0 + t * 42;
    const th = inn ? th0 + t : th0 - t;
    pts.push([cx + r * Math.cos(th), cy - r * Math.sin(th)]);
  }
  return pts;
}
const PLAN_L: P = [250, 290];
const PLAN_H: P = [710, 290];
const SPIRAL_L = [0, 1, 2, 3].map((k) => spiral(PLAN_L[0], PLAN_L[1], 150, (k * Math.PI) / 2 + 0.3, true));
const SPIRAL_H = [0, 1, 2, 3].map((k) => spiral(PLAN_H[0], PLAN_H[1], 60, (k * Math.PI) / 2 + 0.3, false));

function Ovenfra({ o, f }: { o: number; f: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={op(o)} aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill="#0d1a26" opacity={0.92} data-nocheck="" />
      {/* kompass */}
      <g data-nocheck="">
        <line x1={480} y1={150} x2={480} y2={96} stroke="#cbd5e1" strokeWidth={2} />
        <polygon points="480,88 474,102 486,102" fill="#cbd5e1" />
        <text x={480} y={80} textAnchor="middle" fontSize={16} fontWeight={700} fill="#cbd5e1">N</text>
      </g>
      {[50, 95, 140, 185].map((r) => (
        <g key={r} data-nocheck="">
          <ellipse cx={PLAN_L[0]} cy={PLAN_L[1]} rx={r * 1.08} ry={r * 0.92} fill="none" stroke="#fca5a5" strokeOpacity={0.45} strokeWidth={1.8} />
          <ellipse cx={PLAN_H[0]} cy={PLAN_H[1]} rx={r * 1.05} ry={r * 0.9} fill="none" stroke="#93c5fd" strokeOpacity={0.45} strokeWidth={1.8} />
        </g>
      ))}
      {SPIRAL_L.map((pts, i) => (
        <g key={`l${i}`}>
          <Pil pts={pts} farge="#fca5a5" w={5} />
          <Strom pts={pts} farge="#f8fafc" fase={(f * 1.5 + i * 0.25) % 1} antall={2} r={3.5} />
        </g>
      ))}
      {SPIRAL_H.map((pts, i) => (
        <g key={`h${i}`}>
          <Pil pts={pts} farge="#93c5fd" w={5} />
          <Strom pts={pts} farge="#f8fafc" fase={(f * 1.5 + i * 0.25) % 1} antall={2} r={3.5} />
        </g>
      ))}
      <Trykk x={PLAN_L[0]} y={PLAN_L[1]} kind="L" o={1} />
      <Trykk x={PLAN_H[0]} y={PLAN_H[1]} kind="H" o={1} />
    </g>
  );
}

type S = { sol: number; varm: number; opp: number; lav: number; sky: number; regn: number; ned: number; hoy: number; vind: number; plan: number; pL: number; pH: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });

const VARM = L("varm bakke", XL, BAKKE + 34, { color: "#ffcf9e", size: 13, badge: [XL - 90, BAKKE + 30] });
const KALD = L("kald bakke", XH, BAKKE + 34, { color: "#dbeafe", size: 13, badge: [XH + 90, BAKKE + 30] });
const LAVT = L("lavtrykk", XL + 70, BAKKE + 78, { color: "#fecaca", weight: 800, at: [XL + 24, BAKKE + 70], badge: [XL + 70, BAKKE + 72] });
const HOYT = L("høytrykk", XH + 70, BAKKE + 78, { color: "#bfdbfe", weight: 800, at: [XH + 24, BAKKE + 70], badge: [XH + 70, BAKKE + 72] });

const etiketter: Lab[][] = [
  [VARM, KALD, L("sola varmer bakken, bakken varmer lufta", 210, 80, { color: K.sol, anchor: "start", at: [XL + 40, BAKKE - 40], badge: [XL + 160, 80] })],
  [VARM, KALD, LAVT, L("varm luft utvider seg og stiger", XL + 150, 300, { color: STIGER_TEKST, at: [XL + 40, 320], badge: [XL + 150, 300] }), L("lavere trykk ved bakken", XL, 410, { color: "#fecaca", size: 13, badge: [XL + 110, 410] })],
  [
    VARM, KALD, LAVT,
    L("lufta avkjøles når den stiger", XL + 165, 270, { color: STIGER_TEKST, at: [XL + 40, 260], badge: [XL + 165, 270] }),
    L("vanndamp kondenserer: skyer", XL + 150, 40, { color: K.tekst, at: [XL + 40, 92], badge: [XL + 150, 40] }),
    L("nedbør", XL - 150, 330, { color: K.regn, at: [XL - 100, 330], badge: [XL - 150, 320] }),
  ],
  [
    VARM, KALD, LAVT, HOYT,
    L("lufta synker, presses sammen og varmes", XH, 90, { color: SYNKER_TEKST, at: [XH, 170], badge: [XH - 130, 90] }),
    L("skyene løses opp: tørt og klart", XH + 30, 340, { color: K.tekst, size: 13, at: [XH + 10, 300], badge: [XH + 150, 340] }),
  ],
  [
    VARM, KALD, LAVT, HOYT,
    L("vind langs bakken: fra høytrykk mot lavtrykk", 480, 400, { color: K.teal, at: [480, 420], badge: [480, 398] }),
    L("høyt oppe går lufta motsatt vei", 480, 70, { color: K.dempet, size: 13, at: [480, 112], badge: [480, 70] }),
  ],
  [
    L("sett ovenfra, nordlig halvkule", 480, 40, { color: K.dempet, size: 13, badge: [480, 40] }),
    L("inn mot lavtrykket, mot klokka", PLAN_L[0], 505, { color: "#fecaca", badge: [PLAN_L[0], 505] }),
    L("ut fra høytrykket, med klokka", PLAN_H[0], 505, { color: "#bfdbfe", badge: [PLAN_H[0], 505] }),
  ],
];

const def: Def<S> = {
  id: "klima-trykk",
  tekst: {
    heading: "Slik dannes lavtrykk og høytrykk",
    title:
      "Tverrsnitt med varm bakke til venstre og kald bakke til høyre. Over den varme bakken stiger lufta, trykket ved bakken synker og det blir lavtrykk. Lufta avkjøles, vanndamp kondenserer til skyer og det kan komme nedbør. Over den kalde bakken synker lufta, presses sammen og varmes, skyene løses opp og det blir høytrykk. Vinden blåser langs bakken fra høytrykket mot lavtrykket. Siste steg viser systemene ovenfra: vinden virvler inn mot lavtrykket mot klokka og ut fra høytrykket med klokka. Ingen tall.",
    caption: "",
  },
  faser: ["Ulik oppvarming", "Lufta stiger", "Skyer og nedbør", "Lufta synker", "Vind fra H mot L", "Sett ovenfra"],
  status: [
    "1. Sola varmer bakken til venstre mer enn bakken til høyre. Bakken varmer lufta nærmest seg, så lufta over den varme bakken blir varmere og lettere enn lufta rundt.",
    "2. Den varme lufta utvider seg og stiger. Da blir det mindre luft over bakken, og lufttrykket ved bakken synker. Det dannes et lavtrykk (L).",
    "3. Lufta som stiger, kommer under lavere trykk, utvider seg og avkjøles. Når den blir mettet, kondenserer vanndampen til skyer, og det kan komme nedbør. Lavtrykk gir ofte skyer og regn.",
    "4. Over den kalde bakken synker lufta. Den presses sammen og varmes, og skyene løses opp. Det samles mer luft over bakken, og det blir høytrykk (H) med tørt og klart vær.",
    "5. Langs bakken strømmer lufta fra høytrykket mot lavtrykket. Det er vind. Høyt oppe går lufta motsatt vei, slik at sirkulasjonen henger sammen.",
    "6. Sett ovenfra avbøyer jordrotasjonen vinden. På nordlig halvkule virvler vinden inn mot et lavtrykk mot klokka og ut fra et høytrykk med klokka.",
  ],
  bilder: [
    { sol: 1, varm: 0.3, opp: 0, lav: 0, sky: 0, regn: 0, ned: 0, hoy: 0, vind: 0, plan: 0, pL: 0.5, pH: 0.5 },
    { sol: 1, varm: 1, opp: 0, lav: 0, sky: 0, regn: 0, ned: 0, hoy: 0, vind: 0, plan: 0, pL: 0.5, pH: 0.5 },
    { sol: 1, varm: 1, opp: 1, lav: 1, sky: 0, regn: 0, ned: 0, hoy: 0, vind: 0, plan: 0, pL: 0.25, pH: 0.5 },
    { sol: 0.7, varm: 0.8, opp: 1, lav: 1, sky: 1, regn: 1, ned: 0, hoy: 0, vind: 0, plan: 0, pL: 0.2, pH: 0.5 },
    { sol: 0.7, varm: 0.8, opp: 1, lav: 1, sky: 1, regn: 0.8, ned: 1, hoy: 1, vind: 0, plan: 0, pL: 0.2, pH: 0.85 },
    { sol: 0.7, varm: 0.8, opp: 1, lav: 1, sky: 1, regn: 0.8, ned: 1, hoy: 1, vind: 1, plan: 0, pL: 0.2, pH: 0.85 },
    { sol: 0.7, varm: 0.8, opp: 1, lav: 1, sky: 1, regn: 0.8, ned: 1, hoy: 1, vind: 1, plan: 1, pL: 0.2, pH: 0.85 },
  ],
  etiketter,
  keys: [
    { text: "luft som stiger og avkjøles", color: STIGER, kind: "line" },
    { text: "luft som synker og varmes", color: SYNKER, kind: "line" },
    { text: "vind fra H mot L", color: K.teal, kind: "line" },
  ],
  notes: ["Forenklet tverrsnitt, ikke i målestokk", "Kvalitativt: ingen trykkverdier, temperaturer eller vindstyrke"],
  viewBox: "0 0 960 540",
  under: (s, fase) => (
    <Maalere
      rader={[
        { navn: "Lufttrykk ved bakken, venstre", verdi: s.pL, farge: "#fca5a5", tekst: fase < 2 ? "likt" : "lavere: lavtrykk" },
        { navn: "Lufttrykk ved bakken, høyre", verdi: s.pH, farge: "#93c5fd", tekst: fase < 4 ? "likt" : "høyere: høytrykk" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const f = (sek * 0.07) % 1;
    const OPP: P[][] = [-60, 0, 60].map((dx) => [[XL + dx * 0.6, BAKKE - 16], [XL + dx, SKYBASE + 40]]);
    const NED: P[][] = [-70, 0, 70].map((dx) => [[XH + dx, 150], [XH + dx * 0.55, BAKKE - 22]]);
    const BAKKEVIND: P[] = [[XH - 70, BAKKE - 22], [XL + 90, BAKKE - 22]];
    const HOYDEVIND: P[] = bue([XL + 70, 128], [480, 96], [XH - 70, 128], 16);
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-himmel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#35546f" />
            <stop offset="50%" stopColor="#2a4058" />
            <stop offset="100%" stopColor="#1e2f44" />
          </linearGradient>
          <linearGradient id={`${ID}-varm`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b9773d" />
            <stop offset="100%" stopColor="#5e3c1f" />
          </linearGradient>
          <linearGradient id={`${ID}-kald`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cfe0ea" />
            <stop offset="100%" stopColor="#6d8798" />
          </linearGradient>
        </KlimaDefs>
        <Landskap />
        <Sol id={ID} x={110} y={74} r={30} opacity={0.3 + 0.7 * s.sol} />
        <g opacity={op(s.sol * 0.8)}>
          {[150, 250, 350].map((x) => (
            <Pil key={x} pts={[[x - 40, 120], [x, BAKKE - 40]]} farge={K.sol} w={3} kant={false} />
          ))}
        </g>
        <rect x={0} y={BAKKE - 6} width={480} height={8} fill="#ff7a45" opacity={op(0.75 * s.varm)} data-nocheck="" />
        <Flimmer o={s.varm} sek={sek} />
        {/* lavtrykk: stigende luft */}
        <g opacity={op(s.opp)}>
          {OPP.map((pts, i) => (
            <g key={i}>
              <Pil pts={pts} farge={STIGER} w={5} />
              <Strom pts={pts} farge="#f8fafc" fase={(f + i * 0.33) % 1} antall={3} r={4} />
            </g>
          ))}
        </g>
        <Sky id={ID} x={XL} y={SKYBASE - 20} s={1.35} opacity={Math.max(0.001, s.sky)} mork={0.9} />
        <Sky id={ID} x={XL + 10} y={SKYBASE - 80} s={1.05} opacity={Math.max(0.001, s.sky * 0.95)} />
        <Regn o={s.regn} sek={sek} />
        <line x1={XL - 140} y1={SKYBASE + 12} x2={XL + 140} y2={SKYBASE + 12} stroke="#cbd5e1" strokeOpacity={0.4 * s.sky} strokeDasharray="6 8" strokeWidth={1.5} data-nocheck="" />
        {/* høytrykk: synkende luft */}
        <g opacity={op(s.ned)}>
          {NED.map((pts, i) => (
            <g key={i}>
              <Pil pts={pts} farge={SYNKER} w={5} />
              <Strom pts={pts} farge="#f8fafc" fase={(f + i * 0.33) % 1} antall={3} r={4} />
            </g>
          ))}
        </g>
        {/* vind */}
        <g opacity={op(s.vind)}>
          <Pil pts={BAKKEVIND} farge={K.teal} w={7} />
          <Strom pts={BAKKEVIND} farge="#f8fafc" fase={f} antall={4} r={4} />
          <Pil pts={HOYDEVIND} farge={K.dempet} w={4} dash="10 7" />
        </g>
        <Trykk x={XL} y={BAKKE + 62} kind="L" o={s.lav} />
        <Trykk x={XH} y={BAKKE + 62} kind="H" o={s.hoy} />
        <Ovenfra o={s.plan} f={f} />
      </>
    );
  },
};

export const KlimaTrykkFigur = lagFigur(def);
