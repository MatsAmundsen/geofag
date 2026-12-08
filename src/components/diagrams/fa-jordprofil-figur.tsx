/**
 * Figur 14.2 (Geofag 1, «Feltarbeid», «Jordarter og jordsmonn i en jordprofil»): en podsolprofil lag for lag.
 *
 * Følger teksten: Podsol er den vanligste typen jordsmonn i Norge. Øverst ligger råhumus, under den et askegrått
 * utvaskingslag (bleikjord) der sigevannet har vasket ut løselige stoffer, så et rødbrunt til svart
 * utfellingslag med organiske stoffer og jern- og aluminiumsforbindelser, og nederst upåvirket undergrunn
 * (Bratberg og Svendgård-Stokke, 2026). Undergrunnen er her en morene. Profilen er skjematisk, og lagtykkelsene er konstruerte.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, korn, tilfeldig, type P } from "./bg-geo";

const ID = "fjp";
type S = { humus: number; bleik: number; utf: number; under: number };

const HUMUS = "#3b2a1e";
const BLEIK = "#cfcac0";
const UTF = "#9a4a24";
const UNDER = "#8b8170";
const X0 = 300;
const X1 = 640;
const Y = { top: 140, humus: 175, bleik: 230, utf: 320, bunn: 500 };

const etiketter: Lab[][] = [
  [L("råhumus", 170, 158, { color: "#d6b48c", at: [X0 + 10, 158], badge: [170, 158] })],
  [
    L("bleikjord: utvasket", 170, 202, { color: BLEIK, at: [X0 + 10, 202], badge: [170, 202] }),
    L("sigevann", 760, 190, { color: BG.vann, at: [X1 - 30, 200], badge: [760, 190] }),
  ],
  [
    L("utfellingslag: jern og humus felles ut", 160, 275, {
      color: "#f0a07a",
      size: 13,
      at: [X0 + 10, 275],
      badge: [160, 275],
    }),
  ],
  [
    L("undergrunn: morene", 170, 410, { color: "#e5e0d5", at: [X0 + 10, 410], badge: [170, 410] }),
    L("mål tykkelsen på hvert lag", 790, 330, {
      color: BG.gul,
      size: 13,
      at: [690, 330],
      badge: [790, 330],
    }),
  ],
];

const def: Def<S> = {
  id: "fa-jordprofil",
  tekst: {
    heading: "En podsolprofil lag for lag",
    title:
      "Et loddrett snitt gjennom jordsmonnet i en skog. Øverst ligger et mørkt lag med råhumus. Under det ligger et askegrått lag, bleikjord, der sigevannet har vasket ut løselige stoffer. Under bleikjorda ligger et rødbrunt utfellingslag, og nederst ligger undergrunnen, her en morene med stein. Et målebånd ved siden av profilen viser at du skal måle tykkelsen på hvert lag.",
    caption: "",
  },
  faser: ["Råhumus", "Bleikjord", "Utfellingslag", "Undergrunn"],
  status: [
    "1. Øverst ligger et lag med råhumus, organisk materiale fra planter. Podsol er typisk for barskog og lynghei.",
    "2. Under humusen ligger et askegrått lag, bleikjord. Sigevannet har vasket ut løselige stoffer fra det.",
    "3. Lenger ned felles organiske stoffer og jern- og aluminiumsforbindelser ut igjen. Laget blir rødbrunt til svart.",
    "4. Nederst ligger undergrunnen som jordsmonnet er dannet i, her en morene. Mål tykkelsen på hvert lag og beskriv farge og kornstørrelse.",
  ],
  bilder: [
    { humus: 0, bleik: 0, utf: 0, under: 0 },
    { humus: 1, bleik: 0, utf: 0, under: 0 },
    { humus: 1, bleik: 1, utf: 0, under: 0 },
    { humus: 1, bleik: 1, utf: 1, under: 0 },
    { humus: 1, bleik: 1, utf: 1, under: 1 },
  ],
  etiketter,
  keys: [
    { text: "råhumus", color: HUMUS, kind: "fill" },
    { text: "bleikjord", color: BLEIK, kind: "fill" },
    { text: "utfellingslag", color: UTF, kind: "fill" },
    { text: "undergrunn (morene)", color: UNDER, kind: "fill" },
  ],
  notes: ["Skjematisk profil, lagtykkelsene er konstruerte"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const fase = (k.sek * 0.35) % 1;
    const rnd = tilfeldig(21);
    const steiner: P[] = Array.from({ length: 14 }, (_, i) => [
      X0 + 25 + ((i * 67) % 300),
      Y.utf + 30 + ((i * 41) % 150),
    ]);
    const draaper = Array.from({ length: 6 }, (_, i) => {
      const t = (fase + i / 6) % 1;
      return [X0 + 40 + i * 50, Y.humus + t * (Y.utf - Y.humus)] as P;
    });
    const lag = (y0: number, y1: number, farge: string, o: number) => (
      <rect x={X0} y={y0} width={X1 - X0} height={y1 - y0} fill={farge} opacity={op(o)} />
    );
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <rect
          x={X0}
          y={Y.top}
          width={X1 - X0}
          height={Y.bunn - Y.top}
          fill="#4b4037"
          stroke="#1f1a16"
        />
        {lag(Y.top, Y.humus, HUMUS, s.humus)}
        {lag(Y.humus, Y.bleik, BLEIK, s.bleik)}
        <rect
          x={X0}
          y={Y.bleik}
          width={X1 - X0}
          height={Y.utf - Y.bleik}
          fill={"url(#" + ID + "-utf)"}
          opacity={op(s.utf)}
        />
        <defs>
          <linearGradient id={ID + "-utf"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a2414" />
            <stop offset="0.4" stopColor={UTF} />
            <stop offset="1" stopColor="#b8875a" />
          </linearGradient>
        </defs>
        <g opacity={op(s.under)}>
          {lag(Y.utf, Y.bunn, UNDER, 1)}
          {steiner.map(([x, y], i) => (
            <polygon
              key={i}
              points={korn(x, y, 6 + (i % 4) * 3, 7, rnd)}
              fill="#6b6358"
              stroke="#3a342d"
            />
          ))}
        </g>
        <g opacity={op(s.bleik * (1 - s.under))}>
          {draaper.map(([x, y], i) => (
            <circle key={i} cx={r1(x)} cy={r1(y)} r={3.5} fill={BG.vann} />
          ))}
        </g>
        {/* Vegetasjon på toppen */}
        <g opacity={op(s.humus)} stroke="#4d7c3a" strokeWidth={3} strokeLinecap="round">
          {[330, 380, 450, 520, 600].map((x, i) => (
            <path
              key={x}
              d={
                "M" +
                x +
                " " +
                Y.top +
                " l" +
                (i % 2 ? 6 : -6) +
                " -16 M" +
                x +
                " " +
                Y.top +
                " l" +
                (i % 2 ? -5 : 7) +
                " -12"
              }
            />
          ))}
          <path d="M560 140 L560 70" stroke="#5b4636" strokeWidth={6} />
          <path d="M560 40 L530 100 L590 100 Z" fill="#2f5d3a" stroke="none" />
        </g>
        {/* Målebånd */}
        <g opacity={op(s.under)}>
          <rect
            x={655}
            y={Y.top}
            width={18}
            height={Y.bunn - Y.top}
            fill="#fde68a"
            stroke="#92400e"
          />
          {Array.from({ length: 10 }, (_, i) => (
            <line
              key={i}
              x1={655}
              x2={667}
              y1={Y.top + i * 36}
              y2={Y.top + i * 36}
              stroke="#92400e"
              strokeWidth={1.5}
            />
          ))}
        </g>
      </>
    );
  },
};

export const FaJordprofilFigur = lagFigur(def);
