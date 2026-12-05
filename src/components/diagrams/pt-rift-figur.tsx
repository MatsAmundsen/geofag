/**
 * Figur 2.9 (Geofag 1, «Platetektonikk», «Divergerende plategrense»): fra kontinental rift til smalt hav, med Afar
 * som trippelpunkt.
 *
 * Kontinentet buler opp, strekkes og brytes i normalforkastninger som gir en graben. Dekompresjonssmelting gir
 * vulkaner. Fortsetter strekket, kommer havet inn og ny havbunnsskorpe dannes, som i Rødehavet. I Afar møtes tre
 * riftarmer: Rødehavet, Adenbukta og Den østafrikanske riftdalen, der Den arabiske platen, Den nubiske platen og
 * Den somaliske platen glir fra hverandre. Riftdalen i Øst-Afrika er om lag 3000 km lang (Kious og Tilling, 1996).
 * Konstruert snitt, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { linjeD, op } from "./klima-modell-geo";
import { Draper, IndreDefs, Stjerne, Vulkan } from "./indre-kit";
import { L, PT, type P } from "./pt-geo";

const ID = "ptf";
const AKSE = 480;
const Y0 = 262;
const SKORPE = 64;
const LIT = 150;
const gauss = (x: number, b: number) => Math.exp(-((x - AKSE) ** 2) / (2 * b * b));

type S = { dome: number; rift: number; vulk: number; hav: number; kart: number };

/** Overflaten på én halvdel (side −1 = vest, 1 = øst), før forskyvning. */
function overflate(x: number, s: S): number {
  const dx = Math.abs(x - AKSE);
  let y = Y0 - 26 * s.dome * gauss(x, 170);
  if (dx < 44) y += 52 * s.rift;
  else if (dx < 96) y += 24 * s.rift * (1 - (dx - 44) / 70);
  return y;
}
const skorpeBunn = (x: number, s: S) => Math.max(overflate(x, s) + 18, Y0 + SKORPE - 30 * s.rift * gauss(x, 90) - 8 * s.dome * gauss(x, 170));
const litBunn = (x: number, s: S) => Math.max(skorpeBunn(x, s) + 16, Y0 + LIT - 95 * Math.max(s.rift, s.dome * 0.5) * gauss(x, 120));
const HAVNIVAA = Y0 + 22;

const etiketter: Lab[][] = [
  [
    L("varm mantel stiger under kontinentet", 250, 500, { color: PT.varmLys, weight: 800, at: [AKSE - 10, 470], badge: [250, 500] }),
    L("skorpen buler opp", AKSE, 186, { color: PT.tekst, at: [AKSE, Y0 - 30], badge: [AKSE, 186] }),
    L("kontinentalskorpe", 140, 300, { color: "#3b2a16", halo: "#e9d6b4", badge: [140, 300] }),
    L("litosfærisk mantel", 140, 370, { color: "#f5e9e2", badge: [140, 370] }),
  ],
  [
    L("strekk", 230, 186, { color: PT.bevegelse, at: [260, 230], badge: [200, 190] }),
    L("normalforkastning", 300, 150, { color: PT.tekst, at: [AKSE - 46, Y0 + 20], badge: [300, 150] }),
    L("graben: riftdal med innsjø", AKSE + 190, 150, { color: PT.vannLys, at: [AKSE + 10, Y0 + 40], badge: [AKSE + 190, 150] }),
    L("skorpen blir tynnere", 760, 380, { color: "#f3dfbf", at: [AKSE + 60, Y0 + SKORPE - 24], badge: [760, 380] }),
  ],
  [
    L("trykket faller: dekompresjonssmelting", 760, 470, { color: PT.oransjeLys, at: [AKSE + 50, 400], badge: [760, 470] }),
    L("vulkaner langs riftdalen", 250, 150, { color: PT.gul, at: [AKSE - 120, Y0 - 52], badge: [250, 150] }),
    L("jordskjelv langs forkastningene", 760, 150, { color: PT.skjelv, at: [AKSE + 50, Y0 + 30], badge: [760, 150] }),
    L("i dag: Den østafrikanske riftdalen", AKSE, 110, { color: PT.dempet, size: 13, weight: 600, badge: [AKSE, 110] }),
  ],
  [
    L("havet strømmer inn", AKSE, 186, { color: PT.vannLys, at: [AKSE, Y0 + 30], badge: [AKSE, 186] }),
    L("ny havbunnsskorpe", 300, 470, { color: PT.gul, at: [AKSE - 10, Y0 + 78], badge: [300, 470] }),
    L("platene glir fra hverandre", 760, 186, { color: PT.bevegelse, at: [700, 236], badge: [760, 186] }),
    L("i dag: Rødehavet", AKSE, 110, { color: PT.dempet, size: 13, weight: 600, badge: [AKSE, 110] }),
  ],
  [
    L("Afar: trippelpunkt", 820, 104, { color: PT.gul, at: [700, 100], badge: [880, 120], anchor: "middle" }),
    L("Rødehavet", 600, 40, { color: PT.vannLys, size: 13, at: [656, 60], badge: [600, 40] }),
    L("Adenbukta", 870, 80, { color: PT.vannLys, size: 13, at: [800, 112], badge: [880, 70] }),
    L("Den østafrikanske riftdalen", 820, 196, { color: PT.oransjeLys, size: 13, at: [702, 172], badge: [820, 196] }),
    L("arabisk plate", 760, 34, { color: PT.dempet, size: 12, weight: 600, narrowHide: true }),
    L("nubisk plate", 612, 128, { color: PT.dempet, size: 12, weight: 600, narrowHide: true }),
    L("somalisk plate", 790, 150, { color: PT.dempet, size: 12, weight: 600, narrowHide: true }),
    L("havet strømmer inn", 300, 210, { color: PT.vannLys, at: [AKSE - 30, Y0 + 30], badge: [300, 210] }),
  ],
];

