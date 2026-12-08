/**
 * Figur 11.8 (Geofag 1, «Vann og flom», «Regulering og vannkraft»): et magasin med ledig plass fanger en del av
 * flommen, slik at flomtoppen nedstrøms blir lavere, og minstevannføring sikrer vann i elva.
 *
 * Følger teksten: Har magasinet ledig plass når flommen kommer, blir flomtoppen nedstrøms lavere. Effekten blir
 * mindre jo større flommen er (NVE, 2023). NVE setter ofte vilkår om minstevannføring (NVE, u.å.-d).
 * Dalen og kurvene er konstruerte og viser ikke målte verdier.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "vfm";
type S = { flom: number; fyll: number; demp: number; min: number };

const DEM = 400;
const G = { x0: 80, x1: 900, y0: 500, h: 180 };
const tilsig = (t: number) => 0.12 + 0.82 * Math.exp(-(((t - 0.35) / 0.1) ** 2));
const dempet = (t: number) => 0.12 + 0.42 * Math.exp(-(((t - 0.42) / 0.15) ** 2));
const MIN = 0.08;
const tilXY = (t: number, q: number): P => [r1(G.x0 + t * (G.x1 - G.x0)), r1(G.y0 - q * G.h)];
const d = (f: (t: number) => number) =>
  "M" + Array.from({ length: 61 }, (_, i) => tilXY(i / 60, f(i / 60)).join(" ")).join(" L");

const terreng = (x: number) => (x < DEM ? 130 + 0.12 * x : 190 + 0.1 * (x - DEM));

const etiketter: Lab[][] = [
  [
    L("tilsig til magasinet", 240, 300, {
      color: "#fca5a5",
      at: tilXY(0.35, tilsig(0.35)),
      badge: [240, 300],
    }),
    L("magasin", 160, 60, { color: BG.vann, at: [200, 150], badge: [160, 60] }),
  ],
  [
    L("magasinet hadde ledig plass og fylles", 220, 60, {
      color: BG.vann,
      size: 13,
      at: [220, 140],
      badge: [220, 60],
    }),
    L("dam", 470, 60, { color: "#e5e7eb", at: [DEM + 8, 150], badge: [470, 60] }),
  ],
  [
    L("lavere og senere topp nedstrøms", 700, 300, {
      color: BG.vann,
      size: 13,
      at: tilXY(0.42, dempet(0.42)),
      badge: [700, 300],
    }),
    L("tettstedet får mindre vann", 760, 80, {
      color: "#e5e7eb",
      at: [760, 200],
      badge: [760, 80],
    }),
  ],
  [
    L("minstevannføring slippes alltid forbi", 700, 520, {
      color: BG.gul,
      size: 13,
      at: tilXY(0.8, MIN),
      badge: [700, 520],
    }),
  ],
];

const def: Def<S> = {
  id: "vf-magasin",
  tekst: {
    heading: "Magasinet demper flommen",
    title:
      "Øverst et snitt gjennom en dal med et magasin bak en dam til venstre og en elv med et tettsted til høyre. Nederst et hydrogram. Først vises tilsiget til magasinet under en flom. Så fylles magasinet, som hadde ledig plass. Kurven for vannføringen nedstrøms blir lavere og kommer senere enn tilsiget. Til slutt vises en linje for minstevannføring, en mengde vann som alltid skal slippes forbi dammen.",
    caption: "",
  },
  faser: ["Flommen kommer", "Magasinet fyller seg", "Lavere topp nedstrøms", "Minstevannføring"],
  status: [
    "1. En flom kommer. Kurven viser tilsiget, vannet som renner inn i magasinet.",
    "2. Magasinet har ledig plass når flommen kommer, og en del av flomvannet blir holdt tilbake bak dammen.",
    "3. Vannføringen nedstrøms blir lavere og kommer senere enn tilsiget. Jo større flommen er, desto mindre blir effekten, fordi magasinet blir fullt.",
    "4. Elvestrekninger nedenfor en dam kan få så lite vann at fisk og annet liv tar skade. Derfor setter NVE ofte vilkår om minstevannføring, en mengde vann som alltid skal slippes forbi.",
  ],
  bilder: [
    { flom: 0, fyll: 0, demp: 0, min: 0 },
    { flom: 1, fyll: 0, demp: 0, min: 0 },
    { flom: 1, fyll: 1, demp: 0, min: 0 },
    { flom: 1, fyll: 1, demp: 1, min: 0 },
    { flom: 1, fyll: 1, demp: 1, min: 1 },
  ],
  etiketter,
  keys: [
    { text: "tilsig", color: "#fca5a5", kind: "line" },
    { text: "vannføring nedstrøms", color: BG.vann, kind: "line" },
    { text: "minstevannføring", color: BG.gul, kind: "line" },
  ],
  notes: ["Konstruert dal. Kurvene viser ikke målte verdier"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const fase = (k.sek * 0.25) % 1;
    const xs = Array.from({ length: 49 }, (_, i) => i * 20);
    const terrD = "M" + xs.map((x) => x + " " + r1(terreng(x))).join(" L") + " L960 260 L0 260 Z";
    const niva = 150 - 30 * s.fyll;
    const magD =
      "M40 " +
      r1(niva) +
      " L" +
      (DEM - 6) +
      " " +
      r1(niva) +
      " L" +
      (DEM - 6) +
      " " +
      r1(terreng(DEM - 6)) +
      " L40 " +
      r1(terreng(40)) +
      " Z";
    const elvTykk = 3 + 9 * s.flom * (1 - 0.55 * s.demp);
    const elv: P[] = [
      [DEM + 10, terreng(DEM + 10) - 2],
      [960, terreng(960) - 2],
    ];
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={260} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <path d={"M0 40 L120 20 L220 60 L0 130 Z"} fill="#6b7280" opacity={0.8} />
        <path d={terrD} fill="#6b7280" stroke="#374151" />
        <path d={magD} fill={BG.vann} opacity={0.85} />
        <rect
          x={DEM - 6}
          y={100}
          width={14}
          height={terreng(DEM) - 100 + 4}
          fill="#d1d5db"
          stroke="#374151"
        />
        <path
          d={"M" + (DEM + 10) + " " + r1(terreng(DEM + 10) - 2) + " L960 " + r1(terreng(960) - 2)}
          stroke={BG.vann}
          strokeWidth={elvTykk}
        />
        <Strom pts={elv} farge="#e0f2fe" antall={6} fase={fase} r={3} opacity={s.flom} />
        {[720, 760, 800, 840].map((x, i) => (
          <g key={x}>
            <rect
              x={x}
              y={terreng(x) - 26 - (i % 2) * 6}
              width={24}
              height={20 + (i % 2) * 6}
              fill="#e5e7eb"
            />
            <path
              d={
                "M" +
                (x - 3) +
                " " +
                (terreng(x) - 26 - (i % 2) * 6) +
                " L" +
                (x + 12) +
                " " +
                (terreng(x) - 38 - (i % 2) * 6) +
                " L" +
                (x + 27) +
                " " +
                (terreng(x) - 26 - (i % 2) * 6) +
                " Z"
              }
              fill="#b45309"
            />
          </g>
        ))}
        <rect x={0} y={260} width={960} height={280} fill="#0b1620" />
        <path
          d={
            "M" +
            G.x0 +
            " " +
            (G.y0 - G.h - 20) +
            " L" +
            G.x0 +
            " " +
            G.y0 +
            " L" +
            G.x1 +
            " " +
            G.y0
          }
          stroke="#94a3b8"
          strokeWidth={2}
          fill="none"
        />
        <text x={G.x0 + 8} y={G.y0 - G.h - 6} fill="#cbd5e1" fontSize={13}>
          vannføring
        </text>
        <text x={G.x1 - 24} y={G.y0 + 20} fill="#cbd5e1" fontSize={13}>
          tid
        </text>
        <path
          d={d(tilsig)}
          stroke="#fca5a5"
          strokeWidth={3}
          fill="none"
          strokeDasharray="8 5"
          opacity={op(s.flom)}
        />
        <path
          d={d((t) => {
            const q = tilsig(t) + (dempet(t) - tilsig(t)) * s.demp;
            return s.min > 0 ? Math.max(q, MIN) : q;
          })}
          stroke={BG.vann}
          strokeWidth={3.5}
          fill="none"
          opacity={op(s.fyll * 0.4 + s.demp * 0.6)}
        />
        <path
          d={"M" + tilXY(0, MIN).join(" ") + " L" + tilXY(1, MIN).join(" ")}
          stroke={BG.gul}
          strokeWidth={2.5}
          strokeDasharray="10 6"
          opacity={op(s.min)}
        />
      </>
    );
  },
};

export const VfMagasinFigur = lagFigur(def);
