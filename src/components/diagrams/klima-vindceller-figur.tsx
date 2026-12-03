/**
 * Figur 4.4 (geografi kap. 4, «Tre celler på hver halvkule»): det globale vindsystemet.
 *
 * Til venstre en skjematisk klode med breddegradene 0°, 30° og 60° på begge halvkuler og polene, trykkbeltene
 * (ekvatorialt lavtrykk/ITCZ, subtropisk høytrykk, subpolart lavtrykk ved polarfronten og polart høytrykk) og de
 * avbøyde bakkevindene (nordøstpassat, sørøstpassat, vestavindsbeltet og polar østavind). Til høyre et tverrsnitt
 * med Hadleycellen, Ferrelcellen og polarcellen på begge halvkuler, på samme høyde som breddegradene på kloden,
 * med vær der lufta stiger og synker (kapitteltekst: Met Office, u.å.; UCAR, u.å.-a, u.å.-b; Lindsey, 2009).
 * Breddegradene er like langt fra hverandre for lesbarhetens skyld (skjematisk, ikke en kartprojeksjon).
 * Ingen hastigheter, høyder eller temperaturer. Beltene flytter seg med årstidene, og virkelig vær er mer sammensatt.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Pil, Sky, Sol, Strom } from "./klima-modell-kit";
import { K, bue, op, sloyfePiler, type P } from "./klima-modell-geo";

const ID = "kvc";
const CX = 300;
const CY = 270;
const R = 230;
/** Skjematisk: breddegrad (−90…90) til y, like avstander mellom breddegradene. */
const yB = (b: number) => CY - (b / 90) * R;
/** Halv bredde av kloden på høyden y. */
const hb = (y: number) => Math.sqrt(Math.max(0, R * R - (y - CY) ** 2));

const PANEL_X0 = 622;
const PANEL_X1 = 930;
const IKON_X = 575;

const LAV = "#f87171";
const HOY = "#60a5fa";
const PASSAT = K.teal;
const VEST = K.gronn;
const POLVIND = K.kald;

/** Rund sløyfe i tverrsnittet: opp fra bakken ved yOpp, mot polen eller ekvator i høyden, ned ved yNed og tilbake langs bakken. */
function sloyfe(yOpp: number, yNed: number): P[] {
  const s = Math.sign(yNed - yOpp);
  const y1 = yOpp + s * 9;
  const y2 = yNed - s * 9;
  const x0 = PANEL_X0 + 14;
  const x1 = PANEL_X1 - 14;
  const r = 22;
  return [
    [x0 + r, y1],
    [x1 - r, y1],
    ...bue([x1 - r, y1], [x1, y1], [x1, y1 + s * r], 6).slice(1),
    [x1, y2 - s * r],
    ...bue([x1, y2 - s * r], [x1, y2], [x1 - r, y2], 6).slice(1),
    [x0 + r, y2],
    ...bue([x0 + r, y2], [x0, y2], [x0, y2 - s * r], 6).slice(1),
    [x0, y1 + s * r],
    ...bue([x0, y1 + s * r], [x0, y1], [x0 + r, y1], 6).slice(1),
  ];
}
const CELLER = {
  hadleyN: sloyfe(yB(0), yB(30)),
  hadleyS: sloyfe(yB(0), yB(-30)),
  ferrelN: sloyfe(yB(60), yB(30)),
  ferrelS: sloyfe(yB(-60), yB(-30)),
  polarN: sloyfe(yB(60), yB(90)),
  polarS: sloyfe(yB(-60), yB(-90)),
};

/** Rette kanter i sløyfa: opp, i høyden, ned og langs bakken. Pilene deles midt på kantene. */
const KANTER: [number, number][] = [[0, 1], [7, 8], [14, 15], [21, 22]];
const CELLEPILER = Object.fromEntries(Object.entries(CELLER).map(([k, v]) => [k, sloyfePiler(v, KANTER)])) as Record<keyof typeof CELLER, P[][]>;

