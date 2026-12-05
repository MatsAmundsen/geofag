/**
 * Figur 2.7 (geografi kap. 2, «Sidelengs: transformforkastninger»): to plater glir sidelengs forbi hverandre.
 *
 * Kart sett ovenfra over en transformforkastning på land, slik som San Andreas. Platen i vest beveger seg mot
 * nordvest i forhold til platen i øst (USGS, u.å.-h). Forkastningen er låst, så en vei, et gjerde og en elv
 * bøyes elastisk før et brudd forskyver dem brått. Over lang tid summeres forskyvningene. Innfellingen viser at
 * de fleste transformforkastninger ligger på havbunnen og forbinder spredningsrygger. San Andreas er om lag
 * 1300 km lang, og platene har glidd forbi hverandre i 10 millioner år med i snitt om lag 5 cm i året
 * (USGS, u.å.-h). Tegningen er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { r1 } from "./steg-kit";
import { IK, IndreDefs, Stjerne } from "./indre-kit";

const ID = "itf";
const A: P = [250, -10];
const B: P = [700, 550];
const LEN = Math.hypot(B[0] - A[0], B[1] - A[1]);
const T: P = [(B[0] - A[0]) / LEN, (B[1] - A[1]) / LEN];
/** Normal mot øst (platen i øst). */
const N: P = [T[1], -T[0]];
const paa = (t: number): P => [A[0] + T[0] * LEN * t, A[1] + T[1] * LEN * t];
const sted = (t: number, d: number, u: number): P => {
  const m = paa(t);
  return [m[0] + N[0] * d + T[0] * u, m[1] + N[1] * d + T[1] * u];
};
const W = 46;

type S = { glid: number; last: number; brudd: number; lang: number; system: number };

/** Forskyvning langs forkastningen (positiv mot sørøst) for et punkt med avstand d (positiv i øst). */
function u(d: number, s: S, S0: number, ekstra = 0) {
  const sgn = Math.sign(d);
  return S0 * ((1 - s.brudd) * s.last * Math.tanh(d / W) + s.brudd * sgn) + ekstra * sgn;
}

function linje(t: number, s: S, S0: number, ekstra: number, bukt = 0): P[] {
  const pts: P[] = [];
  for (let d = -420; d <= 420; d += 6) {
    if (Math.abs(d) < 2) continue;
    const b = bukt ? Math.sin(d / 38) * bukt : 0;
    pts.push(sted(t, d, u(d, s, S0, ekstra) + b));
  }
  return pts;
}
/** Deler en linje i vest- og østdel (ved forkastningen), så bruddet vises. */
function deler(pts: P[]): [P[], P[]] {
  const vest: P[] = [];
  const ost: P[] = [];
  for (const p of pts) {
    const d = (p[0] - A[0]) * N[0] + (p[1] - A[1]) * N[1];
    (d < 0 ? vest : ost).push(p);
  }
  return [vest, ost];
}

/** Innfelling nede til høyre: rygg–transform–rygg. Etikettene er Lab-er, så de blir nummermerker på smal skjerm. */
const INN = { x: 552, y: 262, w: 392, h: 260 };
const INN_Y = INN.y + 132;
const INN_RYGG: [number, number] = [INN.x + 138, INN.x + 254];
const INN_PKT = {
  brudd: [INN.x + 70, INN_Y] as P,
  aktiv: [INN.x + 196, INN_Y] as P,
  rygg: [INN_RYGG[1], INN.y + 200] as P,
};

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const VEST = L("platen i vest (Stillehavsplaten)", 150, 400, { color: "#e0f2fe", badge: [150, 400] });
const OST = L("platen i øst (Den nordamerikanske platen)", 760, 300, { color: "#fef3c7", badge: [760, 300] });
const FORK = L("transformforkastning", 330, 60, { color: "#fecaca", at: [paa(0.12)[0], paa(0.12)[1]], badge: [330, 60] });

