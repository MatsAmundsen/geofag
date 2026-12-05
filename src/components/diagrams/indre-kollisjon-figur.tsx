/**
 * Figur 2.6 (geografi kap. 2, «Mot hverandre: subduksjon eller kontinentkollisjon»): kontinent mot kontinent.
 *
 * Et hav mellom to kontinenter lukkes ved subduksjon. Når kontinentene møtes, er kontinentalskorpa for lett
 * til å synke ned i mantelen. Skorpa presses sammen, foldes og skyves over seg selv, og blir tykkere: det
 * dannes en fjellkjede med en dyp rot. India kolliderte med Asia for om lag 50 millioner år siden og har
 * presset opp Himalaya og Tibetplatået, som i snitt ligger om lag 4600 moh. (USGS, u.å.-h). Den kaledonske
 * fjellkjeden i Norge ble dannet ved en liknende kollisjon for 400–500 millioner år siden (NGU, u.å.-a).
 * Tegningen er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { r1 } from "./steg-kit";
import { IK, IndreDefs, Stjerne } from "./indre-kit";

const ID = "ikl";
const HAV = 124;
const LAND = 112;
const SUT = 540;
const XS = Array.from({ length: 49 }, (_, i) => 300 + i * 14);
const g = (x: number, m: number, b: number) => Math.exp(-(((x - m) / b) ** 2));
const sig = (v: number) => 1 / (1 + Math.exp(-v));
const plato = (x: number) => sig((x - 650) / 22);
/** Overflaten til den høyre platen (Asia) ved x; `k` er hvor langt kollisjonen har kommet. */
const asiaTopp = (x: number, k: number) => LAND - k * (80 * g(x, 592, 60) + 46 * plato(x));
const asiaBunn = (x: number, k: number) => 206 + k * (110 * g(x, 612, 90) + 40 * plato(x));

type S = { lukk: number; kol: number; brekk: number; fold: number; skjelv: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });

const etiketter: Lab[][] = [
  [
    L("kontinent (India)", 140, 92, { color: "#f3dfbf", badge: [140, 92] }),
    L("kontinent (Asia)", 850, 92, { color: "#f3dfbf", badge: [850, 92] }),
    L("hav mellom", 420, 150, { color: "#bae6fd", badge: [420, 150] }),
    L("havbunnen synker under Asia", 760, 420, { color: IK.kaldLys, at: [650, 350], badge: [760, 430] }),
  ],
  [
    L("kontinent (India)", 260, 92, { color: "#f3dfbf", badge: [260, 92] }),
    L("kontinent (Asia)", 850, 92, { color: "#f3dfbf", badge: [850, 92] }),
    L("havet blir smalere", 420, 60, { color: "#bae6fd", at: [SUT - 20, 150], badge: [420, 60] }),
  ],
  [
    L("for lett til å synke", 300, 300, { color: "#fde68a", weight: 800, at: [480, 236], badge: [300, 310] }),
    L("den tunge havbunnsplaten river seg løs", 760, 470, { color: IK.kaldLys, at: [700, 430], badge: [760, 480] }),
  ],
  [
    L("bergartene foldes", 380, 40, { color: "#fde68a", weight: 800, at: [566, 118], badge: [380, 40] }),
    L("skyvedekker skyves over hverandre", 800, 30, { color: "#fecaca", at: [636, 104], badge: [800, 30] }),
    L("skorpa blir tykkere: fjellrot", 360, 330, { color: "#f3dfbf", at: [600, 316], badge: [360, 340] }),
  ],
  [
    L("Himalaya", 470, 30, { color: "#f8fafc", weight: 800, at: [585, 40], badge: [470, 30] }),
    L("Tibetplatået, ca. 4600 moh. i snitt", 830, 40, { color: "#fde68a", at: [830, 66], badge: [830, 40] }),
    L("jordskjelv i den sammenpressede skorpa", 330, 330, { color: IK.skjelv, at: [520, 230], badge: [330, 340] }),
  ],
];

