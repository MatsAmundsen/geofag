/**
 * Figur 2.3 (geografi kap. 2, «Fra hverandre: spredning og rifter»): havbunnsspredning ved en midthavsrygg.
 *
 * Tverrsnitt med ryggen i midten. Varm mantel stiger, smelter delvis og fyller sprekker med magma som størkner
 * til ny havbunnsskorpe. Platene glir fra hverandre, og havbunnen blir eldre, kaldere og dypere jo lenger den
 * er fra ryggen. Farten i Atlanterhavet er i snitt om lag 2,5 cm i året, eller 25 km på en million år
 * (USGS, u.å.-h). Tegningen er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { K, linjeD, op, type P } from "./klima-modell-geo";
import { r1 } from "./steg-kit";
import { Draper, IK, IndreDefs, Stjerne } from "./indre-kit";

const ID = "irg";
const AKSE = 480;
const HAV = 54;
/** Havbunnen: høyest ved ryggen, dypere utover (eldre og kaldere litosfære). */
const bunn = (x: number) => 196 + 58 * Math.sqrt(Math.min(1, Math.abs(x - AKSE) / 470));
/** Bunnen av litosfæren: tynn ved ryggen, tykkere utover. */
const litBunn = (x: number) => 232 + 150 * Math.sqrt(Math.min(1, Math.abs(x - AKSE) / 470));
const SK = 18;
const XS = Array.from({ length: 49 }, (_, i) => i * 20);
const BUNN: P[] = XS.map((x) => [x, bunn(x)]);
const LITB: P[] = XS.map((x) => [x, litBunn(x)]);
const STRIPE = 46;
const ALDER = ["#ffb347", "#f59e0b", "#c2843a", "#8f7f6c", "#6f7a84", "#5d6873", "#525c66", "#4a525b", "#454c54", "#41474e", "#3d4248"];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Farge etter alder (avstand fra ryggen i antall bånd), glidende mellom fargene i ALDER. */
function alderFarge(t: number): string {
  const i = Math.max(0, Math.min(ALDER.length - 1.001, t - 0.5));
  const a = hex(ALDER[Math.floor(i)]);
  const b = hex(ALDER[Math.floor(i) + 1]);
  const u = i - Math.floor(i);
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * u)).join(",")})`;
}

type S = { stig: number; smelt: number; magma: number; spred: number; eld: number; skjelv: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const RYGG = L("midthavsrygg", AKSE, 132, { color: "#e0f2fe", at: [AKSE, 190], badge: [AKSE, 132] });
const HAVET = L("hav", 120, 120, { color: "#bae6fd", size: 13, badge: [120, 120] });

const etiketter: Lab[][] = [
  [RYGG, HAVET, L("varm mantel stiger", 300, 470, { color: IK.varmLys, weight: 800, at: [AKSE - 14, 440], badge: [330, 470] }), L("trykket avtar, og mantelen smelter delvis", 700, 340, { color: "#fed7aa", at: [AKSE + 30, 300], badge: [650, 340] })],
  [RYGG, HAVET, L("magma stiger i sprekker", 700, 300, { color: "#fed7aa", weight: 800, at: [AKSE + 4, 236], badge: [650, 300] }), L("lava størkner til ny havbunnsskorpe", 250, 160, { color: "#fde68a", at: [AKSE - 12, 200], badge: [300, 160] })],
  [RYGG, HAVET, L("platen glir mot vest", 210, 290, { color: IK.bevegelse, at: [260, 262], badge: [210, 300] }), L("platen glir mot øst", 750, 290, { color: IK.bevegelse, at: [700, 262], badge: [750, 300] }), L("Atlanterhavet: ca. 2,5 cm i året", AKSE, 104, { color: "#fde68a", size: 13, badge: [AKSE, 104] })],
  [RYGG, HAVET, L("yngst ved ryggen", 620, 160, { color: "#fde68a", at: [AKSE + 22, 205], badge: [620, 160] }), L("eldre, kaldere og dypere havbunn", 820, 190, { color: "#cbd5e1", at: [880, 252], badge: [820, 190] }), L("litosfæren blir tykkere utover", 760, 410, { color: "#f5e9e2", at: [820, 372], badge: [760, 420] })],
  [RYGG, HAVET, L("grunne jordskjelv langs ryggen", 260, 170, { color: IK.skjelv, at: [AKSE - 30, 214], badge: [300, 170] }), L("på Island ligger ryggen over havet", AKSE, 104, { color: "#fde68a", size: 13, badge: [AKSE, 104] })],
];

const def: Def<S> = {
  id: "indre-rygg",
  tekst: {
    heading: "Havbunnsspredning ved en midthavsrygg",
    title:
      "Tverrsnitt av havbunnen med en midthavsrygg i midten. Varm mantel stiger under ryggen, vist med røde piler, og smelter delvis når trykket avtar. Magma stiger i sprekker og størkner til ny havbunnsskorpe ved ryggen. Platene glir fra hverandre, og fargebåndene i skorpa viser at havbunnen er yngst ved ryggen og blir eldre utover. Eldre havbunn er kaldere, ligger dypere og har tykkere litosfære. Langs ryggen er det grunne jordskjelv.",
    caption: "",
  },
  faser: ["Mantelen stiger", "Magma fyller sprekker", "Platene glir fra hverandre", "Havbunnen eldes", "Jordskjelv og vulkaner"],
  status: [
    "1. Under ryggen stiger varm mantel langsomt opp. Når trykket avtar, smelter en liten del av bergarten. Smeltet bergart, magma, har lavere tetthet og samler seg under ryggen.",
    "2. Magmaen presser seg opp i sprekker langs ryggen. Den størkner i sprekkene eller renner ut som lava på havbunnen og blir til ny havbunnsskorpe.",
    "3. Platene beveger seg fra hverandre, og ny skorpe dannes hele tiden i midten. I Atlanterhavet er farten i snitt om lag 2,5 cm i året, altså 25 km på en million år.",
    "4. Skorpa blir eldre jo lenger den er fra ryggen. Eldre havbunn er kaldere, har høyere tetthet og ligger dypere. Litosfæren blir tykkere fordi mer av mantelen under kjøles ned og blir stiv.",
    "5. Langs ryggen er det vulkanisme og grunne jordskjelv. Det meste skjer under havet, men på Island ligger den midtatlantiske ryggen over havnivå.",
  ],
  bilder: [
    { stig: 0.3, smelt: 0, magma: 0, spred: 0, eld: 0, skjelv: 0 },
    { stig: 1, smelt: 1, magma: 0, spred: 0, eld: 0, skjelv: 0 },
    { stig: 1, smelt: 1, magma: 1, spred: 0, eld: 0, skjelv: 0 },
    { stig: 1, smelt: 1, magma: 0.5, spred: 1, eld: 0, skjelv: 0 },
    { stig: 0.6, smelt: 0.8, magma: 0.3, spred: 1, eld: 1, skjelv: 0 },
    { stig: 0.6, smelt: 0.8, magma: 0.6, spred: 1, eld: 0.3, skjelv: 1 },
  ],
  etiketter,
  keys: [
    { text: "varm mantel som stiger", color: IK.varm, kind: "fill" },
    { text: "magma", color: IK.magma, kind: "fill" },
    { text: "ung havbunnsskorpe", color: ALDER[0], kind: "fill" },
    { text: "gammel havbunnsskorpe", color: ALDER[6], kind: "fill" },
    { text: "litosfærisk mantel", color: IK.litMantel, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Fart fra USGS"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.16) % 1;
    const off = s.spred * STRIPE * 2 + (s.spred > 0.99 ? ((sek * 3) % STRIPE) : 0);
    const o = off % STRIPE;
    const stripes: { x0: number; x1: number; farge: string }[] = [];
    for (let k = 0; k < 12; k++) {
      const x0 = Math.max(0, (k - 1) * STRIPE + o);
      const x1 = k * STRIPE + o;
      if (x1 <= x0) continue;
      stripes.push({ x0, x1, farge: alderFarge((x0 + x1) / 2 / STRIPE) });
    }
    const hav = `M0 ${HAV} L960 ${HAV} L960 ${bunn(960)} ${BUNN.slice().reverse().map((p) => `L${p[0]} ${r1(p[1])}`).join(" ")} Z`;
    const skorpe = `${linjeD(BUNN)} L960 ${bunn(960) + SK} ${BUNN.slice().reverse().map((p) => `L${p[0]} ${r1(p[1] + SK)}`).join(" ")} Z`;
    const lit = `M0 ${bunn(0) + SK} ${BUNN.map((p) => `L${p[0]} ${r1(p[1] + SK)}`).join(" ")} L960 ${litBunn(960)} ${LITB.slice().reverse().map((p) => `L${p[0]} ${r1(p[1])}`).join(" ")} Z`;
    const smelte = `M${AKSE - 120} 380 Q ${AKSE - 40} 250 ${AKSE} ${bunn(AKSE) + SK + 4} Q ${AKSE + 40} 250 ${AKSE + 120} 380 Q ${AKSE} 400 ${AKSE - 120} 380 Z`;
    const eldAlpha = op(s.eld);
    return (
      <>
        <IndreDefs id={ID}>
          <clipPath id={`${ID}-sk`}>
            <path d={skorpe} />
          </clipPath>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        <path d={hav} fill={`url(#${ID}-hav)`} data-nocheck="" />
        <path d={lit} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1.2} />
        {/* smeltesone */}
        <path d={smelte} fill={`url(#${ID}-glod)`} opacity={op(s.smelt * 0.9)} data-nocheck="" />
        {/* skorpa i aldersbånd */}
        <g clipPath={`url(#${ID}-sk)`}>
          <path d={skorpe} fill={ALDER[ALDER.length - 1]} data-nocheck="" />
          {stripes.map(({ x0, x1, farge }, i) => (
            <g key={i}>
              <rect x={r1(AKSE + x0)} y={150} width={r1(x1 - x0)} height={140} fill={farge} stroke="#1f2937" strokeWidth={0.8} data-nocheck="" />
              <rect x={r1(AKSE - x1)} y={150} width={r1(x1 - x0)} height={140} fill={farge} stroke="#1f2937" strokeWidth={0.8} data-nocheck="" />
            </g>
          ))}
        </g>
        <path d={skorpe} fill="none" stroke="#1f2937" strokeWidth={1.2} />
        {/* eldre havbunn: markering */}
        <g opacity={eldAlpha}>
          <path d={linjeD(BUNN.filter((p) => p[0] >= AKSE))} stroke="#cbd5e1" strokeWidth={3} strokeDasharray="8 6" fill="none" />
          <path d={linjeD(LITB.filter((p) => p[0] >= AKSE))} stroke="#fde68a" strokeWidth={3} strokeDasharray="8 6" fill="none" />
          <Pil pts={[[600, 270], [600, litBunn(600) - 6]]} farge="#fde68a" w={3} />
          <Pil pts={[[800, 288], [800, litBunn(800) - 6]]} farge="#fde68a" w={3} />
        </g>
        {/* oppstrømning */}
        <g opacity={op(s.stig)}>
          <Pil pts={[[AKSE, 530], [AKSE, 400]]} farge={IK.varm} w={6} />
          <Pil pts={[[AKSE - 70, 530], [AKSE - 50, 420]]} farge={IK.varm} w={4} />
          <Pil pts={[[AKSE + 70, 530], [AKSE + 50, 420]]} farge={IK.varm} w={4} />
          <Strom pts={[[AKSE, 540], [AKSE, 390]]} farge={IK.magmaLys} antall={4} fase={fase} r={4} />
          <Pil pts={[[AKSE - 130, 410], [AKSE - 330, 450]]} farge="#fdba74" w={3.5} opacity={op(s.spred)} />
          <Pil pts={[[AKSE + 130, 410], [AKSE + 330, 450]]} farge="#fdba74" w={3.5} opacity={op(s.spred)} />
        </g>
        {/* magma i sprekker og lava */}
        <g opacity={op(s.magma)}>
          {[-10, 0, 10].map((dx, i) => (
            <path key={i} d={`M${AKSE + dx} ${bunn(AKSE) + SK + 6} L${AKSE + dx * 0.6} ${bunn(AKSE) - 1}`} stroke={IK.magma} strokeWidth={4} strokeLinecap="round" />
          ))}
          <Draper pts={[[AKSE, 330], [AKSE, bunn(AKSE) + SK]]} farge={IK.magma} antall={3} fase={fase} r={5} />
          <ellipse cx={AKSE} cy={bunn(AKSE) - 2} rx={20} ry={6} fill={IK.magmaLys} opacity={0.9} />
          {[0, 1, 2].map((i) => {
            const t = (fase + i / 3) % 1;
            return <circle key={i} cx={AKSE + (i - 1) * 8} cy={r1(bunn(AKSE) - 8 - t * 40)} r={r1(3 + t * 2)} fill="#e0f2fe" opacity={op(0.7 * (1 - t))} data-nocheck="" />;
          })}
        </g>
        {/* platebevegelse */}
        <g opacity={op(s.spred)}>
          <Pil pts={[[AKSE - 60, 236], [AKSE - 230, 252]]} farge={IK.bevegelse} w={5} />
          <Pil pts={[[AKSE + 60, 236], [AKSE + 230, 252]]} farge={IK.bevegelse} w={5} />
        </g>
        {/* jordskjelv */}
        <g opacity={op(s.skjelv)}>
          <Stjerne x={AKSE - 30} y={214} r={10} fase={(sek * 0.6) % 1} />
          <Stjerne x={AKSE + 34} y={218} r={8} fase={((sek * 0.6) + 0.4) % 1} />
          <Stjerne x={AKSE + 6} y={226} r={7} fase={((sek * 0.6) + 0.7) % 1} />
        </g>
        <path d={`M0 ${HAV} L960 ${HAV}`} stroke={K.regn} strokeWidth={1.5} opacity={0.6} data-nocheck="" />
      </>
    );
  },
};

export const IndreRyggFigur = lagFigur(def);
