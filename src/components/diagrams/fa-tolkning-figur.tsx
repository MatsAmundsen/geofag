/**
 * Figur 14.5 (Geofag 1, «Feltarbeid», «Tolkning»): fra hypotese og observasjoner til en tolkning av en åsrygg.
 *
 * Følger eksempelet i teksten: Sortert sand og grus i lag støtter hypotesen om en breelvavsetning, mens usortert
 * materiale med store blokker heller peker mot morene. Sand og grus kan være byggeråstoff og kan inneholde mye
 * grunnvann. Åsryggen og skolen er konstruerte og ikke et bestemt sted.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, korn, tilfeldig, type P } from "./bg-geo";

const ID = "ftk";
type S = { hyp: number; obs: number; alt: number; konk: number };

const GRUNN = "#6b5b53";
const SAND = "#d9c48f";
const GRUS = "#a8916d";

const rygg = (x: number) => {
  if (x < 260 || x > 640) return 420;
  const t = (x - 260) / 380;
  return 420 - 170 * Math.sin(Math.PI * t) ** 1.4;
};

const etiketter: Lab[][] = [
  [L("Er åsryggen ved skolen en breelvavsetning?", 450, 120, { color: BG.gul, size: 15 })],
  [
    L("sortert sand og grus i lag, runde korn", 690, 230, {
      color: SAND,
      size: 13,
      at: [690, 200],
      badge: [690, 230],
    }),
  ],
  [
    L("usortert med blokker: morene", 830, 230, {
      color: "#cbd5e1",
      size: 13,
      at: [860, 200],
      badge: [830, 230],
    }),
  ],
  [
    L("dataene støtter hypotesen", 450, 120, { color: BG.gul, size: 15 }),
    L("grunnvann i sand og grus", 450, 490, {
      color: BG.vann,
      size: 13,
      at: [450, 400],
      badge: [450, 490],
    }),
  ],
];

const def: Def<S> = {
  id: "fa-tolkning",
  tekst: {
    heading: "Fra hypotese til tolkning",
    title:
      "Et snitt gjennom en åsrygg ved en skole. Først stilles spørsmålet om åsryggen er en breelvavsetning. Så viser et utsnitt av en skjæring i ryggen sortert sand og grus i lag med runde korn. Et annet utsnitt viser hva du ville sett i en morene: usortert materiale med store blokker. Til slutt støtter dataene hypotesen, og det er tegnet inn grunnvann i sanden og grusen.",
    caption: "",
  },
  faser: ["Hypotese", "Observasjon", "Alternativ forklaring", "Tolkning"],
  status: [
    "1. Problemstillingen gir en hypotese: Åsryggen ved skolen er en breelvavsetning. Hypotesen bestemmer hva du skal se etter.",
    "2. I en skjæring i ryggen ser du sand og grus i lag. Materialet er sortert, og kornene er runde.",
    "3. Kan noe annet forklare det du så? Usortert materiale med alle kornstørrelser og store blokker ville pekt mot morene.",
    "4. Dataene støtter hypotesen. Tolkningen sier også noe om ressursene: Sand og grus kan være byggeråstoff og kan inneholde mye grunnvann.",
  ],
  bilder: [
    { hyp: 0, obs: 0, alt: 0, konk: 0 },
    { hyp: 1, obs: 0, alt: 0, konk: 0 },
    { hyp: 0, obs: 1, alt: 0, konk: 0 },
    { hyp: 0, obs: 1, alt: 1, konk: 0 },
    { hyp: 0, obs: 1, alt: 1, konk: 1 },
  ],
  etiketter,
  keys: [
    { text: "sand", color: SAND, kind: "fill" },
    { text: "grus", color: GRUS, kind: "fill" },
    { text: "grunnvann", color: BG.vann, kind: "fill" },
  ],
  notes: ["Konstruert eksempel, ikke et bestemt sted"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const rnd = tilfeldig(31);
    const ryggD =
      "M260 420 " +
      xs
        .filter((x) => x >= 260 && x <= 640)
        .map((x) => "L" + x + " " + r1(rygg(x)))
        .join(" ") +
      " Z";
    const lagD = [0, 1, 2, 3, 4, 5].map((i) => {
      const y = 260 + i * 27;
      return (
        "M" +
        xs
          .filter((x) => x >= 260 && x <= 640 && rygg(x) < y)
          .map((x) => x + " " + y)
          .join(" L")
      );
    });
    const runde: P[] = Array.from({ length: 12 }, (_, i) => [
      638 + (i % 4) * 26,
      85 + Math.floor(i / 4) * 30,
    ]);
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <rect x={0} y={420} width={960} height={120} fill={GRUNN} />
        <path d={ryggD} fill={SAND} stroke="#5b4636" />
        {lagD.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke={i % 2 ? GRUS : "#b8a274"}
            strokeWidth={6}
            fill="none"
            opacity={op(Math.max(s.obs, s.konk))}
          />
        ))}
        {/* Skolen */}
        <rect x={720} y={370} width={110} height={50} fill="#9ca3af" stroke="#111" />
        <path d="M712 372 L775 340 L838 372 Z" fill="#7f1d1d" />
        {/* Utsnitt: observasjon */}
        <g opacity={op(s.obs)}>
          <rect
            x={620}
            y={60}
            width={140}
            height={130}
            rx={6}
            fill="#1f2937"
            stroke={SAND}
            strokeWidth={2}
          />
          {runde.map(([x, y], i) => (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={i < 4 ? 9 : i < 8 ? 6 : 4}
              ry={i < 4 ? 7 : i < 8 ? 5 : 3.5}
              fill={i % 3 ? SAND : GRUS}
              stroke="#3b2a1e"
            />
          ))}
          <line x1={480} y1={300} x2={620} y2={190} stroke={SAND} strokeDasharray="4 4" />
        </g>
        {/* Utsnitt: alternativ */}
        <g opacity={op(s.alt)}>
          <rect
            x={790}
            y={60}
            width={140}
            height={130}
            rx={6}
            fill="#1f2937"
            stroke="#cbd5e1"
            strokeWidth={2}
            strokeDasharray="6 4"
          />
          <polygon points={korn(835, 120, 26, 7, rnd)} fill="#78716c" stroke="#111" />
          {Array.from({ length: 16 }, (_, i) => (
            <polygon
              key={i}
              points={korn(805 + ((i * 37) % 115), 75 + ((i * 53) % 105), 2 + (i % 4) * 2, 6, rnd)}
              fill="#a8a29e"
              stroke="#111"
              strokeWidth={0.8}
            />
          ))}
        </g>
        {/* Tolkning: grunnvann */}
        <g opacity={op(s.konk)}>
          <path
            d={
              "M" +
              xs
                .filter((x) => x >= 270 && x <= 630)
                .map((x) => x + " " + r1(Math.max(rygg(x), 370)))
                .join(" L") +
              " L630 420 L270 420 Z"
            }
            fill={BG.vann}
            opacity={0.55}
          />
        </g>
      </>
    );
  },
};

export const FaTolkningFigur = lagFigur(def);
