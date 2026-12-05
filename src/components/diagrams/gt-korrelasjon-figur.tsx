/**
 * Figur 7.3 (Geofag 1, «Geologisk tid og datering», «Fossiler og ledefossiler»): korrelasjon mellom tre lagrekker
 * med ledefossiler, et lag som mangler i én av rekkene, og hvordan overlappende levetid snevrer inn alderen.
 *
 * Konstruert eksempel med fire tenkte arter A–D. Prinsippene følger Earle (2019b): faunasuksesjon
 * (William Smith), ledefossiler og innsnevring med flere arter (bracketing). Bergartene er valgt for å vise at
 * samme tidsrom kan være avsatt som ulike bergarter på ulike steder.
 */
import type { ReactNode } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { GT, L } from "./gt-geo";

/** Tid i «enheter» fra 0 (eldst) til 4 (yngst). */
const ARTER = [
  { id: "A", fra: 0, til: 1.4, farge: GT.artA },
  { id: "B", fra: 1.0, til: 2.4, farge: GT.artB },
  { id: "C", fra: 2.0, til: 3.4, farge: GT.artC },
  { id: "D", fra: 3.0, til: 4.0, farge: GT.artD },
] as const;

type Lag = { t0: number; t1: number; h: number; berg: keyof typeof BERG };
const BERG = {
  skifer: GT.skifer,
  kalkstein: GT.kalkstein,
  sandstein: GT.sandstein,
  konglomerat: GT.konglomerat,
} as const;
const BUNN = 476;
const BREDDE = 112;
const PROFILER: { navn: string; x: number; lag: Lag[] }[] = [
  {
    navn: "Profil 1",
    x: 70,
    lag: [
      { t0: 0, t1: 1, h: 90, berg: "skifer" },
      { t0: 1, t1: 2, h: 100, berg: "kalkstein" },
      { t0: 2, t1: 3, h: 90, berg: "sandstein" },
      { t0: 3, t1: 4, h: 80, berg: "skifer" },
    ],
  },
  {
    navn: "Profil 2",
    x: 290,
    lag: [
      { t0: 0, t1: 1, h: 60, berg: "kalkstein" },
      { t0: 1, t1: 2, h: 130, berg: "skifer" },
      { t0: 2, t1: 3, h: 110, berg: "kalkstein" },
      { t0: 3, t1: 4, h: 60, berg: "sandstein" },
    ],
  },
  {
    navn: "Profil 3",
    x: 510,
    lag: [
      { t0: 0, t1: 1, h: 100, berg: "skifer" },
      { t0: 2, t1: 3, h: 120, berg: "konglomerat" },
      { t0: 3, t1: 4, h: 90, berg: "kalkstein" },
    ],
  },
];

/** Høyden (y) for tiden t i en profil. Mangler tiden, gir den diskordansen. */
function yFor(lag: Lag[], t: number): number {
  let y = BUNN;
  for (const l of lag) {
    if (t <= l.t0) return y;
    if (t <= l.t1) return y - (l.h * (t - l.t0)) / (l.t1 - l.t0);
    y -= l.h;
  }
  return y;
}

/** Aldersdiagrammet til høyre. */
const DX = 740;
const DY0 = 456;
const DY1 = 110;
const dy = (t: number) => DY0 + ((DY1 - DY0) * t) / 4;

type S = { prof: number; foss: number; korr: number; hull: number; diag: number };

function Fossil({ art, x, y }: { art: string; x: number; y: number }): ReactNode {
  const f = ARTER.find((a) => a.id === art)!.farge;
  const k = { stroke: "#0b1620", strokeWidth: 1.4 };
  if (art === "A")
    return (
      <g>
        <ellipse cx={x} cy={y} rx={7} ry={10} fill={f} {...k} />
        <path d={`M${x - 6} ${y - 3} L${x + 6} ${y - 3} M${x - 6} ${y + 2} L${x + 6} ${y + 2} M${x} ${y - 10} L${x} ${y + 10}`} stroke="#0b1620" strokeWidth={1.2} />
      </g>
    );
  if (art === "B")
    return (
      <g>
        <circle cx={x} cy={y} r={9} fill={f} {...k} />
        <path d={`M${x} ${y} m-5 0 a5 5 0 1 1 5 5 a2.5 2.5 0 1 1 -2.5 -2.5`} fill="none" stroke="#0b1620" strokeWidth={1.4} />
      </g>
    );
  if (art === "C")
    return (
      <g>
        <path d={`M${x} ${y + 8} L${x - 10} ${y - 4} Q${x} ${y - 14} ${x + 10} ${y - 4} Z`} fill={f} {...k} />
        <path d={`M${x} ${y + 8} L${x - 4} ${y - 8} M${x} ${y + 8} L${x + 4} ${y - 8}`} stroke="#0b1620" strokeWidth={1.1} />
      </g>
    );
  return <path d={`M${x - 11} ${y + 4} L${x - 6} ${y - 4} L${x - 1} ${y + 4} L${x + 4} ${y - 4} L${x + 9} ${y + 4}`} fill="none" stroke={f} strokeWidth={4} strokeLinejoin="round" />;
}