const def: Def<S> = {
  id: "indre-kollisjon",
  tekst: {
    heading: "Kontinent mot kontinent: en fjellkjede vokser",
    title:
      "Tverrsnitt med et kontinent til venstre, India, og et kontinent til høyre, Asia. Først ligger et hav mellom dem, og havbunnen synker under Asia. Havet blir smalere til kontinentene møtes. Kontinentalskorpa er for lett til å synke, og den tunge havbunnsplaten river seg løs og synker. Skorpa presses sammen, bergartene foldes og skyves over hverandre i skyvedekker, og skorpa blir tykkere med en dyp fjellrot. Til slutt står Himalaya og Tibetplatået høyt, og det er jordskjelv i den sammenpressede skorpa.",
    caption: "",
  },
  faser: ["Hav mellom kontinentene", "Havet lukkes", "Kontinentene møtes", "Skorpa foldes", "Fjellkjede og platå"],
  status: [
    "1. Et hav ligger mellom to kontinenter. Havbunnen synker under det ene kontinentet i en subduksjonssone, og kontinentet til venstre følger med platen.",
    "2. Etter hvert som havbunnen forsvinner ned i mantelen, blir havet smalere, og kontinentene nærmer seg hverandre.",
    "3. Når kontinentene møtes, synker ingen av dem lett. Kontinentalskorpa har lav tetthet og motvirker at den synker. Den tunge havbunnsplaten kan rive seg løs og synke videre.",
    "4. Platene presser fortsatt mot hverandre. Bergartene foldes, og store bergflak skyves over hverandre som skyvedekker. Skorpa blir tykkere både oppover og nedover.",
    "5. Slik ble Himalaya og Tibetplatået presset opp etter at India kolliderte med Asia for om lag 50 millioner år siden. Den kaledonske fjellkjeden i Norge ble dannet på liknende måte for 400–500 millioner år siden.",
  ],
  bilder: [
    { lukk: 0, kol: 0, brekk: 0, fold: 0, skjelv: 0 },
    { lukk: 0.1, kol: 0, brekk: 0, fold: 0, skjelv: 0 },
    { lukk: 0.82, kol: 0, brekk: 0, fold: 0, skjelv: 0 },
    { lukk: 1, kol: 0.25, brekk: 1, fold: 0.2, skjelv: 0 },
    { lukk: 1, kol: 0.75, brekk: 1, fold: 1, skjelv: 0 },
    { lukk: 1, kol: 1, brekk: 1, fold: 1, skjelv: 1 },
  ],
  etiketter,
  keys: [
    { text: "kontinentalskorpe", color: IK.kontinent, kind: "fill" },
    { text: "havbunnsplate", color: IK.havbunn, kind: "fill" },
    { text: "foldede lag", color: "#fde68a", kind: "line" },
    { text: "skyveforkastning", color: "#fca5a5", kind: "dash" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Eksempel: India og Asia"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const k = s.kol;
    const iKant = 290 + s.lukk * (SUT - 16 - 290);
    const xs = XS.filter((x) => x >= SUT + 20);
    const venstre = SUT + 20 - 60 * k;
    const topp: P[] = [[venstre, asiaTopp(venstre, k)], ...xs.filter((x) => x > venstre).map((x) => [x, asiaTopp(x, k)] as P), [960, asiaTopp(960, k)]];
    const bunnA: P[] = [...xs.map((x) => [x, asiaBunn(x, k)] as P), [960, asiaBunn(960, k)]];
    const asia = `M${SUT - 10} 206 ${topp.map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} ${bunnA.slice().reverse().map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} Z`;
    const litBunn = (x: number) => (x < SUT + 120 ? asiaBunn(x, k) + (x - SUT - 20) * 0.7 : Math.max(asiaBunn(x, k) + 20, 282 + 20 * k));
    const litA = `${linjeD(bunnA)} ${bunnA.slice().reverse().map((p) => `L${r1(p[0])} ${r1(litBunn(p[0]))}`).join(" ")} Z`;
    const india = `M-10 ${LAND} L${r1(iKant - 24)} ${LAND} L${r1(iKant + 6)} 206 L-10 206 Z`;
    const indiaLit = `M-10 206 L${r1(iKant + 6)} 206 L${r1(iKant + 6 + 70 * k)} ${r1(206 + 80 * k)} L${r1(iKant + 6 + 40 * k)} ${r1(272 + 70 * k)} L-10 272 Z`;
    const aapent = iKant + 6 < SUT - 12;
    const havplate = `M${r1(iKant + 6)} 200 L${SUT - 10} 206 L${SUT - 10} 270 L${r1(iKant + 6)} 272 Z`;
    const havskorpe = `M${r1(iKant + 6)} 200 L${SUT - 10} 206 L${SUT - 10} 220 L${r1(iKant + 6)} 214 Z`;
    const hav = `M${r1(iKant - 20)} ${HAV} L${SUT + 16} ${HAV} L${SUT - 10} 206 L${r1(iKant + 6)} 200 Z`;
    const slab = `M${SUT - 10} 206 Q ${SUT + 40} 222 ${SUT + 100} 318 L${SUT + 170} 520 L${SUT + 110} 532 L${SUT + 44} 352 Q ${SUT + 4} 274 ${SUT - 10} 270 Z`;
    const fall = s.brekk;
    const lagY = [132, 156, 180];
    return (
      <>
        <IndreDefs id={ID}>
          <clipPath id={`${ID}-kl`}>
            <path d={asia} />
          </clipPath>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        {aapent ? <path d={hav} fill={`url(#${ID}-hav)`} data-nocheck="" /> : null}
        {/* den synkende havbunnsplaten */}
        <g transform={`translate(${r1(fall * 30)} ${r1(fall * 70)})`} opacity={op(1 - fall * 0.5)}>
          <path d={slab} fill="#4b6a8c" stroke="#1e293b" strokeWidth={1.4} />
          <Pil pts={[[SUT + 66, 320], [SUT + 130, 470]]} farge={IK.kald} w={5} />
        </g>
        {aapent ? <path d={havplate} fill="#4b6a8c" stroke="#1e293b" strokeWidth={1.2} /> : null}
        {aapent ? <path d={havskorpe} fill={IK.havbunn} stroke="#1e293b" strokeWidth={1} /> : null}
        {/* litosfærisk mantel */}
        <path d={litA} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1} />
        <path d={indiaLit} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1} />
        {/* kontinentene */}
        <path d={india} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.4} />
        <path d={asia} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.4} />
        {/* folder og skyvedekker */}
        <g clipPath={`url(#${ID}-kl)`} opacity={op(s.fold)}>
          {lagY.map((y0, i) => {
            const pts: P[] = [];
            for (let x = SUT - 50; x <= 800; x += 5) {
              const lift = (asiaTopp(x, k) - LAND) * (1 - i * 0.22);
              const amp = 12 * s.fold * g(x, 600, 100);
              pts.push([x, y0 + lift + Math.sin((x - SUT) / 14) * amp]);
            }
            return <path key={i} d={linjeD(pts)} stroke="#fde68a" strokeWidth={2.4} fill="none" opacity={0.9} />;
          })}
          {[0, 1, 2].map((i) => (
            <line key={i} x1={SUT + 20 + i * 60} y1={300} x2={SUT - 30 + i * 60} y2={40} stroke="#fca5a5" strokeWidth={2.6} strokeDasharray="8 5" />
          ))}
        </g>
        <g opacity={op(s.fold)}>
          {[0, 1, 2].map((i) => (
            <Pil key={i} pts={[[SUT + 4 + i * 60, 210], [SUT - 8 + i * 60, 150]]} farge="#fca5a5" w={3} />
          ))}
        </g>
        {/* bevegelse */}
        <Pil pts={[[60, 165], [210, 165]]} farge={IK.bevegelse} w={5} />
        <Pil pts={[[930, 165], [880, 165]]} farge={IK.bevegelse} w={4} opacity={0.75} />
        <g opacity={op(fall * (1 - s.fold))}>
          <Pil pts={[[480, 268], [480, 214]]} farge="#fde68a" w={4} />
        </g>
        {/* jordskjelv */}
        <g opacity={op(s.skjelv)}>
          {[[520, 232], [610, 180], [672, 250], [570, 280]].map(([x, y], i) => (
            <Stjerne key={i} x={x} y={y} r={9} fase={(sek * 0.5 + i * 0.23) % 1} />
          ))}
        </g>
        {aapent ? <path d={`M${r1(iKant - 20)} ${HAV} L${SUT + 16} ${HAV}`} stroke="#93c5fd" strokeWidth={1.2} opacity={0.6} data-nocheck="" /> : null}
      </>
    );
  },
};

export const IndreKollisjonFigur = lagFigur(def);