/**
 * Bakkevind i beltene. Hver pil starter ved høytrykksbeltet og går først rett mot lavtrykksbeltet (trykkforskjellen).
 * Jordrotasjonen svinger den gradvis: mot høyre på nordlig halvkule og mot venstre på sørlig halvkule. Banen er en
 * jevn kurve som starter langs breddegradens nord–sør-retning og ender omtrent 40° fra øst–vest-retningen, så
 * pilspissen peker langs den siste delen av kurven. Faste vindretninger: nordøstpassat (fra NØ mot SV),
 * sørøstpassat (fra SØ mot NV), vestavind (fra SV mot NØ nord, fra NV mot SØ sør) og polar østavind (fra NØ mot SV nord, fra SØ mot NV sør).
 */
type Vind = { navn: string; lat0: number; lat1: number; mot: -1 | 1; spenn: [number, number][]; farge: string };
const VINDBELTER: Vind[] = [
  { navn: "nordøstpassat", lat0: 24, lat1: 3, mot: -1, spenn: [[66, 124], [130, 188]], farge: PASSAT },
  { navn: "sørøstpassat", lat0: -24, lat1: -3, mot: -1, spenn: [[66, 124], [130, 188]], farge: PASSAT },
  { navn: "vestavind nord", lat0: 36, lat1: 53, mot: 1, spenn: [[68, 114], [120, 166]], farge: VEST },
  { navn: "vestavind sør", lat0: -36, lat1: -53, mot: 1, spenn: [[68, 114], [120, 166]], farge: VEST },
  { navn: "polar østavind nord", lat0: 82, lat1: 63, mot: -1, spenn: [[46, 88]], farge: POLVIND },
  { navn: "polar østavind sør", lat0: -82, lat1: -63, mot: -1, spenn: [[46, 88]], farge: POLVIND },
];
const SLUTTVINKEL = Math.tan((40 * Math.PI) / 180);
/** Kvadratisk kurve fra startpunktet (først rett i trykkretningen) til sluttpunktet. Begge sider av kloden får samme retning (vest eller øst). */
function svingbane(v: Vind, [lo, hi]: [number, number], hoyre: boolean): { pts: P[]; rett: P[] } {
  const y0 = yB(v.lat0);
  const y1 = yB(v.lat1);
  const dy = y1 - y0;
  const w = hi - lo;
  // spennet er avstand fra midten: venstre side ligger på CX - hi … CX - lo, høyre side på CX + lo … CX + hi
  const xmin = hoyre ? CX + lo : CX - hi;
  const xmax = hoyre ? CX + hi : CX - lo;
  // vestlig retning (mot = -1) starter i øst (xmax) og ender i vest, østlig starter i vest (xmin)
  const x0 = v.mot < 0 ? xmax : xmin;
  const dx = v.mot * w;
  const k = Math.min(0.6, Math.max(0.1, 1 - (w * SLUTTVINKEL) / Math.abs(dy)));
  const p0: P = [0, y0];
  const p1: P = [0, y0 + dy * k];
  const p2: P = [dx, y0 + dy];
  const n = 24;
  const pts: P[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = (1 - u) * (1 - u);
    const b = 2 * u * (1 - u);
    const c = u * u;
    pts.push([a * p0[0] + b * p1[0] + c * p2[0], a * p0[1] + b * p1[1] + c * p2[1]]);
  }
  return {
    pts: pts.map(([x, y]) => [x0 + x, y] as P),
    rett: [[x0, y0], [x0, y1]],
  };
}
const VINDBANER = VINDBELTER.flatMap((v) =>
  v.spenn.flatMap((s) => [false, true].map((hoyre) => ({ farge: v.farge, ...svingbane(v, s, hoyre) }))),
);

const BELTER: { b: number; kind: "H" | "L" }[] = [
  { b: 0, kind: "L" },
  { b: 30, kind: "H" },
  { b: -30, kind: "H" },
  { b: 60, kind: "L" },
  { b: -60, kind: "L" },
];