const etiketter: Lab[][] = [
  [VEST, OST, FORK, L("platen glir mot nordvest", 170, 250, { color: IK.bevegelse, badge: [170, 250] })],
  [VEST, OST, FORK, L("forkastningen er låst: veien bøyes", 760, 160, { color: "#fde68a", weight: 800, at: sted(0.45, 30, 8), badge: [760, 160] }), L("spenning bygges opp i bergartene", 760, 184, { color: IK.dempet, size: 13 })],
  [VEST, OST, FORK, L("brudd: veien forskyves brått", 760, 160, { color: "#fde68a", weight: 800, at: sted(0.45, 10, 18), badge: [760, 160] }), L("jordskjelv", 560, 220, { color: IK.skjelv, at: sted(0.45, 0, 0), badge: [560, 220] })],
  [VEST, OST, FORK, L("mange jordskjelv: elven er forskjøvet langt", 760, 110, { color: "#bae6fd", weight: 800, at: sted(0.24, 40, 60), badge: [760, 110] }), L("i snitt ca. 5 cm i året", 760, 134, { color: IK.dempet, size: 13 })],
  [
    VEST,
    L("platen i øst (Den nordamerikanske platen)", 800, 70, { color: "#fef3c7", badge: [800, 70] }),
    FORK,
    L("På havbunnen: rygg, transform, rygg", INN.x + INN.w / 2, INN.y + 28, { color: "#e0f2fe", weight: 800, size: 16, badge: [INN.x + 36, INN.y + 28] }),
    L("bruddsone", INN.x + 70, INN_Y + 36, { color: "#cbd5e1", size: 16, at: INN_PKT.brudd, badge: [INN.x + 36, INN_Y + 36] }),
    L("aktiv del", INN.x + INN.w / 2, INN_Y + 44, { color: "#fecaca", weight: 800, size: 16, at: INN_PKT.aktiv, badge: [INN.x + INN.w / 2, INN_Y + 78] }),
    L("rygg", INN_RYGG[1] + 40, INN.y + 214, { color: "#fdba74", weight: 800, size: 16, at: INN_PKT.rygg, badge: [INN_RYGG[1] + 48, INN.y + 214] }),
  ],
];

function Innfelling({ opacity }: { opacity: number }) {
  if (opacity <= 0.01) return null;
  const { x, y, w, h } = INN;
  const [v, hø] = INN_RYGG;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <rect x={x} y={y} width={w} height={h} rx={12} fill="#123a59" stroke="#cbd5e1" strokeWidth={2.5} />
      {/* bruddsoner */}
      <line x1={x + 22} y1={INN_Y} x2={v} y2={INN_Y} stroke="#94a3b8" strokeWidth={3} strokeDasharray="8 6" />
      <line x1={hø} y1={INN_Y} x2={x + w - 22} y2={INN_Y} stroke="#94a3b8" strokeWidth={3} strokeDasharray="8 6" />
      {/* rygger */}
      {INN_RYGG.map((rx, i) => (
        <g key={rx}>
          <line x1={rx - 5} y1={i ? INN_Y : y + 52} x2={rx - 5} y2={i ? y + h - 22 : INN_Y} stroke={IK.varm} strokeWidth={5} />
          <line x1={rx + 5} y1={i ? INN_Y : y + 52} x2={rx + 5} y2={i ? y + h - 22 : INN_Y} stroke={IK.varm} strokeWidth={5} />
        </g>
      ))}
      {/* aktiv transform */}
      <line x1={v} y1={INN_Y} x2={hø} y2={INN_Y} stroke="#fecaca" strokeWidth={6} />
      <Pil pts={[[hø - 18, INN_Y - 22], [v + 18, INN_Y - 22]]} farge={IK.bevegelse} w={3.5} />
      <Pil pts={[[v + 18, INN_Y + 22], [hø - 18, INN_Y + 22]]} farge={IK.bevegelse} w={3.5} />
      <Pil pts={[[v - 16, y + 86], [x + 36, y + 86]]} farge={IK.bevegelse} w={3.5} />
      <Pil pts={[[hø + 16, y + 196], [x + w - 36, y + 196]]} farge={IK.bevegelse} w={3.5} />
      <Stjerne x={(v + hø) / 2} y={INN_Y} r={9} />
    </g>
  );
}

