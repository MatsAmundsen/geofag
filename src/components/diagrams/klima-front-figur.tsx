/**
 * Figur 4.10 (geografi kap. 4, «Frontnedbør»): nedbør ved en varmfront og en kaldfront.
 *
 * Et forenklet tverrsnitt gjennom et lavtrykk ved polarfronten, med vest til venstre og øst til høyre. Et lite
 * kartinnfelt viser lavtrykket med frontsymboler og hvor snittet går. Ved varmfronten glir varm luft opp over kald
 * luft langs en slak frontflate, og det dannes lagdelte skyer med langvarig, jevnt regn over et stort område.
 * Ved kaldfronten presser kald luft seg under den varme langs en bratt frontflate, den varme lufta løftes raskt,
 * og det dannes bygeskyer (cumulonimbus) med kraftige, kortvarige byger. Systemet trekker østover
 * (kapitteltekst: Bjørndalen & Sivle, 2024; Dannevig et al., u.å.; Met Office, u.å.).
 * Kvalitativt og overdrevet i høyden: virkelige frontflater er mye slakere enn tegnet.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Pil, Sky, Strom } from "./klima-modell-kit";
import { K, bue, langsPkt, linjeD, op, type P } from "./klima-modell-geo";

const ID = "kfr";
const BAKKE = 440;
const KF_X = 300;
const VF_X = 620;
const ROD = "#ef4444";
const BLA = "#3b82f6";

/** Kaldfrontflaten: bratt, lener seg bakover over den kalde lufta. */
const KF_FLATE: P[] = bue([KF_X, BAKKE], [KF_X - 40, 300], [120, 112], 16);
/** Varmfrontflaten: slak, stiger mot øst over den kalde lufta foran fronten. */
const vfY = (x: number) => BAKKE - (x - VF_X) * (190 / 340);
const VF_FLATE: P[] = [[VF_X, BAKKE], [960, vfY(960)]];

const KALD_BAK = `M0 ${BAKKE} L${KF_X} ${BAKKE} ${KF_FLATE.slice(1).map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")} L0 112 Z`;
const KALD_FORAN = `M${VF_X} ${BAKKE} L960 ${BAKKE} L960 ${vfY(960).toFixed(1)} Z`;

/** Lagdelte skyer langs varmfrontflaten: tykke nær fronten, tynne og høye langt foran. */
const VF_SKY = (() => {
  const topp: P[] = [];
  const bunn: P[] = [];
  for (let x = VF_X + 14; x <= 956; x += 12) {
    const t = (x - VF_X) / (960 - VF_X);
    const y = vfY(x) - 8;
    bunn.push([x, y]);
    topp.push([x, y - (130 - 100 * t)]);
  }
  return `${linjeD(bunn)} L${topp.reverse().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`;
})();

/** Ambolten på toppen av bygeskya. */
const AMBOLT = "M232 132 Q 300 104 430 112 Q 452 118 430 128 Q 360 134 300 150 Q 262 150 232 132 Z";

/** Kartinnfelt: lavtrykk med varmfront og kaldfront, og snittlinja. */
const INN = { x: 440, y: 14, w: 210, h: 150 };
const L_PKT: P = [INN.x + 84, INN.y + 44];
const VF_KART: P[] = bue(L_PKT, [INN.x + 150, INN.y + 50], [INN.x + 186, INN.y + 112], 12);
const KF_KART: P[] = bue(L_PKT, [INN.x + 70, INN.y + 90], [INN.x + 34, INN.y + 132], 12);
function symboler(pts: P[], kind: "varm" | "kald"): string[] {
  const ut: string[] = [];
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const p = langsPkt(pts, t);
    const q = langsPkt(pts, Math.min(1, t + 0.04));
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const l = Math.hypot(dx, dy) || 1;
    const ux = dx / l;
    const uy = dy / l;
    // normalen peker mot den kalde lufta (fronten beveger seg den veien): høyre side av linja for begge kurvene
    const nx = kind === "varm" ? -uy : uy;
    const ny = kind === "varm" ? ux : -ux;
    if (kind === "varm") ut.push(`M${(p[0] - ux * 6).toFixed(1)} ${(p[1] - uy * 6).toFixed(1)} A 6 6 0 0 ${kind === "varm" ? 1 : 0} ${(p[0] + ux * 6).toFixed(1)} ${(p[1] + uy * 6).toFixed(1)} Z`);
    else ut.push(`M${(p[0] - ux * 6).toFixed(1)} ${(p[1] - uy * 6).toFixed(1)} L${(p[0] + nx * 9).toFixed(1)} ${(p[1] + ny * 9).toFixed(1)} L${(p[0] + ux * 6).toFixed(1)} ${(p[1] + uy * 6).toFixed(1)} Z`);
  }
  return ut;
}
const VF_SYM = symboler(VF_KART, "varm");
const KF_SYM = symboler(KF_KART, "kald");

