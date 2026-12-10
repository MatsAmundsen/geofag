/**
 * Figur 9.3 (Geofag 1, «Landformer», «Kjemisk forvitring»): kalkstein løses opp av karbonsyre, sprekkene
 * vider seg ut, og over lang tid blir det grotter og underjordiske elveløp, et karstlandskap.
 *
 * Følger teksten: CaCO₃ + H₂O + CO₂ ⇌ Ca²⁺ + 2 HCO₃⁻. Regnvann tar opp karbondioksid fra lufta og jorda og
 * blir en svak syre. Kjente kalksteinsgrotter i Norge er Grønligrotta og Setergrotta i Rana (Gjessing, 1978).
 * Snittet er skjematisk og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "lfk";
type S = { regn: number; los: number; grotte: number };

const BAKKE = 150;
const JORD = 22;
const SPREKKER = [170, 360, 560, 760];
const KALK = "#c9c3b0";
const KALK_MORK = "#8f8a7a";
const GROTTE_Y = 390;

const etiketter: Lab[][] = [
  [
    L("regnvann tar opp CO₂ fra lufta", 300, 40, {
      color: BG.vann,
      at: [300, 92],
      badge: [300, 40],
    }),
    L("og fra jorda: svak karbonsyre", 700, 120, {
      color: "#e7c9a0",
      at: [640, BAKKE + 10],
      badge: [700, 120],
    }),
    L("kalkstein (CaCO₃)", 480, 300, { color: "#f5f5f4", at: [480, 260], badge: [480, 300] }),
  ],
  [
    L("vannet løser kalken langs sprekkene", 360, 112, {
      color: BG.vann,
      at: [360, 230],
      badge: [360, 112],
    }),
    L("Ca²⁺ og HCO₃⁻ følger vannet bort", 760, 470, {
      color: BG.gul,
      size: 13,
      at: [760, 420],
      badge: [760, 470],
    }),
  ],
  [
    L("grotte langs et lag", 300, 470, {
      color: "#f5f5f4",
      at: [300, GROTTE_Y + 10],
      badge: [300, 470],
    }),
    L("underjordisk elveløp", 640, 500, {
      color: BG.vann,
      at: [640, GROTTE_Y + 34],
      badge: [640, 500],
    }),
    L("vann siger ned gjennom sprekkene", 760, 112, {
      color: BG.vann,
      size: 13,
      at: [760, 240],
      badge: [760, 112],
    }),
  ],
];

const def: Def<S> = {
  id: "lf-karst",
  tekst: {
    heading: "Karst: kalkstein løses opp",
    title:
      "Et snitt gjennom kalkstein med jord og planter øverst og loddrette sprekker. Først faller regn, og vannet tar opp karbondioksid fra lufta og jorda. Så siger vannet ned i sprekkene og løser kalken, slik at sprekkene blir videre. Til slutt er det hulet ut en grotte langs et lag, med en elv som renner under bakken.",
    caption: "",
  },
  faser: ["Karbonsyre", "Sprekkene vider seg ut", "Grotter og elveløp"],
  status: [
    "1. Regnvann tar opp karbondioksid fra lufta og fra jorda og blir en svak syre, karbonsyre.",
    "2. Vannet siger ned i sprekkene i kalksteinen og løser opp kalken: CaCO₃ + H₂O + CO₂ ⇌ Ca²⁺ + 2 HCO₃⁻. Sprekkene blir videre, og de oppløste ionene følger vannet bort.",
    "3. Over svært lang tid hules det ut grotter og underjordiske elveløp. Et slikt landskap kaller vi et karstlandskap. Grønligrotta og Setergrotta i Rana er eksempler fra Norge.",
  ],
  bilder: [
    { regn: 0, los: 0, grotte: 0 },
    { regn: 1, los: 0, grotte: 0 },
    { regn: 1, los: 1, grotte: 0 },
    { regn: 0.6, los: 1, grotte: 1 },
  ],
  etiketter,
  keys: [
    { text: "kalkstein", color: KALK, kind: "fill" },
    { text: "jord", color: "#5a3d26", kind: "fill" },
    { text: "vann", color: BG.vann, kind: "fill" },
  ],
  notes: ["Skjematisk snitt, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const fase = (k.sek * 0.22) % 1;
    const bredde = 3 + 14 * s.los;
    const grotteD = (() => {
      const g = s.grotte;
      if (g < 0.02) return "";
      const fra = 560 - 380 * g;
      const til = 560 + 220 * g;
      const h = 54 * g;
      const pts: string[] = [];
      for (let i = 0; i <= 24; i++) {
        const x = fra + ((til - fra) * i) / 24;
        pts.push(
          r1(x) + " " + r1(GROTTE_Y - h * Math.sin((Math.PI * i) / 24) * (0.8 + 0.2 * Math.sin(i))),
        );
      }
      return (
        "M" +
        pts.join(" L") +
        " Q" +
        r1((fra + til) / 2) +
        " " +
        r1(GROTTE_Y + 26 * g) +
        " " +
        r1(fra) +
        " " +
        GROTTE_Y +
        " Z"
      );
    })();
    const elv: P[] = [
      [200, GROTTE_Y - 2],
      [420, GROTTE_Y + 4],
      [640, GROTTE_Y + 4],
      [770, GROTTE_Y - 2],
    ];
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
        <rect x={0} y={BAKKE} width={960} height={540 - BAKKE} fill={KALK} />
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            d={
              "M0 " +
              (BAKKE + JORD + 46 * (i + 1)) +
              " L960 " +
              (BAKKE + JORD + 46 * (i + 1) + (i % 2 ? 4 : -3))
            }
            stroke={KALK_MORK}
            strokeWidth={1.4}
            opacity={0.8}
            data-nocheck=""
          />
        ))}
        {SPREKKER.map((x, i) => (
          <path
            key={x}
            d={
              "M" +
              r1(x - bredde / 2) +
              " " +
              (BAKKE + JORD) +
              " L" +
              r1(x - bredde / 4 + (i % 2 ? 8 : -6)) +
              " 520" +
              " L" +
              r1(x + bredde / 4 + (i % 2 ? 8 : -6)) +
              " 520" +
              " L" +
              r1(x + bredde / 2) +
              " " +
              (BAKKE + JORD) +
              " Z"
            }
            fill={s.los > 0.05 ? "#1f3a4d" : KALK_MORK}
            stroke={KALK_MORK}
            strokeWidth={1}
          />
        ))}
        {grotteD ? <path d={grotteD} fill="#14222d" stroke={KALK_MORK} strokeWidth={1.5} /> : null}
        <Strom pts={elv} farge={BG.vann} antall={7} fase={fase} opacity={s.grotte} r={4} />
        <rect x={0} y={BAKKE} width={960} height={JORD} fill="#5a3d26" />
        {Array.from({ length: 24 }, (_, i) => (
          <path
            key={i}
            d={"M" + (20 + i * 40) + " " + BAKKE + " l-5 -16 l5 6 l5 -10 l2 20"}
            stroke="#4d8b57"
            strokeWidth={2.2}
            fill="none"
            data-nocheck=""
          />
        ))}
        <g opacity={op(s.regn)}>
          {Array.from({ length: 26 }, (_, i) => {
            const x = 40 + i * 35;
            const y0 = 20 + ((k.sek * 140 + i * 37) % 100);
            return (
              <line
                key={i}
                x1={x}
                y1={y0}
                x2={x - 4}
                y2={y0 + 16}
                stroke={BG.vann}
                strokeWidth={2}
                data-nocheck=""
              />
            );
          })}
        </g>
        {SPREKKER.map((x, i) => (
          <Strom
            key={x}
            pts={[
              [x, BAKKE + JORD + 4],
              [x + (i % 2 ? 6 : -4), 500],
            ]}
            farge={BG.vann}
            antall={4}
            fase={(fase + i * 0.21) % 1}
            r={3.2}
            opacity={s.los}
          />
        ))}
      </>
    );
  },
};

export const LfKarstFigur = lagFigur(def);
