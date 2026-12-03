/**
 * Figur 4.2 (geografi kap. 4, «Pålandsvind og fralandsvind»): sjøbris om dagen og landbris om natta.
 *
 * Et tverrsnitt over en kyst med hav til venstre og land til høyre. Om dagen varmes land raskere enn havet,
 * lufta over land stiger, og det blir lavere trykk over land enn over havet. Langs bakken blåser pålandsvind
 * (sjøbris) fra havet inn mot land, og høyt oppe går en returstrøm ut mot havet. Om natta kjøles land raskere,
 * lavtrykket ligger over havet, og en svakere fralandsvind (landbris) blåser ut fra land, med returstrøm høyt oppe
 * (kapitteltekst: Seter, 2024; «Landbris», 2023; Dannevig & Harstveit, 2026; UCAR, u.å.-b).
 * Kvalitativt, uten temperaturer eller vindstyrke. Terrenget er konstruert.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Skog, Sky, Sol, Strom } from "./klima-modell-kit";
import { K, bue, flateUnder, op, ruProfil, sloyfePiler, type P } from "./klima-modell-geo";

const ID = "ksb";
const HAV = 430;
const KYST = 470;
const XLAND = 760;
const XHAV = 190;

const LAND = ruProfil([[KYST - 10, HAV + 6], [KYST + 30, HAV - 4], [600, HAV - 10], [760, HAV - 16], [960, HAV - 26]], 5, 10, 4);

/** Sløyfe: langs bakken fra x0 til x1, opp ved x1, tilbake høyt oppe og ned ved x0. */
function sloyfe(x0: number, x1: number, bunn: number, topp: number): P[] {
  const s = Math.sign(x1 - x0);
  const r = 34;
  return [
    [x0 + s * r, bunn],
    [x1 - s * r, bunn],
    ...bue([x1 - s * r, bunn], [x1, bunn], [x1, bunn - r], 6).slice(1),
    [x1, topp + r],
    ...bue([x1, topp + r], [x1, topp], [x1 - s * r, topp], 6).slice(1),
    [x0 + s * r, topp],
    ...bue([x0 + s * r, topp], [x0, topp], [x0, topp + r], 6).slice(1),
    [x0, bunn - r],
    ...bue([x0, bunn - r], [x0, bunn], [x0 + s * r, bunn], 6).slice(1),
  ];
}
const DAG = sloyfe(XHAV, XLAND, HAV - 34, 150);
const NATT = sloyfe(XLAND, XHAV, HAV - 34, 175);
/** Rette kanter: langs bakken, opp, høyt oppe og ned. Pilene deles midt på kantene. */
const KANTER: [number, number][] = [[0, 1], [7, 8], [14, 15], [21, 22]];
const DAG_PILER = sloyfePiler(DAG, KANTER);
const NATT_PILER = sloyfePiler(NATT, KANTER);

const Landskap = memo(function Landskap() {
  return (
    <g aria-hidden="true">
      <rect x={0} y={HAV} width={KYST + 20} height={540 - HAV} fill={`url(#${ID}-hav)`} data-nocheck="" />
      {[448, 466, 486, 508].map((y, i) => (
        <path key={y} d={`M${20 + i * 14} ${y} q 22 -6 44 0 t 44 0 t 44 0 t 44 0`} stroke="#9bd2f0" strokeOpacity={0.3} strokeWidth={1.6} fill="none" data-nocheck="" />
      ))}
      <path d={flateUnder(LAND, 540)} fill={`url(#${ID}-land)`} />
      <path d={`M${KYST - 12} ${HAV + 6} Q ${KYST + 8} ${HAV - 2} ${KYST + 40} ${HAV - 4} L${KYST + 40} ${HAV + 14} L${KYST - 12} ${HAV + 14} Z`} fill="#d9c08a" data-nocheck="" />
      <Skog pr={LAND} fra={560} til={700} tett={13} seed={6} h={24} />
      <Skog pr={LAND} fra={850} til={950} tett={14} seed={2} h={22} farge="#3b7a4a" />
      {[720, 748, 790].map((x, i) => (
        <g key={x} data-nocheck="">
          <rect x={x} y={HAV - 30 - i * 2} width={18} height={12} fill={i % 2 ? "#c9a27a" : "#b4483c"} />
          <polygon points={`${x - 2},${HAV - 30 - i * 2} ${x + 9},${HAV - 39 - i * 2} ${x + 20},${HAV - 30 - i * 2}`} fill="#3a2b25" />
        </g>
      ))}
    </g>
  );
});

function Trykk({ x, y, kind, o }: { x: number; y: number; kind: "H" | "L"; o: number }) {
  if (o <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(o)}>
      <circle cx={x} cy={y} r={20} fill={kind === "H" ? "#1e3a5f" : "#5f1e2a"} stroke={kind === "H" ? "#93c5fd" : "#fca5a5"} strokeWidth={3} />
      <text x={x} y={y + 9} textAnchor="middle" fontSize={25} fontWeight={800} fill={kind === "H" ? "#dbeafe" : "#fee2e2"} data-nocheck="">
        {kind}
      </text>
    </g>
  );
}

