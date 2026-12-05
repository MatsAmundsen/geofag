/**
 * Figur 2.8 (geografi kap. 2, «Jordskjelv»): slik utløses et jordskjelv, og slik registreres det.
 *
 * Tverrsnitt av jordskorpa med en skrå forkastning. Platebevegelsen bøyer lagene ved den låste forkastningen
 * til et brudd starter i hyposenteret. Episenteret ligger rett over på overflaten. P-bølgene går raskest og
 * presser og strekker bergarten i bevegelsesretningen, mens S-bølgene kommer etter og rister på tvers. Tiden
 * mellom P og S på et seismogram gir avstanden til skjelvet, og tre stasjoner gir episenteret. Etterskjelv
 * følger hovedskjelvet (Wald, u.å.). Tegningen er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { r1 } from "./steg-kit";
import { IK, IndreDefs, Stjerne } from "./indre-kit";
import { Hus } from "./naturfare-kit";

const ID = "isk";
const OVER = 170;
const F0: P = [330, OVER];
const F1: P = [600, 548];
const FL = Math.hypot(F1[0] - F0[0], F1[1] - F0[1]);
const TF: P = [(F1[0] - F0[0]) / FL, (F1[1] - F0[1]) / FL];
const NF: P = [TF[1], -TF[0]];
const HYPO: P = [F0[0] + TF[0] * FL * 0.55, F0[1] + TF[1] * FL * 0.55];
const EPI: P = [HYPO[0], OVER];
const STASJON: P = [880, OVER];
const LAGY = [OVER, 236, 302, 368, 434, 500];
const W = 60;

type S = { last: number; brudd: number; p: number; sb: number; gram: number; etter: number };

/** Signert avstand fra forkastningen: positiv på høyre side (blokka over forkastningsflaten). */
const dist = (x: number, y: number) => (x - F0[0]) * NF[0] + (y - F0[1]) * NF[1];
function lag(y0: number, s: S): [P[], P[]] {
  const v: P[] = [];
  const h: P[] = [];
  for (let x = -10; x <= 970; x += 8) {
    const d = dist(x, y0);
    if (Math.abs(d) < 1.5) continue;
    const u = -14 * ((1 - s.brudd) * s.last * Math.tanh(d / W) + s.brudd * Math.sign(d));
    const p: P = [x + TF[0] * u, y0 + TF[1] * u];
    (d < 0 ? v : h).push(p);
  }
  return [v, h];
}

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const FORK = L("forkastning", 210, 300, { color: "#fecaca", at: [F0[0] + TF[0] * 120, F0[1] + TF[1] * 120], badge: [210, 300] });

const etiketter: Lab[][] = [
  [FORK, L("forkastningen er låst: lagene bøyes", 200, 470, { color: "#fde68a", weight: 800, at: [F0[0] + TF[0] * 230 - 20, F0[1] + TF[1] * 230], badge: [200, 480] })],
  [FORK, L("hyposenter: her starter bruddet", 200, 470, { color: IK.skjelv, weight: 800, at: HYPO, badge: [200, 480] }), L("episenter: rett over på overflaten", 640, 120, { color: IK.skjelv, at: EPI, badge: [640, 120] })],
  [FORK, L("P-bølger: raskest, presser og strekker", 200, 470, { color: IK.pbolge, weight: 800, at: [HYPO[0] - 280, HYPO[1] - 101], badge: [200, 480] })],
  [FORK, L("S-bølger: langsommere, rister på tvers", 200, 470, { color: "#e9d5ff", weight: 800, at: [HYPO[0] - 110, HYPO[1] + 30], badge: [200, 480] }), L("P-bølgene er kommet lenger", 790, 330, { color: IK.pbolge, size: 13, at: [800, 300], badge: [790, 340] })],
  [FORK, L("seismograf", STASJON[0], OVER + 34, { color: IK.tekst, size: 13, at: [STASJON[0], OVER - 6], badge: [STASJON[0], OVER + 34] }), L("tiden mellom P og S gir avstanden", 330, 70, { color: "#fde68a", at: [556, 70], badge: [330, 70] })],
  [FORK, L("etterskjelv rundt bruddflaten", 200, 470, { color: IK.skjelv, weight: 800, at: [HYPO[0] + 30, HYPO[1] - 50], badge: [200, 480] })],
];