const def: Def<S> = {
  id: "pt-rift",
  tekst: {
    heading: "Fra riftdal til nytt hav",
    title:
      "Tverrsnitt gjennom et kontinent som revner. Varm mantel stiger, vist med røde piler, og skorpen buler opp. Strekk bryter skorpen langs skrå normalforkastninger, og en blokk synker ned til en graben med en innsjø. Skorpen og litosfæren blir tynnere, trykket på mantelen faller, og den smelter delvis, så det dannes vulkaner langs riftdalen. Til slutt strømmer havet inn, og ny havbunnsskorpe dannes i midten, som i Rødehavet. Et lite kart øverst til høyre viser Afar, der Rødehavet, Adenbukta og Den østafrikanske riftdalen møtes i et trippelpunkt.",
    caption: "",
  },
  faser: ["Oppbuling", "Strekk og graben", "Smelting og vulkaner", "Havet kommer inn", "Trippelpunkt i Afar"],
  status: [
    "1. Varm mantel under kontinentet løfter skorpen. Den buler opp, og litosfæren begynner å strekkes.",
    "2. Den øverste, sprø skorpen revner langs skrå normalforkastninger. Blokken i midten synker ned og blir en riftdal (graben), ofte med innsjøer.",
    "3. Når litosfæren tynnes, faller trykket på mantelen under, og den smelter delvis. Magmaen gir vulkaner, og forkastningene gir jordskjelv.",
    "4. Fortsetter strekket, synker riftdalen under havnivå. Havet strømmer inn, og ny havbunnsskorpe dannes i midten. Slik er Rødehavet i dag.",
    "5. I Afar møtes tre riftarmer i et trippelpunkt. Rødehavet og Adenbukta har allerede havbunnsspredning, mens Den østafrikanske riftdalen fortsatt er en kontinental rift.",
  ],
  bilder: [
    { dome: 0, rift: 0, vulk: 0, hav: 0, kart: 0 },
    { dome: 1, rift: 0, vulk: 0, hav: 0, kart: 0 },
    { dome: 0.7, rift: 1, vulk: 0, hav: 0, kart: 0 },
    { dome: 0.6, rift: 1, vulk: 1, hav: 0, kart: 0 },
    { dome: 0.4, rift: 1, vulk: 0.4, hav: 1, kart: 0 },
    { dome: 0.4, rift: 1, vulk: 0.4, hav: 1, kart: 1 },
  ],
  etiketter,
  keys: [
    { text: "varm mantel som stiger", color: PT.varm, kind: "fill" },
    { text: "magma", color: PT.magma, kind: "fill" },
    { text: "ny havbunnsskorpe", color: PT.havbunn, kind: "fill" },
    { text: "jordskjelv", color: PT.skjelv, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Kart over Afar forenklet"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.16) % 1;
    const sep = 70 * s.hav;
    const XS = Array.from({ length: 49 }, (_, i) => i * 10);
    const halv = (side: -1 | 1) => {
      const xs = side < 0 ? XS.filter((x) => x <= AKSE) : XS.map((x) => 960 - x).filter((x) => x >= AKSE).reverse();
      const flytt = (x: number) => x + side * sep;
      const topp: P[] = xs.map((x) => [flytt(x), overflate(x, s)]);
      const sk: P[] = xs.map((x) => [flytt(x), skorpeBunn(x, s)]);
      const lit: P[] = xs.map((x) => [flytt(x), litBunn(x, s)]);
      return { topp, sk, lit };
    };
    const V = halv(-1);
    const H = halv(1);
    const flate = (a: P[], b: P[]) => `${linjeD(a)} ${b.slice().reverse().map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} Z`;
    const smelte = `M${AKSE - 120} 470 Q ${AKSE - 50} ${litBunn(AKSE, s) + 40} ${AKSE} ${litBunn(AKSE, s) - 10} Q ${AKSE + 50} ${litBunn(AKSE, s) + 40} ${AKSE + 120} 470 Q ${AKSE} 490 ${AKSE - 120} 470 Z`;
    const g = 44 + sep;
    const bunnG = Y0 + 52 * s.rift;
    const havD = `M${AKSE - g} ${HAVNIVAA} L${AKSE + g} ${HAVNIVAA} L${AKSE + g} ${r1(bunnG)} L${AKSE + sep} ${r1(bunnG)} L${AKSE + sep} ${Y0 + 64} L${AKSE - sep} ${Y0 + 64} L${AKSE - sep} ${r1(bunnG)} L${AKSE - g} ${r1(bunnG)} Z`;
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={Y0 + 40} fill={`url(#${ID}-him)`} data-nocheck="" />
        {/* ny havbunnsskorpe i åpningen mellom halvdelene */}
        <g opacity={op(s.hav)}>
          <rect x={AKSE - sep - 2} y={Y0 + 64} width={2 * sep + 4} height={14} fill={PT.havbunn} stroke="#1e293b" strokeWidth={1} />
          <rect x={AKSE - sep - 2} y={Y0 + 78} width={2 * sep + 4} height={10} fill={`url(#${ID}-litm)`} />
          <path d={`M${AKSE} ${Y0 + 64} L${AKSE} ${Y0 + 88}`} stroke={PT.magmaLys} strokeWidth={3} />
        </g>
        {/* halvdelene */}
        {[V, H].map((h, i) => (
          <g key={i}>
            <path d={flate(h.sk, h.lit)} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1.2} />
            <path d={flate(h.topp, h.sk)} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.4} />
          </g>
        ))}
        {/* forkastninger */}
        <g opacity={op(s.rift)}>
          {[-1, 1].flatMap((side) => [44, 96].map((d) => {
            const x = AKSE + side * (d + sep);
            return <path key={`${side}${d}`} d={`M${r1(x)} ${r1(overflate(AKSE + side * d, s) - 6)} L${r1(x - side * 26)} ${r1(Y0 + SKORPE - 26)}`} stroke="#1c1512" strokeWidth={2.2} />;
          }))}
          {/* innsjø i graben, senere hav */}
          <path d={havD} fill={`url(#${ID}-hav)`} opacity={op(s.hav)} />
          <path d={`M${AKSE - 40} ${r1(Y0 + 52 * s.rift - 8)} L${AKSE + 40} ${r1(Y0 + 52 * s.rift - 8)} L${AKSE + 36} ${r1(Y0 + 52 * s.rift)} L${AKSE - 36} ${r1(Y0 + 52 * s.rift)} Z`} fill={PT.vann} opacity={op(s.rift * (1 - s.hav))} />
        </g>
        {/* mantel og smelting */}
        <g opacity={op(Math.max(s.dome, s.rift * 0.6))}>
          <Pil pts={[[AKSE, 535], [AKSE, 440]]} farge={PT.varm} w={6} />
          <Pil pts={[[AKSE - 90, 535], [AKSE - 60, 455]]} farge={PT.varm} w={4} />
          <Pil pts={[[AKSE + 90, 535], [AKSE + 60, 455]]} farge={PT.varm} w={4} />
          <Strom pts={[[AKSE, 540], [AKSE, 430]]} farge={PT.magmaLys} antall={4} fase={fase} r={4} />
        </g>
        <path d={smelte} fill={`url(#${ID}-glod)`} opacity={op(s.vulk * 0.9 + s.hav * 0.3)} data-nocheck="" />
        <g opacity={op(s.vulk)}>
          {[-1, 1].map((side) => (
            <Draper key={side} pts={[[AKSE + side * 30, 420], [AKSE + side * 80, skorpeBunn(AKSE + side * 90, s) - 4], [AKSE + side * (120 + sep), overflate(AKSE + side * 120, s) - 6]]} farge={PT.magma} antall={3} fase={(fase + (side > 0 ? 0.5 : 0)) % 1} r={4.5} />
          ))}
          <Vulkan x={AKSE - 120 - sep} y={r1(overflate(AKSE - 120, s) + 2)} h={44} w={96} aktiv={1} farge="#6f5b50" />
          <Vulkan x={AKSE + 130 + sep} y={r1(overflate(AKSE + 130, s) + 2)} h={30} w={74} aktiv={0.6} farge="#7a6458" />
          <Stjerne x={AKSE + 50 + sep} y={Y0 + 30} r={9} fase={(sek * 0.6) % 1} />
          <Stjerne x={AKSE - 60 - sep} y={Y0 + 40} r={8} fase={((sek * 0.6) + 0.5) % 1} />
        </g>
        {/* strekkpiler */}
        <g opacity={op(Math.max(s.rift, s.hav))}>
          <Pil pts={[[300, 236], [190, 236]]} farge={PT.bevegelse} w={5} />
          <Pil pts={[[660, 236], [770, 236]]} farge={PT.bevegelse} w={5} />
        </g>
        <Kart s={s} />
      </>
    );
  },
};