function Maane({ o }: { o: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={op(o)} aria-hidden="true" data-nocheck="">
      {[[90, 60], [260, 40], [380, 90], [560, 50], [690, 30], [880, 70], [930, 140], [620, 110]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 ? 1.6 : 2.4} fill="#f8fafc" opacity={0.8} />
      ))}
      <circle cx={840} cy={78} r={24} fill="#f1f5f9" />
      <circle cx={852} cy={70} r={22} fill="#132235" />
    </g>
  );
}

type S = { natt: number; land: number; hav: number; dag: number; natL: number; trD: number; trN: number; tL: number; tH: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });
const HAVET = L("hav", 90, HAV + 70, { color: "#bae6fd", size: 13, badge: [60, HAV + 66] });
const LANDET = L("land", 900, HAV + 70, { color: "#d9f99d", size: 13, badge: [920, HAV + 66] });

const etiketter: Lab[][] = [
  [HAVET, LANDET, L("land varmes raskere enn havet", XLAND - 20, 300, { color: K.varm, at: [XLAND - 20, HAV - 20], badge: [XLAND - 20, 300] }), L("havet varmes langsommere", XHAV + 40, 300, { color: K.kald, at: [XHAV + 40, HAV + 18], badge: [XHAV + 40, 300] })],
  [
    HAVET, LANDET,
    L("varm luft stiger over land", XLAND + 90, 250, { color: K.varm, at: [XLAND, 280], badge: [XLAND + 90, 250] }),
    L("lavere trykk over land", XLAND - 100, HAV + 52, { color: "#fecaca", size: 13, at: [XLAND - 22, HAV + 46], badge: [XLAND - 100, HAV + 52] }),
    L("høyere trykk over havet", XHAV + 110, HAV + 52, { color: "#bfdbfe", size: 13, at: [XHAV + 22, HAV + 46], badge: [XHAV + 110, HAV + 52] }),
  ],
  [
    HAVET, LANDET,
    L("pålandsvind (sjøbris)", KYST, HAV - 52, { color: K.teal, weight: 800, at: [KYST, HAV - 34], badge: [KYST, HAV - 56] }),
    L("returstrøm høyt oppe", KYST, 130, { color: K.dempet, size: 13, at: [KYST, 150], badge: [KYST, 128] }),
    L("lufta synker over havet", XHAV - 70, 230, { color: K.kald, size: 13, at: [XHAV, 260], badge: [XHAV - 70, 230] }),
  ],
  [HAVET, LANDET, L("land kjøles raskere om natta", XLAND - 20, 300, { color: K.kald, at: [XLAND - 20, HAV - 20], badge: [XLAND - 20, 300] }), L("havet holder lenger på varmen", XHAV + 40, 300, { color: K.varm, at: [XHAV + 40, HAV + 18], badge: [XHAV + 40, 300] })],
  [
    HAVET, LANDET,
    L("fralandsvind (landbris)", KYST, HAV - 52, { color: K.teal, weight: 800, at: [KYST, HAV - 34], badge: [KYST, HAV - 56] }),
    L("returstrøm høyt oppe", KYST, 155, { color: K.dempet, size: 13, at: [KYST, 175], badge: [KYST, 153] }),
    L("lavere trykk over havet", XHAV + 110, HAV + 52, { color: "#fecaca", size: 13, at: [XHAV + 22, HAV + 46], badge: [XHAV + 110, HAV + 52] }),
    L("høyere trykk over land", XLAND - 100, HAV + 52, { color: "#bfdbfe", size: 13, at: [XLAND - 22, HAV + 46], badge: [XLAND - 100, HAV + 52] }),
  ],
];

