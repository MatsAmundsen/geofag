/**
 * Figur 2.10 (Geofag 1, «Platetektonikk», «Konvergerende plategrense»): subduksjon, havbunn mot kontinent og hav mot hav.
 *
 * Snittet er tegnet omtrent i riktig dybdeskala (1 piksel er om lag 1 km), mens høydene på land og i havet er
 * kraftig overdrevet. Følger kapitteltekstens kilder: sedimenter skrapes av i en akkresjonskile, mineraler i platen
 * avgir vann ved 80–150 km dyp, og flukssmelting på 100–120 km dyp mater vulkanbuen. Basalt i platen blir til tung
 * eklogitt. Jordskjelvene følger den synkende platen ned til om lag 700 km (USGS, u.å.-c). Marianegropen er om lag
 * 10 935 m dyp (NOAA, u.å.-b). Japanhavet åpnet seg bak vulkanbuen for om lag 15–20 millioner år siden.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { linjeD, op } from "./klima-modell-geo";
import { Draper, IndreDefs, Stjerne, Vulkan } from "./indre-kit";
import { L, PT, Skala, baand, type P } from "./pt-geo";

const ID = "pts";
const HAV = 120;
const BUNN = 150;
const TX = 330;
const TYKK = 80;
const slab = (t: number): P => [TX + 560 * t, 176 + 60 * t + 360 * t * t];
/** Oversiden av den synkende platen som funksjon av x (for x ≥ TX). */
const slabY = (x: number) => slab(Math.max(0, (x - TX) / 560))[1];
const TS = Array.from({ length: 41 }, (_, i) => i / 40);
function normal(t: number): P {
  const a = slab(Math.max(0, t - 0.01));
  const b = slab(Math.min(1, t + 0.01));
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}
const inni = (t: number, d: number): P => {
  const p = slab(t);
  const n = normal(t);
  return [r1(p[0] + n[0] * d), r1(p[1] + n[1] * d)];
};
/** Fra hvilken t platen er eklogitt (om lag 60–70 km dyp). */
const T_EKL = 0.22;
const BUE = 500;

type S = { kile: number; vann: number; bue: number; skjelv: number; oy: number };

const SKALA = [0, 100, 200, 300, 400].map((d) => Skala(`${d} km`, 34, HAV + d + 4, { anchor: "start" }));

const etiketter: Lab[][] = [
  [
    L("havbunnsplate (tung, kald)", 150, 300, { color: PT.kaldLys, at: [170, 200], badge: [150, 300] }),
    L("dyphavsgrop", TX, 70, { color: "#e0f2fe", at: [TX, 176], badge: [TX, 70] }),
    L("kontinentalplate (lett)", 760, 60, { color: PT.tekst, at: [760, 112], badge: [760, 60] }),
    L("platen synker ned i mantelen", 560, 470, { color: PT.kaldLys, at: [640, 360], badge: [560, 470] }),
    ...SKALA,
  ],
  [
    L("akkresjonskile: sedimenter skrapes av", 190, 70, { color: PT.sediment, at: [TX + 30, 162], badge: [190, 70] }),
    L("forbuebasseng", 470, 60, { color: PT.sediment, at: [TX + 128, 132], badge: [470, 60] }),
    L("basalt blir til eklogitt", 560, 470, { color: "#c7d7ee", at: [inni(0.36, 40)[0], inni(0.36, 40)[1]], badge: [560, 470] }),
    ...SKALA,
  ],
  [
    L("vann frigjøres ved 80–150 km dyp", 230, 284, { color: PT.vann, at: [442, 212], badge: [230, 284] }),
    L("flukssmelting i mantelkilen", 760, 300, { color: PT.oransjeLys, at: [BUE + 10, 214], badge: [760, 300] }),
    L("varm mantel strømmer inn", 820, 230, { color: PT.varmLys, at: [780, 252], badge: [820, 230], narrowHide: true }),
    ...SKALA,
  ],
  [
    L("vulkanbue: stratovulkaner", 640, 40, { color: PT.gul, at: [BUE + 4, 66], badge: [640, 40] }),
    L("magma stiger fra 100–120 km dyp", 760, 300, { color: PT.oransjeLys, at: [BUE, 170], badge: [760, 300] }),
    L("i dag: Andesfjellene", 820, 80, { color: PT.dempet, size: 13, weight: 600, badge: [820, 80] }),
    ...SKALA,
  ],
  [
    L("jordskjelv i den synkende platen", 210, 440, { color: PT.skjelv, at: [inni(0.62, 30)[0], inni(0.62, 30)[1]], badge: [210, 440] }),
    L("grunne skjelv ved gropen", 160, 70, { color: PT.skjelv, at: [TX + 20, 186], badge: [160, 70] }),
    L("skjelvene følger platen ned til ca. 700 km", 700, 520, { color: PT.dempet, size: 13, weight: 600, badge: [700, 520] }),
    ...SKALA,
  ],
  [
    L("dyp grop: Marianegropen ca. 10 935 m", 190, 70, { color: "#e0f2fe", at: [TX - 4, 182], badge: [190, 70] }),
    L("vulkanøyer: øybue", BUE, 40, { color: PT.gul, at: [BUE, 96], badge: [BUE, 40] }),
    L("bakbuebasseng med ny havbunn", 780, 60, { color: PT.vannLys, at: [780, 148], badge: [780, 60] }),
    L("platen ruller tilbake", 220, 300, { color: PT.kaldLys, at: [TX + 40, 236], badge: [220, 300] }),
    ...SKALA,
  ],
];