function Seismogram({ s }: { s: S }) {
  if (s.gram <= 0.01) return null;
  const x0 = 560;
  const y0 = 14;
  const w = 380;
  const h = 110;
  const midt = y0 + 62;
  const tp = 0.22;
  const ts = 0.5;
  const pts: P[] = [];
  const slutt = Math.min(1, s.gram);
  for (let i = 0; i <= 240 * slutt; i++) {
    const t = i / 240;
    let a = 0.8 * Math.sin(t * 300);
    if (t > tp) a += 8 * Math.exp(-(t - tp) * 9) * Math.sin(t * 260) + 3 * Math.sin(t * 190) * (t < ts ? 1 : 0.4);
    if (t > ts) a += 30 * Math.exp(-(t - ts) * 5) * Math.sin(t * 150);
    pts.push([x0 + 16 + t * (w - 32), midt + a]);
  }
  return (
    <g aria-hidden="true" opacity={op(s.gram * 1.5)}>
      <rect x={x0} y={y0} width={w} height={h} rx={8} fill="#f8fafc" stroke="#334155" strokeWidth={1.5} />
      <line x1={x0 + 16} y1={midt} x2={x0 + w - 16} y2={midt} stroke="#cbd5e1" strokeWidth={1} />
      <path d={linjeD(pts)} stroke="#111827" strokeWidth={1.6} fill="none" />
      <line x1={x0 + 16 + tp * (w - 32)} y1={y0 + 24} x2={x0 + 16 + tp * (w - 32)} y2={y0 + h - 8} stroke="#b45309" strokeWidth={1.5} strokeDasharray="4 3" />
      <line x1={x0 + 16 + ts * (w - 32)} y1={y0 + 24} x2={x0 + 16 + ts * (w - 32)} y2={y0 + h - 8} stroke="#7e22ce" strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={x0 + 16 + tp * (w - 32)} y={y0 + 18} textAnchor="middle" fontSize={13} fontWeight={800} fill="#92400e" data-nocheck="">P</text>
      <text x={x0 + 16 + ts * (w - 32)} y={y0 + 18} textAnchor="middle" fontSize={13} fontWeight={800} fill="#6b21a8" data-nocheck="">S</text>
      <text x={x0 + 16} y={y0 + 18} fontSize={12} fill="#334155" data-nocheck="">seismogram</text>
    </g>
  );
}