const P3 = PROFILER[2];
const hullY = yFor(P3.lag, 1.5);

const etiketter: Lab[][] = [
  [
    L("Profil 1", 126, 52, { color: GT.tekst, size: 15, badge: [126, 52] }),
    L("Profil 2", 346, 52, { color: GT.tekst, size: 15, badge: [346, 52] }),
    L("Profil 3", 566, 52, { color: GT.tekst, size: 15, badge: [566, 52] }),
    L("ulike bergarter på hvert sted", 346, 512, { color: GT.dempet, size: 13, weight: 600, badge: [346, 512] }),
  ],
  [
    L("art A, eldst", 126, 512, { color: GT.artA, size: 13, at: [96, yFor(PROFILER[0].lag, 0.5)], badge: [40, 440] }),
    L("art D, yngst", 126, 80, { color: GT.artD, size: 13, at: [96, yFor(PROFILER[0].lag, 3.6)], badge: [40, 140] }),
    L("samme rekkefølge av arter overalt", 450, 512, { color: GT.dempet, size: 13, weight: 600, badge: [450, 512] }),
  ],
  [
    L("samme tid: samme fossiler", 346, 80, { color: GT.hvit, size: 13, at: [240, yFor(PROFILER[0].lag, 3)], badge: [240, 80] }),
    L("lagene kan ha ulik tykkelse", 346, 512, { color: GT.dempet, size: 13, weight: 600, badge: [346, 512] }),
  ],
  [
    L("diskordans: art B mangler", 566, 512, { color: GT.gul, size: 13, at: [P3.x + BREDDE, hullY], badge: [680, 470] }),
    L("tid som mangler i profil 3", 440, 80, { color: GT.gul, size: 13, at: [460, hullY - 20], badge: [440, 80] }),
  ],
  [
    L("levetiden til hver art", 840, 80, { color: GT.skala, size: 13, badge: [840, 80] }),
    L("lag med både B og C: bare dette tidsrommet", 830, 512, { color: GT.hvit, size: 13, at: [DX + 100, dy(2.2)], badge: [830, 512] }),
  ],
];