/** Lite skjematisk kart over Afar øverst til høyre. */
function Kart({ s }: { s: S }) {
  const a = op(s.kart);
  if (a <= 0.01) return null;
  const c: P = [700, 100];
  return (
    <g aria-hidden="true" opacity={a}>
      <rect x={560} y={14} width={386} height={196} rx={10} fill="#d4b68a" stroke={PT.skala} strokeWidth={2} />
      {/* Rødehavet mot nordvest og Adenbukta mot øst */}
      <path d={`M${c[0] - 6} ${c[1] - 4} L${c[0] - 150} 16 L${c[0] - 120} 16 L${c[0] + 8} ${c[1] - 10} Z`} fill="#3b82c4" stroke="#1e3a5f" strokeWidth={1.2} />
      <path d={`M${c[0] + 4} ${c[1] - 6} L944 ${c[1] - 40} L944 ${c[1] + 10} L${c[0] + 10} ${c[1] + 6} Z`} fill="#3b82c4" stroke="#1e3a5f" strokeWidth={1.2} />
      {/* riftdalen mot sør */}
      <path d={`M${c[0]} ${c[1] + 6} L${c[0] - 16} ${c[1] + 50} L${c[0] - 30} 208`} stroke="#b45309" strokeWidth={5} fill="none" strokeDasharray="10 5" />
      <circle cx={c[0]} cy={c[1]} r={9} fill={PT.gul} stroke="#78350f" strokeWidth={2} />
      <Pil pts={[[790, 50], [826, 32]]} farge="#1f2937" w={3} />
      <Pil pts={[[650, 150], [614, 156]]} farge="#1f2937" w={3} />
      <Pil pts={[[780, 170], [818, 176]]} farge="#1f2937" w={3} />
    </g>
  );
}

export const PtRiftFigur = lagFigur(def);
