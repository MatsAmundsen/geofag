/**
 * Figur 10.2 (Geofag 1, «Isbreer og landformer», «Isen som kraft»): skuring og plukking under en isbre, og
 * rundsvaet som blir igjen når isen er borte.
 *
 * Følger teksten: Steinene i bresålen presses mot berget og sliper det ned (skuring) og lager skuringsstriper i
 * fartsretningen. Isen fryser fast i sprekker, løsner blokker og river dem med seg (plukking). Et rundsva er
 * slipt glatt og avrundet på siden isen kom fra, og ru og brattere der isen plukket (NDLA, u.å.; SNL, u.å.-d;
 * Benn og Evans, 2010). Snittet er skjematisk og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "ise";
type S = { is: number; skur: number; plukk: number; smelt: number };

const GRUNN = 420;
const TOPP = 600;
const STEIN = "#7c8591";
const STEIN_KANT = "#3f4650";

const rå = (x: number) => {
  if (x <= 260 || x >= 760) return GRUNN;
  const st = [0, 7, -5, 9, -4, 6, -8, 5][Math.floor(x / 20) % 8]!;
  return GRUNN - 170 * Math.sin((Math.PI * (x - 260)) / 500) + st;
};
const ferdig = (x: number) => {
  if (x <= 260 || x >= 700) return GRUNN;
  if (x <= TOPP) return GRUNN - 140 * Math.sin(((Math.PI / 2) * (x - 260)) / (TOPP - 260));
  return 280 + 35 * Math.ceil((x - TOPP) / 25);
};
const profil = (x: number, s: S) => {
  const t = x <= TOPP ? s.skur : s.plukk;
  return rå(x) + (ferdig(x) - rå(x)) * t;
};

const BLOKKER: { fra: P; bar: P; w: number; h: number }[] = [
  { fra: [612, 292], bar: [760, 300], w: 24, h: 26 },
  { fra: [640, 328], bar: [820, 330], w: 22, h: 24 },
  { fra: [668, 362], bar: [880, 350], w: 26, h: 28 },
];
const blokkPos = (b: (typeof BLOKKER)[number], s: S): P => {
  const x = b.fra[0] + (b.bar[0] - b.fra[0]) * s.plukk;
  const yBar = b.fra[1] + (b.bar[1] - b.fra[1]) * s.plukk;
  const y = yBar + (GRUNN - b.h - yBar) * s.smelt;
  return [r1(x), r1(y)];
};

const etiketter: Lab[][] = [
  [
    L("isen beveger seg", 200, 60, { color: BG.is, at: [200, 140], badge: [200, 60] }),
    L("bergknaus", 510, 200, { color: "#e5e7eb", at: [510, 262], badge: [510, 200] }),
  ],
  [
    L("skuring: steiner i bresålen sliper berget", 330, 200, {
      color: BG.gul,
      size: 13,
      at: [400, 318],
      badge: [330, 200],
    }),
    L("skuringsstriper i fartsretningen", 470, 480, {
      color: "#e5e7eb",
      size: 13,
      at: [480, 300],
      badge: [470, 480],
    }),
  ],
  [
    L("plukking: isen fryser fast og river løs blokker", 720, 200, {
      color: BG.gul,
      size: 13,
      at: [640, 320],
      badge: [720, 200],
    }),
    L("blokkene fraktes med isen", 840, 460, {
      color: "#e5e7eb",
      size: 13,
      at: [820, 340],
      badge: [840, 460],
    }),
  ],
  [
    L("slak og glatt der isen kom fra", 300, 200, {
      color: BG.is,
      size: 13,
      at: [420, 320],
      badge: [300, 200],
    }),
    L("bratt og ru der isen plukket", 720, 220, {
      color: "#fca5a5",
      size: 13,
      at: [650, 335],
      badge: [720, 220],
    }),
    L("flyttblokk", 860, 470, { color: "#e5e7eb", at: [893, GRUNN - 16], badge: [860, 470] }),
  ],
];

const def: Def<S> = {
  id: "is-erosjon",
  tekst: {
    heading: "Skuring, plukking og rundsva",
    title:
      "Et snitt gjennom en bergknaus med en isbre som beveger seg fra venstre mot høyre. Først dekker isen knausen. Så sliper steiner i bresålen den venstre siden glatt og lager skuringsstriper. Deretter fryser isen fast i sprekker på høyre side og river løs blokker som fraktes med isen. Til slutt er isen smeltet: Knausen er slak og glatt på siden isen kom fra og bratt og ru på den andre siden, og en blokk ligger igjen som flyttblokk.",
    caption: "",
  },
  faser: ["Isen over berget", "Skuring", "Plukking", "Rundsvaet"],
  status: [
    "1. En isbre beveger seg over en bergknaus. Isen inneholder steiner som er frosset fast i bresålen, undersiden av breen.",
    "2. Steinene i bresålen presses mot berget og sliper det ned, som et sandpapir. Det kalles skuring. Steinene lager riper, skuringsstriper, i samme retning som isen beveger seg.",
    "3. På lesiden fryser isen fast i sprekker og løsner blokker, og breen river dem med seg. Det kalles plukking. Blokkene fraktes videre med isen.",
    "4. Når isen har smeltet, står det igjen et rundsva: slipt glatt og avrundet på siden isen kom fra, ru og brattere der isen plukket. Blokkene ligger igjen som flyttblokker, ofte av en annen bergart enn berget under.",
  ],
  bilder: [
    { is: 0, skur: 0, plukk: 0, smelt: 0 },
    { is: 1, skur: 0, plukk: 0, smelt: 0 },
    { is: 1, skur: 1, plukk: 0, smelt: 0 },
    { is: 1, skur: 1, plukk: 1, smelt: 0 },
    { is: 0, skur: 1, plukk: 1, smelt: 1 },
  ],
  etiketter,
  keys: [
    { text: "isbre", color: BG.is, kind: "fill" },
    { text: "berg", color: STEIN, kind: "fill" },
    { text: "steiner i bresålen", color: "#4b5563", kind: "fill" },
  ],
  notes: ["Skjematisk snitt, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const fase = (k.sek * 0.18) % 1;
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const pr: P[] = xs.map((x) => [x, r1(profil(x, s))]);
    const bergD = "M" + pr.map((p) => p.join(" ")).join(" L") + " L960 540 L0 540 Z";
    const isD =
      "M0 90 L960 110 L" +
      [...pr]
        .reverse()
        .map((p) => p.join(" "))
        .join(" L") +
      " Z";
    const saale: P[] = pr.filter(([x]) => x <= TOPP).map(([x, y]) => [x, y - 7]);
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <path d={bergD} fill={STEIN} stroke={STEIN_KANT} strokeWidth={2} />
        {[460, 500, 540].map((y, i) => (
          <path
            key={y}
            d={"M0 " + y + " L960 " + (y + (i % 2 ? 6 : -4))}
            stroke={STEIN_KANT}
            strokeWidth={1}
            opacity={0.5}
            data-nocheck=""
          />
        ))}
        <g opacity={op(s.skur)}>
          {[330, 380, 430, 480, 530].map((x) => {
            const y = profil(x, s) + 6;
            return (
              <path
                key={x}
                d={"M" + (x - 16) + " " + r1(y + 4) + " L" + (x + 16) + " " + r1(y - 4)}
                stroke="#e5e7eb"
                strokeWidth={1.6}
                opacity={0.8}
                data-nocheck=""
              />
            );
          })}
        </g>
        <path d={isD} fill={BG.is} opacity={op(0.82 * s.is)} stroke="#bcd3e0" strokeWidth={1.5} />
        <Strom pts={saale} farge="#4b5563" antall={9} fase={fase} r={5} opacity={s.is} />
        {s.is > 0.05 ? (
          <Pil
            pts={[
              [110, 140],
              [300, 146],
            ]}
            farge="#1e3a5f"
            w={5}
            opacity={s.is}
          />
        ) : null}
        {BLOKKER.map((b, i) => {
          const [x, y] = blokkPos(b, s);
          const synlig = s.plukk > 0.02 ? 1 : 0;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={b.w}
              height={b.h}
              fill={STEIN}
              stroke={STEIN_KANT}
              strokeWidth={1.5}
              opacity={op(synlig * (i === 2 || s.smelt < 0.5 ? 1 : 1 - s.smelt))}
              transform={
                "rotate(" +
                r1(18 * s.plukk * (i % 2 ? -1 : 1)) +
                " " +
                r1(x + b.w / 2) +
                " " +
                r1(y + b.h / 2) +
                ")"
              }
            />
          );
        })}
      </>
    );
  },
};

export const IsErosjonFigur = lagFigur(def);