const def: Def<S> = {
  id: "indre-skjelv",
  tekst: {
    heading: "Slik utløses et jordskjelv",
    title:
      "Tverrsnitt av jordskorpa med en skrå forkastning og hus på overflaten. Først bøyes lagene ved den låste forkastningen fordi platene beveger seg. Så starter et brudd i hyposenteret dypt nede på forkastningen, og episenteret ligger rett over på overflaten. P-bølger sprer seg raskest ut i ringer. S-bølger følger etter. En seismograf på overflaten registrerer P-bølgen først og S-bølgen etterpå, og tiden mellom dem gir avstanden til skjelvet. Til slutt kommer mindre etterskjelv rundt bruddflaten.",
    caption: "",
  },
  faser: ["Spenning bygges opp", "Bruddet starter", "P-bølger", "S-bølger", "Seismogram", "Etterskjelv"],
  status: [
    "1. Platene beveger seg, men forkastningen er låst av friksjon. Bergartene på hver side bøyes og lagrer energi, omtrent som en fjær som strammes.",
    "2. Når spenningen blir større enn friksjonen, starter et brudd. Stedet der bruddet starter, er hyposenteret. Episenteret er punktet rett over på overflaten.",
    "3. Energien sprer seg som seismiske bølger. P-bølgene er raskest. De presser sammen og strekker bergarten i samme retning som bølgen beveger seg.",
    "4. S-bølgene er langsommere og kommer etter. De rister bergarten fram og tilbake på tvers av retningen bølgen beveger seg. Rystelsene kan skade bygninger.",
    "5. En seismograf registrerer P-bølgen først og S-bølgen etterpå. Jo lenger unna skjelvet er, desto lenger er tiden mellom dem. Med tre stasjoner kan forskerne finne episenteret.",
    "6. Etter hovedskjelvet kommer mindre etterskjelv på samme sted. De kan fortsette i uker, måneder og år etter et stort skjelv.",
  ],
  bilder: [
    { last: 0, brudd: 0, p: 0, sb: 0, gram: 0, etter: 0 },
    { last: 1, brudd: 0, p: 0, sb: 0, gram: 0, etter: 0 },
    { last: 1, brudd: 1, p: 0, sb: 0, gram: 0, etter: 0 },
    { last: 1, brudd: 1, p: 0.55, sb: 0, gram: 0, etter: 0 },
    { last: 1, brudd: 1, p: 0.85, sb: 0.5, gram: 0, etter: 0 },
    { last: 1, brudd: 1, p: 1, sb: 0.85, gram: 1, etter: 0 },
    { last: 1, brudd: 1, p: 0, sb: 0, gram: 1, etter: 1 },
  ],
  etiketter,
  keys: [
    { text: "P-bølge", color: IK.pbolge, kind: "line" },
    { text: "S-bølge", color: IK.sbolge, kind: "dash" },
    { text: "forkastning", color: "#fca5a5", kind: "line" },
    { text: "hyposenter og jordskjelv", color: IK.skjelv, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Ringene viser bølgefronter, ikke fart i tall"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const lagene = LAGY.map((y) => lag(y, s));
    const [ov, oh] = lagene[0];
    const bakke = `${linjeD(ov)} L${F1[0]} ${F1[1]} L-10 548 Z`;
    const bakkeH = `${linjeD(oh)} L970 548 L${F1[0]} ${F1[1]} Z`;
    const rist = (s.p > 0.3 || s.sb > 0.2) && s.etter < 0.5 ? Math.sin(sek * 40) * 2 * Math.min(1, s.sb * 2 + s.p * 0.5) : 0;
    const ringer = (r: number, n: number, gap: number) => Array.from({ length: n }, (_, i) => r - i * gap).filter((v) => v > 6);
    const rp = 40 + 470 * s.p;
    const rs = 30 + 300 * s.sb;
    const hytte = (x: number) => (dist(x, OVER) < 0 ? ov : oh);
    const yVed = (x: number) => {
      const l = hytte(x);
      let best = l[0];
      for (const p of l) if (Math.abs(p[0] - x) < Math.abs(best[0] - x)) best = p;
      return best[1];
    };
    return (
      <>
        <IndreDefs id={ID}>
          <clipPath id={`${ID}-under`}>
            <path d={bakke} />
            <path d={bakkeH} />
          </clipPath>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <path d={bakke} fill="#8a6d4a" />
        <path d={bakkeH} fill="#7b6046" />
        {/* lag */}
        {lagene.slice(1).map(([v, h], i) => (
          <g key={i}>
            <path d={linjeD(v)} stroke="#e7cf9f" strokeWidth={2.2} fill="none" opacity={0.8} />
            <path d={linjeD(h)} stroke="#e7cf9f" strokeWidth={2.2} fill="none" opacity={0.8} />
          </g>
        ))}
        <path d={linjeD(ov)} stroke="#4d7c3a" strokeWidth={5} fill="none" />
        <path d={linjeD(oh)} stroke="#4d7c3a" strokeWidth={5} fill="none" />
        {/* forkastningen */}
        <line x1={F0[0]} y1={F0[1]} x2={F1[0]} y2={F1[1]} stroke="#fca5a5" strokeWidth={3.5} />
        <g opacity={op(1 - s.brudd * 0.6)}>
          <Pil pts={[[F0[0] - 60 + TF[0] * 160, F0[1] + TF[1] * 160], [F0[0] - 60 + TF[0] * 250, F0[1] + TF[1] * 250]]} farge={IK.bevegelse} w={5} />
          <Pil pts={[[F0[0] + 60 + TF[0] * 290, F0[1] + TF[1] * 290], [F0[0] + 60 + TF[0] * 200, F0[1] + TF[1] * 200]]} farge={IK.bevegelse} w={5} />
        </g>
        {/* bølger */}
        <g clipPath={`url(#${ID}-under)`}>
          <g opacity={op(s.p * 3)}>
            {ringer(rp, 3, 26).map((r) => (
              <circle key={r} cx={HYPO[0]} cy={HYPO[1]} r={r1(r)} fill="none" stroke={IK.pbolge} strokeWidth={3} opacity={0.9} />
            ))}
          </g>
          <g opacity={op(s.sb * 3)}>
            {ringer(rs, 3, 22).map((r) => (
              <circle key={r} cx={HYPO[0]} cy={HYPO[1]} r={r1(r)} fill="none" stroke={IK.sbolge} strokeWidth={3} strokeDasharray="9 6" />
            ))}
          </g>
        </g>
        {/* hyposenter og episenter */}
        <g opacity={op(s.brudd)}>
          <line x1={HYPO[0]} y1={HYPO[1]} x2={EPI[0]} y2={EPI[1]} stroke={IK.skjelv} strokeWidth={2} strokeDasharray="6 5" />
          <circle cx={EPI[0]} cy={yVed(EPI[0])} r={7} fill="none" stroke={IK.skjelv} strokeWidth={3} />
          <Stjerne x={HYPO[0]} y={HYPO[1]} r={14} fase={s.etter > 0.5 ? undefined : (sek * 0.6) % 1} />
        </g>
        <g opacity={op(s.etter)}>
          {[[-40, -60], [26, -96], [-70, 10], [40, 30], [-10, -130]].map(([dx, dy], i) => (
            <Stjerne key={i} x={HYPO[0] + dx} y={HYPO[1] + dy} r={7} fase={(sek * 0.5 + i * 0.21) % 1} />
          ))}
        </g>
        {/* hus og seismograf */}
        <g transform={`translate(${r1(rist)} 0)`}>
          <Hus x={150} y={yVed(160)} w={30} />
          <Hus x={210} y={yVed(220)} w={24} farge="#d6b48a" />
          <Hus x={430} y={yVed(440)} w={28} farge="#cbbfa6" />
          <Hus x={660} y={yVed(670)} w={26} />
        </g>
        <rect x={STASJON[0] - 14} y={yVed(STASJON[0]) - 22} width={28} height={22} rx={3} fill="#e2e8f0" stroke="#1f2937" strokeWidth={1.4} />
        <path d={`M${STASJON[0] - 8} ${yVed(STASJON[0]) - 11} l4 -6 l4 10 l4 -8 l4 4`} stroke="#111827" strokeWidth={1.5} fill="none" data-nocheck="" />
        <Seismogram s={s} />
      </>
    );
  },
};

export const IndreSkjelvFigur = lagFigur(def);
