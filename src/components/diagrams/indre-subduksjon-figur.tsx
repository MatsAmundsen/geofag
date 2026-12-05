/**
 * Figur 2.5 (geografi kap. 2, «Mot hverandre: subduksjon eller kontinentkollisjon»): hav mot kontinent.
 *
 * Havbunnsplaten beveger seg mot kontinentet, bøyer ned og synker under det. Det dannes en dyphavsgrop
 * (8–10 km dype groper, USGS u.å.-h). Den synkende platen frigjør vann, mantelen over smelter delvis, og magma
 * stiger og gir vulkaner på kontinentet (USGS, 2020). Jordskjelv er grunne ved gropa og dypere innover.
 * Eksempel: Nazcaplaten under Sør-Amerika og Andesfjellene. Tegningen er konstruert, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { r1 } from "./steg-kit";
import { Draper, IK, IndreDefs, Stjerne, Vulkan } from "./indre-kit";

const ID = "isd";
const HAV = 92;
const GROP_X = 560;
const PL = 205;
const TYKK = 64;
const SK = 15;

/** Oversiden av den synkende platen, t = 0 ved gropa, 1 nederst til høyre. */
const topp = (t: number): P => [GROP_X + 360 * t, PL + 8 + 30 * t + 320 * t * t];
function normal(t: number): P {
  const a = topp(Math.max(0, t - 0.01));
  const b = topp(Math.min(1, t + 0.01));
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  return [-dy / l, dx / l];
}
/** Punkt avstand d inn i platen (under oversiden) ved t. */
const under = (t: number, d: number): P => {
  const p = topp(t);
  const n = normal(t);
  return [p[0] + n[0] * d, p[1] + n[1] * d];
};
const slabTopp = (len: number) => Array.from({ length: 31 }, (_, i) => topp((len * i) / 30));
const slabBunn = (len: number, d: number) => Array.from({ length: 31 }, (_, i) => under((len * i) / 30, d));
/** y for platens overside ved x (for å holde kontinentets litosfære over den). */
function yTopp(x: number) {
  if (x <= GROP_X) return PL + 8;
  return topp(Math.min(1, (x - GROP_X) / 360))[1];
}
const XS = Array.from({ length: 21 }, (_, i) => 600 + i * 18);
const KONT_OVERFLATE: P[] = [[575, PL + 30], [612, 150], [650, HAV + 2], [700, 84], [742, 72], [842, 72], [880, 80], [960, 84]];
const KONT_SKORPE_BUNN: P[] = XS.map((x) => [x, Math.min(yTopp(x) - 4, x < 700 ? 200 + (x - 600) * 0.4 : x < 840 ? 244 : 244 - (x - 840) * 0.3)]);
const KONT_LIT_BUNN: P[] = XS.map((x) => [x, Math.min(yTopp(x) - 3, 300)]);
const VULK_X = 792;

