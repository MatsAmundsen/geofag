/**
 * Figur 11.3 (Geofag 1, «Vann og flom», «Hva er et nedbørsfelt?»): et nedbørsfelt avgrenset av vannskiller, med
 * avrenning til hovedelva og vannbalansen for feltet.
 *
 * Følger teksten: Et nedbørsfelt er et område med felles avrenning til et vassdrag, en innsjø eller en fjord, og
 * vannskillet avgrenser nedbørsfeltene fra hverandre (Heggstad og Rosvold, 2026). Regn som faller på hver side av et
 * vannskille, renner i hver sin retning (MetLex, 2026b). Årsavrenningen er den delen av nedbøren som ikke fordamper
 * eller lagres i feltet (Heggstad og Rosvold, 2026), og det gir vannbalansen (Dingman, 2015).
 * Feltet er konstruert og ikke et bestemt sted.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "vff";
type S = { skille: number; felt: number; elv: number; bal: number };

const SKILLE = "#f87171";
const FELT = "#38bdf8";
const ELV = "#7dd3fc";

const grense: P[] = [
  [330, 110],
  [450, 70],
  [600, 90],
  [700, 170],
  [720, 280],
  [650, 380],
  [575, 462],
  [540, 466],
  [470, 390],
  [360, 330],
  [300, 220],
];
const glatt = (pts: P[]) => {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % n]!;
    const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    d +=
      (i === 0
        ? "M" + r1((pts[n - 1]![0] + a[0]) / 2) + " " + r1((pts[n - 1]![1] + a[1]) / 2)
        : "") +
      " Q" +
      a[0] +
      " " +
      a[1] +
      " " +
      r1(m[0]) +
      " " +
      r1(m[1]);
  }
  return d + " Z";
};
const hoved: P[] = [
  [440, 112],
  [470, 180],
  [500, 240],
  [520, 330],
  [545, 400],
  [557, 468],
  [600, 520],
];
const sideelver: P[][] = [
  [
    [640, 130],
    [590, 200],
    [505, 262],
  ],
  [
    [690, 272],
    [610, 300],
    [528, 345],
  ],
  [
    [350, 250],
    [430, 292],
    [514, 300],
  ],
];
const nabo: P[] = [
  [300, 175],
  [220, 230],
  [140, 300],
  [40, 340],
];
const topper: P[] = [
  [330, 110],
  [450, 70],
  [600, 90],
  [700, 170],
  [720, 280],
  [300, 220],
];

const etiketter: Lab[][] = [
  [
    L("vannskille langs de høyeste punktene", 200, 60, {
      color: SKILLE,
      size: 13,
      at: [390, 88],
      badge: [200, 60],
    }),
    L("regnet renner hver sin vei", 150, 150, {
      color: BG.tekst,
      size: 13,
      at: [305, 168],
      badge: [150, 150],
    }),
  ],
  [
    L("nedbørsfelt: felles avrenning til samme elv", 820, 60, {
      color: FELT,
      size: 13,
      at: [620, 200],
      badge: [820, 60],
    }),
  ],
  [
    L("sideelv", 780, 250, { color: ELV, at: [670, 278], badge: [780, 250] }),
    L("hovedelva ut i fjorden", 780, 470, {
      color: ELV,
      size: 13,
      at: [580, 495],
      badge: [780, 470],
    }),
    L("innsjø", 380, 210, { color: ELV, at: [490, 236], badge: [380, 210] }),
  ],
  [
    L("nedbør inn", 820, 140, { color: BG.vann, at: [650, 230], badge: [820, 140] }),
    L("fordampning ut", 160, 420, { color: BG.gul, at: [420, 300], badge: [160, 420] }),
    L("avrenning ut", 820, 400, { color: ELV, at: [585, 500], badge: [820, 400] }),
    L("nedbør = avrenning + fordampning ± endring i lagrene", 480, 30, {
      color: BG.tekst,
      size: 14,
    }),
  ],
];

const def: Def<S> = {
  id: "vf-nedborfelt",
  tekst: {
    heading: "Nedbørsfelt og vannskille",
    title:
      "Et kart over et konstruert nedbørsfelt sett ovenfra. En stiplet rød linje går langs fjelltoppene rundt feltet. Det er vannskillet. Regn som faller på hver side av det, renner i hver sin retning. Innenfor vannskillet renner alt vannet til samme elv. Sideelver samler seg i hovedelva, som går gjennom en innsjø og ut i en fjord. Til slutt viser piler nedbør inn i feltet, fordampning og avrenning ut av det.",
    caption: "",
  },
  faser: ["Vannskille", "Nedbørsfelt", "Avrenning", "Vannbalanse"],
  status: [
    "1. Vannskillet følger de høyeste punktene i terrenget. Regn som faller på hver side av det, renner i hver sin retning.",
    "2. Området innenfor vannskillet er nedbørsfeltet. Alt vannet som renner av her, ender i samme vassdrag.",
    "3. Bekker og sideelver samler vannet i hovedelva. Innsjøer, myr, snø og grunnvann lagrer vann underveis.",
    "4. Det som kommer inn som nedbør, går ut som avrenning eller fordampning, eller blir lagret i feltet. Det er vannbalansen.",
  ],
  bilder: [
    { skille: 0, felt: 0, elv: 0, bal: 0 },
    { skille: 1, felt: 0, elv: 0, bal: 0 },
    { skille: 1, felt: 1, elv: 0, bal: 0 },
    { skille: 1, felt: 1, elv: 1, bal: 0 },
    { skille: 1, felt: 1, elv: 1, bal: 1 },
  ],
  etiketter,
  keys: [
    { text: "vannskille", color: SKILLE, kind: "dash" },
    { text: "nedbørsfelt", color: FELT, kind: "fill" },
    { text: "elv og innsjø", color: ELV, kind: "fill" },
  ],
  notes: ["Konstruert nedbørsfelt sett ovenfra, ikke et bestemt sted"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const fase = (k.sek * 0.3) % 1;
    const linje = (pts: P[]) => "M" + pts.map((p) => p.join(" ")).join(" L");
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill="#3f5a36" data-nocheck="" />
        <path d="M520 540 Q600 500 700 520 Q820 470 960 480 L960 540 Z" fill="#1e5a7a" />
        <path d={glatt(grense)} fill={FELT} opacity={0.22 * s.felt} />
        {topper.map(([x, y], i) => (
          <g key={i}>
            <path
              d={
                "M" +
                (x - 22) +
                " " +
                (y + 16) +
                " L" +
                x +
                " " +
                (y - 14) +
                " L" +
                (x + 22) +
                " " +
                (y + 16) +
                " Z"
              }
              fill="#78716c"
            />
            <path
              d={
                "M" +
                (x - 7) +
                " " +
                (y - 4) +
                " L" +
                x +
                " " +
                (y - 14) +
                " L" +
                (x + 7) +
                " " +
                (y - 4) +
                " Z"
              }
              fill="#f8fafc"
            />
          </g>
        ))}
        <path
          d={glatt(grense)}
          fill="none"
          stroke={SKILLE}
          strokeWidth={3}
          strokeDasharray="10 6"
          opacity={op(s.skille)}
        />
        <g opacity={op(s.skille * (1 - s.elv))}>
          <Pil
            pts={[
              [310, 180],
              [335, 210],
            ]}
            farge={BG.vann}
            w={2}
          />
          <Pil
            pts={[
              [300, 180],
              [270, 205],
            ]}
            farge={BG.vann}
            w={2}
          />
        </g>
        <g opacity={op(s.elv)}>
          <path d={linje(hoved)} stroke={ELV} strokeWidth={6} fill="none" strokeLinecap="round" />
          {sideelver.map((e, i) => (
            <path
              key={i}
              d={linje(e)}
              stroke={ELV}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
            />
          ))}
          <ellipse cx={500} cy={240} rx={26} ry={14} fill={ELV} />
          <path d={linje(nabo)} stroke={ELV} strokeWidth={4} fill="none" opacity={0.6} />
          <Strom pts={hoved} farge="#e0f2fe" antall={7} fase={fase} r={3.5} />
          {sideelver.map((e, i) => (
            <Strom key={i} pts={e} farge="#e0f2fe" antall={3} fase={fase} r={2.5} />
          ))}
        </g>
        <g opacity={op(s.bal)}>
          {[560, 620, 660, 600].map((x, i) => (
            <Pil
              key={"p" + i}
              pts={[
                [x + 20, 150 + i * 20],
                [x, 200 + i * 20],
              ]}
              farge={BG.vann}
              w={3}
            />
          ))}
          {[400, 460].map((x) => (
            <path
              key={x}
              d={"M" + x + " 320 q8 -14 0 -28 q-8 -14 0 -28"}
              stroke={BG.gul}
              strokeWidth={3}
              fill="none"
            />
          ))}
          <Pil
            pts={[
              [565, 480],
              [600, 520],
            ]}
            farge={ELV}
            w={5}
          />
        </g>
      </>
    );
  },
};

export const VfNedborfeltFigur = lagFigur(def);