const Kart = memo(function Kart() {
  return (
    <g aria-hidden="true">
      <rect x={INN.x} y={INN.y} width={INN.w} height={INN.h} rx={8} fill="#0b1520" opacity={0.88} stroke="#475569" />
      <path d={`${linjeD(VF_KART)} L${INN.x + 34} ${INN.y + 132} ${KF_KART.slice().reverse().map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(" ")} Z`} fill="#f4a259" opacity={0.25} data-nocheck="" />
      <path d={linjeD(VF_KART)} stroke={ROD} strokeWidth={3} fill="none" />
      {VF_SYM.map((d, i) => <path key={i} d={d} fill={ROD} data-nocheck="" />)}
      <path d={linjeD(KF_KART)} stroke={BLA} strokeWidth={3} fill="none" />
      {KF_SYM.map((d, i) => <path key={i} d={d} fill={BLA} data-nocheck="" />)}
      <text x={L_PKT[0]} y={L_PKT[1] + 2} textAnchor="middle" fontSize={20} fontWeight={800} fill="#fecaca" data-nocheck="">L</text>
      <line x1={INN.x + 14} y1={INN.y + 112} x2={INN.x + INN.w - 10} y2={INN.y + 112} stroke="#f8fafc" strokeWidth={1.6} strokeDasharray="5 4" data-nocheck="" />
    </g>
  );
});

const Landskap = memo(function Landskap() {
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-himmel)`} data-nocheck="" />
      <rect x={0} y={0} width={960} height={BAKKE} fill="#f4a259" opacity={0.1} data-nocheck="" />
      <path d={KALD_BAK} fill="#60a5fa" opacity={0.28} />
      <path d={KALD_FORAN} fill="#60a5fa" opacity={0.28} />
      <path d={linjeD(KF_FLATE)} stroke={BLA} strokeWidth={3} fill="none" data-nocheck="" />
      <path d={linjeD(VF_FLATE)} stroke={ROD} strokeWidth={3} fill="none" data-nocheck="" />
      <rect x={0} y={BAKKE} width={960} height={100} fill={`url(#${ID}-bakke)`} />
      <line x1={0} y1={BAKKE} x2={960} y2={BAKKE} stroke="#0b141d" strokeOpacity={0.5} strokeWidth={2} data-nocheck="" />
      {/* frontsymboler ved bakken */}
      <polygon points={`${KF_X - 9},${BAKKE} ${KF_X + 9},${BAKKE} ${KF_X},${BAKKE - 14}`} fill={BLA} data-nocheck="" />
      <path d={`M${VF_X - 9} ${BAKKE} A 9 9 0 0 1 ${VF_X + 9} ${BAKKE} Z`} fill={ROD} data-nocheck="" />
    </g>
  );
});

function Regn({ fra, til, topp, o, sek, tett, fart }: { fra: number; til: number; topp: (x: number) => number; o: number; sek: number; tett: number; fart: number }) {
  if (o <= 0.01) return null;
  const n = Math.round((til - fra) / tett);
  return (
    <g opacity={op(o)} aria-hidden="true" data-nocheck="">
      {Array.from({ length: n }, (_, i) => {
        const x = fra + i * tett;
        const y0 = topp(x);
        const span = BAKKE - y0;
        return [0, 0.5].map((k) => {
          const off = ((sek * fart + i * 31 + k * span) % span);
          return <line key={`${i}-${k}`} x1={x} y1={y0 + off} x2={x - 6} y2={Math.min(BAKKE, y0 + off + 18)} stroke={K.regn} strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />;
        });
      })}
    </g>
  );
}