type S = { mot: number; len: number; vann: number; magma: number; utbrudd: number; skjelv: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const HAVPLATE = L("havbunnsplate", 200, 250, { color: "#e2e8f0", badge: [200, 250] });
const KONT = L("kontinentalplate", 900, 150, { color: "#3b2a16", halo: "#e9d6b4", badge: [900, 150] });

const etiketter: Lab[][] = [
  [HAVPLATE, KONT, L("platene beveger seg mot hverandre", 330, 150, { color: IK.bevegelse, badge: [330, 150] })],
  [HAVPLATE, KONT, L("dyphavsgrop, 8–10 km dyp", 420, 132, { color: "#bae6fd", at: [GROP_X + 8, PL + 14], badge: [420, 132] }), L("kald, tung plate synker", 520, 420, { color: IK.kaldLys, weight: 800, at: [690, 345], badge: [560, 430] })],
  [HAVPLATE, KONT, L("vann frigjøres fra platen", 560, 400, { color: "#bae6fd", weight: 800, at: [760, 330], badge: [600, 420] }), L("mantelen over smelter delvis", 900, 380, { color: "#fed7aa", at: [800, 300], badge: [900, 380] })],
  [HAVPLATE, KONT, L("magma stiger", 660, 250, { color: "#fed7aa", weight: 800, at: [VULK_X - 8, 230], badge: [660, 250] }), L("magmakammer i skorpa", 900, 200, { color: "#fde68a", at: [VULK_X + 12, 160], badge: [900, 200] })],
  [HAVPLATE, KONT, L("vulkanrekke på kontinentet", 600, 40, { color: "#fde68a", at: [VULK_X - 30, 44], badge: [640, 30] }), L("jordskjelv: grunne ved gropa, dypere innover", 420, 470, { color: IK.skjelv, at: [700, 330], badge: [420, 470] })],
];

const def: Def<S> = {
  id: "indre-subduksjon",
  tekst: {
    heading: "Hav mot kontinent: subduksjonssone",
    title:
      "Tverrsnitt der en havbunnsplate til venstre beveger seg mot en kontinentalplate til høyre. Havbunnsplaten bøyer ned ved en dyphavsgrop og synker skrått under kontinentet, vist med blå piler. Fra den synkende platen frigjøres vann som stiger opp i mantelen over. Der smelter mantelen delvis, og magma stiger, vist med oransje dråper, til et magmakammer i skorpa og videre til vulkaner på kontinentet. Jordskjelv er grunne nær gropa og dypere jo lenger inn under kontinentet de skjer.",
    caption: "",
  },
  faser: ["Platene møtes", "Platen synker", "Vann frigjøres", "Magma stiger", "Vulkaner og jordskjelv"],
  status: [
    "1. En havbunnsplate og en kontinentalplate beveger seg mot hverandre. Havbunnslitosfæren er kald og har høyere tetthet enn kontinentet.",
    "2. Havbunnsplaten bøyer ned og synker skrått under kontinentet. Der den bøyer ned, dannes en dyphavsgrop. Slike groper kan være 8–10 km dype.",
    "3. Den synkende platen fører med seg vannholdige bergarter. På stort dyp frigjøres vannet, og det gjør det lettere for mantelen over å smelte delvis.",
    "4. Magmaen har lavere tetthet enn bergarten rundt og stiger. Den samler seg i magmakamre i jordskorpa.",
    "5. Over subduksjonssonen dannes en rekke vulkaner, som i Andesfjellene. Jordskjelv skjer langs og i den synkende platen, grunt nær gropa og dypere innover.",
  ],
  bilder: [
    { mot: 0.4, len: 0.3, vann: 0, magma: 0, utbrudd: 0, skjelv: 0 },
    { mot: 1, len: 0.45, vann: 0, magma: 0, utbrudd: 0, skjelv: 0 },
    { mot: 1, len: 1, vann: 0, magma: 0, utbrudd: 0, skjelv: 0 },
    { mot: 0.6, len: 1, vann: 1, magma: 0, utbrudd: 0, skjelv: 0 },
    { mot: 0.6, len: 1, vann: 0.7, magma: 1, utbrudd: 0, skjelv: 0 },
    { mot: 0.6, len: 1, vann: 0.5, magma: 0.8, utbrudd: 1, skjelv: 1 },
  ],
  etiketter,
  keys: [
    { text: "kald plate som synker", color: IK.kald, kind: "fill" },
    { text: "vann fra platen", color: IK.vann, kind: "fill" },
    { text: "magma som stiger", color: IK.magma, kind: "fill" },
    { text: "jordskjelv", color: IK.skjelv, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Eksempel: Andesfjellene"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.16) % 1;
    const len = s.len;
    const t1 = slabTopp(len);
    const b1 = slabBunn(len, TYKK);
    const tS = slabBunn(len, SK);
    const slab = `M0 ${PL} L${GROP_X - 20} ${PL} ${t1.map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} ${b1.slice().reverse().map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} L${GROP_X - 20} ${PL + TYKK} L0 ${PL + TYKK} Z`;
    const skorpe = `M0 ${PL} L${GROP_X - 20} ${PL} ${t1.map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} ${tS.slice().reverse().map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} L${GROP_X - 20} ${PL + SK} L0 ${PL + SK} Z`;
    const kontLit = `${linjeD([[575, PL + 30], ...KONT_SKORPE_BUNN])} ${KONT_LIT_BUNN.slice().reverse().map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} Z`;
    const kont = `${linjeD(KONT_OVERFLATE)} ${KONT_SKORPE_BUNN.slice().reverse().map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} L575 ${PL + 30} Z`;
    const hav = `M0 ${HAV} L650 ${HAV} L612 150 L575 ${PL + 30} L${GROP_X - 20} ${PL} L0 ${PL} Z`;
    const skjelvT = [0.04, 0.14, 0.27, 0.4, 0.52, 0.64];
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-slab`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5f6f7e" />
            <stop offset="100%" stopColor="#3f5f86" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        <path d={hav} fill={`url(#${ID}-hav)`} data-nocheck="" />
        {/* havbunnsplaten */}
        <path d={slab} fill={`url(#${ID}-slab)`} stroke="#1e293b" strokeWidth={1.4} />
        <path d={skorpe} fill={IK.havbunn} stroke="#1e293b" strokeWidth={1} />
        {/* kontinentet */}
        <path d={kontLit} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1.2} />
        <path d={kont} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.4} />
        <path d="M612 150 L640 140 L680 150 L640 170 Z" fill={IK.sediment} opacity={0.6} data-nocheck="" />
        {/* bevegelse */}
        <Pil pts={[[150, 180], [330, 180]]} farge={IK.bevegelse} w={5} opacity={op(s.mot)} />
        <Pil pts={[[930, 120], [880, 120]]} farge={IK.bevegelse} w={4} opacity={op(s.mot * 0.8)} />
        <g opacity={op((len - 0.4) * 2)}>
          {[0.2, 0.55, 0.85].map((t) => {
            const a = under(t, TYKK / 2);
            const b = under(Math.min(1, t + 0.12), TYKK / 2);
            return <Pil key={t} pts={[a, b]} farge={IK.kald} w={5} />;
          })}
        </g>
        {/* vann */}
        <g opacity={op(s.vann)}>
          {[[740, 330], [770, 342], [800, 356]].map(([x, y], i) => (
            <Draper key={i} pts={[[x, y], [x + 8, 280], [x + 4, 248]]} farge={IK.vann} antall={3} fase={(fase + i * 0.3) % 1} r={4} kant="#0c4a6e" />
          ))}
          <path d={`M720 300 Q 790 250 860 310 Q 800 330 720 300 Z`} fill={`url(#${ID}-glod)`} opacity={0.8} data-nocheck="" />
        </g>
        {/* magma */}
        <g opacity={op(s.magma)}>
          <Draper pts={[[790, 290], [792, 236], [VULK_X, 176]]} farge={IK.magma} antall={4} fase={fase} r={5.5} />
          <ellipse cx={VULK_X} cy={160} rx={34} ry={13} fill={IK.magma} stroke="#7c2d12" strokeWidth={1.5} />
          <path d={`M${VULK_X} 148 L${VULK_X} 26`} stroke={IK.magma} strokeWidth={4} opacity={op(s.utbrudd)} />
        </g>
        {/* vulkaner */}
        <Vulkan x={VULK_X} y={72} h={46} w={110} aktiv={s.utbrudd} farge="#7a6458" />
        <Vulkan x={VULK_X + 74} y={78} h={26} w={62} farge="#6f5b50" opacity={op(0.4 + 0.6 * s.utbrudd)} />
        <g opacity={op(s.utbrudd)}>
          {[0, 1, 2, 3].map((i) => {
            const t = (fase * 2 + i / 4) % 1;
            return <circle key={i} cx={r1(VULK_X + Math.sin(i * 2.1) * 10 * t)} cy={r1(22 - t * 26)} r={r1(6 + t * 10)} fill="#94a3b8" opacity={op(0.75 * (1 - t))} data-nocheck="" />;
          })}
        </g>
        {/* jordskjelv */}
        <g opacity={op(s.skjelv)}>
          {skjelvT.map((t, i) => {
            const p = under(t, 6);
            return <Stjerne key={t} x={r1(p[0])} y={r1(p[1])} r={9} fase={(sek * 0.5 + i * 0.17) % 1} />;
          })}
        </g>
        <path d={`M0 ${HAV} L650 ${HAV}`} stroke="#93c5fd" strokeWidth={1.5} opacity={0.6} data-nocheck="" />
      </>
    );
  },
};

export const IndreSubduksjonFigur = lagFigur(def);
