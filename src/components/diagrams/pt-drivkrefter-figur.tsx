/**
 * Figur 2.4 (Geofag 1, «Platetektonikk», «Hva holder platedriften i gang?»): mantelkonveksjon og de fire kreftene
 * på en havbunnsplate: ryggskyv, platetrekk, manteldrag og grøftesug.
 *
 * Følger kapitteltekstens kilder: platetrekk er den største kraften, og plater som er festet til en synkende plate,
 * beveger seg raskest (Forsyth og Uyeda, 1975). Midthavsryggen ligger 2–3 km over dyphavssletten. Basalt og gabbro
 * blir til eklogitt (ca. 3,5 g/cm³) ved 40–60 km dyp. Spredningsfarten er 2–5 cm i året i Atlanterhavet og
 * 6–16 cm i året langs Øst-Stillehavsryggen (NOAA, u.å.-a). Konstruert snitt, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { linjeD, op } from "./klima-modell-geo";
import { Draper, IndreDefs, Vulkan } from "./indre-kit";
import { L, PT, baand, bez, type P } from "./pt-geo";

const ID = "ptd";
const HAV = 104;
const RX = 170;
const GX = 720;
const SPENN = GX - RX;
const tAv = (x: number) => Math.min(1, Math.abs(x - RX) / SPENN);
const bunn = (x: number) => 146 + 56 * Math.sqrt(tAv(x));
const litB = (x: number) => bunn(x) + 10 + 60 * Math.sqrt(tAv(x));
const XS = Array.from({ length: 56 }, (_, i) => i * 10 + 0).filter((x) => x <= GX);
const TYKK = litB(GX) - bunn(GX);
/** Oversiden av den synkende platen, t = 0 ved gropen. */
const slab = (t: number): P => [GX + 210 * t, bunn(GX) + 18 * t + 330 * t * t];
function normal(t: number): P {
  const a = slab(Math.max(0, t - 0.01));
  const b = slab(Math.min(1, t + 0.01));
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}
const inni = (t: number, d: number): P => {
  const p = slab(t);
  const n = normal(t);
  return [p[0] + n[0] * d, p[1] + n[1] * d];
};
const TS = Array.from({ length: 31 }, (_, i) => i / 30);
/** Fra hvilken t platen er eklogitt (om lag 60 px under havbunnen ved gropen). */
const T_EKL = 0.32;

type S = { konv: number; avkjol: number; rygg: number; trekk: number; drag: number; sum: number };

const RYGG = L("midthavsrygg", RX, 72, { color: "#e0f2fe", at: [RX, bunn(RX) - 4], badge: [RX, 72] });
const GROP = L("dyphavsgrop", GX - 30, 72, { color: "#e0f2fe", at: [GX + 2, bunn(GX) + 4], badge: [GX - 30, 72] });

