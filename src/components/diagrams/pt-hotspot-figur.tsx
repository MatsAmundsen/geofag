/**
 * Figur 2.14 (Geofag 1, «Platetektonikk», «Hotspots»): Stillehavsplaten glir over en mantelplym, og Hawaii-øyene
 * blir eldre mot nordvest. Figuren viser hotspoten som bevis for platebevegelse. Vulkanismen er utdypet i
 * kapitlet om vulkaner.
 *
 * Aldrene følger kapitteltekstens kilder: Kauai er om lag 5,5 millioner år (Kious og Tilling, 1996), Oahu om lag 3
 * og Maui om lag 1 million år (Clague og Dalrymple, 1987), og Midway om lag 28 millioner år. Knekken mellom
 * Hawaii-ryggen og Emperor-ryggen er om lag 47 millioner år gammel (O'Connor mfl., 2013). Avstanden mellom øyene
 * er tegnet proporsjonal med alderen. Høydene er overdrevet, og kartet er forenklet.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { Draper, IndreDefs, Vulkan } from "./indre-kit";
import { L, PT } from "./pt-geo";

const ID = "pth";
const HAV = 236;
const BUNN = 276;
const LIT = 352;
const HX = 800;
const PX_MA = 86;
const OYER = [
  { navn: "Hawaii", alder: 0, h: 96 },
  { navn: "Maui", alder: 1, h: 76 },
  { navn: "Oahu", alder: 3, h: 60 },
  { navn: "Kauai", alder: 5.5, h: 50 },
];
const ox = (alder: number) => HX - alder * PX_MA;

type S = { plym: number; vulk: number; kjede: number; kart: number };

const etiketter: Lab[][] = [
  [
    L("mantelplym: varm bergart stiger", 560, 500, { color: PT.varmLys, at: [HX - 8, 470], badge: [560, 500] }),
    L("Stillehavsplaten glir mot nordvest", 300, 410, { color: PT.bevegelse, at: [420, 316], badge: [300, 410] }),
    L("hotspot", HX + 90, 410, { color: PT.oransjeLys, at: [HX, LIT + 4], badge: [HX + 90, 410] }),
  ],
  [
    L("aktive vulkaner: Kilauea og Mauna Loa", 660, 120, { color: PT.gul, at: [HX, BUNN - 92], badge: [660, 120] }),
    L("magma fra plymen", HX + 100, 300, { color: PT.oransjeLys, at: [HX + 4, 320], badge: [HX + 100, 300] }),
  ],
  [
    L("Maui ca. 1 millioner år", ox(1), 120, { color: PT.tekst, size: 13, at: [ox(1), BUNN - 74], badge: [ox(1), 120] }),
    L("Oahu ca. 3 millioner år", ox(3), 150, { color: PT.tekst, size: 13, at: [ox(3), BUNN - 58], badge: [ox(3), 150] }),
    L("Kauai ca. 5,5 millioner år", ox(5.5), 170, { color: PT.tekst, size: 13, at: [ox(5.5), BUNN - 48], badge: [ox(5.5), 170] }),
    L("Hawaii: 0 år", HX + 70, 150, { color: PT.gul, size: 13, at: [HX + 6, BUNN - 92], badge: [HX + 70, 150] }),
    L("eldre øyer synker og eroderes", 200, 500, { color: PT.dempet, size: 13, weight: 600, badge: [200, 500] }),
  ],
  [
    L("Hawaii-ryggen", 270, 70, { color: PT.gul, size: 13, at: [271, 150], badge: [270, 70] }),
    L("Emperor-ryggen", 100, 30, { color: PT.gul, size: 13, anchor: "start", at: [86, 60], badge: [100, 30] }),
    L("knekk: ca. 47 millioner år", 30, 166, { color: PT.oransjeLys, size: 13, anchor: "start", at: [92, 128], badge: [30, 166] }),
    L("Midway ca. 28 millioner år", 172, 194, { color: PT.tekst, size: 13, at: [226, 138], badge: [172, 194] }),
    L("Hawaii i dag", 330, 194, { color: PT.oransjeLys, size: 13, at: [316, 168], badge: [330, 194] }),
    L("platen endret retning", 560, 120, { color: PT.dempet, size: 13, weight: 600, badge: [560, 120] }),
  ],
];

const def: Def<S> = {
  id: "pt-hotspot",
  tekst: {
    heading: "Hotspot: Hawaii-øyene viser at platen flytter seg",
    title:
      "Tverrsnitt der en rød søyle av varm bergart, en mantelplym, stiger opp under Stillehavsplaten. Rett over plymen ligger de aktive vulkanene på øya Hawaii. Platen glir mot nordvest, mot venstre i figuren, og tar med seg de eldre vulkanene: Maui, Oahu og Kauai blir lavere og eldre jo lenger fra hotspoten de ligger. Et lite kart øverst til venstre viser hele kjeden sett ovenfra. Den går fra Hawaii mot nordvest til Midway og knekker for om lag 47 millioner år siden mot nord langs Emperor-ryggen.",
    caption: "",
  },
  faser: ["Mantelplym", "Vulkan over plymen", "Vulkankjede", "Knekk i kjeden"],
  status: [
    "1. En mantelplym av ekstra varm bergart stiger fra dypt i mantelen. Plymen står nesten stille, mens Stillehavsplaten glir over den.",
    "2. Der plymen når litosfæren, smelter bergarten, og magmaen bygger vulkaner. I dag ligger Kilauea og Mauna Loa på øya Hawaii over hotspoten.",
    "3. Platen tar med seg vulkanene. Jo lenger mot nordvest en øy ligger, desto eldre er den, og desto mer har den sunket og blitt erodert.",
    "4. Sett ovenfra går kjeden mot nordvest til Midway og knekker så mot nord. Knekken for om lag 47 millioner år siden tolkes ofte som at platen endret retning.",
  ],
  bilder: [
    { plym: 0.3, vulk: 0, kjede: 0, kart: 0 },
    { plym: 1, vulk: 0, kjede: 0, kart: 0 },
    { plym: 1, vulk: 1, kjede: 0, kart: 0 },
    { plym: 1, vulk: 1, kjede: 1, kart: 0 },
    { plym: 1, vulk: 1, kjede: 1, kart: 1 },
  ],
  etiketter,
  keys: [
    { text: "mantelplym (varm)", color: PT.varm, kind: "fill" },
    { text: "magma", color: PT.magma, kind: "fill" },
    { text: "havbunnsplate", color: PT.havbunn, kind: "fill" },
  ],
  notes: ["Avstand proporsjonal med alder, høyder overdrevet", "Kartet er forenklet"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.16) % 1;
    const plym = `M${HX - 34} 540 C ${HX - 30} 460 ${HX - 30} 420 ${HX - 70} ${LIT + 22} Q ${HX} ${LIT - 6} ${HX + 70} ${LIT + 22} C ${HX + 30} 420 ${HX + 30} 460 ${HX + 34} 540 Z`;
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-plym`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ff5a3c" />
            <stop offset="100%" stopColor="#ffb347" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={HAV} width={960} height={BUNN - HAV} fill={`url(#${ID}-hav)`} data-nocheck="" />
        <rect x={0} y={BUNN} width={960} height={10} fill={PT.havbunn} />
        <rect x={0} y={BUNN + 10} width={960} height={LIT - BUNN - 10} fill={`url(#${ID}-litm)`} />
        <path d={`M0 ${LIT} L960 ${LIT}`} stroke="#2a1d18" strokeWidth={1.2} />
        <g opacity={op(s.plym)}>
          <path d={plym} fill={`url(#${ID}-plym)`} opacity={0.9} />
          <Strom pts={[[HX, 540], [HX, LIT + 10]]} farge={PT.magmaLys} antall={4} fase={fase} r={4} />
          <Pil pts={[[HX - 60, 530], [HX - 50, 430]]} farge={PT.varm} w={4} />
          <Pil pts={[[HX + 60, 530], [HX + 50, 430]]} farge={PT.varm} w={4} />
        </g>
        <Pil pts={[[560, 316], [380, 316]]} farge={PT.bevegelse} w={6} />
        <g opacity={op(s.vulk)}>
          <Draper pts={[[HX, LIT + 12], [HX + 4, BUNN + 20], [HX, BUNN - 70]]} farge={PT.magma} antall={4} fase={fase} r={5} />
          <Vulkan x={HX} y={BUNN + 2} h={OYER[0].h} w={190} bratt={false} aktiv={1} farge="#4a3b35" />
        </g>
        <g opacity={op(s.kjede)}>
          {OYER.slice(1).map((o) => (
            <Vulkan key={o.navn} x={r1(ox(o.alder))} y={BUNN + 2} h={o.h} w={150 - o.alder * 6} bratt={false} farge="#5b4a42" />
          ))}
          <Vulkan x={r1(ox(7.6))} y={BUNN + 2} h={30} w={110} bratt={false} farge="#5b4a42" />
          <path d={`M${r1(ox(9))} ${BUNN - 18} l -40 0`} stroke={PT.dempet} strokeWidth={2} strokeDasharray="5 4" />
        </g>
        <path d={`M0 ${HAV} L960 ${HAV}`} stroke="#bfe3f7" strokeOpacity={0.6} strokeWidth={1.2} data-nocheck="" />
        <Kart s={s} />
      </>
    );
  },
};

/** Forenklet kart over Hawaii-Emperor-kjeden sett ovenfra (nord opp). */
function Kart({ s }: { s: S }) {
  const a = op(s.kart);
  if (a <= 0.01) return null;
  const kjede: [number, number][] = [[316, 160], [226, 138], [92, 128], [86, 60], [80, 24]];
  return (
    <g aria-hidden="true" opacity={a}>
      <rect x={16} y={10} width={360} height={200} rx={10} fill="#1d4f7a" stroke={PT.skala} strokeWidth={2} />
      <path d={`M${kjede.map((p) => p.join(" ")).join(" L")}`} stroke="#d4b68a" strokeWidth={7} fill="none" strokeLinejoin="round" />
      {kjede.slice(0, 3).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 0 ? 8 : 5} fill={i === 0 ? PT.magma : "#d4b68a"} stroke="#3b2a16" strokeWidth={1.2} />
      ))}
      <Pil pts={[[350, 196], [300, 180]]} farge={PT.bevegelse} w={3} />
      <text x={360} y={34} textAnchor="end" fontSize={13} fontWeight={800} fill={PT.tekst}>N ↑</text>
    </g>
  );
}

export const PtHotspotFigur = lagFigur(def);