function Trykk({ x, y, kind, o, r = 14 }: { x: number; y: number; kind: "H" | "L"; o: number; r?: number }) {
  if (o <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(o)}>
      <circle cx={x} cy={y} r={r} fill={kind === "H" ? "#1e3a5f" : "#5f1e2a"} stroke={kind === "H" ? "#93c5fd" : "#fca5a5"} strokeWidth={2.5} />
      <text x={x} y={y + r * 0.42} textAnchor="middle" fontSize={r * 1.25} fontWeight={800} fill={kind === "H" ? "#dbeafe" : "#fee2e2"} data-nocheck="">
        {kind}
      </text>
    </g>
  );
}

/** Kloden, breddegradene og tverrsnittets ramme. Memo: tegnes ikke på nytt hvert bilde. */
const Grunn = memo(function Grunn() {
  const linjer = [90, 60, 30, 0, -30, -60, -90];
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill="#0f1c2a" data-nocheck="" />
      {/* hjelpelinjer fra kloden til tverrsnittet */}
      {linjer.map((b) => (
        <line key={b} x1={CX + hb(yB(b))} y1={yB(b)} x2={PANEL_X1 + 8} y2={yB(b)} stroke={b === 0 ? K.varm : "#94a3b8"} strokeOpacity={b === 0 ? 0.45 : 0.25} strokeDasharray="4 7" strokeWidth={1.4} data-nocheck="" />
      ))}
      {/* tverrsnittet: bakken til venstre, høyere opp i lufta mot høyre */}
      <rect x={PANEL_X0} y={yB(90) - 4} width={PANEL_X1 - PANEL_X0 + 8} height={yB(-90) - yB(90) + 8} rx={10} fill="#16293b" stroke="#334155" data-nocheck="" />
      <rect x={PANEL_X0 - 8} y={yB(90) - 4} width={10} height={yB(-90) - yB(90) + 8} rx={3} fill="#7c5a3a" data-nocheck="" />
      <path d={`M${PANEL_X0 + 10} 522 L${PANEL_X1 - 6} 522`} stroke="#94a3b8" strokeWidth={1.6} data-nocheck="" />
      <polygon points={`${PANEL_X1 - 2},522 ${PANEL_X1 - 12},517 ${PANEL_X1 - 12},527`} fill="#94a3b8" data-nocheck="" />
      {/* kloden */}
      <circle cx={CX} cy={CY} r={R} fill={`url(#${ID}-hav)`} />
      <clipPath id={`${ID}-klode`}>
        <circle cx={CX} cy={CY} r={R} />
      </clipPath>
      <g clipPath={`url(#${ID}-klode)`} data-nocheck="">
        <rect x={CX - R} y={yB(90)} width={2 * R} height={yB(72) - yB(90)} fill="#e2e8f0" opacity={0.75} />
        <rect x={CX - R} y={yB(-72)} width={2 * R} height={yB(-90) - yB(-72)} fill="#e2e8f0" opacity={0.75} />
        <circle cx={CX - R * 0.35} cy={CY - R * 0.4} r={R * 0.9} fill={`url(#${ID}-lys)`} />
      </g>
      {linjer.slice(1, -1).map((b) => {
        const y = yB(b);
        const w = hb(y);
        return <line key={b} x1={CX - w} y1={y} x2={CX + w} y2={y} stroke={b === 0 ? K.varm : "#cbd5e1"} strokeOpacity={b === 0 ? 0.9 : 0.55} strokeWidth={b === 0 ? 2.4 : 1.5} strokeDasharray={b === 0 ? undefined : "8 6"} data-nocheck="" />;
      })}
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="#0b141d" strokeWidth={2} data-nocheck="" />
      {/* breddegrader */}
      {[
        [90, "90° N"], [60, "60° N"], [30, "30° N"], [0, "0°"], [-30, "30° S"], [-60, "60° S"], [-90, "90° S"],
      ].map(([b, t]) => (
        <text key={t} x={CX - hb(yB(b as number)) - 10} y={yB(b as number) + 6} textAnchor="end" fontSize={17} fontWeight={700} fill={b === 0 ? K.varm : K.dempet}>
          {t}
        </text>
      ))}
    </g>
  );
});

