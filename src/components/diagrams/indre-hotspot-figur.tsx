/**
 * Figur 2.11 (geografi kap. 2, «Varmeflekker utenfor plategrensene»): slik kan en varmeflekk bygge en øykjede.
 *
 * Tverrsnitt med hav, Stillehavsplaten og en varm kilde i mantelen under Hawaii. Platen flytter seg mot nordvest
 * over kilden, slik at nye vulkaner dannes over den mens eldre fraktes bort og eroderes. Hawaii ligger mer
 * enn 3200 km fra nærmeste plategrense. De eldste bergartene på Kauai er om lag 5,5 millioner år, mens Big Island
 * er under 0,7 millioner år. Hvor dypt kilden ligger, og om den står helt stille, er omdiskutert (USGS, u.å.-c).
 * Konstruert snitt, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IK, IndreDefs, Draper, Vulkan } from "./indre-kit";

const ID = "iho";
const HAV = 220;
const BUNN = 300;
const LIT = 380;
const HX = 720;
const AVST = 125;
const HMAX = 130;

type S = { plume: number; n: number; synk: number; pil: number };

const alderX = (a: number) => HX - Math.max(0, a - 0.5) * AVST;
const hoyde = (a: number, s: S) => {
  const vekst = Math.min(1, a / 0.5);
  const k = 0.35 + 0.25 * s.synk;
  return HMAX * vekst * Math.max(0.42, 1 - (k * Math.max(0, a - 0.5)) / 3);
};

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const PLATE = L("Stillehavsplaten (litosfæren)", 250, 348, { color: "#e7d8c8", size: 13, badge: [250, 348] });
const etiketter: Lab[][] = [
  [PLATE, L("varm kilde dypt i mantelen", 860, 470, { color: IK.varmLys, weight: 800, at: [HX + 20, 470], badge: [860, 470] })],
  [PLATE, L("magma smelter seg opp gjennom platen", 470, 440, { color: IK.magmaLys, at: [HX - 6, 350], badge: [470, 440] }), L("ny vulkan over kilden", 720, 110, { color: IK.magmaLys, weight: 800, at: [HX, BUNN - HMAX - 6], badge: [720, 110] })],
  [PLATE, L("platen flytter seg, vulkanen fraktes bort", 380, 110, { color: IK.tekst, weight: 800, at: [alderX(1.3), BUNN - HMAX + 6], badge: [380, 110] }), L("ny vulkan vokser", 800, 150, { color: IK.magmaLys, at: [HX, BUNN - 50], badge: [800, 150] })],
  [PLATE, L("Big Island: under 0,7 millioner år", 760, 110, { color: IK.magmaLys, weight: 800, at: [HX, BUNN - HMAX], badge: [760, 110] }), L("Kauai: ca. 5,5 millioner år", 330, 110, { color: "#e5e7eb", weight: 800, at: [alderX(3.5), BUNN - 90], badge: [330, 110] })],
  [PLATE, L("eldre øyer eroderes og blir lavere", 330, 110, { color: "#e5e7eb", weight: 800, at: [alderX(3.5), BUNN - 84], badge: [330, 110] }), L("undersjøiske fjell", 120, 180, { color: IK.vann, at: [alderX(5.5), BUNN - 58], badge: [120, 180] })],
];

const def: Def<S> = {
  id: "indre-hotspot",
  tekst: {
    heading: "En varmeflekk bygger en øykjede",
    title:
      "Tverrsnitt med hav, havbunn og Stillehavsplaten, og under platen en rød søyle av varmt materiale fra dypet av mantelen. Magma smelter seg opp gjennom platen og bygger en vulkan på havbunnen over kilden. Platen flytter seg mot venstre, mot nordvest, så vulkanen fraktes bort og en ny vulkan vokser over kilden. Etter hvert ligger en rekke øyer som blir eldre jo lenger fra kilden de ligger. Big Island er yngst, under 0,7 millioner år, og Kauai er om lag 5,5 millioner år. De eldste vulkanene er erodert og ligger som undersjøiske fjell.",
    caption: "",
  },
  faser: ["En varm kilde", "En vulkan vokser", "Platen flytter seg", "En kjede av øyer", "Eldre øyer eroderes"],
  status: [
    "1. Under Hawaii stiger varmt materiale fra dypet av mantelen. Hawaii ligger mer enn 3200 km fra nærmeste plategrense, så vulkanismen kan ikke forklares med en plategrense.",
    "2. Magma smelter seg opp gjennom platen. Lava hoper seg opp på havbunnen, og vulkanen vokser til den når over havflaten som en øy.",
    "3. Stillehavsplaten flytter seg mot nordvest over kilden. Vulkanen fraktes bort fra magmatilførselen og slutter å vokse, mens en ny vulkan begynner å vokse over kilden.",
    "4. Slik dannes en kjede av øyer som blir eldre jo lenger mot nordvest de ligger. Big Island er under 0,7 millioner år, mens de eldste bergartene på Kauai er om lag 5,5 millioner år.",
    "5. Jo lenger øyene er fraktet bort fra kilden, desto eldre og mer erodert er de. Kauai er sterkt erodert. Lenger mot nordvest fortsetter kjeden som undersjøiske fjell. Hvor dypt kilden ligger, og om den står helt stille, er omdiskutert.",
  ],
  bilder: [
    { plume: 0, n: 0, synk: 0, pil: 0 },
    { plume: 1, n: 0, synk: 0, pil: 0 },
    { plume: 1, n: 0.5, synk: 0, pil: 0 },
    { plume: 1, n: 1.3, synk: 0, pil: 1 },
    { plume: 1, n: 5.5, synk: 0, pil: 1 },
    { plume: 1, n: 5.5, synk: 1, pil: 1 },
  ],
  etiketter,
  keys: [
    { text: "varmt materiale som stiger", color: IK.varm, kind: "fill" },
    { text: "magma", color: IK.magma, kind: "fill" },
    { text: "platebevegelse", color: IK.bevegelse, kind: "line" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Kildens dybde og stabilitet er omdiskutert"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.3) % 1;
    const vulkaner = Array.from({ length: Math.floor(s.n) + 1 }, (_, i) => s.n - i).filter((a) => a > 0.02);
    const aktiv = vulkaner.some((a) => a < 0.75);
    const forskyv = (s.n * AVST) % 60;
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-plume`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ff5a3c" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffb347" stopOpacity="0.9" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={HAV} width={960} height={BUNN - HAV} fill={`url(#${ID}-hav)`} data-nocheck="" />
        <rect x={0} y={BUNN} width={960} height={LIT - BUNN} fill={`url(#${ID}-litm)`} data-nocheck="" />
        <rect x={0} y={LIT} width={960} height={540 - LIT} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={BUNN} width={960} height={7} fill={IK.havbunn} data-nocheck="" />
        {/* striper som viser at platen flytter seg */}
        {Array.from({ length: 18 }, (_, i) => (
          <line key={i} x1={r1(i * 60 - forskyv)} y1={BUNN + 18} x2={r1(i * 60 - forskyv + 18)} y2={LIT - 18} stroke="#866c60" strokeWidth={2} opacity={0.45} data-nocheck="" />
        ))}
        {/* plume */}
        <g opacity={op(s.plume)}>
          <path d={`M${HX - 34} 540 C ${HX - 30} 470 ${HX - 26} 430 ${HX - 70} ${LIT + 22} Q ${HX} ${LIT - 6} ${HX + 70} ${LIT + 22} C ${HX + 26} 430 ${HX + 30} 470 ${HX + 34} 540 Z`} fill={`url(#${ID}-plume)`} stroke="#b91c1c" strokeWidth={1.5} />
          <Pil pts={[[HX, 530], [HX, 430]]} farge={IK.varm} w={5} />
          <Draper pts={[[HX - 14, 528], [HX - 18, LIT + 18]]} farge={IK.magmaLys} antall={3} fase={f} r={4} />
          <Draper pts={[[HX + 14, 528], [HX + 18, LIT + 18]]} farge={IK.magmaLys} antall={3} fase={(f + 0.5) % 1} r={4} />
        </g>
        {/* magmakanal gjennom platen */}
        <g opacity={op(aktiv ? s.plume : 0)}>
          <path d={`M${HX - 7} ${LIT + 6} L${HX - 5} ${BUNN - 10} L${HX + 5} ${BUNN - 10} L${HX + 7} ${LIT + 6} Z`} fill={IK.magma} stroke="#7c2d12" strokeWidth={1.2} />
          <Draper pts={[[HX, LIT], [HX, BUNN - 20]]} farge={IK.magmaLys} antall={3} fase={f} r={3} />
        </g>
        {/* vulkaner */}
        {vulkaner.map((a) => {
          const h = hoyde(a, s);
          const x = alderX(a);
          if (x < -80) return null;
          return <Vulkan key={a.toFixed(2)} x={x} y={BUNN + 2} h={h} w={h * 1.25 + 30} bratt={false} aktiv={a < 0.75 ? 1 : 0} farge={a < 0.75 ? "#5b4a44" : a < 2.5 ? "#6b5b53" : "#7a6a60"} />;
        })}
        {/* havflaten over vulkanene */}
        <rect x={0} y={HAV} width={960} height={BUNN - HAV} fill="#2f78ab" opacity={0.28} data-nocheck="" />
        <line x1={0} y1={HAV} x2={960} y2={HAV} stroke="#bae6fd" strokeWidth={2} data-nocheck="" />
        <Pil pts={[[640, BUNN + 40], [420, BUNN + 40]]} farge={IK.bevegelse} w={5} opacity={s.pil} />
      </>
    );
  },
};

export const IndreHotspotFigur = lagFigur(def);