const etiketter: Lab[][] = [
  [
    RYGG,
    GROP,
    L("varm mantel stiger under ryggen", 300, 330, { color: PT.varmLys, weight: 800, at: [RX + 12, 300], badge: [300, 340] }),
    L("kald plate synker i mantelen", 620, 470, { color: PT.kaldLys, weight: 800, at: [inni(0.62, 30)[0] - 6, inni(0.62, 30)[1]], badge: [600, 480] }),
    L("mantelen er fast, men kryper noen cm i året", 430, 455, { color: PT.dempet, size: 13, weight: 600, badge: [430, 455] }),
  ],
  [
    RYGG,
    GROP,
    L("ung, varm og tynn litosfære", 300, 270, { color: PT.oransjeLys, at: [270, litB(270) - 6], badge: [300, 280] }),
    L("gammel, kald og tykk litosfære", 560, 330, { color: PT.kaldLys, at: [620, litB(620) - 8], badge: [560, 340] }),
    L("platen blir tettere enn astenosfæren under", 470, 390, { color: PT.tekst, size: 13, badge: [470, 400] }),
  ],
  [
    RYGG,
    GROP,
    L("ryggskyv: platen glir ned fra den høye ryggen", 420, 300, { color: PT.gul, weight: 800, at: [360, litB(360) - 14], badge: [440, 300] }),
    L("ryggen ligger 2–3 km over dyphavssletten", 420, 60, { color: PT.dempet, size: 13, weight: 600, badge: [420, 56] }),
  ],
  [
    RYGG,
    GROP,
    L("eklogitt, ca. 3,5 g/cm³", 640, 420, { color: "#c7d2fe", at: [inni(0.5, TYKK / 2)[0], inni(0.5, TYKK / 2)[1]], badge: [620, 440] }),
    L("platetrekk: den største kraften", 520, 300, { color: PT.kaldLys, weight: 800, at: [inni(0.72, TYKK / 2)[0] - 10, inni(0.72, TYKK / 2)[1]], badge: [480, 300] }),
    L("basalt blir til eklogitt ved 40–60 km dyp", 430, 455, { color: PT.dempet, size: 13, weight: 600, badge: [430, 455] }),
  ],
  [
    RYGG,
    GROP,
    L("manteldrag: kan hjelpe eller bremse", 410, 330, { color: PT.oransjeLys, at: [420, litB(420) + 12], badge: [410, 340] }),
    L("grøftesug drar platen over mot gropen", 830, 60, { color: PT.vannLys, at: [800, 150], badge: [850, 56] }),
  ],
  [
    RYGG,
    GROP,
    L("platetrekk", 640, 300, { color: PT.kaldLys, weight: 800, at: [inni(0.6, TYKK / 2)[0] - 12, inni(0.6, TYKK / 2)[1]], badge: [610, 300] }),
    L("ryggskyv", 330, 250, { color: PT.gul, weight: 800, at: [330, litB(330) - 18], badge: [330, 280] }),
    L("plater med synkende plate beveger seg raskest", 420, 60, { color: PT.tekst, size: 13, badge: [420, 56] }),
    L("Øst-Stillehavsryggen: 6–16 cm i året", 300, 472, { color: PT.oransjeLys, size: 13, badge: [300, 470] }),
    L("Atlanterhavet: 2–5 cm i året", 300, 494, { color: PT.dempet, size: 13, badge: [300, 494] }),
  ],
];

