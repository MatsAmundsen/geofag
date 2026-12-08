/**
 * Figur 11.5 (Geofag 1, «Vann og flom», «Tette flater og overvann»): hva som skjer med vannet når skog og myr
 * blir by, og hvordan infiltrasjon og flomveier kan dempe flomtoppen.
 *
 * Følger teksten: Når andelen tette flater øker, blir det mer overflateavrenning, mindre infiltrasjon og mindre
 * fordampning, og grunnvannstanden kan synke. Avrenningen går raskere, og flomtoppen blir større (NVE, u.å.-h).
 * Tiltak: trygge flomveier, og å la vannet infiltrere og holdes tilbake (NVE, u.å.-e). Landskapet og kurvene er
 * konstruerte og viser ikke målte verdier.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Skog } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "vft";
type S = { regn: number; by: number; topp: number; tiltak: number };

const BAKKE = 300;
const BEKK = 880;
const INN = { x: 610, y: 30, w: 320, h: 150 };

const kurve = (topp: number, bredde: number, forsink: number): P[] =>
  Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const q = 0.12 + topp * Math.exp(-(((t - forsink) / bredde) ** 2));
    return [r1(INN.x + 20 + t * (INN.w - 30)), r1(INN.y + INN.h - 18 - q * (INN.h - 40))];
  });
const d = (pts: P[]) => "M" + pts.map((p) => p.join(" ")).join(" L");

const etiketter: Lab[][] = [
  [
    L("infiltrasjon: vannet siger ned", 200, 470, {
      color: BG.vann,
      at: [200, 360],
      badge: [200, 470],
    }),
    L("fordampning fra trær og myr", 380, 60, {
      color: "#e5e7eb",
      at: [380, 200],
      badge: [380, 60],
    }),
    L("grunnvannsspeilet", 520, 520, { color: BG.vann, at: [520, 402], badge: [520, 520] }),
  ],
  [
    L("tette flater: tak og asfalt", 300, 120, {
      color: "#e5e7eb",
      at: [300, BAKKE - 10],
      badge: [300, 120],
    }),
    L("mer overflateavrenning", 640, 260, {
      color: BG.vann,
      at: [700, BAKKE - 8],
      badge: [640, 260],
    }),
    L("grunnvannet kan synke", 520, 520, { color: BG.vann, at: [520, 432], badge: [520, 520] }),
  ],
  [
    L("byen: raskere og høyere flomtopp", 770, 20, {
      color: "#fca5a5",
      size: 13,
      at: [INN.x + 110, INN.y + 40],
      badge: [770, 20],
    }),
    L("skog og myr", 860, 200, {
      color: "#86efac",
      at: [INN.x + 200, INN.y + 110],
      badge: [860, 200],
    }),
  ],
  [
    L("grøntareal der vannet kan infiltrere", 160, 120, {
      color: "#86efac",
      size: 13,
      at: [150, BAKKE - 6],
      badge: [160, 120],
    }),
    L("trygg flomvei til bekken", 640, 260, {
      color: BG.gul,
      at: [720, BAKKE - 8],
      badge: [640, 260],
    }),
    L("lavere topp", 860, 200, { color: BG.gul, at: [INN.x + 130, INN.y + 70], badge: [860, 200] }),
  ],
];

const def: Def<S> = {
  id: "vf-tette-flater",
  tekst: {
    heading: "Fra skog til by: mer avrenning og høyere flomtopp",
    title:
      "Et snitt gjennom bakken med en bekk til høyre og et lite hydrogram øverst til høyre. Først er det skog og myr: Regnet siger ned, noe fordamper, og grunnvannsspeilet ligger høyt. Så bygges det hus og asfalt. Mer vann renner av på overflaten og raskt til bekken, og grunnvannsspeilet synker. Hydrogrammet viser at byen gir en raskere og høyere flomtopp enn skogen. Til slutt viser figuren tiltak: grøntareal der vannet kan infiltrere og en trygg flomvei, som gir en lavere topp.",
    caption: "",
  },
  faser: ["Skog og myr", "Byen bygges", "Flomtoppen", "Tiltak"],
  status: [
    "1. I skog og myr siger mye av regnet ned i bakken (infiltrasjon), og trær og myr avgir vann til lufta. Vannet når bekken langsomt.",
    "2. Asfalt, tak og betong er tette flater. Vannet kan ikke trenge ned, så mer renner av på overflaten, og mindre fordamper. Grunnvannstanden kan synke.",
    "3. Avrenningen går raskere, og flomtoppen blir større enn før utbyggingen. Hydrogrammet for byen er spissere og høyere enn for skogen.",
    "4. NVE peker på god arealplanlegging med trygge flomveier, og på å la vannet infiltrere og holdes tilbake, slik naturen selv gjør. Da blir flomtoppen lavere.",
  ],
  bilder: [
    { regn: 0, by: 0, topp: 0, tiltak: 0 },
    { regn: 1, by: 0, topp: 0, tiltak: 0 },
    { regn: 1, by: 1, topp: 0, tiltak: 0 },
    { regn: 1, by: 1, topp: 1, tiltak: 0 },
    { regn: 1, by: 1, topp: 1, tiltak: 1 },
  ],
  etiketter,
  keys: [
    { text: "vann", color: BG.vann, kind: "fill" },
    { text: "tette flater", color: "#4b5563", kind: "fill" },
    { text: "jord og løsmasser", color: "#6b4f35", kind: "fill" },
  ],
  notes: ["Konstruert landskap. Kurvene viser ikke målte verdier"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const by = s.by;
    const gv = 400 + 30 * by * (1 - 0.5 * s.tiltak);
    const inf = 6 * (1 - 0.7 * by + 0.45 * by * s.tiltak);
    const avr = 3 + 9 * by * (1 - 0.35 * s.tiltak);
    const skogPr: P[] = Array.from({ length: 50 }, (_, i) => [i * 20, BAKKE]);
    const byTopp = 0.75 * (1 - 0.4 * s.tiltak);
    return (
      <>
        <IndreDefs id={ID} />
        <rect
          x={0}
          y={0}
          width={960}
          height={BAKKE}
          fill={"url(#" + ID + "-him)"}
          data-nocheck=""
        />
        <rect x={0} y={BAKKE} width={960} height={540 - BAKKE} fill="#6b4f35" />
        <rect x={0} y={gv} width={960} height={540 - gv} fill="#2c5a73" opacity={0.75} />
        <path
          d={"M0 " + r1(gv) + " L960 " + r1(gv)}
          stroke={BG.vann}
          strokeWidth={2}
          strokeDasharray="8 6"
        />
        <path
          d={
            "M" +
            (BEKK - 30) +
            " " +
            BAKKE +
            " Q" +
            BEKK +
            " " +
            (BAKKE + 34) +
            " " +
            (BEKK + 30) +
            " " +
            BAKKE +
            " Z"
          }
          fill={BG.vann}
        />
        <g opacity={op(1 - by)}>
          <Skog pr={skogPr} fra={20} til={560} tett={26} h={34} />
          <ellipse cx={680} cy={BAKKE + 2} rx={70} ry={7} fill="#3f6b3a" />
        </g>
        <g opacity={op(by)}>
          <rect x={60} y={BAKKE - 4} width={760} height={6} fill="#4b5563" />
          {[90, 180, 300, 420, 520].map((x, i) => (
            <g key={x}>
              <rect
                x={x}
                y={BAKKE - 60 - (i % 2) * 30}
                width={70}
                height={56 + (i % 2) * 30}
                fill="#9ca3af"
                stroke="#374151"
              />
              <path
                d={
                  "M" +
                  (x - 6) +
                  " " +
                  (BAKKE - 60 - (i % 2) * 30) +
                  " L" +
                  (x + 35) +
                  " " +
                  (BAKKE - 84 - (i % 2) * 30) +
                  " L" +
                  (x + 76) +
                  " " +
                  (BAKKE - 60 - (i % 2) * 30) +
                  " Z"
                }
                fill="#7f1d1d"
              />
            </g>
          ))}
        </g>
        <g opacity={op(s.tiltak)}>
          <rect x={20} y={BAKKE - 6} width={70} height={8} fill="#4d8b57" />
          <rect x={610} y={BAKKE - 6} width={60} height={8} fill="#4d8b57" />
          <path
            d={"M650 " + (BAKKE - 4) + " L" + (BEKK - 30) + " " + (BAKKE - 2)}
            stroke={BG.gul}
            strokeWidth={5}
            strokeDasharray="10 5"
          />
        </g>
        <g opacity={op(s.regn)}>
          {Array.from({ length: 30 }, (_, i) => {
            const x = 20 + i * 32;
            const y0 = 20 + ((k.sek * 150 + i * 41) % 120);
            if (x > INN.x - 10 && y0 < INN.y + INN.h + 10) return null;
            return (
              <line
                key={i}
                x1={x}
                y1={y0}
                x2={x - 4}
                y2={y0 + 14}
                stroke={BG.vann}
                strokeWidth={2}
                data-nocheck=""
              />
            );
          })}
          {[120, 260, 400, 520].map((x) => (
            <Pil
              key={x}
              pts={[
                [x, BAKKE + 12],
                [x, BAKKE + 70],
              ]}
              farge={BG.vann}
              w={Math.max(1.5, inf)}
            />
          ))}
          <Pil
            pts={[
              [600, BAKKE - 10],
              [BEKK - 40, BAKKE - 10],
            ]}
            farge={BG.vann}
            w={avr}
          />
          {[200, 380].map((x) => (
            <Pil
              key={x}
              pts={[
                [x, BAKKE - 60],
                [x + 10, BAKKE - 130],
              ]}
              farge="#e5e7eb"
              w={Math.max(1.5, 4 * (1 - 0.7 * by))}
              dash="6 4"
            />
          ))}
        </g>
        <g opacity={op(s.topp)}>
          <rect
            x={INN.x}
            y={INN.y}
            width={INN.w}
            height={INN.h}
            rx={8}
            fill="#0b1620"
            stroke="#475569"
          />
          <text x={INN.x + 10} y={INN.y + 16} fill="#cbd5e1" fontSize={12}>
            vannføring i bekken
          </text>
          <text x={INN.x + INN.w - 30} y={INN.y + INN.h - 4} fill="#cbd5e1" fontSize={12}>
            tid
          </text>
          <path d={d(kurve(0.3, 0.22, 0.5))} stroke="#86efac" strokeWidth={3} fill="none" />
          <path d={d(kurve(byTopp, 0.08, 0.3))} stroke="#fca5a5" strokeWidth={3} fill="none" />
        </g>
      </>
    );
  },
};

export const VfTetteFlaterFigur = lagFigur(def);
