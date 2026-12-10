/**
 * Figur 10.8 (Geofag 1, «Isbreer og landformer», «Mennesket og isens landformer»): en bre som trekker seg
 * tilbake, legger igjen morener og breelvavsetninger, og det kan dannes en bresjø bak en morenerygg.
 *
 * Følger teksten og kildene: Står fronten stille, hoper materialet seg opp til en endemorene (NDLA, u.å.).
 * Når breen trekker seg tilbake, blir det liggende ferske morener og breelvavsetninger foran den, og det kan
 * dannes nye bresjøer (NVE, u.å.). Bresjøer er ofte grønnaktige av steinmel (Hagen, 2026). En morenerygg kan
 * demme opp vann foran breen, og bresjøen kan tømmes i løpet av timer eller dager (jøkullaup). Tunneler som
 * drenerer sjøen eller senker vannstanden, er brukt blant annet ved Hardangerjøkulen (SNL, 2026).
 * Dalen er konstruert og ikke et bestemt sted.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, korn, tilfeldig, type P } from "./bg-geo";

const ID = "ist";
type S = { front: number; mor: number; fersk: number; sjo: number; tun: number };

const STEIN = "#7c8591";
const MORENE = "#9b8a74";
const SJO = "#5fb3a6";
const MOR_X = 730;

const berg = (x: number) => {
  const y = 150 + 0.27 * x;
  const sokk = x > 420 && x < 720 ? 46 * Math.sin((Math.PI * (x - 420)) / 300) : 0;
  return y + sokk;
};
const moreneH = (x: number, midt: number, h: number, b: number) =>
  Math.abs(x - midt) < b ? h * Math.cos(((Math.PI / 2) * (x - midt)) / b) : 0;
const KROK = berg(MOR_X) - 46;
const SJO_NIVA = (s: S) => KROK + 4 + 26 * s.tun;

const etiketter: Lab[][] = [
  [
    L("isbre", 160, 60, { color: BG.is, at: [200, 150], badge: [160, 60] }),
    L("fronten står stille: endemorene", 760, 200, {
      color: "#e7d3b0",
      size: 13,
      at: [MOR_X, KROK + 6],
      badge: [760, 200],
    }),
  ],
  [
    L("breen trekker seg tilbake", 300, 80, { color: BG.is, at: [380, 210], badge: [300, 80] }),
    L("ferske morener og breelvavsetninger", 560, 470, {
      color: "#e7d3b0",
      size: 13,
      at: [560, berg(560) + 30],
      badge: [560, 470],
    }),
  ],
  [
    L("bresjø bak moreneryggen", 560, 220, { color: SJO, at: [580, KROK + 14], badge: [560, 220] }),
    L("grønnaktig av steinmel", 560, 470, {
      color: "#a7f3d0",
      size: 13,
      at: [600, KROK + 30],
      badge: [560, 470],
    }),
  ],
  [
    L("jøkullaup: sjøen kan tømmes på timer eller dager", 780, 130, {
      color: "#fca5a5",
      size: 13,
      at: [MOR_X + 40, KROK + 10],
      badge: [780, 130],
    }),
    L("tunnel senker vannstanden", 640, 500, {
      color: BG.gul,
      size: 13,
      at: [690, berg(690) + 40],
      badge: [640, 500],
    }),
  ],
];

const def: Def<S> = {
  id: "is-tilbake",
  tekst: {
    heading: "Når breen trekker seg tilbake",
    title:
      "Et lengdesnitt gjennom en dal med en isbre til venstre. Først står fronten stille, og det bygges en endemorene. Så trekker breen seg tilbake og legger igjen ferske morener og breelvavsetninger. I søkket mellom breen og moreneryggen blir det en grønnaktig bresjø. Til slutt viser figuren faren for at sjøen tømmes plutselig, og en tunnel som senker vannstanden.",
    caption: "",
  },
  faser: ["Fronten står stille", "Breen trekker seg tilbake", "Bresjøen", "Fare og sikring"],
  status: [
    "1. Så lenge det kommer til like mye is som det smelter, står fronten stille. Materialet isen frakter fram, hoper seg opp til en rygg, en endemorene.",
    "2. Smelter det mer enn det kommer til, trekker fronten seg tilbake. Endemorenen blir liggende igjen, og foran breen ligger ferske morener og breelvavsetninger.",
    "3. I søkket bak moreneryggen samler smeltevannet seg i en bresjø. Bresjøer er ofte grønnaktige fordi vannet inneholder steinmel, fint knust berg.",
    "4. Begynner vannet å renne over eller gjennom moreneryggen, kan kanalen utvides raskt, og sjøen kan tømmes på timer eller dager. En slik flom kalles jøkullaup. Tunneler som drenerer sjøen eller senker vannstanden, er brukt blant annet ved Hardangerjøkulen.",
  ],
  bilder: [
    { front: 760, mor: 0, fersk: 0, sjo: 0, tun: 0 },
    { front: 720, mor: 1, fersk: 0, sjo: 0, tun: 0 },
    { front: 380, mor: 1, fersk: 1, sjo: 0, tun: 0 },
    { front: 380, mor: 1, fersk: 1, sjo: 1, tun: 0 },
    { front: 380, mor: 1, fersk: 1, sjo: 1, tun: 1 },
  ],
  etiketter,
  keys: [
    { text: "isbre", color: BG.is, kind: "fill" },
    { text: "morene", color: MORENE, kind: "fill" },
    { text: "bresjø", color: SJO, kind: "fill" },
  ],
  notes: ["Konstruert dal, ikke et bestemt sted. Høydene er overdrevet"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const mor = (x: number) =>
      moreneH(x, MOR_X, 46 + (berg(MOR_X) - berg(x)) * 0, 46) * s.mor +
      moreneH(x, 560, 14, 50) * s.fersk +
      moreneH(x, 470, 10, 40) * s.fersk;
    const overflate = (x: number) => berg(x) - mor(x);
    const bergD = "M" + xs.map((x) => x + " " + r1(berg(x))).join(" L") + " L960 540 L0 540 Z";
    const morD =
      "M" +
      xs.map((x) => x + " " + r1(overflate(x))).join(" L") +
      " L" +
      [...xs]
        .reverse()
        .map((x) => x + " " + r1(berg(x)))
        .join(" L") +
      " Z";
    const f = s.front;
    const isTopp = (x: number) => berg(x) - 130 * Math.sqrt(Math.max(0, 1 - x / f));
    const isXs = xs.filter((x) => x <= f);
    const isD =
      "M0 " +
      r1(isTopp(0)) +
      " L" +
      isXs.map((x) => x + " " + r1(isTopp(x))).join(" L") +
      " L" +
      r1(f) +
      " " +
      r1(berg(f)) +
      " L" +
      [...isXs]
        .reverse()
        .map((x) => x + " " + r1(berg(x)))
        .join(" L") +
      " Z";
    const niva = SJO_NIVA(s);
    const sjoXs = xs.filter((x) => x > f && x < MOR_X && overflate(x) > niva);
    const sjoD =
      sjoXs.length > 1
        ? "M" +
          sjoXs[0] +
          " " +
          r1(niva) +
          " L" +
          sjoXs.map((x) => x + " " + r1(overflate(x))).join(" L") +
          " L" +
          sjoXs[sjoXs.length - 1] +
          " " +
          r1(niva) +
          " Z"
        : "";
    const rnd = tilfeldig(7);
    const stein: P[] = Array.from({ length: 14 }, (_, i) => [MOR_X - 36 + i * 5.5, 0]);
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <path d={bergD} fill={STEIN} stroke="#3f4650" strokeWidth={2} />
        <path
          d={morD}
          fill={MORENE}
          stroke="#5b4a36"
          strokeWidth={1}
          opacity={op(Math.max(s.mor, s.fersk))}
        />
        <g opacity={op(s.mor)}>
          {stein.map(([x], i) => (
            <polygon
              key={i}
              points={korn(x, overflate(x) + 12 + (i % 3) * 8, 3 + (i % 2), 6, rnd)}
              fill="#5b4a36"
              data-nocheck=""
            />
          ))}
        </g>
        {sjoD ? <path d={sjoD} fill={SJO} opacity={op(0.9 * s.sjo)} /> : null}
        <path d={isD} fill={BG.is} stroke="#bcd3e0" strokeWidth={1.5} opacity={0.92} />
        <g opacity={op(s.tun)}>
          <path
            d={"M600 " + r1(niva + 20) + " L" + (MOR_X + 120) + " " + r1(berg(MOR_X + 120) + 18)}
            stroke={BG.gul}
            strokeWidth={6}
            strokeDasharray="12 6"
            fill="none"
          />
          <Pil
            pts={[
              [MOR_X + 10, KROK + 6],
              [MOR_X + 110, berg(MOR_X + 110) - 6],
            ]}
            farge="#fca5a5"
            w={5}
            dash="10 6"
          />
        </g>
      </>
    );
  },
};

export const IsTilbakeFigur = lagFigur(def);