const def: Def<S> = {
  id: "pt-drivkrefter",
  tekst: {
    heading: "Hva driver platene? Konveksjon og fire krefter",
    title:
      "Tverrsnitt fra en midthavsrygg til venstre til en dyphavsgrop og et kontinent til høyre. Under ryggen stiger varm mantel, vist med røde piler, og ved gropen synker en kald havbunnsplate ned i mantelen, vist med blå piler. Litosfæren er tynn og varm ved ryggen og blir tykkere og kaldere mot gropen. Gule piler viser ryggskyv, der platen glir ned fra den høye ryggen. En stor blå pil viser platetrekk, der den tunge, synkende delen av platen omdannet til eklogitt trekker resten med seg. Oransje piler under platen viser manteldrag, og en lyseblå pil viser grøftesug mot gropen. Til slutt sammenlignes kreftene: platetrekk er størst.",
    caption: "",
  },
  faser: ["Konveksjon", "Platen avkjøles", "Ryggskyv", "Platetrekk", "Manteldrag og grøftesug", "Sammenlign kreftene"],
  status: [
    "1. Varme fra jordas indre holder mantelen i langsom bevegelse. Varm mantel stiger under ryggen, og kald havbunnsplate synker ved dyphavsgropen.",
    "2. Platen avkjøles på vei bort fra ryggen. Mantelen under fester seg til undersiden, og litosfæren blir tykkere, kaldere og tettere.",
    "3. Ryggen ligger høyt fordi mantelen under er varm. Platen glir ned skråningen fra ryggen. Det kalles ryggskyv.",
    "4. Den synkende platen blir til tung eklogitt og drar resten av platen etter seg. Platetrekk er den største kraften.",
    "5. Friksjon mot astenosfæren kan hjelpe eller bremse platen (manteldrag). Når platen synker bratt, suges platen over mot gropen (grøftesug).",
    "6. Plater som er festet til en synkende plate, beveger seg raskest. Derfor regnes platetrekk som den viktigste drivkraften.",
  ],
  bilder: [
    { konv: 0.3, avkjol: 0, rygg: 0, trekk: 0, drag: 0, sum: 0 },
    { konv: 1, avkjol: 0, rygg: 0, trekk: 0, drag: 0, sum: 0 },
    { konv: 0.4, avkjol: 1, rygg: 0, trekk: 0, drag: 0, sum: 0 },
    { konv: 0.3, avkjol: 0.5, rygg: 1, trekk: 0, drag: 0, sum: 0 },
    { konv: 0.3, avkjol: 0.3, rygg: 0.3, trekk: 1, drag: 0, sum: 0 },
    { konv: 0.3, avkjol: 0.3, rygg: 0.3, trekk: 0.4, drag: 1, sum: 0 },
    { konv: 0.2, avkjol: 0.3, rygg: 1, trekk: 1, drag: 0.5, sum: 1 },
  ],
  etiketter,
  keys: [
    { text: "varm mantel som stiger", color: PT.varm, kind: "fill" },
    { text: "kald plate som synker", color: PT.kald, kind: "fill" },
    { text: "ryggskyv", color: PT.gul, kind: "fill" },
    { text: "manteldrag", color: "#fdba74", kind: "fill" },
    { text: "grøftesug", color: PT.vannLys, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Krefter etter Forsyth og Uyeda (1975)"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.12) % 1;
    const B: P[] = XS.map((x) => [x, bunn(x)]);
    const LB: P[] = XS.map((x) => [x, litB(x)]);
    const slabTopp = TS.map((t) => slab(t));
    const slabBunn = TS.map((t) => inni(t, TYKK));
    const plate = baand([...B, ...slabTopp.slice(1)], [...LB, ...slabBunn.slice(1)]);
    const ekl = baand(TS.filter((t) => t >= T_EKL).map((t) => slab(t)), TS.filter((t) => t >= T_EKL).map((t) => inni(t, TYKK)));
    const skorpe = baand([...B, ...slabTopp.slice(1)], [...B.map((p) => [p[0], p[1] + 9] as P), ...TS.slice(1).map((t) => inni(t, 9))]);
    const hav = `M0 ${HAV} L790 ${HAV} L760 130 L${GX + 10} ${bunn(GX)} ${B.slice().reverse().map((p) => `L${p[0]} ${r1(p[1])}`).join(" ")} Z`;
    const kontY = (x: number) => Math.min(slab(Math.min(1, (x - GX) / 210))[1] - 4, 250);
    const kont = `M${GX + 12} ${bunn(GX) + 4} L760 130 L790 ${HAV - 2} L830 92 L960 90 L960 ${kontY(960)} ${Array.from({ length: 13 }, (_, i) => 960 - i * 20).map((x) => `L${x} ${r1(Math.min(kontY(x), 196))}`).join(" ")} Z`;
    const kontLit = `M${GX + 12} ${bunn(GX) + 6} ${Array.from({ length: 13 }, (_, i) => GX + 12 + i * 19).map((x) => `L${x} ${r1(Math.min(kontY(x), 196))}`).join(" ")} L960 ${kontY(960)} ${Array.from({ length: 13 }, (_, i) => 960 - i * 19).map((x) => `L${x} ${r1(kontY(x))}`).join(" ")} Z`;
    // konveksjonsløkke
    const opp: P[] = [[RX, 520], [RX, 250]];
    const tilHoyre: P[] = bez([RX + 30, 280], [420, 330], [GX - 40, 330]);
    const retur: P[] = bez([860, 520], [520, 560], [RX + 40, 510]);
    const venstre: P[] = bez([RX - 30, 280], [90, 320], [20, 340]);
    // kraftpiler
    const ryggskyv: P[][] = [[[230, litB(230) - 12], [330, litB(330) - 12]], [[420, litB(420) - 14], [520, litB(520) - 14]]];
    const dragPiler: P[] = [300, 450, 600].map((x) => [x, litB(x) + 14]);
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-plate`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#b45a3a" />
            <stop offset="45%" stopColor="#6e5a52" />
            <stop offset="100%" stopColor="#3f5f86" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        <path d={hav} fill={`url(#${ID}-hav)`} data-nocheck="" />
        {/* konveksjon */}
        <g opacity={op(s.konv)}>
          <Pil pts={opp} farge={PT.varm} w={7} />
          <Pil pts={[[RX - 60, 520], [RX - 40, 300]]} farge={PT.varm} w={4} />
          <Pil pts={[[RX + 60, 520], [RX + 40, 300]]} farge={PT.varm} w={4} />
          <Pil pts={tilHoyre} farge="#fdba74" w={3.5} dash="10 6" />
          <Pil pts={venstre} farge="#fdba74" w={3.5} dash="10 6" />
          <Pil pts={retur} farge="#94a3b8" w={3.5} dash="10 6" />
          <Strom pts={opp} farge={PT.magmaLys} antall={4} fase={fase} r={4} />
          <Strom pts={retur} farge="#cbd5e1" antall={5} fase={fase} r={3.5} />
        </g>
        {/* platen */}
        <path d={plate} fill={s.avkjol > 0.05 ? `url(#${ID}-plate)` : `url(#${ID}-litm)`} stroke="#1e293b" strokeWidth={1.4} />
        <path d={plate} fill={`url(#${ID}-litm)`} opacity={op(1 - s.avkjol)} data-nocheck="" />
        <path d={ekl} fill={PT.eklogitt} opacity={op(0.3 + 0.7 * s.trekk)} stroke="#1e3a8a" strokeWidth={1} />
        <path d={skorpe} fill={PT.havbunn} stroke="#1e293b" strokeWidth={1} />
        {/* kontinent */}
        <path d={kontLit} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1.2} />
        <path d={kont} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.4} />
        <Vulkan x={880} y={90} h={36} w={90} farge="#7a6458" aktiv={0.6} />
        <Draper pts={[[860, 270], [872, 180], [880, 100]]} farge={PT.magma} antall={3} fase={fase} r={4} opacity={0.8} />
        {/* ryggen og platebevegelse */}
        <path d={`M${RX - 14} ${r1(bunn(RX) + 1)} L${RX} ${r1(bunn(RX) + 8)} L${RX + 14} ${r1(bunn(RX) + 1)}`} stroke={PT.magmaLys} strokeWidth={3} fill="none" />
        <Pil pts={[[RX + 40, 124], [RX + 170, 124]]} farge={PT.bevegelse} w={4} />
        <Pil pts={[[RX - 40, 124], [RX - 150, 124]]} farge={PT.bevegelse} w={4} />
        {/* avkjøling */}
        <g opacity={op(s.avkjol)}>
          <path d={linjeD(LB)} stroke={PT.gul} strokeWidth={3} strokeDasharray="8 6" fill="none" />
          {[300, 470, 640].map((x) => (
            <Pil key={x} pts={[[x, litB(x) + 34], [x, litB(x) + 6]]} farge={PT.kaldLys} w={3} />
          ))}
        </g>
        {/* ryggskyv */}
        <g opacity={op(s.rygg)}>
          {ryggskyv.map((p, i) => (
            <Pil key={i} pts={p} farge={PT.gul} w={6} />
          ))}
          <path d={`M${RX + 20} ${bunn(RX) - 14} L${RX + 20} ${bunn(GX - 120) + 2}`} stroke={PT.dempet} strokeWidth={1.5} strokeDasharray="4 4" />
          <path d={`M${RX + 14} ${bunn(RX) - 14} L${RX + 26} ${bunn(RX) - 14} M${RX + 14} ${bunn(GX - 120) + 2} L${RX + 26} ${bunn(GX - 120) + 2}`} stroke={PT.dempet} strokeWidth={1.5} />
        </g>
        {/* platetrekk */}
        <g opacity={op(s.trekk)}>
          <Pil pts={[inni(0.45, TYKK / 2), inni(0.95, TYKK / 2)]} farge={PT.kald} w={9} />
          <Pil pts={[[GX - 160, litB(GX - 160) - 30], [GX - 40, litB(GX - 40) - 30]]} farge={PT.kald} w={5} />
        </g>
        {/* manteldrag og grøftesug */}
        <g opacity={op(s.drag)}>
          {dragPiler.map((p, i) => (
            <Pil key={i} pts={[p, [p[0] + (i === 1 ? -50 : 50), p[1] + 2]]} farge="#fdba74" w={3.5} />
          ))}
          <Pil pts={[[800, 150], [745, 150]]} farge={PT.vannLys} w={5} />
          <Strom pts={[inni(0.3, TYKK + 10), inni(0.6, TYKK + 24)]} farge={PT.vannLys} antall={3} fase={fase} r={3} />
        </g>
        {/* sammenligning */}
        <g opacity={op(s.sum)}>
          <rect x={60} y={450} width={480} height={60} rx={10} fill="#0b1620" opacity={0.85} stroke={PT.skala} strokeWidth={1.2} />
        </g>
      </>
    );
  },
};

export const PtDrivkrefterFigur = lagFigur(def);
