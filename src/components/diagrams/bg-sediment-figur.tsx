/**
 * Figur 6.6 (Geofag 1, «Bergarter og det geologiske kretsløpet», «Hva er sedimentære bergarter?»):
 * fra fast fjell til sedimentær bergart gjennom forvitring, transport, sortering, avsetning og diagenese.
 *
 * Kilder som teksten bruker: forvitring og erosjon (kapitlet), kornstørrelser etter Store norske leksikon:
 * leire under 0,002 mm (Spjeldnæs, 2024a), silt 0,002–0,06 mm (SNL, 2024e), sand 0,06–2 mm (Spjeldnæs, 2024b)
 * og grus 2–60 mm (SNL, 2024b). Lang transport gir rundere korn og bedre sortering (Spjeldnæs, 2024b;
 * Øien, 2025b). Konglomerat har avrundede boller (Johansen og Henriksen, 2025). Diagenese skjer under ca.
 * 200 °C (Askheim, 2025). Landskapet er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala, korn, tilfeldig, type P } from "./bg-geo";

const ID = "bgs";
const HAV = 214;

type S = { forv: number; trans: number; sort: number; lag: number; begr: number };

/** Overflaten: fjell til venstre, slette og kyst, havbunn til høyre. */
const LAND: P[] = [[0, 80], [70, 40], [130, 62], [190, 120], [260, 190], [340, 208], [440, 214], [520, 222], [600, 262], [680, 290], [960, 300]];
const ELV: P[] = [[150, 92], [200, 140], [270, 196], [350, 210], [440, 214], [520, 220]];

const rK = tilfeldig(7);
const KORN_ELV = [0.12, 0.42, 0.75].map((t, i) => ({ t, rund: i / 2, seed: 40 + i, r: 13 - i * 3 }));
const BLOKKER = Array.from({ length: 9 }, (_, i) => ({ x: 60 + i * 14 + rK() * 10, y: 62 + i * 7 + rK() * 6, r: 7 + rK() * 6, seed: 60 + i }));

const SONER = [
  { navn: "grus", farge: BG.grus, x0: 470, x1: 560 },
  { navn: "sand", farge: BG.sand, x0: 540, x1: 680 },
  { navn: "silt", farge: BG.silt, x0: 660, x1: 800 },
  { navn: "leire", farge: BG.leire, x0: 780, x1: 960 },
];

