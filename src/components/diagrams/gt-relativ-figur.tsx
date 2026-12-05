/**
 * Figur 7.5 (Geofag 1, «Geologisk tid og datering», «Slik leser du et snitt»): relativ datering av et snitt, trinn for
 * trinn. Lag A–C avsettes, forkastningen F bryter dem, erosjon og lag D følger, og til slutt skjærer gangen E gjennom
 * alt. Gangen har inneslutninger av lag B og en bakt kant der den varmet opp sidebergartene.
 *
 * Prinsippene følger Earle (2019a) og Panchuk (u.å.): overlagring, gjennomskjæring, inneslutninger og bakt
 * kontakt. Fargekoden er den samme som i Platetektonikk: rødt er magma, gult er forkastning. Konstruert snitt.
 */
import { createElement } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { GT, L, poly, type P } from "./gt-geo";

const X0 = 60;
const X1 = 620;
const BUNN = 470;
const ERO = 265;
const TOPP = 185;
const SPRANG = 40;
/** Forkastningen: fra bunnen og opp til erosjonsflaten. */
const F0: P = [200, BUNN];
const F1: P = [330, ERO];
const fx = (y: number) => F0[0] + ((F0[1] - y) / (F0[1] - F1[1])) * (F1[0] - F0[0]);
/** Gangen: fra bunnen og opp gjennom lag D. */
const G0 = 300;
const G1 = 258;
const GB = 28;
const gx = (y: number) => G0 + ((BUNN - y) / (BUNN - TOPP + 10)) * (G1 - G0);
const GANG: P[] = [
  [gx(BUNN) - GB / 2, BUNN],
  [gx(TOPP - 10) - GB / 2, TOPP - 10],
  [gx(TOPP - 10) + GB / 2, TOPP - 10],
  [gx(BUNN) + GB / 2, BUNN],
];
const LAG = [
  { navn: "A", y0: 470, y1: 390, farge: GT.sandstein },
  { navn: "B", y0: 390, y1: 310, farge: GT.skifer },
  { navn: "C", y0: 310, y1: 215, farge: GT.kalkstein },
];

type S = { abc: number; fork: number; ero: number; d: number; gang: number; les: number };

const etiketter: Lab[][] = [
  [
    L("A: eldst", 120, 506, { color: GT.sandstein, size: 14, at: [120, 430], badge: [40, 430] }),
    L("B", 120, 350, { color: GT.tekst, size: 14, at: [120, 350], badge: [40, 350] }),
    L("C: yngst av lagene", 150, 196, { color: GT.kalkstein, size: 14, at: [150, 240], badge: [40, 240] }),
  ],
  [
    L("F: forkastning, yngre enn A, B og C", 480, 140, { color: GT.skjelv, size: 14, at: [fx(330), 330], badge: [480, 140] }),
    L("blokka til høyre har sunket", 520, 506, { color: GT.dempet, size: 13, weight: 600, at: [500, 400], badge: [560, 506] }),
  ],
  [
    L("erosjonsflate: toppen av C er borte", 470, 300, { color: GT.gul, size: 13, at: [470, ERO], badge: [660, ERO] }),
    L("D: avsatt etter F, for F stopper under D", 440, 160, { color: GT.konglomerat, size: 14, at: [440, 225], badge: [660, 225] }),
  ],
  [
    L("E: gang, skjærer gjennom alt og er yngst", 140, 140, { color: GT.varmLys, size: 14, at: [gx(200), 200], badge: [140, 140] }),
    L("inneslutning av B: B er eldre enn E", 470, 506, { color: GT.kaldLys, size: 13, at: [gx(420), 420], badge: [470, 506] }),
    L("bakt kant", 140, 506, { color: GT.oransjeLys, size: 13, at: [gx(300) - GB / 2 - 4, 300], badge: [140, 506] }),
  ],
  [L("rekkefølgen, fra eldst til yngst", 815, 70, { color: GT.skala, size: 13, badge: [815, 70] })],
];

const REKKE = [
  { k: "A", farge: GT.sandstein, t: "avsetning av A" },
  { k: "B", farge: GT.skifer, t: "avsetning av B" },
  { k: "C", farge: GT.kalkstein, t: "avsetning av C" },
  { k: "F", farge: GT.skjelv, t: "forkastning F" },
  { k: "~", farge: GT.gul, t: "heving og erosjon" },
  { k: "D", farge: GT.konglomerat, t: "avsetning av D" },
  { k: "E", farge: GT.varm, t: "gangen E trenger opp" },
];