const def: Def<S> = {
  id: "gt-korrelasjon",
  tekst: {
    heading: "Korrelasjon med ledefossiler",
    title:
      "Tre lagrekker, profil 1, 2 og 3, står ved siden av hverandre. Lagene har ulike bergarter og ulik tykkelse på hvert sted. I lagene er det fossiler av fire tenkte arter, A, B, C og D, alltid i samme rekkefølge nedenfra: A er eldst og D yngst. Stiplede linjer binder sammen nivåer med samme fossiler. I profil 3 mangler laget med art B. Der går linjene sammen i en diskordans. Til høyre viser et diagram hvor lenge hver art levde. Et lag med både art B og art C må være fra det korte tidsrommet da begge levde.",
    caption: "",
  },
  faser: ["Tre lagrekker", "Fossilene", "Korrelasjon", "Lag som mangler", "Levetid"],
  status: [
    "1. Tre lagrekker et stykke fra hverandre. Bergartene og tykkelsen varierer, så vi kan ikke koble lagene bare ut fra hvordan de ser ut.",
    "2. Fossilene kommer i samme rekkefølge i alle profilene: A nederst, så B, C og D. Arter dukker opp og forsvinner i en fast rekkefølge.",
    "3. Lag med de samme fossilene er like gamle. Vi binder dem sammen med linjer og har korrelert profilene.",
    "4. I profil 3 mangler art B. Her er det en diskordans: Lagene fra denne tiden ble aldri avsatt eller er erodert bort.",
    "5. Hver art levde i et bestemt tidsrom. Finner vi to arter i samme lag, må laget være fra tiden da begge levde.",
  ],
  bilder: [
    { prof: 0.4, foss: 0, korr: 0, hull: 0, diag: 0 },
    { prof: 1, foss: 0, korr: 0, hull: 0, diag: 0 },
    { prof: 1, foss: 1, korr: 0, hull: 0, diag: 0 },
    { prof: 1, foss: 1, korr: 1, hull: 0, diag: 0 },
    { prof: 1, foss: 1, korr: 1, hull: 1, diag: 0 },
    { prof: 1, foss: 1, korr: 0.6, hull: 0.6, diag: 1 },
  ],
  etiketter,
  keys: [
    { text: "art A", color: GT.artA, kind: "fill" },
    { text: "art B", color: GT.artB, kind: "fill" },
    { text: "art C", color: GT.artC, kind: "fill" },
    { text: "art D", color: GT.artD, kind: "fill" },
    { text: "skifer", color: GT.skifer, kind: "fill" },
    { text: "kalkstein", color: GT.kalkstein, kind: "fill" },
    { text: "sandstein", color: GT.sandstein, kind: "fill" },
    { text: "konglomerat", color: GT.konglomerat, kind: "fill" },
  ],
  notes: ["Konstruert eksempel med tenkte arter"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const fossiler: ReactNode[] = [];
    PROFILER.forEach((p) =>
      p.lag.forEach((l) => {
        for (const f of [0.2, 0.5, 0.8]) {
          const t = l.t0 + f * (l.t1 - l.t0);
          const her = ARTER.filter((a) => t >= a.fra && t <= a.til);
          her.forEach((a, i) => {
            const x = p.x + BREDDE / 2 + (i - (her.length - 1) / 2) * 30 + (f === 0.5 ? 14 : -10);
            fossiler.push(<Fossil key={`${p.navn}-${t}-${a.id}`} art={a.id} x={r1(x)} y={r1(yFor(p.lag, t))} />);
          });
        }
      }),
    );
    return (
      <>
        <rect x={0} y={0} width={960} height={540} fill={GT.bakgrunn} data-nocheck="" />
        {/* lagrekkene */}
        <g opacity={op(s.prof)}>
          {PROFILER.map((p) => {
            let y = BUNN;
            return (
              <g key={p.navn}>
                {p.lag.map((l) => {
                  y -= l.h;
                  return <rect key={l.t0} x={p.x} y={y} width={BREDDE} height={l.h} fill={BERG[l.berg]} stroke="#0b1620" strokeWidth={1.5} />;
                })}
                <rect x={p.x} y={y} width={BREDDE} height={BUNN - y} fill="none" stroke={GT.skala} strokeWidth={2} />
              </g>
            );
          })}
        </g>
        <g opacity={op(s.foss)}>{fossiler}</g>
        {/* korrelasjonslinjer */}
        <g opacity={op(s.korr)}>
          {[1, 2, 3].map((t) => (
            <g key={t}>
              <path
                d={`M${PROFILER[0].x + BREDDE} ${r1(yFor(PROFILER[0].lag, t))} L${PROFILER[1].x} ${r1(yFor(PROFILER[1].lag, t))} M${PROFILER[1].x + BREDDE} ${r1(yFor(PROFILER[1].lag, t))} L${P3.x} ${r1(yFor(P3.lag, t))}`}
                stroke={GT.hvit}
                strokeWidth={2.4}
                strokeDasharray="8 6"
              />
            </g>
          ))}
        </g>
        {/* diskordansen i profil 3 */}
        <g opacity={op(s.hull)}>
          <path
            d={`M${PROFILER[1].x + BREDDE} ${r1(yFor(PROFILER[1].lag, 1))} L${P3.x} ${r1(hullY)} L${PROFILER[1].x + BREDDE} ${r1(yFor(PROFILER[1].lag, 2))} Z`}
            fill={GT.gul}
            opacity={0.25}
          />
          <path
            d={`M${P3.x - 4} ${r1(hullY)} ${Array.from({ length: 8 }, (_, i) => `Q${P3.x + 7 + i * 15} ${r1(hullY + (i % 2 ? 6 : -6))} ${P3.x + 14 + i * 15} ${r1(hullY)}`).join(" ")}`}
            fill="none"
            stroke={GT.gul}
            strokeWidth={4}
          />
        </g>
        {/* aldersdiagrammet */}
        <g opacity={op(s.diag)}>
          <line x1={DX} x2={DX} y1={DY0} y2={DY1 - 10} stroke={GT.skala} strokeWidth={2} />
          <text x={DX - 8} y={DY0} textAnchor="end" fontSize={15} fontWeight={700} fill={GT.skala}>
            eldst
          </text>
          <text x={DX - 8} y={DY1 + 4} textAnchor="end" fontSize={15} fontWeight={700} fill={GT.skala}>
            yngst
          </text>
          <rect x={DX + 4} y={r1(dy(2.4))} width={190} height={r1(dy(2) - dy(2.4))} fill={GT.hvit} opacity={0.22} />
          {ARTER.map((a, i) => (
            <g key={a.id}>
              <rect x={DX + 26 + i * 44} y={r1(dy(a.til))} width={22} height={r1(dy(a.fra) - dy(a.til))} rx={6} fill={a.farge} stroke="#0b1620" strokeWidth={1.5} />
              <text x={DX + 37 + i * 44} y={r1(dy(a.til) - 8)} textAnchor="middle" fontSize={17} fontWeight={800} fill={a.farge}>
                {a.id}
              </text>
            </g>
          ))}
        </g>
      </>
    );
  },
};

export const GtKorrelasjonFigur = lagFigur(def);
