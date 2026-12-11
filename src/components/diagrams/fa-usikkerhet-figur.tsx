/**
 * Figur 14.4 (Geofag 1, «Feltarbeid», «Gjentak og usikkerhet»): hvorfor du oppgir usikkerhet og gjentar målinger.
 *
 * Følger teksten: En vanlig mobiltelefon har under åpen himmel en nøyaktighet på ca. 5 m, og den blir dårligere
 * nær bygninger, bruer og trær (GPS.gov, u.å.). Gjentatte målinger gir et gjennomsnitt, og spredningen viser hvor
 * sikker du kan være. De fem tidene for flottøren (23–27 s) er et konstruert eksempel.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L } from "./bg-geo";

const ID = "fus";
type S = { gps: number; gjenta: number; snitt: number; spredning: number };

const TIDER = [24, 26, 25, 23, 27];
const SNITT = TIDER.reduce((a, b) => a + b, 0) / TIDER.length;
/** Tidsaksen: 20–30 s fra x = 540 til x = 900. */
const tx = (t: number) => 540 + ((t - 20) / 10) * 360;
const AKSE_Y = 400;
/** 5 m i kartet til venstre. */
const M5 = 40;

const etiketter: Lab[][] = [
  [
    L("åpen himmel: ca. 5 m", 160, 110, {
      color: BG.gul,
      size: 13,
      at: [160, 250 - M5],
      badge: [160, 110],
    }),
    L("nær bygninger: dårligere", 360, 470, {
      color: "#fca5a5",
      size: 13,
      at: [350, 330],
      badge: [360, 470],
    }),
  ],
  [
    L("fem tider for flottøren", 720, 230, {
      color: BG.tekst,
      size: 13,
      at: [tx(25), AKSE_Y - 50],
      badge: [720, 230],
    }),
  ],
  [
    L("gjennomsnitt " + String(SNITT).replace(".", ",") + " s", 720, 150, {
      color: BG.gul,
      at: [tx(SNITT), 200],
      badge: [720, 150],
    }),
  ],
  [
    L("spredning 23–27 s", 720, 480, {
      color: "#93c5fd",
      at: [tx(25), AKSE_Y + 40],
      badge: [720, 480],
    }),
  ],
];

const def: Def<S> = {
  id: "fa-usikkerhet",
  tekst: {
    heading: "Én måling er ikke nok",
    title:
      "Til venstre et kart med en GPS-posisjon. Under åpen himmel er usikkerheten ca. 5 meter, vist som en sirkel rundt punktet. Nær en bygning er sirkelen større. Til høyre en tidsakse fra 20 til 30 sekunder. Fem målinger av tiden for en flottør er satt av som punkter mellom 23 og 27 sekunder. Gjennomsnittet er 25 sekunder, og spredningen går fra 23 til 27 sekunder.",
    caption: "",
  },
  faser: ["Posisjon", "Gjenta målingen", "Gjennomsnitt", "Spredning"],
  status: [
    "1. En mobil har under åpen himmel en nøyaktighet på ca. 5 m. Nær bygninger, bruer og trær blir den dårligere. Skriv usikkerheten sammen med posisjonen.",
    "2. Tiden for en flottør varierer fra gang til gang. Derfor gjentar du målingen, her fem ganger.",
    "3. Gjennomsnittet av de fem tidene er et bedre mål enn én enkelt måling.",
    "4. Spredningen mellom målingene viser hvor sikker du kan være. Her ligger tidene mellom 23 og 27 s.",
  ],
  bilder: [
    { gps: 0, gjenta: 0, snitt: 0, spredning: 0 },
    { gps: 1, gjenta: 0, snitt: 0, spredning: 0 },
    { gps: 1, gjenta: 1, snitt: 0, spredning: 0 },
    { gps: 1, gjenta: 1, snitt: 1, spredning: 0 },
    { gps: 1, gjenta: 1, snitt: 1, spredning: 1 },
  ],
  etiketter,
  keys: [
    { text: "usikkerhet i posisjonen", color: BG.gul, kind: "fill" },
    { text: "måling", color: BG.tekst, kind: "fill" },
  ],
  notes: ["Tidene er et konstruert eksempel"],
  viewBox: "0 0 960 540",
  tegn: (s) => (
    <>
      <IndreDefs id={ID} />
      <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
      {/* Kart */}
      <rect x={40} y={140} width={420} height={300} rx={8} fill="#3f5f3a" stroke="#1f2d1c" />
      <rect x={330} y={300} width={90} height={110} fill="#6b7280" stroke="#111" />
      <path d="M40 380 Q200 360 330 390" stroke="#d6d3d1" strokeWidth={10} fill="none" />
      <g opacity={op(s.gps)}>
        <circle
          cx={160}
          cy={250}
          r={M5}
          fill={BG.gul}
          fillOpacity={0.25}
          stroke={BG.gul}
          strokeWidth={2}
        />
        <circle cx={160} cy={250} r={5} fill={BG.tekst} />
        <circle
          cx={300}
          cy={330}
          r={M5 * 2}
          fill="#fca5a5"
          fillOpacity={0.18}
          stroke="#fca5a5"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
        <circle cx={300} cy={330} r={5} fill={BG.tekst} />
        <line x1={60} x2={60 + M5} y1={425} y2={425} stroke={BG.tekst} strokeWidth={3} />
        <text x={60 + M5 / 2} y={418} fill={BG.tekst} fontSize={13} textAnchor="middle">
          5 m
        </text>
      </g>
      {/* Tidsakse */}
      <g opacity={op(s.gjenta)}>
        <line x1={tx(20)} x2={tx(30)} y1={AKSE_Y} y2={AKSE_Y} stroke={BG.tekst} strokeWidth={2} />
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i}>
            <line
              x1={tx(20 + i)}
              x2={tx(20 + i)}
              y1={AKSE_Y}
              y2={AKSE_Y + (i % 5 === 0 ? 10 : 5)}
              stroke={BG.tekst}
            />
            {i % 5 === 0 ? (
              <text
                x={tx(20 + i)}
                y={AKSE_Y + 26}
                fill={BG.tekst}
                fontSize={13}
                textAnchor="middle"
              >
                {20 + i + " s"}
              </text>
            ) : null}
          </g>
        ))}
        {TIDER.map((t, i) => (
          <circle
            key={i}
            cx={r1(tx(t))}
            cy={AKSE_Y - 18 - (i % 2) * 14}
            r={7}
            fill={BG.tekst}
            stroke="#111"
          />
        ))}
      </g>
      <g opacity={op(s.snitt)}>
        <line
          x1={tx(SNITT)}
          x2={tx(SNITT)}
          y1={200}
          y2={AKSE_Y}
          stroke={BG.gul}
          strokeWidth={3}
          strokeDasharray="8 5"
        />
      </g>
      <g opacity={op(s.spredning)}>
        <rect
          x={tx(23)}
          y={AKSE_Y + 34}
          width={tx(27) - tx(23)}
          height={12}
          rx={6}
          fill="#93c5fd"
        />
      </g>
    </>
  ),
};

export const FaUsikkerhetFigur = lagFigur(def);