const def: Def<S> = {
  id: "klima-sjobris",
  tekst: {
    heading: "Pålandsvind om dagen, fralandsvind om natta",
    title:
      "Tverrsnitt over en kyst med hav til venstre og land til høyre. Om dagen varmes land raskere enn havet, lufta stiger over land og det blir lavere trykk der. Pålandsvind, også kalt sjøbris, blåser fra havet inn mot land, mens lufta går tilbake høyt oppe og synker over havet. Om natta kjøles land raskere enn havet. Da ligger det lavere trykket over havet, og en svakere fralandsvind, landbris, blåser ut fra land. Ingen tall.",
    caption: "",
  },
  faser: ["Dag: land varmes", "Lavtrykk over land", "Pålandsvind", "Natt: land kjøles", "Fralandsvind"],
  status: [
    "1. En solrik dag varmes land raskere enn havet. Havet lagrer mye varme og blir bare litt varmere.",
    "2. Lufta over den varme bakken utvider seg og stiger. Det gir lavere trykk over land og høyere trykk over det kjøligere havet.",
    "3. Langs bakken blåser lufta fra havet inn mot land. Det er pålandsvind, eller sjøbris. Høyt oppe går lufta tilbake og synker over havet.",
    "4. Om natta kjøles land raskere enn havet. Nå er havet varmere enn land, og forskjellen snur.",
    "5. Det lavere trykket ligger nå over havet. Lufta siver ut fra land som fralandsvind, eller landbris. Den er som regel svakere enn sjøbrisen.",
  ],
  bilder: [
    { natt: 0, land: 0.2, hav: 0.1, dag: 0, natL: 0, trD: 0, trN: 0, tL: 0.45, tH: 0.4 },
    { natt: 0, land: 1, hav: 0.2, dag: 0, natL: 0, trD: 0, trN: 0, tL: 0.85, tH: 0.45 },
    { natt: 0, land: 1, hav: 0.2, dag: 0.35, natL: 0, trD: 1, trN: 0, tL: 0.85, tH: 0.45 },
    { natt: 0, land: 1, hav: 0.2, dag: 1, natL: 0, trD: 1, trN: 0, tL: 0.85, tH: 0.45 },
    { natt: 1, land: 0, hav: 0.5, dag: 0, natL: 0, trD: 0, trN: 0, tL: 0.25, tH: 0.5 },
    { natt: 1, land: 0, hav: 0.5, dag: 0, natL: 1, trD: 0, trN: 1, tL: 0.25, tH: 0.5 },
  ],
  etiketter,
  keys: [
    { text: "vind langs bakken", color: K.teal, kind: "line" },
    { text: "returstrøm høyt oppe", color: K.dempet, kind: "line" },
    { text: "luft som stiger eller synker", color: K.varm, kind: "line" },
  ],
  notes: ["Forenklet tverrsnitt, ikke i målestokk", "Kvalitativt: ingen temperaturer eller vindstyrke"],
  viewBox: "0 0 960 540",
  under: (s, fase) => (
    <Maalere
      rader={[
        { navn: "Temperatur ved bakken, land", verdi: s.tL, farge: "linear-gradient(90deg,#7cc4ff,#f4a259)", tekst: fase <= 3 ? (fase === 1 ? "stiger raskt" : "varmest") : "kaldest" },
        { navn: "Temperatur ved overflaten, hav", verdi: s.tH, farge: "linear-gradient(90deg,#7cc4ff,#f4a259)", tekst: fase <= 3 ? "endres lite" : "varmere enn land" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const f = (sek * 0.07) % 1;
    const vind = (pts: P[], piler: P[][], o: number, w: number, fo: number) => (
      <g opacity={op(o)}>
        <Pil pts={piler[0]} farge={K.varm} w={w} />
        <Pil pts={piler[1]} farge={K.dempet} w={w} dash="10 7" />
        <Pil pts={piler[2]} farge={K.kald} w={w} />
        <Pil pts={piler[3]} farge={K.teal} w={w + 2} />
        <Strom pts={pts} farge="#f8fafc" fase={(f + fo) % 1} antall={7} r={4} />
      </g>
    );
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-dag`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b6a91" />
            <stop offset="100%" stopColor="#7fb0d0" />
          </linearGradient>
          <linearGradient id={`${ID}-nattH`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b1626" />
            <stop offset="100%" stopColor="#1b2d45" />
          </linearGradient>
          <linearGradient id={`${ID}-hav`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f5a7a" />
            <stop offset="100%" stopColor="#0c2b40" />
          </linearGradient>
          <linearGradient id={`${ID}-land`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#557a3e" />
            <stop offset="100%" stopColor="#2c4423" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-dag)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-nattH)`} opacity={op(s.natt)} data-nocheck="" />
        <Sol id={ID} x={820} y={80} r={30} opacity={op(1 - s.natt)} />
        <Maane o={s.natt} />
        <Landskap />
        <rect x={0} y={0} width={960} height={540} fill="#06101c" opacity={op(s.natt * 0.3)} data-nocheck="" />
        {/* oppvarming og avkjøling av bakken */}
        <path d={`${flateUnder(LAND, HAV + 6)}`} fill="#ff7a45" opacity={op(s.land * 0.35)} data-nocheck="" />
        <rect x={0} y={HAV} width={KYST} height={10} fill="#ffb27a" opacity={op(s.hav * 0.5)} data-nocheck="" />
        {/* skyer der lufta stiger: over land om dagen, over havet om natta */}
        <Sky id={ID} x={XLAND} y={118} s={0.75} opacity={Math.max(0.001, s.trD * 0.9)} />
        <Sky id={ID} x={XHAV} y={140} s={0.55} opacity={Math.max(0.001, s.trN * 0.6)} />
        {vind(DAG, DAG_PILER, s.dag, 5, 0)}
        {vind(NATT, NATT_PILER, s.natL, 3.5, 0.5)}
        <Trykk x={XLAND} y={HAV + 46} kind="L" o={s.trD} />
        <Trykk x={XHAV} y={HAV + 46} kind="H" o={s.trD} />
        <Trykk x={XHAV} y={HAV + 46} kind="L" o={s.trN} />
        <Trykk x={XLAND} y={HAV + 46} kind="H" o={s.trN} />
      </>
    );
  },
};

export const KlimaSjobrisFigur = lagFigur(def);