const def: Def<S> = {
  id: "pt-subduksjon",
  tekst: {
    heading: "Subduksjon: dyphavsgrop, vulkanbue og øybue",
    title:
      "Tverrsnitt gjennom en subduksjonssone med dybdeskala fra 0 til 400 km. En kald havbunnsplate, tegnet i blått, bøyes ned under en kontinentalplate ved dyphavsgropen og synker skrått ned i mantelen. Sedimenter skrapes av og hoper seg opp i en akkresjonskile, og bak den ligger et forbuebasseng. På 80–150 km dyp gir platen fra seg vann, vist som blå dråper, og mantelkilen over smelter. Magmaen stiger og bygger en rekke stratovulkaner. Gule stjerner viser jordskjelv langs den synkende platen. I siste trinn er kontinentet byttet ut med en havbunnsplate: Da dannes en øybue, en svært dyp grop og et bakbuebasseng der platen ruller tilbake.",
    caption: "",
  },
  faser: ["Platen synker", "Akkresjonskile", "Vann og smelting", "Vulkanbue", "Jordskjelv", "Hav mot hav"],
  status: [
    "1. Havbunnsplaten er tyngre enn kontinentalplaten. Den bøyes ned ved dyphavsgropen og synker skrått ned i mantelen.",
    "2. Sedimentene på havbunnen skrapes av og stables i en akkresjonskile. Lenger ned blir basalten i platen omdannet til tung eklogitt, som trekker platen videre ned.",
    "3. På 80–150 km dyp gir mineralene i platen fra seg vann. Vannet senker smeltepunktet i den varme mantelkilen over, og den smelter delvis (flukssmelting).",
    "4. Magmaen stiger og bygger en rekke stratovulkaner om lag 100–120 km over den synkende platen. Magmaen er seig og gassrik, så utbruddene blir ofte eksplosive.",
    "5. Den kalde, sprø platen gir jordskjelv. De grunne skjelvene ligger ved gropen, og de dype følger platen skrått ned i mantelen.",
    "6. Møtes to havbunnsplater, synker den eldste og tyngste. Vulkanene bygger en øybue, og gropen blir ekstra dyp. Ruller platen tilbake, strekkes platen bak buen, og et bakbuebasseng åpner seg.",
  ],
  bilder: [
    { kile: 0, vann: 0, bue: 0, skjelv: 0, oy: 0 },
    { kile: 0, vann: 0, bue: 0, skjelv: 0, oy: 0 },
    { kile: 1, vann: 0, bue: 0, skjelv: 0, oy: 0 },
    { kile: 1, vann: 1, bue: 0, skjelv: 0, oy: 0 },
    { kile: 1, vann: 1, bue: 1, skjelv: 0, oy: 0 },
    { kile: 1, vann: 0.5, bue: 1, skjelv: 1, oy: 0 },
    { kile: 0, vann: 0.5, bue: 1, skjelv: 0.4, oy: 1 },
  ],
  etiketter,
  keys: [
    { text: "kald plate som synker", color: PT.kald, kind: "fill" },
    { text: "vann fra platen", color: PT.vann, kind: "fill" },
    { text: "magma og varm mantel", color: PT.magma, kind: "fill" },
    { text: "jordskjelv", color: PT.skjelv, kind: "fill" },
  ],
  notes: ["Dybde omtrent i målestokk, høyder overdrevet"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.16) % 1;
    const toppPl: P[] = [[0, BUNN], [TX - 80, BUNN + 2], [TX - 30, BUNN + 10], ...TS.map(slab)];
    const bunnPl: P[] = [[0, BUNN + TYKK], [TX - 80, BUNN + TYKK + 2], [TX - 30, BUNN + TYKK + 8], ...TS.map((t) => inni(t, TYKK))];
    const ekl = TS.filter((t) => t >= T_EKL);
    const skorpe: P[] = [[0, BUNN + 10], [TX - 80, BUNN + 12], [TX - 30, BUNN + 20], ...TS.map((t) => inni(t, 10))];
    // overliggende kontinent
    const XK = Array.from({ length: 64 }, (_, i) => TX + 4 + i * 10).filter((x) => x <= 960);
    const kTopp = (x: number) => (x < TX + 150 ? BUNN + 26 - ((x - TX) / 150) * 66 : 110 - 8 * Math.exp(-((x - BUE) ** 2) / 4000));
    const kBunn = (x: number) => Math.min(slabY(x) - 1, x < BUE + 60 ? 158 + (x - TX) * 0.18 : 190);
    const lBunn = (x: number) => Math.min(slabY(x) - 1, x < 560 ? 196 : 196 + (x - 560) * 0.1);
    const kontTopp: P[] = XK.map((x) => [x, kTopp(x)]);
    const kontBunn: P[] = XK.map((x) => [x, kBunn(x)]);
    const litBunn: P[] = XK.map((x) => [x, lBunn(x)]);
    // overliggende havbunnsplate (hav mot hav)
    const oTopp = (x: number) => (x < TX + 60 ? BUNN + 30 - ((x - TX) / 60) * 26 : BUNN + 4);
    const oyTopp: P[] = XK.map((x) => [x, oTopp(x)]);
    const oyBunn: P[] = XK.map((x) => [x, Math.min(slabY(x) - 1, oTopp(x) + 46)]);
    const kileD = `M${TX - 6} ${BUNN + 14} L${TX + 70} ${BUNN + 2} L${TX + 90} ${BUNN + 24} L${TX + 40} ${slabY(TX + 40)} Z`;
    const smelt = `M${BUE - 50} ${r1(slabY(BUE - 30) - 4)} Q ${BUE} 186 ${BUE + 50} ${r1(slabY(BUE + 70) - 4)} Q ${BUE} ${r1(slabY(BUE) + 10)} ${BUE - 50} ${r1(slabY(BUE - 30) - 4)} Z`;
    const vt = [0.16, 0.24, 0.32, 0.4];
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-slab`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4b6a8f" />
            <stop offset="100%" stopColor="#2c4766" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={HAV} width={960} height={70} fill={`url(#${ID}-hav)`} data-nocheck="" />
        {/* dybdelinjer */}
        {[100, 200, 300, 400].map((d) => (
          <path key={d} d={`M70 ${HAV + d} L960 ${HAV + d}`} stroke="#fde2d4" strokeOpacity={0.22} strokeDasharray="4 6" />
        ))}
        {/* synkende plate */}
        <path d={baand(toppPl, bunnPl)} fill={`url(#${ID}-slab)`} stroke="#1e3a5f" strokeWidth={1.4} />
        <path d={baand(ekl.map(slab), ekl.map((t) => inni(t, TYKK)))} fill={PT.eklogitt} opacity={op(0.3 + 0.7 * Math.max(s.kile, 0))} />
        <path d={baand(toppPl, skorpe)} fill={PT.havbunn} stroke="#1e293b" strokeWidth={1} />
        <Pil pts={[[60, BUNN - 12], [220, BUNN - 12]]} farge={PT.bevegelse} w={5} />
        <Pil pts={[inni(0.45, TYKK / 2), inni(0.8, TYKK / 2)]} farge={PT.kald} w={6} />
        {/* kontinent */}
        <g opacity={op(1 - s.oy)}>
          <path d={baand(kontBunn, litBunn)} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1} />
          <path d={baand(kontTopp, kontBunn)} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.4} />
          {/* forbuebasseng */}
          <path d={`M${TX + 96} ${r1(kTopp(TX + 96))} Q ${TX + 128} ${r1(kTopp(TX + 128) + 14)} ${TX + 160} ${r1(kTopp(TX + 160))} Z`} fill={PT.sediment} opacity={op(s.kile)} />
          <Vulkan x={BUE} y={r1(kTopp(BUE) + 2)} h={54 * Math.max(0.15, s.bue)} w={110} aktiv={s.bue} farge="#6f5b50" />
          <Vulkan x={BUE + 110} y={r1(kTopp(BUE + 110) + 2)} h={30 * s.bue} w={70} aktiv={s.bue * 0.5} farge="#7a6458" opacity={op(s.bue)} />
        </g>
        {/* havbunnsplate med øybue */}
        <g opacity={op(s.oy)}>
          <path d={baand(oyTopp, oyBunn)} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1} />
          <path d={baand(oyTopp, oyTopp.map(([x, y]) => [x, y + 8] as P))} fill={PT.havbunn} />
          <path d={`M780 ${BUNN + 4} L780 ${BUNN + 30}`} stroke={PT.magmaLys} strokeWidth={4} />
          <Pil pts={[[770, BUNN - 8], [700, BUNN - 8]]} farge={PT.bevegelse} w={4} />
          <Pil pts={[[790, BUNN - 8], [860, BUNN - 8]]} farge={PT.bevegelse} w={4} />
          <Vulkan x={BUE} y={BUNN + 6} h={64} w={120} aktiv={1} farge="#5d4b42" />
          <Pil pts={[[TX + 30, 236], [TX - 40, 236]]} farge={PT.kald} w={5} />
        </g>
        {/* akkresjonskile */}
        <g opacity={op(s.kile)}>
          <path d={kileD} fill={PT.sediment} stroke="#7c6a3a" strokeWidth={1.2} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${TX + 6 + i * 22} ${BUNN + 20 - i * 4} L${TX + 30 + i * 22} ${BUNN + 2 - i * 2}`} stroke="#7c6a3a" strokeWidth={1.4} />
          ))}
        </g>
        {/* vann, smelting og innstrømning */}
        <g opacity={op(s.vann)}>
          {vt.map((t, i) => {
            const a = slab(t);
            return <Draper key={i} pts={[a, [a[0] + 14, a[1] - 26], [BUE - 20 + i * 14, 210]]} farge={PT.vann} antall={3} fase={(fase + i * 0.25) % 1} r={4} kant="#0c4a6e" />;
          })}
          <path d={smelt} fill={`url(#${ID}-glod)`} data-nocheck="" />
          <Pil pts={[[930, 330], [800, 290], [640, 240]]} farge={PT.varm} w={5} />
          <Strom pts={[[930, 330], [800, 290], [640, 240]]} farge={PT.magmaLys} antall={3} fase={fase} r={3.5} />
        </g>
        <g opacity={op(s.bue)}>
          <Draper pts={[[BUE, 214], [BUE + 6, 170], [BUE, kTopp(BUE) - 30 * (1 - s.oy)]]} farge={PT.magma} antall={4} fase={fase} r={5} />
        </g>
        {/* jordskjelv */}
        <g opacity={op(s.skjelv)}>
          {[0.03, 0.1, 0.2, 0.3, 0.42, 0.55, 0.68, 0.82, 0.94].map((t, i) => {
            const p = inni(t, i < 3 ? 8 : 22);
            return <Stjerne key={i} x={p[0]} y={p[1]} r={i < 3 ? 9 : 7} fase={((sek * 0.5) + i * 0.17) % 1} />;
          })}
        </g>
        <path d={linjeD([[0, HAV], [960, HAV]])} stroke="#bfe3f7" strokeOpacity={0.5} strokeWidth={1} data-nocheck="" />
      </>
    );
  },
};

export const PtSubduksjonFigur = lagFigur(def);