type S = { luft: number; vfOpp: number; vfSky: number; vfRegn: number; kfOpp: number; kfSky: number; kfRegn: number; trekk: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#1d2f42", ...extra });
const KALD1 = L("kald luft", 90, 400, { color: "#bfdbfe", badge: [70, 400] });
const VARM = L("varm luft", 470, 330, { color: "#fed7aa", badge: [470, 330] });
const KALD2 = L("kald luft", 880, 420, { color: "#bfdbfe", badge: [900, 420] });
const KART = L("kart: snittet går langs den stiplede linja", INN.x + INN.w / 2, INN.y + INN.h + 18, { color: K.dempet, size: 12, weight: 600, badge: [INN.x + INN.w / 2, INN.y + INN.h + 16] });
const VFN = L("varmfront", VF_X, BAKKE + 30, { color: "#fecaca", weight: 800, at: [VF_X, BAKKE - 4], badge: [VF_X, BAKKE + 30] });
const KFN = L("kaldfront", KF_X, BAKKE + 30, { color: "#bfdbfe", weight: 800, at: [KF_X, BAKKE - 4], badge: [KF_X, BAKKE + 30] });

const etiketter: Lab[][] = [
  [KALD1, VARM, KALD2, KART, L("polarfronten: grensen mellom kald og varm luft", 480, 520, { color: K.tekst, size: 13, badge: [480, 520] })],
  [KALD1, VARM, KALD2, KART, VFN, L("varm luft glir opp over den kalde", 800, 200, { color: K.varm, at: [770, 320], badge: [820, 196] }), L("slak frontflate", 800, 404, { color: "#fecaca", size: 13, at: [790, 345], badge: [790, 404] })],
  [KALD1, VARM, KALD2, KART, VFN, L("lagdelte skyer", 860, 196, { color: K.tekst, size: 13, at: [840, 250], badge: [880, 196] }), L("langvarig, jevnt regn over et stort område", 730, 500, { color: K.regn, size: 13, at: [730, BAKKE - 6], badge: [730, 500] })],
  [KALD1, VARM, KALD2, VFN, KFN, L("kald luft presser seg under den varme", 150, 250, { color: "#bfdbfe", size: 13, at: [200, 380], badge: [140, 250] }), L("bratt frontflate", 180, 330, { color: "#bfdbfe", size: 13, at: [262, 330], badge: [180, 340] }), L("varm luft løftes raskt", 440, 250, { color: K.varm, size: 13, at: [350, 260], badge: [440, 250] })],
  [
    KALD1, KALD2, VFN, KFN,
    L("bygesky (cumulonimbus)", 470, 96, { color: K.tekst, size: 13, at: [400, 118], badge: [470, 96] }),
    L("kraftige, kortvarige byger", 330, 500, { color: K.regn, size: 13, at: [320, BAKKE - 6], badge: [330, 500] }),
    L("klarere og kaldere bak fronten", 110, 170, { color: K.dempet, size: 13, badge: [110, 170] }),
    L("systemet trekker østover", 800, 40, { color: K.tekst, size: 13, at: [880, 62], badge: [800, 40] }),
  ],
];

const def: Def<S> = {
  id: "klima-front",
  tekst: {
    heading: "Frontnedbør ved varmfront og kaldfront",
    title:
      "Forenklet tverrsnitt gjennom et lavtrykk ved polarfronten, med vest til venstre og øst til høyre, og et lite kart med frontsymbolene. Ved varmfronten til høyre glir varm luft opp over kald luft langs en slak frontflate. Det dannes lagdelte skyer, og det kommer langvarig, jevnt regn over et stort område. Ved kaldfronten til venstre presser kald luft seg under den varme langs en bratt frontflate. Den varme lufta løftes raskt, og det dannes bygeskyer med kraftige, kortvarige byger. Systemet trekker østover.",
    caption: "",
  },
  faser: ["Polarfronten", "Varmfronten", "Langvarig regn", "Kaldfronten", "Byger"],
  status: [
    "1. Ved polarfronten møtes kald polarluft og varm, fuktig luft fra sør. Langs fronten dannes lavtrykk, og hvert lavtrykk får en varmfront og en kaldfront.",
    "2. Ved varmfronten er det varm luft som rykker fram. Den er lettere enn den kalde lufta og glir sakte opp langs en slak frontflate.",
    "3. Lufta avkjøles mens den glir oppover, og det dannes lagdelte skyer over et stort område. Regnet er jevnt og kan vare lenge.",
    "4. Ved kaldfronten er det kald luft som rykker fram. Den tunge kalde lufta presser seg under den varme som en kile, og frontflaten er bratt.",
    "5. Den varme lufta løftes raskt og danner høye bygeskyer. Det gir kraftige, men kortvarige byger. Bak fronten blir det klarere og kaldere.",
  ],
  bilder: [
    { luft: 0.5, vfOpp: 0, vfSky: 0, vfRegn: 0, kfOpp: 0, kfSky: 0, kfRegn: 0, trekk: 0 },
    { luft: 1, vfOpp: 0, vfSky: 0, vfRegn: 0, kfOpp: 0, kfSky: 0, kfRegn: 0, trekk: 0 },
    { luft: 1, vfOpp: 1, vfSky: 0.3, vfRegn: 0, kfOpp: 0, kfSky: 0, kfRegn: 0, trekk: 0 },
    { luft: 1, vfOpp: 1, vfSky: 1, vfRegn: 1, kfOpp: 0, kfSky: 0, kfRegn: 0, trekk: 0 },
    { luft: 1, vfOpp: 0.6, vfSky: 1, vfRegn: 0.8, kfOpp: 1, kfSky: 0.4, kfRegn: 0, trekk: 0 },
    { luft: 1, vfOpp: 0.6, vfSky: 1, vfRegn: 0.8, kfOpp: 1, kfSky: 1, kfRegn: 1, trekk: 1 },
  ],
  etiketter,
  keys: [
    { text: "varmfront", color: ROD, kind: "front", front: "varm" },
    { text: "kaldfront", color: BLA, kind: "front", front: "kald" },
    { text: "kald luft", color: "#60a5fa", kind: "fill" },
    { text: "varm luft som løftes", color: K.varm, kind: "line" },
  ],
  notes: ["Forenklet tverrsnitt, sterkt overdrevet i høyden", "Virkelige frontflater er mye slakere enn tegnet"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.07) % 1;
    const vfOpp: P[] = [[VF_X - 60, BAKKE - 30], [VF_X + 20, vfY(VF_X + 20) - 30], [900, vfY(900) - 30]];
    const kfOpp: P[] = bue([KF_X + 110, BAKKE - 24], [KF_X + 40, BAKKE - 40], [KF_X + 10, 170], 14);
    const kaldInn: P[] = [[40, BAKKE - 26], [KF_X - 40, BAKKE - 26]];
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-himmel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3b5873" />
            <stop offset="50%" stopColor="#30475e" />
            <stop offset="100%" stopColor="#2b3e52" />
          </linearGradient>
          <linearGradient id={`${ID}-bakke`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3f5a40" />
            <stop offset="100%" stopColor="#223322" />
          </linearGradient>
        </KlimaDefs>
        <Landskap />
        {/* varmfront: lagdelte skyer og langvarig regn */}
        <path d={VF_SKY} fill={`url(#${ID}-sky)`} opacity={op(s.vfSky * 0.9)} data-nocheck="" />
        <Regn fra={VF_X + 12} til={850} topp={(x) => vfY(x) - 10} o={s.vfRegn} sek={sek} tett={13} fart={90} />
        <g opacity={op(s.vfOpp)}>
          <Pil pts={vfOpp} farge={K.varm} w={5} />
          <Strom pts={vfOpp} farge="#f8fafc" fase={f} antall={4} r={4} />
        </g>
        {/* kaldfront: kald kile, rask løfting, bygesky og byger */}
        <g opacity={op(s.kfOpp)}>
          <Pil pts={kaldInn} farge={K.kald} w={6} />
          <Pil pts={kfOpp} farge={K.varmSterk} w={5} />
          <Strom pts={kfOpp} farge="#f8fafc" fase={(f * 1.6) % 1} antall={4} r={4} />
        </g>
        {[[KF_X + 20, 380, 1], [KF_X + 10, 318, 1.05], [KF_X + 4, 258, 1], [KF_X, 200, 0.92], [KF_X + 6, 156, 0.8]].map(([x, y, sc], i) => (
          <Sky key={i} id={ID} x={x} y={y} s={sc} opacity={Math.max(0.001, s.kfSky)} mork={i === 0 ? 1 : 0.3} />
        ))}
        <path d={AMBOLT} fill={`url(#${ID}-sky)`} opacity={op(s.kfSky)} data-nocheck="" />
        <Regn fra={KF_X - 30} til={KF_X + 70} topp={() => 405} o={s.kfRegn} sek={sek} tett={8} fart={200} />
        <g opacity={op(s.trekk)}>
          <Pil pts={[[720, 62], [900, 62]]} farge={K.tekst} w={4} />
        </g>
        <Kart />
      </>
    );
  },
};

export const KlimaFrontFigur = lagFigur(def);