const def: Def<S> = {
  id: "gt-relativ",
  tekst: {
    heading: "Slik leser du et snitt: relativ datering steg for steg",
    title:
      "Et snitt gjennom berggrunnen bygges opp i fem trinn. Først avsettes tre vannrette lag, A nederst, så B og C. En skrå gul forkastning, F, bryter lagene, og blokka til høyre synker. Så eroderes toppen flat, og lag D avsettes over erosjonsflaten. Forkastningen stopper under D. Til slutt trenger en rød gang, E, opp gjennom alle lagene og gjennom forkastningen. Gangen har bruddstykker av lag B inni seg og en mørk, bakt kant. Til høyre står rekkefølgen fra eldst til yngst: A, B, C, F, erosjon, D og E.",
    caption: "",
  },
  faser: ["Lag A–C", "Forkastning", "Erosjon og lag D", "Gang", "Les rekkefølgen"],
  status: [
    "1. Tre lag avsettes vannrett oppå hverandre. Etter overlagringsprinsippet er A eldst og C yngst.",
    "2. Forkastningen F skjærer gjennom A, B og C. Den må derfor være yngre enn alle tre lagene.",
    "3. Området eroderes, og lag D avsettes oppå. F fortsetter ikke opp i D, så D er yngre enn F.",
    "4. Gangen E skjærer gjennom alle lagene og forkastningen og er yngst. Bruddstykkene av B og den bakte kanten bekrefter det.",
    "5. Historien kan nå leses fra eldst til yngst: A, B, C, F, erosjon, D og til slutt E.",
  ],
  bilder: [
    { abc: 0.34, fork: 0, ero: 0, d: 0, gang: 0, les: 0 },
    { abc: 1, fork: 0, ero: 0, d: 0, gang: 0, les: 0 },
    { abc: 1, fork: 1, ero: 0, d: 0, gang: 0, les: 0 },
    { abc: 1, fork: 1, ero: 1, d: 1, gang: 0, les: 0 },
    { abc: 1, fork: 1, ero: 1, d: 1, gang: 1, les: 0 },
    { abc: 1, fork: 1, ero: 1, d: 1, gang: 1, les: 1 },
  ],
  etiketter,
  keys: [
    { text: "sandstein (A)", color: GT.sandstein, kind: "fill" },
    { text: "skifer (B)", color: GT.skifer, kind: "fill" },
    { text: "kalkstein (C)", color: GT.kalkstein, kind: "fill" },
    { text: "konglomerat (D)", color: GT.konglomerat, kind: "fill" },
    { text: "gang av magma (E)", color: GT.varm, kind: "fill" },
    { text: "forkastning (F)", color: GT.skjelv, kind: "line" },
  ],
  notes: ["Konstruert snitt"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const sprang = SPRANG * s.fork;
    const toppC = ERO + (215 - ERO) * (1 - s.ero);
    const n = Math.min(3, Math.ceil(s.abc * 3 + 0.001));
    const lagene = (dy: number) =>
      LAG.slice(0, n).map((l, i) => (
        <rect key={l.navn} x={X0 - 20} y={r1(l.y1 + dy)} width={X1 - X0 + 40} height={l.y0 - l.y1} fill={l.farge} stroke="#0b1620" strokeWidth={1.4} opacity={i === n - 1 ? op((s.abc * 3) % 1 || 1) : 1} />
      ));
    const venstre = poly([
      [X0, 0],
      [F1[0] + (F1[0] - F0[0]) * 0.6, F1[1] - (F0[1] - F1[1]) * 0.6],
      [F0[0], F0[1]],
      [X0, BUNN],
    ]);
    const hoyre = poly([
      [F1[0] + (F1[0] - F0[0]) * 0.6, F1[1] - (F0[1] - F1[1]) * 0.6],
      [X1, 0],
      [X1, BUNN],
      [F0[0], F0[1]],
    ]);
    const xenolitter: P[][] = [
      [
        [gx(420) - 7, 414],
        [gx(420) + 5, 410],
        [gx(420) + 8, 422],
        [gx(420) - 4, 428],
      ],
      [
        [gx(250) - 6, 244],
        [gx(250) + 6, 242],
        [gx(250) + 5, 254],
        [gx(250) - 7, 252],
      ],
    ];
    const rekkeA = op(s.les);
    return (
      <>
        <defs>
          <clipPath id="gtr-v">
            <path d={venstre} />
          </clipPath>
          <clipPath id="gtr-h">
            <path d={hoyre} />
          </clipPath>
          <clipPath id="gtr-snitt">
            <rect x={X0} y={r1(Math.min(toppC, TOPP))} width={X1 - X0} height={r1(BUNN - Math.min(toppC, TOPP))} />
          </clipPath>
          <clipPath id="gtr-ero">
            <rect x={X0} y={r1(toppC)} width={X1 - X0} height={r1(BUNN - toppC)} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={960} height={540} fill={GT.bakgrunn} data-nocheck="" />
        <rect x={X0} y={120} width={X1 - X0} height={BUNN - 120} fill="#1f4f74" opacity={0.35} />
        <g clipPath="url(#gtr-snitt)">
          <g clipPath="url(#gtr-ero)">
            <g clipPath="url(#gtr-v)">{lagene(0)}</g>
            <g clipPath="url(#gtr-h)">{lagene(sprang)}</g>
          </g>
          {/* forkastningen */}
          <path d={`M${F0[0]} ${F0[1]} L${r1(fx(Math.max(ERO, 215)))} ${Math.max(ERO, 215)}`} stroke={GT.halo} strokeWidth={7} opacity={op(s.fork)} />
          <path d={`M${F0[0]} ${F0[1]} L${r1(fx(Math.max(ERO, 215)))} ${Math.max(ERO, 215)}`} stroke={GT.skjelv} strokeWidth={3.5} opacity={op(s.fork)} />
          {/* lag D over erosjonsflaten */}
          <rect x={X0} y={r1(TOPP + (ERO - TOPP) * (1 - s.d))} width={X1 - X0} height={r1((ERO - TOPP) * s.d)} fill={GT.konglomerat} stroke="#0b1620" strokeWidth={1.4} opacity={op(s.d * 2)} />
          <g opacity={op(s.d)}>
            {Array.from({ length: 22 }, (_, i) => (
              <ellipse key={i} cx={X0 + 18 + i * 25} cy={ERO - 16 - ((i * 37) % 50)} rx={6} ry={4} fill="#8a6a48" opacity={0.8} />
            ))}
          </g>
          <path d={`M${X0} ${ERO} L${X1} ${ERO}`} stroke={GT.gul} strokeWidth={3} strokeDasharray="10 6" opacity={op(s.ero)} />
          {/* gangen med bakt kant og inneslutninger */}
          <g opacity={op(s.gang)}>
            <path d={poly(GANG)} fill="none" stroke="#3b1d14" strokeWidth={16} strokeLinejoin="round" opacity={0.55} />
            <path d={poly(GANG.map(([x, y]) => [x, BUNN - (BUNN - y) * s.gang] as P))} fill={GT.varm} stroke="#7f1d1d" strokeWidth={2} />
            {s.gang > 0.6 ? xenolitter.map((p, i) => <path key={i} d={poly(p)} fill={GT.skifer} stroke="#0b1620" strokeWidth={1.2} />) : null}
          </g>
        </g>
        <rect x={X0} y={TOPP} width={X1 - X0} height={BUNN - TOPP} fill="none" stroke={GT.skala} strokeWidth={2} opacity={op(s.d)} />
        {/* rekkefølgen */}
        <g opacity={rekkeA}>
          {REKKE.map((r, i) => (
            <g key={r.t}>
              <rect x={790} y={452 - i * 52} width={50} height={40} rx={6} fill={r.farge} stroke="#0b1620" strokeWidth={1.5} />
              <text x={815} y={480 - i * 52} textAnchor="middle" fontSize={24} fontWeight={800} fill="#0b1620">
                {r.k}
              </text>
            </g>
          ))}
          <path d="M870 480 L870 110" stroke={GT.skala} strokeWidth={3} />
          <path d="M862 124 L870 106 L878 124 Z" fill={GT.skala} />
          <text x={884} y={300} fontSize={16} fontWeight={700} fill={GT.skala} transform="rotate(-90 884 300)" textAnchor="middle">
            yngre
          </text>
        </g>
      </>
    );
  },
  under: (_s, fase) =>
    fase >= 5
      ? createElement(
          "ol",
          { className: "mt-2 flex flex-wrap gap-1.5 text-xs", "aria-label": "Rekkefølgen fra eldst til yngst" },
          REKKE.map((r, i) =>
            createElement("li", { key: r.t, className: "rounded-md border border-white/10 px-2 py-0.5" }, `${i + 1}. ${r.t}`),
          ),
        )
      : null,
};

export const GtRelativFigur = lagFigur(def);