const yLand = (x: number) => {
  for (let i = 1; i < LAND.length; i++) {
    if (x <= LAND[i][0]) {
      const [x0, y0] = LAND[i - 1];
      const [x1, y1] = LAND[i];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return LAND[LAND.length - 1][1];
};

const SKALA_TAB: Lab[] = [
  L("Kornstørrelse", 830, 26, { size: 13, color: BG.skala, narrowHide: true }),
  Skala("grus 2–60 mm", 760, 50, { anchor: "start", color: "#e7dccb" }),
  Skala("sand 0,06–2 mm", 760, 70, { anchor: "start", color: BG.sand }),
  Skala("silt 0,002–0,06 mm", 760, 90, { anchor: "start", color: "#d8c79f" }),
  Skala("leire under 0,002 mm", 760, 110, { anchor: "start", color: "#c4b59c" }),
];

const etiketter: Lab[][] = [
  [
    L("frost og vann sprenger fjellet", 260, 34, { at: [100, 70], badge: [250, 40] }),
    L("kantete blokker og korn", 150, 210, { color: BG.sedimentaerLys, at: [118, 100], badge: [80, 200] }),
    L("granitt: kvarts, feltspat og glimmer", 520, 60, { color: BG.magmatiskLys, size: 13, at: [60, 120], badge: [400, 60] }),
  ],
  [
    L("elva frakter kornene", 380, 160, { color: BG.vann, at: [300, 202], badge: [380, 150] }),
    L("kornene slites og blir runde", 200, 260, { color: BG.sedimentaerLys, at: [345, 196], badge: [200, 260] }),
    L("feltspat brytes ned, kvarts blir igjen", 560, 60, { color: BG.dempet, size: 13, badge: [560, 60] }),
  ],
  [
    L("grus faller først", 460, 360, { color: "#e7dccb", at: [515, 246], badge: [460, 360] }),
    L("sand nær kysten", 600, 400, { color: BG.sand, at: [610, 270], badge: [600, 400] }),
    L("silt og leire i stille vann", 820, 400, { color: "#c4b59c", at: [860, 302], badge: [820, 400] }),
    ...SKALA_TAB,
  ],
  [
    L("nye lag legger seg oppå", 640, 160, { color: BG.tekst, at: [700, 300], badge: [640, 160] }),
    L("eldste lag nederst", 820, 470, { color: BG.sedimentaerLys, at: [820, 380], badge: [820, 470] }),
    ...SKALA_TAB,
  ],
  [
    L("vekten presser lagene sammen", 640, 160, { color: BG.tekst, at: [720, 330], badge: [640, 160] }),
    L("konglomerat", 470, 410, { color: "#e7dccb", at: [515, 268], badge: [470, 410] }),
    L("sandstein", 620, 420, { color: BG.sand, at: [620, 318], badge: [620, 420] }),
    L("leirstein og leirskifer", 840, 420, { color: "#c4b59c", at: [860, 345], badge: [850, 420] }),
    Skala("dypere og varmere, under ca. 200 °C", 700, 500, { color: BG.varmLys }),
    ...SKALA_TAB,
  ],
];

const def: Def<S> = {
  id: "bg-sediment",
  tekst: {
    heading: "Fra fjell til sedimentær bergart",
    title:
      "Et konstruert landskap sett fra siden. Til venstre et fjell av granitt der frost og vann sprenger løs kantete blokker. En elv renner ned over en slette og ut i havet til høyre. I elva slites kornene og blir rundere. Der elva når havet, faller grus først, så sand nær kysten, mens silt og leire føres langt ut i stille vann. Over tid legger nye lag seg oppå de gamle. Til slutt presses de nederste lagene sammen og blir til fast berg: konglomerat av grus, sandstein av sand og leirstein av leire. En tabell viser kornstørrelsene fra leire under 0,002 mm til grus 2–60 mm.",
    caption: "",
  },
  faser: ["Forvitring", "Transport", "Sortering", "Lag på lag", "Begravning og diagenese"],
  status: [
    "1. Frost, vann og røtter bryter ned fjellet der det står. Bitene er kantete og har mange størrelser. Ennå er ingenting flyttet, så dette er forvitring.",
    "2. Elva tar med seg kornene. Under transporten slites hjørnene av, og kornene blir rundere. Lite motstandsdyktige mineraler som feltspat brytes ned, mens kvarts blir igjen.",
    "3. Når strømmen avtar, faller de største kornene først. Grus blir liggende nær land, sand langs kysten, mens silt og leire ikke legger seg før vannet er stille, langt ute. Sedimentet blir sortert etter kornstørrelse.",
    "4. Sedimentene legger seg lag på lag. Det nederste laget er eldst. Hvert lag viser hvordan strømmen og miljøet var da det ble avsatt.",
    "5. Lagene begraves under nye lag. Vekten presser ut vann, og mineraler felles ut som kitt mellom kornene. Ved diagenese, under ca. 200 °C, blir grus til konglomerat, sand til sandstein og leire til leirstein.",
  ],
  bilder: [
    { forv: 0, trans: 0, sort: 0, lag: 0, begr: 0 },
    { forv: 1, trans: 0, sort: 0, lag: 0, begr: 0 },
    { forv: 1, trans: 1, sort: 0, lag: 0, begr: 0 },
    { forv: 1, trans: 1, sort: 1, lag: 0, begr: 0 },
    { forv: 1, trans: 1, sort: 1, lag: 1, begr: 0 },
    { forv: 1, trans: 0.6, sort: 1, lag: 1, begr: 1 },
  ],
  etiketter,
  keys: [
    { text: "grus", color: BG.grus, kind: "fill" },
    { text: "sand", color: BG.sand, kind: "fill" },
    { text: "silt", color: BG.silt, kind: "fill" },
    { text: "leire", color: BG.leire, kind: "fill" },
  ],
  notes: ["Konstruert landskap, ikke i målestokk. Kornene er sterkt forstørret"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.2) % 1;
    const landD = `M${LAND.map((p) => p.join(" ")).join(" L")} L960 540 L0 540 Z`;
    const elvD = `M${ELV.map((p) => p.join(" ")).join(" L")}`;
    const langs = (t: number): P => {
      const i = Math.min(ELV.length - 2, Math.floor(t * (ELV.length - 1)));
      const u = t * (ELV.length - 1) - i;
      return [ELV[i][0] + (ELV[i + 1][0] - ELV[i][0]) * u, ELV[i][1] + (ELV[i + 1][1] - ELV[i][1]) * u];
    };
    const tykk = 26 * s.sort + 50 * s.lag;
    const komp = 1 - 0.3 * s.begr;
    const synk = 60 * s.begr;
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-berg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c99886" />
            <stop offset="100%" stopColor="#8a5a4b" />
          </linearGradient>
          <linearGradient id={`${ID}-dyp`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5a4a3f" stopOpacity="0" />
            <stop offset="100%" stopColor="#b4532a" stopOpacity="0.55" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={420} y={HAV} width={540} height={326} fill={`url(#${ID}-hav)`} data-nocheck="" />
        <path d={landD} fill={`url(#${ID}-berg)`} stroke="#3b2a20" strokeWidth={1.5} />
        {/* granittkorn i fjellet */}
        {Array.from({ length: 40 }, (_, i) => {
          const x = 10 + ((i * 53) % 300);
          const y = yLand(x) + 18 + ((i * 37) % 220);
          return <circle key={i} cx={x} cy={r1(y)} r={2.6} fill={i % 3 ? "#f3e7e0" : "#2f2a30"} opacity={0.55} data-nocheck="" />;
        })}
        {/* frostsprekker og blokker */}
        <g opacity={op(s.forv)}>
          {[[70, 44, 100, 92], [96, 50, 84, 104], [126, 64, 140, 110]].map(([x0, y0, x1, y1], i) => (
            <path key={i} d={`M${x0} ${y0} L${(x0 + x1) / 2 + 6} ${(y0 + y1) / 2} L${x1} ${y1}`} stroke={BG.kaldLys} strokeWidth={2.5} fill="none" />
          ))}
          {BLOKKER.map((b, i) => (
            <polygon key={i} points={korn(b.x + 40 * s.forv, yLand(b.x + 40 * s.forv) - b.r * 0.6, b.r, 4, tilfeldig(b.seed), 0.5)} fill="#c99886" stroke="#3b2a20" strokeWidth={1.2} />
          ))}
        </g>
        {/* elva */}
        <path d={elvD} stroke={BG.vann} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.9} />
        <g opacity={op(s.trans)}>
          <Strom pts={ELV} farge="#f8fafc" antall={6} fase={fase} r={3.5} />
          {KORN_ELV.map((k, i) => {
            const p = langs(k.t);
            return (
              <g key={i}>
                <circle cx={r1(p[0])} cy={r1(p[1] - 26)} r={k.r + 8} fill="#0b1620" opacity={0.65} stroke={BG.skala} strokeWidth={1.2} />
                <polygon points={korn(p[0], p[1] - 26, k.r, 4 + i * 4, tilfeldig(k.seed), 0.6 - k.rund * 0.5)} fill={i === 2 ? BG.kvarts : "#e3b7a6"} stroke="#3b2a20" strokeWidth={1.2} />
              </g>
            );
          })}
        </g>
        {/* avsetning: soner langs havbunnen og lag */}
        <g transform={`translate(0 ${r1(synk)})`}>
          {SONER.map((z, i) => {
            const pts: P[] = [];
            for (let x = z.x0; x <= z.x1; x += 10) pts.push([x, r1(yLand(x))]);
            const topp = pts.map(([x, y]) => [x, r1(y - tykk * komp * (i === 0 ? 1.2 : 1))] as P);
            const d = `M${pts.map((p) => p.join(" ")).join(" L")} L${topp.reverse().map((p) => p.join(" ")).join(" L")} Z`;
            return <path key={z.navn} d={d} fill={z.farge} opacity={op(s.sort)} stroke="#3b2a20" strokeWidth={0.8} />;
          })}
          {[0.33, 0.66].map((f) => (
            <path key={f} d={`M470 ${r1(yLand(470) - tykk * komp * f)} ${Array.from({ length: 50 }, (_, i) => { const x = 480 + i * 10; return `L${x} ${r1(yLand(x) - tykk * komp * f)}`; }).join(" ")}`} stroke="#3b2a20" strokeWidth={1.2} fill="none" opacity={op(s.lag)} />
          ))}
          {/* kitt mellom kornene (diagenese) */}
          <g opacity={op(s.begr)}>
            {Array.from({ length: 26 }, (_, i) => {
              const x = 480 + i * 18;
              return <circle key={i} cx={x} cy={r1(yLand(x) - 10)} r={2.4} fill={BG.sement} data-nocheck="" />;
            })}
          </g>
        </g>
        <rect x={420} y={300} width={540} height={240} fill={`url(#${ID}-dyp)`} opacity={op(s.begr)} data-nocheck="" />
        <g opacity={op(s.begr)}>
          {[560, 720, 880].map((x) => (
            <Pil key={x} pts={[[x, 236], [x, 286]]} farge={BG.bevegelse} w={4} />
          ))}
        </g>
        <path d={`M420 ${HAV} L960 ${HAV}`} stroke="#bfe3f7" strokeOpacity={0.7} strokeWidth={1.4} data-nocheck="" />
        <g opacity={op(s.sort)}>
          <rect x={746} y={10} width={206} height={112} rx={10} fill="#0b1620" opacity={0.75} stroke={BG.skala} strokeWidth={1.2} />
          {[BG.grus, BG.sand, BG.silt, BG.leire].map((f, i) => (
            <circle key={f} cx={936} cy={46 + i * 20} r={7 - i * 1.6} fill={f} stroke="#0b1620" strokeWidth={1} />
          ))}
        </g>
      </>
    );
  },
};

export const BgSedimentFigur = lagFigur(def);
