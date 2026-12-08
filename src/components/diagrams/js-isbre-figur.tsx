/**
 * Figur 1.3 (Geofag 1, «Jordsystemene», «Isbreen graver og avsetter»): isbreen som kobling mellom kryosfæren,
 * geosfæren og hydrosfæren, fra bre til innsjø. Prosessene følger teksten: bresålen sliper berget og gir
 * skuringsstriper, isen legger igjen usortert morene, breelva sorterer sand og grus og fører slam, og innsjøen
 * fanger slammet (NGU, u.å.-b, u.å.-f; Kjensmo og Hongve, 2025). Profilet er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op, yPaa } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala, korn, tilfeldig, type P } from "./bg-geo";

const ID = "jsi";
type S = { slip: number; mor: number; elv: number; sjo: number; tilb: number };

const TERR: P[] = [[0, 96], [80, 116], [160, 152], [240, 196], [320, 240], [390, 270], [440, 282], [470, 306], [540, 322], [620, 322], [690, 300], [745, 330], [800, 372], [880, 404], [960, 412]];
const SJO = 298; // innsjøens overflate
const HAV = 330;
const FRONT0 = 392;

const rS = tilfeldig(5);
const STEIN = Array.from({ length: 16 }, (_, i) => ({ x: 60 + i * 21, r: 3 + rS() * 4, seed: 90 + i }));
const MORSTEIN = Array.from({ length: 10 }, (_, i) => ({ x: 396 + i * 4.6, dy: 4 + rS() * 12, r: 2.5 + rS() * 3, seed: 30 + i }));

const etiketter: Lab[][] = [
  [
    L("isen glir nedover", 210, 50, { color: BG.is, at: [200, 130], badge: [210, 50] }),
    L("stein i bresålen sliper berget", 300, 330, { color: BG.tekst, at: [260, 214], badge: [300, 330] }),
    Skala("kryosfæren endrer geosfæren", 220, 380),
  ],
  [
    L("morene: usortert stein, grus og leire", 520, 220, { color: BG.sedimentaerLys, size: 13, at: [414, 262], badge: [520, 220] }),
    L("brefronten", 360, 190, { color: BG.is, at: [388, 252], badge: [360, 190] }),
  ],
  [
    L("breelva fører slam, sand og grus", 470, 400, { color: BG.vann, size: 13, at: [450, 292], badge: [470, 400] }),
    L("grus først, så sand", 600, 230, { color: BG.sand, size: 13, at: [458, 300], badge: [600, 230] }),
    Skala("kryosfæren mater hydrosfæren", 520, 460),
  ],
  [
    L("melkeaktig vann med slam", 520, 250, { color: "#e2eef2", size: 13, at: [500, 304], badge: [520, 250] }),
    L("slammet synker til bunns", 580, 400, { color: "#c4b59c", at: [580, 320], badge: [580, 400] }),
    L("klarere vann renner ut", 800, 270, { color: BG.vann, at: [716, 312], badge: [800, 270] }),
  ],
  [
    L("skuringsstriper i berget", 250, 330, { color: BG.tekst, at: [270, 222], badge: [250, 330] }),
    L("morenen demmer innsjøen", 520, 220, { color: BG.sedimentaerLys, at: [418, 268], badge: [520, 220] }),
    L("breen har trukket seg tilbake", 160, 40, { color: BG.is, at: [110, 100], badge: [160, 40] }),
    Skala("innsjøen fylles sakte opp", 580, 460),
  ],
];

const def: Def<S> = {
  id: "js-isbre",
  tekst: {
    heading: "Isbreen kobler kryosfæren, geosfæren og hydrosfæren",
    title:
      "Et konstruert lengdeprofil fra en isbre på fjellet ned til en innsjø og en fjord. Isen glir nedover, og stein i bunnen av isen sliper berget. Ved brefronten blir det liggende en rygg av usortert morene. Breelva renner fra fronten og fører slam, sand og grus. Grus og sand blir liggende først, og slammet gjør vannet i innsjøen melkeaktig. Slammet synker til bunns, og vannet som renner ut, er klarere. Til slutt har breen trukket seg tilbake. Igjen ligger skuringsstriper i berget og en morene som demmer opp innsjøen.",
    caption: "",
  },
  faser: ["Breen sliper", "Morene", "Breelva sorterer", "Innsjøen fanger slam", "Breen trekker seg tilbake"],
  status: [
    "1. Isen glir sakte nedover fjellsiden. Stein som sitter fast i bresålen, sliper berget under. Slik graver kryosfæren i geosfæren.",
    "2. Ved brefronten smelter isen. Steinene den har fraktet, blir liggende i en rygg av usortert morene, med store og små korn om hverandre.",
    "3. Smeltevannet renner bort som en breelv. Vannet sorterer kornene: grus faller først, så sand. De fineste kornene, slammet, holder seg svevende i vannet.",
    "4. I innsjøen faller farten. Slammet synker sakte til bunns, og vannet som renner ut, blir klarere. Innsjøen er altså en felle for sediment.",
    "5. Når klimaet blir varmere, trekker breen seg tilbake. Igjen ligger skuringsstriper i berget og en morene som demmer opp innsjøen. Bunnen fylles sakte opp med slam.",
  ],
  bilder: [
    { slip: 0, mor: 0, elv: 0, sjo: 0, tilb: 0 },
    { slip: 1, mor: 0, elv: 0, sjo: 0, tilb: 0 },
    { slip: 1, mor: 1, elv: 0, sjo: 0, tilb: 0 },
    { slip: 1, mor: 1, elv: 1, sjo: 0, tilb: 0 },
    { slip: 1, mor: 1, elv: 1, sjo: 1, tilb: 0 },
    { slip: 0.3, mor: 1, elv: 0.5, sjo: 1, tilb: 1 },
  ],
  etiketter,
  keys: [
    { text: "isbre", color: BG.is, kind: "fill" },
    { text: "morene", color: "#9b8a74", kind: "fill" },
    { text: "slam", color: "#cfdfe4", kind: "fill" },
  ],
  notes: ["Konstruert profil, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.25) % 1;
    const front = FRONT0 - 280 * s.tilb;
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const terrD = "M" + xs.map((x) => x + " " + r1(yPaa(TERR, x))).join(" L") + " L960 540 L0 540 Z";
    const isX = xs.filter((x) => x >= 20 && x <= front).concat(front);
    const isTopp = (x: number) => r1(yPaa(TERR, x) - Math.max(0, 54 * Math.sqrt(Math.max(0, (front - x) / (front - 20)))));
    const isD = isX.length > 1 ? "M" + isX.map((x) => x + " " + isTopp(x)).join(" L") + " L" + [...isX].reverse().map((x) => x + " " + r1(yPaa(TERR, x))).join(" L") + " Z" : "";
    const sjoX = xs.filter((x) => x >= 460 && x <= 690);
    const sjoD = "M460 " + SJO + " L690 " + SJO + " " + [...sjoX].reverse().map((x) => "L" + x + " " + r1(Math.max(SJO, yPaa(TERR, x)))).join(" ") + " Z";
    const slamH = 3 + 8 * s.sjo * (0.6 + 0.4 * s.tilb);
    const morH = 24 * s.mor;
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={ID + "-slam"} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d9e6ea" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#d9e6ea" stopOpacity="0" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <rect x={720} y={HAV} width={240} height={210} fill={"url(#" + ID + "-hav)"} data-nocheck="" />
        <path d={terrD} fill="#8f6f60" stroke="#3b2a20" strokeWidth={1.5} />
        <g opacity={op(Math.max(s.tilb, s.slip * 0.35))}>
          {Array.from({ length: 12 }, (_, i) => {
            const x = 150 + i * 20;
            const y = yPaa(TERR, x) + 4;
            return <path key={i} d={"M" + x + " " + r1(y) + " L" + (x + 14) + " " + r1(yPaa(TERR, x + 14) + 4)} stroke="#f1e7df" strokeWidth={1.6} data-nocheck="" />;
          })}
        </g>
        <path d={sjoD} fill={"url(#" + ID + "-hav)"} opacity={0.9} />
        <path d={sjoD} fill={"url(#" + ID + "-slam)"} opacity={op(s.sjo * (1 - 0.4 * s.tilb))} data-nocheck="" />
        <path d={"M" + sjoX.map((x) => x + " " + r1(yPaa(TERR, x) - slamH * Math.min(1, (yPaa(TERR, x) - SJO) / 18))).join(" L") + " L" + [...sjoX].reverse().map((x) => x + " " + r1(yPaa(TERR, x))).join(" L") + " Z"} fill="#b7a98e" opacity={op(s.sjo)} />
        <g opacity={op(s.sjo)}>
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={r1(475 + ((i * 37) % 160))} cy={r1(SJO + 4 + ((i * 7 + fase * 18) % 18))} r={1.6} fill="#f1f5f9" data-nocheck="" />
          ))}
        </g>
        <path d="M690 300 L716 312 L745 330" stroke={BG.vann} strokeWidth={4} fill="none" />
        <g opacity={op(s.elv)}>
          <path d={"M" + r1(front) + " " + r1(yPaa(TERR, front) - 2) + " Q440 290 466 300"} stroke="#cfe3ea" strokeWidth={6} fill="none" />
          <Strom pts={[[front, yPaa(TERR, front) - 4], [440, 288], [468, 300]]} farge="#f8fafc" antall={4} fase={fase} r={3} />
          {[[446, 287, 4], [454, 292, 3.2], [462, 297, 2], [468, 300, 1.6]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i < 2 ? BG.grus : BG.sand} stroke="#3b2a20" strokeWidth={0.6} />
          ))}
        </g>
        <g opacity={op(s.mor)}>
          <path d={"M386 " + r1(yPaa(TERR, 386)) + " Q414 " + r1(yPaa(TERR, 414) - morH * 1.6) + " 446 " + r1(yPaa(TERR, 446))} fill="#9b8a74" stroke="#3b2a20" strokeWidth={1} />
          {MORSTEIN.map((m, i) => (
            <polygon key={i} points={korn(m.x, yPaa(TERR, m.x) - m.dy * s.mor, m.r, 5, tilfeldig(m.seed), 0.5)} fill="#d8cbb5" data-nocheck="" />
          ))}
        </g>
        <path d={isD} fill="#eef6fb" stroke="#93c5fd" strokeWidth={2} />
        {STEIN.filter((st) => st.x < front - 8).map((st, i) => (
          <polygon key={i} points={korn(st.x + 6 * fase * s.slip, yPaa(TERR, st.x) - st.r, st.r, 5, tilfeldig(st.seed), 0.5)} fill="#7b6a5c" data-nocheck="" />
        ))}
        <g opacity={op(s.slip * (1 - s.tilb))}>
          <Pil pts={[[90, 96], [180, 132], [270, 176]]} farge="#2563eb" w={4} />
        </g>
        <g opacity={op(s.tilb)}>
          <Pil pts={[[370, 200], [300, 168], [230, 150]]} farge={BG.bevegelse} w={3} dash="6 5" />
        </g>
      </>
    );
  },
};

export const JsIsbreFigur = lagFigur(def);