const def: Def<S> = {
  id: "indre-transform",
  tekst: {
    heading: "Transformforkastning: platene glir forbi hverandre",
    title:
      "Kart sett ovenfra med en diagonal forkastning fra nordvest mot sørøst. Platen i vest beveger seg mot nordvest i forhold til platen i øst. En vei, et gjerde og en elv krysser forkastningen. Først er forkastningen låst, og veien og gjerdet bøyes langsomt. Så skjer et brudd, og veien forskyves brått sidelengs under et jordskjelv. Elva er forskjøvet mye lenger fordi mange jordskjelv har lagt bevegelsene sammen. En innfelling viser at de fleste transformforkastninger ligger på havbunnen og forbinder to deler av en spredningsrygg.",
    caption: "",
  },
  faser: ["Platene glir forbi hverandre", "Forkastningen er låst", "Brudd og jordskjelv", "Over lang tid", "Rygg og transform"],
  status: [
    "1. Langs en transformforkastning beveger to plater seg sidelengs forbi hverandre. Det dannes ikke ny skorpe, og ingen skorpe forsvinner ned i mantelen.",
    "2. Forkastningen er ru og låst. Platene beveger seg likevel, så bergartene ved forkastningen bøyes og lagrer spenning. Veien og gjerdet blir skjeve.",
    "3. Når spenningen blir større enn friksjonen, glir blokkene brått forbi hverandre. Det er et jordskjelv, og veien forskyves brått sidelengs på noen få sekunder.",
    "4. Bruddene gjentas gang på gang, og forskyvningene summeres. San Andreas er om lag 1300 km lang, og platene har glidd forbi hverandre i 10 millioner år med i snitt om lag 5 cm i året.",
    "5. De fleste transformforkastninger ligger på havbunnen. De forbinder deler av en spredningsrygg, og bare delen mellom ryggene er aktiv. San Andreas forbinder også to spredningsrygger.",
  ],
  bilder: [
    { glid: 0.3, last: 0, brudd: 0, lang: 0, system: 0 },
    { glid: 1, last: 0, brudd: 0, lang: 0, system: 0 },
    { glid: 1, last: 1, brudd: 0, lang: 0, system: 0 },
    { glid: 1, last: 1, brudd: 1, lang: 0, system: 0 },
    { glid: 1, last: 1, brudd: 1, lang: 1, system: 0 },
    { glid: 1, last: 1, brudd: 1, lang: 1, system: 1 },
  ],
  etiketter,
  keys: [
    { text: "transformforkastning", color: "#fca5a5", kind: "line" },
    { text: "platebevegelse", color: IK.bevegelse, kind: "line" },
    { text: "vei", color: "#e5e7eb", kind: "line" },
    { text: "elv", color: IK.vann, kind: "line" },
  ],
  notes: ["Konstruert kart sett ovenfra, ikke i målestokk", "Eksempel: San Andreas"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const vei = deler(linje(0.45, s, 18, 0));
    const gjerde = deler(linje(0.66, s, 18, 0));
    const elv = deler(linje(0.24, s, 18, 44 * s.lang, 9));
    const vest = `M${A[0]} ${A[1]} L${B[0]} ${B[1]} L-10 550 L-10 -10 Z`;
    return (
      <>
        <IndreDefs id={ID}>
          <pattern id={`${ID}-mark`} width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
            <rect width="46" height="46" fill="#5d7a45" />
            <rect width="23" height="46" fill="#6b8a4f" />
          </pattern>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill="#7a8a4e" data-nocheck="" />
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-mark)`} opacity={0.55} data-nocheck="" />
        <path d={vest} fill="#3b6f8f" opacity={0.28} data-nocheck="" />
        {/* forkastningssone */}
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#3b2a16" strokeWidth={14} opacity={0.35} data-nocheck="" />
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke="#fca5a5" strokeWidth={3.5} />
        {/* elv */}
        {elv.map((del, i) => (
          <path key={i} d={linjeD(del)} stroke={IK.vann} strokeWidth={6} fill="none" strokeLinecap="round" />
        ))}
        {/* gjerde */}
        {gjerde.map((del, i) => (
          <g key={i}>
            <path d={linjeD(del)} stroke="#d6b48a" strokeWidth={2.5} fill="none" />
            {del.filter((_, j) => j % 4 === 0).map((p, j) => (
              <circle key={j} cx={r1(p[0])} cy={r1(p[1])} r={2.6} fill="#8a6d4a" data-nocheck="" />
            ))}
          </g>
        ))}
        {/* vei */}
        {vei.map((del, i) => (
          <g key={i}>
            <path d={linjeD(del)} stroke="#1f2937" strokeWidth={14} fill="none" />
            <path d={linjeD(del)} stroke="#e5e7eb" strokeWidth={2} strokeDasharray="10 8" fill="none" />
          </g>
        ))}
        {/* platebevegelse */}
        <g opacity={op(s.glid)}>
          <Pil pts={[sted(0.62, -150, 60), sted(0.62, -150, -60)]} farge={IK.bevegelse} w={6} />
          <Pil pts={[sted(0.3, 150, -60), sted(0.3, 150, 60)]} farge={IK.bevegelse} w={6} />
        </g>
        <Stjerne x={paa(0.45)[0]} y={paa(0.45)[1]} r={13} fase={(sek * 0.7) % 1} opacity={op(s.brudd * (1 - s.lang))} />
        <Innfelling opacity={s.system} />
      </>
    );
  },
};

export const IndreTransformFigur = lagFigur(def);
