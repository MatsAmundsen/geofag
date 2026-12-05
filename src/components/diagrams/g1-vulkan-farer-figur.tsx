/**
 * Geofag 1, «Vulkaner»: vulkanske farer på bakken og i lufta, én etter én.
 *
 * Landskap med en isdekt stratovulkan, en elvedal ned mot en by, vind fra venstre og en forsenkning i terrenget.
 * Askesøyle og askefall med vinden, pyroklastisk strøm (vanligvis raskere enn 80 km/t og 200–700 °C, USGS
 * u.å.-e), lahar langs elvedalen (Armero 1985: ca. 45 km fra vulkanen, Wright og Pierson 1992), gass (CO₂ er
 * tyngre enn luft og samler seg i forsenkninger, SO₂ driver med vinden, USGS u.å.-h) og lavastrøm som kan ledes av
 * en voll. Konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { glatt, langsPkt, linjeD, op, type P } from "./klima-modell-geo";
import { GK } from "./g1-fare-kit";
import { Hus } from "./naturfare-kit";

const ID = "g1vf";
const TOPP: P = [300, 118];
const SLETTE = 440;
const ELV: P[] = [[400, 250], [452, 330], [520, 392], [610, 430], [700, 452], [790, 470], [900, 500], [960, 512]];
const LAVA: P[] = [[322, 140], [362, 220], [410, 300], [470, 372], [530, 420], [568, 448]];
const PYRO: P[] = [[282, 132], [240, 220], [186, 320], [120, 400], [40, 452]];
const HULL: P = [650, 492];

function profil(x: number) {
  const d = Math.abs(x - TOPP[0]);
  if (d > 270) return SLETTE;
  const t = d / 270;
  return TOPP[1] + (SLETTE - TOPP[1]) * Math.pow(t, 0.75);
}

type S = { soyle: number; aske: number; pyro: number; lahar: number; gass: number; lava: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: GK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const VIND = L("vind", 90, 52, { color: GK.dempet, size: 13, badge: [60, 52] });
const BY = L("by i elvedalen", 840, 420, { color: "#e2e8f0", size: 13, at: [800, 462], badge: [860, 424] });

const etiketter: Lab[][] = [
  [VIND, BY, L("askesøyle: gass, aske og pimpstein", 560, 60, { color: GK.aske, weight: 800, at: [TOPP[0] + 20, 60], badge: [560, 60] })],
  [VIND, BY, L("tefra faller med vinden", 640, 150, { color: GK.aske, weight: 800, at: [640, 210], badge: [640, 150] }), L("tykkest nær vulkanen, tynnere utover", 700, 400, { color: "#d1d5db", size: 13, at: [560, SLETTE - 4], badge: [700, 400] }), L("våt aske kan knuse tak", 860, 380, { color: "#fecaca", size: 13, at: [800, 452], badge: [880, 380] })],
  [VIND, BY, L("pyroklastisk strøm: over 80 km/t og 200–700 °C", 300, 520, { color: GK.pyro, weight: 800, at: [140, 410], badge: [200, 520] })],
  [VIND, BY, L("smeltet is og aske blir lahar", 600, 230, { color: "#d6a76c", weight: 800, at: [420, 272], badge: [600, 230] }), L("laharen følger elvedalen langt ut", 600, 520, { color: "#d6a76c", size: 13, at: [700, 452], badge: [600, 520] })],
  [VIND, BY, L("CO₂ er tyngre enn luft og samler seg i forsenkninger", 470, 525, { color: GK.co2, weight: 800, at: HULL, badge: [470, 525] }), L("SO₂ driver med vinden", 640, 150, { color: GK.gass, size: 13, at: [700, 180], badge: [640, 150] })],
  [VIND, BY, L("lavastrøm: går ofte sakte", 600, 260, { color: GK.lava, weight: 800, at: [470, 372], badge: [600, 260] }), L("en voll kan lede lavaen bort", 520, 525, { color: "#fde68a", size: 13, at: [574, 456], badge: [520, 525] })],
];

const def: Def<S> = {
  id: "g1-vulkan-farer",
  tekst: {
    heading: "Vulkanske farer i landskapet",
    title:
      "Landskap med en isdekt stratovulkan til venstre, en elvedal ned mot en by til høyre, vind fra venstre og en forsenkning i terrenget foran vulkanen. Først stiger en askesøyle fra krateret. Så faller aske med vinden og legger seg tykkest nær vulkanen, også på takene i byen. Deretter faller deler av søylen sammen og blir en pyroklastisk strøm ned den venstre siden. Så smelter isen, og en lahar av aske, stein og vann følger elvedalen helt ned til byen. Deretter vises gass: CO₂ samler seg i forsenkningen, og SO₂ driver med vinden. Til slutt renner en lavastrøm sakte ned mot en voll som leder den bort.",
    caption: "",
  },
  faser: ["Askesøyle", "Askefall", "Pyroklastisk strøm", "Lahar", "Gass", "Lavastrøm"],
  status: [
    "1. I et eksplosivt utbrudd skytes gass, aske og pimpstein høyt opp. Søylen kan nå flere kilometer opp, og vinden fører asken med seg.",
    "2. Asken (tefra) faller ned med vinden. Laget er tykkest nær vulkanen og tynnere lenger unna. Våt aske er tung og kan knuse tak, slik det skjedde mange steder etter Pinatubo i 1991. Finkornet aske er også farlig for fly.",
    "3. Hvis søylen blir for tung, faller deler av den ned langs siden og blir en pyroklastisk strøm. Den er vanligvis raskere enn 80 km/t og 200–700 °C varm. Det er umulig å løpe fra den.",
    "4. Når varm tefra smelter snø og is, eller regn vasker løs fersk aske, kan det bli en lahar. Den er tykk som våt betong og følger elvedalene. I Armero i 1985 nådde laharene byen ca. 45 km fra vulkanen.",
    "5. Vulkaner slipper ut gass også mellom utbruddene. CO₂ er tyngre enn luft og kan samle seg i forsenkninger, der det kan bli dødelig. SO₂ irriterer øyne og luftveier og driver med vinden.",
    "6. Lavastrømmer går ofte så sakte at folk kan komme seg unna, men de ødelegger det de renner over. Voller kan lede lavaen bort, slik som ved Svartsengi på Island i 2023–2024.",
  ],
  bilder: [
    { soyle: 0, aske: 0, pyro: 0, lahar: 0, gass: 0, lava: 0 },
    { soyle: 1, aske: 0, pyro: 0, lahar: 0, gass: 0, lava: 0 },
    { soyle: 1, aske: 1, pyro: 0, lahar: 0, gass: 0, lava: 0 },
    { soyle: 0.7, aske: 0.6, pyro: 1, lahar: 0, gass: 0, lava: 0 },
    { soyle: 0.3, aske: 0.5, pyro: 0.3, lahar: 1, gass: 0, lava: 0 },
    { soyle: 0, aske: 0.4, pyro: 0, lahar: 0.3, gass: 1, lava: 0 },
    { soyle: 0, aske: 0.3, pyro: 0, lahar: 0, gass: 0.2, lava: 1 },
  ],
  etiketter,
  keys: [
    { text: "aske og tefra", color: GK.aske, kind: "fill" },
    { text: "pyroklastisk strøm", color: GK.pyro, kind: "fill" },
    { text: "lahar", color: GK.lahar, kind: "fill" },
    { text: "gass (CO₂ og SO₂)", color: GK.co2, kind: "fill" },
    { text: "lava", color: GK.lava, kind: "fill" },
  ],
  notes: ["Konstruert landskap, ikke i målestokk", "Farene kommer ikke alltid i denne rekkefølgen"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fjell: P[] = [];
    for (let x = 0; x <= 960; x += 10) fjell.push([x, r1(profil(x))]);
    const isgrense = 210;
    const isen: P[] = fjell.filter((p) => p[1] <= isgrense);
    const ismelt = 1 - 0.7 * Math.min(1, s.lahar * 1.5);
    const t = (sek * 0.4) % 1;
    // askesøyle og paraply som driver mot høyre
    const soyleH = 90 * s.soyle;
    const aske = Array.from({ length: 46 }, (_, i) => {
      const u = (i * 0.137 + t) % 1;
      const x0 = 330 + (i % 9) * 60;
      return [r1(x0 + u * 50), r1(70 + u * (SLETTE - 80))] as P;
    });
    // tefralag: tykkelse som avtar utover med vinden
    const lag: P[] = [];
    for (let x = 330; x <= 960; x += 10) lag.push([x, r1(profil(x) - 14 * s.aske * Math.exp(-(x - 330) / 260))]);
    const pyroN = Math.max(0.02, Math.min(1, s.pyro));
    const pyroPts = PYRO.slice(0, 1 + Math.ceil((PYRO.length - 1) * pyroN));
    const laharN = Math.max(0.02, Math.min(1, s.lahar));
    const laharPts: P[] = [];
    for (let i = 0; i <= 40 * laharN; i++) laharPts.push(langsPkt(ELV, i / 40));
    const lavaN = Math.max(0.02, Math.min(1, s.lava));
    const lavaPts: P[] = [];
    for (let i = 0; i <= 30 * lavaN; i++) lavaPts.push(langsPkt(LAVA, i / 30));
    return (
      <>
        <defs>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d3550" />
            <stop offset="100%" stopColor="#6f8fa8" />
          </linearGradient>
          <linearGradient id={`${ID}-berg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6b5b53" />
            <stop offset="100%" stopColor="#4a3f39" />
          </linearGradient>
          <radialGradient id={`${ID}-pyro`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#6b7280" />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        {/* slette og vulkan */}
        <path d={`${linjeD(fjell)} L960 540 L0 540 Z`} fill={`url(#${ID}-berg)`} />
        <rect x={0} y={SLETTE + 2} width={960} height={100} fill="#4f6b3f" data-nocheck="" />
        <path d={`${linjeD(isen)}`} stroke={GK.is} strokeWidth={r1(10 * ismelt + 2)} fill="none" strokeLinejoin="round" opacity={0.95} />
        {/* forsenkning */}
        <ellipse cx={HULL[0]} cy={HULL[1]} rx={56} ry={14} fill="#33452a" stroke="#1f2d1a" strokeWidth={1.5} />
        {/* elv */}
        <path d={glatt(ELV)} stroke="#3b82f6" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* voll */}
        <path d="M548 470 Q 572 446 600 440" stroke="#a8a29e" strokeWidth={9} fill="none" strokeLinecap="round" opacity={op(s.lava)} />
        {/* by */}
        <Hus x={770} y={470} w={30} />
        <Hus x={812} y={476} w={26} farge="#d6b48a" />
        <Hus x={850} y={484} w={28} farge="#cbbfa6" />
        {/* aske på tak */}
        <g opacity={op(s.aske)}>
          {[[770, 470, 30], [812, 476, 26], [850, 484, 28]].map(([x, y, w], i) => (
            <path key={i} d={`M${x - 3} ${r1(y - w * 0.62)} L${x + w / 2} ${r1(y - w * 0.62 - w * 0.45)} L${x + w + 3} ${r1(y - w * 0.62)}`} stroke={GK.aske} strokeWidth={4} fill="none" data-nocheck="" />
          ))}
        </g>
        {/* tefralag */}
        <path d={`${linjeD(lag)} ${[...lag].reverse().map((p) => `L${p[0]} ${r1(profil(p[0]))}`).join(" ")} Z`} fill={GK.aske} opacity={op(s.aske)} />
        {/* lavastrøm */}
        {lavaPts.length > 1 ? (
          <g opacity={op(s.lava * 1.5)}>
            <path d={linjeD(lavaPts)} stroke="#7f1d1d" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={linjeD(lavaPts)} stroke={GK.lava} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
        {/* lahar */}
        {laharPts.length > 1 ? (
          <g opacity={op(s.lahar * 1.5)}>
            <path d={linjeD(laharPts)} stroke="#3f2a14" strokeWidth={20} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={linjeD(laharPts)} stroke={GK.lahar} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
        {/* pyroklastisk strøm */}
        <g opacity={op(s.pyro * 1.4)}>
          {pyroPts.map((p, i) => (
            <circle key={i} cx={p[0]} cy={r1(p[1] - 10)} r={r1(26 + i * 9)} fill={`url(#${ID}-pyro)`} opacity={0.85} />
          ))}
        </g>
        {/* gass */}
        <g opacity={op(s.gass)}>
          <ellipse cx={HULL[0]} cy={HULL[1] - 4} rx={52} ry={12} fill={GK.co2} opacity={0.75} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${TOPP[0] + 10} ${TOPP[1] - 6} Q ${460 + i * 60} ${100 - i * 10 + Math.sin(sek + i) * 6} ${700 + i * 80} ${150 + i * 20}`} stroke={GK.gass} strokeWidth={10 - i * 2} fill="none" strokeLinecap="round" opacity={0.5} />
          ))}
          <Pil pts={[[TOPP[0] + 30, 300], [600, 470]]} farge={GK.co2} w={3} dash="6 5" />
        </g>
        {/* askesøyle */}
        <g opacity={op(s.soyle)}>
          <path d={`M${TOPP[0] - 12} ${TOPP[1]} Q ${TOPP[0] - 30} ${TOPP[1] - soyleH * 0.6} ${TOPP[0] - 10} ${r1(TOPP[1] - soyleH)} L${TOPP[0] + 40} ${r1(TOPP[1] - soyleH)} Q ${TOPP[0] + 40} ${TOPP[1] - soyleH * 0.6} ${TOPP[0] + 12} ${TOPP[1]} Z`} fill="#6b7280" />
          <path d={`M${TOPP[0] - 40} ${r1(TOPP[1] - soyleH + 6)} Q ${TOPP[0] + 60} ${r1(TOPP[1] - soyleH - 50)} ${r1(TOPP[0] + 200 + 260 * s.aske)} ${r1(TOPP[1] - soyleH - 10)} Q ${TOPP[0] + 160} ${r1(TOPP[1] - soyleH + 30)} ${TOPP[0] - 40} ${r1(TOPP[1] - soyleH + 6)} Z`} fill="#4b5563" opacity={0.92} />
        </g>
        <g opacity={op(s.aske)}>
          {aske.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={2.4} fill="#d1d5db" data-nocheck="" />
          ))}
        </g>
        <Pil pts={[[40, 70], [150, 70]]} farge={GK.dempet} w={4} />
      </>
    );
  },
};

export const G1VulkanFarerFigur = lagFigur(def);