type S = { sol: number; h: number; f: number; p: number; rett: number; vind: number; vaer: number; norge: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#0f1c2a", ...extra });

const ITCZ = L("ekvatorialt lavtrykk (ITCZ)", CX, yB(0) - 10, { color: "#fecaca", badge: [CX, yB(0) - 12] });
const SUBH = L("subtropisk høytrykk", CX, yB(30) - 10, { color: "#bfdbfe", badge: [CX, yB(30) - 12] });
const SUBL = L("subpolart lavtrykk ved polarfronten", CX, yB(60) - 10, { color: "#fecaca", badge: [CX, yB(60) - 12] });
const POLH = L("polart høytrykk", CX, yB(90) - 12, { color: "#bfdbfe", at: [CX, yB(90) + 22], badge: [CX + 60, yB(90) - 10] });
const PX = (PANEL_X0 + PANEL_X1) / 2;
const HAD = L("Hadleycellen", PX, (yB(0) + yB(30)) / 2 + 5, { color: K.varm, weight: 800, badge: [PX, (yB(0) + yB(30)) / 2] });
const FER = L("Ferrelcellen", PX, (yB(30) + yB(60)) / 2 + 5, { color: K.gronn, weight: 800, badge: [PX, (yB(30) + yB(60)) / 2] });
const POLC = L("polarcellen", PX, (yB(60) + yB(90)) / 2 + 5, { color: K.kald, weight: 800, badge: [PX, (yB(60) + yB(90)) / 2] });
const SNITT = L("tverrsnitt: luft opp og ned", PX, 24, { color: K.dempet, size: 13, badge: [PX, 22] });
const HOYDE = L("høyere opp i lufta", PX, 512, { color: K.dempet, size: 12, weight: 600, badge: [PX, 510] });

const etiketter: Lab[][] = [
  [
    SNITT,
    L("mest solenergi per areal ved ekvator", CX, yB(0) + 30, { color: K.sol, badge: [CX, yB(0) + 28] }),
    L("lite solenergi per areal ved polene", CX, yB(80) + 26, { color: K.is, size: 13, badge: [CX, yB(80) + 22] }),
  ],
  [
    SNITT, HOYDE, ITCZ, SUBH, HAD,
    L("varm, fuktig luft stiger: skyer og kraftig regn", PX, yB(-15) + 5, { color: K.regn, size: 13, at: [IKON_X, yB(0) - 4], badge: [PX, yB(-15)] }),
    L("lufta synker og varmes: tørt og klart", PX, yB(45) + 5, { color: "#fbbf24", size: 13, at: [IKON_X, yB(30)], badge: [PX, yB(45)] }),
  ],
  [SNITT, HOYDE, ITCZ, SUBH, SUBL, POLH, HAD, FER, POLC],
  [
    SNITT, HOYDE, HAD, FER, POLC,
    L("stiplet: uten rotasjon", CX, yB(15) + 5, { color: "#cbd5e1", size: 13, badge: [CX, yB(15)] }),
    L("avbøyes mot høyre", CX, yB(45) + 5, { color: K.tekst, size: 13, badge: [CX, yB(45)] }),
    L("avbøyes mot venstre", CX, yB(-45) + 5, { color: K.tekst, size: 13, badge: [CX, yB(-45)] }),
  ],
  [
    SNITT, HOYDE, HAD, FER, POLC,
    L("nordøstpassat", CX, yB(15) + 5, { color: PASSAT, weight: 800, badge: [CX, yB(15)] }),
    L("sørøstpassat", CX, yB(-15) + 5, { color: PASSAT, weight: 800, badge: [CX, yB(-15)] }),
    L("vestavindsbeltet", CX, yB(45) + 5, { color: VEST, weight: 800, badge: [CX, yB(45)] }),
    L("vestavindsbeltet", CX, yB(-45) + 5, { color: VEST, weight: 800, badge: [CX, yB(-45)] }),
    L("polar østavind", CX, yB(74) + 5, { color: POLVIND, weight: 800, badge: [CX, yB(74)] }),
    L("polar østavind", CX, yB(-74) + 5, { color: POLVIND, weight: 800, badge: [CX, yB(-74)] }),
    L("Norge", CX + 104, yB(62) - 8, { color: K.tekst, size: 13, at: [CX + 104, yB(62) + 4], badge: [CX + 132, yB(62) - 8] }),
  ],
];

const def: Def<S> = {
  id: "klima-vindceller",
  tekst: {
    heading: "Det globale vindsystemet",
    title:
      "Til venstre en skjematisk klode med breddegradene 0°, 30° og 60° nord og sør og polene. Ved ekvator ligger et lavtrykksbelte (ITCZ), ved 30° subtropiske høytrykk, ved 60° subpolare lavtrykk ved polarfronten og ved polene polare høytrykk. Til høyre et tverrsnitt med Hadleycellen, Ferrelcellen og polarcellen på begge halvkuler. Luft stiger ved ekvator og ved 60° og synker ved 30° og ved polene. Bakkevindene blåser fra høytrykk mot lavtrykk og avbøyes av jordrotasjonen: nordøstpassat og sørøstpassat mot ekvator, vestavindsbeltet mellom 30° og 60°, og polar østavind nærmest polene.",
    caption: "",
  },
  faser: ["Ujevn oppvarming", "Hadleycellen", "Tre celler", "Jordrotasjonen", "Vindbeltene"],
  status: [
    "1. Sola varmer mest der strålene treffer brattest, rundt ekvator. Mot polene fordeles den samme energien over et større areal, og det blir kaldere.",
    "2. Ved ekvator stiger varm, fuktig luft. Det gir lavtrykk (ITCZ), skyer og mye regn. Høyt oppe strømmer lufta mot polene og synker rundt 30°. Der blir det høytrykk og tørt.",
    "3. Rundt 60° møtes mild luft og kald polarluft ved polarfronten. Lufta stiger, og det blir lavtrykk. Ved polene synker kald luft og gir høytrykk. Slik får hver halvkule tre celler.",
    "4. Uten rotasjon ville lufta strømmet rett fra høytrykk mot lavtrykk (stiplede piler). Jordrotasjonen svinger bevegelsen gradvis mot høyre på nordlig halvkule og mot venstre på sørlig halvkule (fargede piler).",
    "5. Resultatet er faste vindbelter: passatvinder mot ekvator, vestavind mellom 30° og 60° og polar østavind nærmest polene. Norge ligger i vestavindsbeltet, nær polarfronten.",
  ],
  bilder: [
    { sol: 1, h: 0, f: 0, p: 0, rett: 0, vind: 0, vaer: 0, norge: 0 },
    { sol: 1, h: 0, f: 0, p: 0, rett: 0, vind: 0, vaer: 0, norge: 0 },
    { sol: 0.2, h: 1, f: 0, p: 0, rett: 0, vind: 0, vaer: 1, norge: 0 },
    { sol: 0, h: 1, f: 1, p: 1, rett: 0, vind: 0, vaer: 1, norge: 0 },
    { sol: 0, h: 1, f: 1, p: 1, rett: 1, vind: 1, vaer: 0.5, norge: 0 },
    { sol: 0, h: 1, f: 1, p: 1, rett: 0, vind: 1, vaer: 0.5, norge: 1 },
  ],
  etiketter,
  keys: [
    { text: "Hadleycellen", color: K.varm, kind: "line" },
    { text: "Ferrelcellen", color: K.gronn, kind: "line" },
    { text: "polarcellen", color: K.kald, kind: "line" },
    { text: "H høytrykk", color: HOY, kind: "fill" },
    { text: "L lavtrykk", color: LAV, kind: "fill" },
  ],
  notes: ["Skjematisk: like avstander mellom breddegradene, ikke i målestokk", "Beltene flytter seg nord og sør med årstidene"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.05) % 1;
    const beltO = Math.max(s.h, s.f);
    return (
      <>
        <KlimaDefs id={ID}>
          <radialGradient id={`${ID}-hav`} cx="42%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#2f6f9a" />
            <stop offset="70%" stopColor="#1d4a6b" />
            <stop offset="100%" stopColor="#12324a" />
          </radialGradient>
          <radialGradient id={`${ID}-lys`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${ID}-varme`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7cc4ff" stopOpacity="0.35" />
            <stop offset="35%" stopColor="#ffb703" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#ff7a45" stopOpacity="0.5" />
            <stop offset="65%" stopColor="#ffb703" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#7cc4ff" stopOpacity="0.35" />
          </linearGradient>
        </KlimaDefs>
        <Grunn />
        {/* ujevn oppvarming */}
        <g opacity={op(s.sol)}>
          <circle cx={CX} cy={CY} r={R - 1} fill={`url(#${ID}-varme)`} data-nocheck="" />
          {[0, 30, 60].map((b) => (
            <Pil key={b} pts={[[18, yB(b)], [CX - hb(yB(b)) - (b ? 4 : 2), yB(b)]]} farge={K.sol} w={3} kant={false} opacity={b === 0 ? 1 : 0.7} />
          ))}
        </g>
        {/* trykkbelter */}
        <g opacity={op(beltO)}>
          {BELTER.map(({ b, kind }) => {
            const y = yB(b);
            const w = hb(y);
            const vis = b === 0 || Math.abs(b) === 30 ? s.h : s.f;
            return (
              <g key={b} opacity={op(vis)}>
                <rect x={CX - w} y={y - 7} width={2 * w} height={14} fill={kind === "H" ? HOY : LAV} opacity={0.22} data-nocheck="" />
                <Trykk x={CX - w + 16} y={y} kind={kind} o={1} />
                <Trykk x={CX + w - 16} y={y} kind={kind} o={1} />
              </g>
            );
          })}
          <Trykk x={CX} y={yB(90) + 22} kind="H" o={s.p} r={12} />
          <Trykk x={CX} y={yB(-90) - 22} kind="H" o={s.p} r={12} />
        </g>
        {/* vær der lufta stiger og synker */}
        <g opacity={op(s.vaer)}>
          <Sky id={ID} x={IKON_X} y={yB(0) - 18} s={0.42} regn={1} fase={sek} mork={0.7} />
          <Sky id={ID} x={IKON_X} y={yB(60) - 18} s={0.36} regn={s.f} fase={sek + 0.3} mork={0.5} opacity={Math.max(0.001, s.f)} />
          <Sky id={ID} x={IKON_X} y={yB(-60) - 18} s={0.36} regn={s.f} fase={sek + 0.6} mork={0.5} opacity={Math.max(0.001, s.f)} />
          <Sol id={ID} x={IKON_X} y={yB(30)} r={10} />
          <Sol id={ID} x={IKON_X} y={yB(-30)} r={10} />
        </g>
        {/* cellene i tverrsnittet */}
        {(
          [
            ["hadleyN", s.h, K.varm, 0],
            ["hadleyS", s.h, K.varm, 0.5],
            ["ferrelN", s.f, K.gronn, 0.2],
            ["ferrelS", s.f, K.gronn, 0.7],
            ["polarN", s.p, K.kald, 0.4],
            ["polarS", s.p, K.kald, 0.9],
          ] as const
        ).map(([navn, o, farge, fo]) => {
          const pts = CELLER[navn];
          return (
            <g key={navn} opacity={op(o)}>
              {CELLEPILER[navn].map((d, i) => (
                <Pil key={i} pts={d} farge={farge} w={4} />
              ))}
              <Strom pts={pts} farge="#f8fafc" fase={(f + fo) % 1} antall={5} r={3.5} />
            </g>
          );
        })}
        {/* bakkevind uten (stiplet) og med jordrotasjon (jevne sving) */}
        <g opacity={op(s.rett)}>
          {VINDBANER.map((b, i) => (
            <Pil key={i} pts={b.rett} farge="#cbd5e1" w={3} dash="6 5" />
          ))}
        </g>
        <g opacity={op(s.vind)}>
          {VINDBANER.map((b, i) => (
            <g key={i}>
              <Pil pts={b.pts} farge={b.farge} w={5} />
              <Strom pts={b.pts} farge="#f8fafc" fase={(f * 2 + i * 0.13) % 1} antall={2} r={3} />
            </g>
          ))}
        </g>
        <g opacity={op(s.norge)}>
          <circle cx={CX + 104} cy={yB(62) + 4} r={6} fill="#ef4444" stroke="#fff" strokeWidth={2} />
        </g>
      </>
    );
  },
};

export const KlimaVindcellerFigur = lagFigur(def);
