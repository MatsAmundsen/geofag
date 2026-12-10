/**
 * Figur 4.6 (geografi kap. 4, «Når den avbøyde vinden møter land»): høytrykk over land og høytrykk over hav.
 *
 * Et konstruert kart over nordlig halvkule med to høytrykk side om side. Til venstre (A) et høytrykk som dannes
 * over et avkjølt kontinent om vinteren (Sibirhøytrykket er eksemplet): kald luft synker og samler seg, strømmer
 * ut avbøyd mot høyre (med klokka), og blåser som tørr fralandsvind. Til høyre (B) et subtropisk høytrykk over
 * havet (Azorhøytrykket/Bermudahøytrykket): lufta følger havet og blir fuktig, og på vestsiden av høytrykket
 * kommer den inn mot kysten som pålandsvind, løftes og gir nedbør. På østsiden er nedsynkingen sterkere, og
 * vinden går langs kysten med tørt klima. Sirkulasjonen går med klokka rundt høytrykk på nordlig halvkule og
 * mot klokka på sørlig (SNL, Velle, 2026; Britannica, u.å.-b, u.å.-c). Konstruert og kvalitativt: ingen tall.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Sky, Sol, Strom } from "./klima-modell-kit";
import { K, glatt, langsPkt, op, type P } from "./klima-modell-geo";

const ID = "kvk";
const TORR = "#f2c46d";
const FUKT = "#5eead4";
const NYTRAL = "#e2e8f0";
const ROT = "#fde68a";

type C = { cx: number; cy: number };
const CA: C = { cx: 115, cy: 300 };
const CB: C = { cx: 730, cy: 300 };
const R0 = 42;
const rad = (g: number) => (g * Math.PI) / 180;
const pol = (c: C, g: number, r: number): P => [Math.round((c.cx + r * Math.cos(rad(g))) * 10) / 10, Math.round((c.cy + r * Math.sin(rad(g))) * 10) / 10];

/** Kystlinjer (y mot x). */
const KYST_A: P[] = [[222, 44], [238, 130], [228, 220], [242, 300], [232, 390], [248, 470], [238, 540]];
const KYST_V: P[] = [[552, 44], [568, 120], [560, 200], [562, 262], [574, 330], [572, 400], [556, 450], [556, 500], [564, 540]];
const KYST_O: P[] = [[920, 44], [904, 120], [916, 200], [928, 270], [912, 340], [900, 420], [914, 480], [920, 540]];

function xKyst(kyst: P[], y: number): number {
  for (let i = 1; i < kyst.length; i++) {
    if (y <= kyst[i][1]) {
      const [x0, y0] = kyst[i - 1];
      const [x1, y1] = kyst[i];
      return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
    }
  }
  return kyst[kyst.length - 1][0];
}

/** En vindbane som spiraler ut fra høytrykket: vinkelen (grader, med klokka på skjermen) øker med avstanden. */
type Arm = { a: number; d: number; R: number };
function bane(c: C, arm: Arm, stopp?: (p: P) => boolean, n = 30): P[] {
  const pts: P[] = [];
  for (let i = 0; i <= n; i++) {
    const r = R0 + ((arm.R - R0) * i) / n;
    const p = pol(c, arm.a + (arm.d * (r - R0)) / (arm.R - R0), r);
    pts.push(p);
    if (i > 0 && stopp && stopp(p)) break;
  }
  return pts;
}

const ARMER_A: Arm[] = [
  { a: -100, d: 40, R: 100 },
  { a: -55, d: 40, R: 215 },
  { a: -20, d: 40, R: 215 },
  { a: 20, d: 40, R: 125 },
  { a: 75, d: 40, R: 105 },
  { a: 130, d: 40, R: 95 },
  { a: 185, d: 40, R: 95 },
  { a: 240, d: 40, R: 95 },
];
const ARMER_B: Arm[] = [
  { a: -80, d: 55, R: 150 },
  { a: -35, d: 55, R: 150 },
  { a: 10, d: 55, R: 150 },
  { a: 55, d: 55, R: 150 },
  { a: 95, d: 55, R: 235 },
  { a: 130, d: 55, R: 235 },
  { a: 165, d: 55, R: 140 },
  { a: 205, d: 55, R: 130 },
];

/** Kvadratisk bézier: én jevn bue uten løkke. */
function kvadratisk(p0: P, p1: P, p2: P, n = 40): P[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
    const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as P;
  });
}

/** Kubisk bézier, brukt for vindbanene på vestsiden av havhøytrykket. */
function kubisk(p0: P, p1: P, p2: P, p3: P, n = 40): P[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as P;
  });
}

/**
 * Vestsiden av havhøytrykket: lufta går sørover ut fra høytrykket, svinger vestover og kommer inn mot kysten
 * fra sør til sørøst (med klokka rundt H). Egne bézier-baner i stedet for spiralen, som ga vind fra øst.
 */
const KYST_B_KURVER: P[][] = [
  kvadratisk([700, 332], [600, 430], [575, 365]),
  kvadratisk([724, 340], [590, 510], [566, 430]),
];
const BANER_A = ARMER_A.map((a) => bane(CA, a));
const BANER_B = ARMER_B.map((a, i) =>
  i === 4 || i === 5 ? KYST_B_KURVER[i - 4] : bane(CB, a, (p) => p[0] <= xKyst(KYST_V, p[1]) + 4),
);
const RETT_A = ARMER_A.map((a) => [pol(CA, a.a, R0), pol(CA, a.a, Math.min(a.R, 150))] as P[]);
const RETT_B = ARMER_B.map((a) => [pol(CB, a.a, R0), pol(CB, a.a, Math.min(a.R, 150))] as P[]);
/** Sirkelpil med klokka rundt høytrykkssenteret. */
const rotPil = (c: C): P[] => Array.from({ length: 19 }, (_, i) => pol(c, -150 + i * 15, 29));
const ROT_A = rotPil(CA);
const ROT_B = rotPil(CB);

/** Den første delen av en bane, opp til andelen t av lengden. */
function del(pts: P[], t: number): P[] {
  if (t <= 0.02) return [];
  if (t >= 0.995) return pts;
  const l = [0];
  for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const m = t * l[l.length - 1];
  const ut: P[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (l[i] <= m) ut.push(pts[i]);
    else break;
  }
  ut.push(langsPkt(pts, t));
  return ut;
}

const LAND_A = glatt(KYST_A) + " L0 540 L0 44 Z";
const LAND_V = glatt(KYST_V) + " L480 540 L480 44 Z";
const LAND_O = glatt(KYST_O) + " L960 540 L960 44 Z";

function Hoy({ c }: { c: C }) {
  return (
    <g data-nocheck="">
      <circle cx={c.cx} cy={c.cy} r={15} fill="#9a3412" stroke="#fdba74" strokeWidth={2} />
      <text x={c.cx} y={c.cy + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="#ffedd5">H</text>
    </g>
  );
}

const Kart = memo(function Kart() {
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill="#0b1520" data-nocheck="" />
      <rect x={0} y={44} width={478} height={496} fill={"url(#" + ID + "-hav)"} data-nocheck="" />
      <rect x={482} y={44} width={478} height={496} fill={"url(#" + ID + "-hav)"} data-nocheck="" />
      <path d={LAND_A} fill={"url(#" + ID + "-kald)"} stroke="#0b141d" strokeOpacity={0.55} strokeWidth={2} data-nocheck="" />
      <path d={LAND_V} fill={"url(#" + ID + "-land)"} stroke="#0b141d" strokeOpacity={0.55} strokeWidth={2} data-nocheck="" />
      <path d={LAND_O} fill={"url(#" + ID + "-torr)"} stroke="#0b141d" strokeOpacity={0.55} strokeWidth={2} data-nocheck="" />
      <Hoy c={CA} />
      <Hoy c={CB} />
    </g>
  );
});

/** En kjede av fjell sett ovenfra (små trekanter). */
const Fjellkjede = memo(function Fjellkjede({ x, fra, til }: { x: number; fra: number; til: number }) {
  const n = Math.round((til - fra) / 30);
  return (
    <g aria-hidden="true" data-nocheck="">
      {Array.from({ length: n + 1 }, (_, i) => {
        const y = fra + i * 30;
        const dx = Math.sin(i * 1.7) * 6;
        return <polygon key={i} points={x + dx - 10 + "," + (y + 9) + " " + (x + dx) + "," + (y - 10) + " " + (x + dx + 10) + "," + (y + 9)} fill="#cbd5c0" stroke="#2b3a2c" strokeOpacity={0.7} strokeWidth={1.2} />;
      })}
    </g>
  );
});

type S = { rett: number; boy: number; lang: number; kol: number; rot: number; sky: number; fjell: number; sol: number; aF: number; bF: number; aN: number; bN: number };
const NULL: S = { rett: 0, boy: 0, lang: 0, kol: 0, rot: 0, sky: 0, fjell: 0, sol: 0, aF: 0.15, bF: 0.4, aN: 0, bN: 0 };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 13, halo: "#10283a", ...extra });
const LA = (text: string, x: number, y: number, at: P, extra: Partial<Lab> = {}): Lab => L(text, x, y, { at, badge: [at[0] - 22, at[1] - 22], ...extra });
const HDR: Lab[] = [
  L("A  Høytrykk over land, vinter", 240, 28, { size: 14, color: "#fde68a", badge: [240, 28] }),
  L("B  Høytrykk over hav, subtropene", 725, 28, { size: 14, color: "#99f6e4", badge: [725, 28] }),
];

const etiketter: Lab[][] = [
  [
    ...HDR,
    LA("kald luft synker og samler seg", 118, 140, [115, 284], { color: TORR }),
    LA("synkende luft i høytrykksbeltet ved 30°", 735, 104, [730, 284], { color: FUKT }),
    LA("uten rotasjon: rett utover", 125, 506, [54, 373], { color: NYTRAL, size: 12 }),
  ],
  [
    ...HDR,
    LA("avbøyd mot høyre: med klokka", 118, 140, [115, 271], { color: ROT }),
    LA("avbøyd mot høyre: med klokka", 735, 104, [730, 271], { color: ROT }),
    LA("stiplet: uten avbøyning", 125, 506, [54, 373], { color: NYTRAL, size: 12 }),
  ],
  [
    ...HDR,
    LA("kald, tørr luft fra land", 118, 140, [211, 228], { color: TORR }),
    LA("tar opp vanndamp fra havet", 700, 494, [654, 417], { color: FUKT }),
  ],
  [
    ...HDR,
    LA("tørr fralandsvind, klart vær", 335, 132, [316, 238], { color: TORR }),
    L("f.eks. Sibirhøytrykket om vinteren", 240, 506, { size: 12, color: "#fde68a", badge: [240, 506] }),
    LA("pålandsvind: løft og nedbør", 620, 520, [546, 440], { color: FUKT }),
    L("f.eks. sørøstkysten av USA", 630, 486, { size: 12, color: "#99f6e4", badge: [630, 486] }),
    LA("østsiden: langs kysten, tørt", 845, 520, [908, 400], { color: TORR, size: 12 }),
  ],
];

const def: Def<S> = {
  id: "klima-vindkyst-kart",
  tekst: {
    heading: "Høytrykk over land og høytrykk over hav",
    title:
      "Konstruert kart over nordlig halvkule med to høytrykk side om side. Til venstre et høytrykk over et avkjølt kontinent om vinteren: kald luft synker, strømmer ut avbøyd mot høyre med klokka, og blåser som tørr fralandsvind med klart vær og lite nedbør. Til høyre et subtropisk høytrykk over havet: lufta følger havet og tar opp vanndamp, og på vestsiden av høytrykket kommer den inn mot kysten som pålandsvind, løftes ved fjellet og gir nedbør. På østsiden går vinden langs kysten, og klimaet er tørt. Kvalitativt, ikke et bestemt sted.",
    caption: "",
  },
  faser: ["Høytrykk dannes", "Avbøyning", "Vind og luftmasse", "Møter kysten"],
  status: [
    "1. Til venstre kjøles landet sterkt om vinteren, og kald luft synker og samler seg i et høytrykk over land. Til høyre ligger et subtropisk høytrykk over havet, der luft synker i høytrykksbeltet ved omtrent 30°. Uten jordrotasjon ville lufta strømmet rett ut fra sentrum.",
    "2. Jordrotasjonen avbøyer utstrømningen mot høyre på nordlig halvkule, så vinden går i en spiral med klokka rundt høytrykket. På sørlig halvkule går den mot klokka.",
    "3. Vindretningen er den samme i begge, men luftmassen er ulik. Lufta over land er kald og tørr. Lufta over havet tar opp vanndamp fra overflaten.",
    "4. Til venstre blåser tørr luft ut fra land som fralandsvind, med klart vær og lite nedbør. Til høyre treffer fuktig luft kysten på vestsiden av høytrykket som pålandsvind, løftes og gir nedbør. På østsiden går vinden langs kysten, og nedsynkingen gir tørt klima.",
  ],
  bilder: [
    NULL,
    { ...NULL, rett: 1 },
    { ...NULL, rett: 0.45, boy: 1, lang: 1, rot: 1 },
    { ...NULL, rett: 0, boy: 1, lang: 1, rot: 1, kol: 1, bF: 0.8 },
    { ...NULL, rett: 0, boy: 1, lang: 1, rot: 1, kol: 1, sky: 1, fjell: 1, sol: 1, bF: 0.9, aN: 0.08, bN: 0.9 },
  ],
  etiketter,
  keys: [
    { text: "uten rotasjon", color: NYTRAL, kind: "dash" },
    { text: "tørr luft", color: TORR, kind: "line" },
    { text: "fuktig luft", color: FUKT, kind: "line" },
  ],
  notes: ["Konstruert kart over nordlig halvkule, ikke et bestemt sted", "Kvalitativt: ingen vindstyrker, temperaturer eller trykktall"],
  viewBox: "0 0 960 540",
  under: (s, fase) => (
    <Maalere
      rader={[
        { navn: "A: fuktighet i lufta", verdi: s.aF, farge: TORR, tekst: "kald og tørr" },
        { navn: "B: fuktighet i lufta", verdi: s.bF, farge: FUKT, tekst: fase <= 2 ? "luft over havet" : fase === 3 ? "tar opp vanndamp" : "fuktig" },
        { navn: "A: nedbør ved kysten", verdi: s.aN, farge: "#93c5fd", tekst: fase <= 3 ? "ikke vist ennå" : "lite" },
        { navn: "B: nedbør på kysten vest for høytrykket", verdi: s.bN, farge: "#93c5fd", tekst: fase <= 3 ? "ikke vist ennå" : "mye" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const f = (sek * 0.06) % 1;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={ID + "-hav"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c5a7d" />
            <stop offset="100%" stopColor="#0d3350" />
          </linearGradient>
          <linearGradient id={ID + "-land"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4b6b45" />
            <stop offset="50%" stopColor="#7d8a52" />
            <stop offset="100%" stopColor="#4d6b46" />
          </linearGradient>
          <linearGradient id={ID + "-kald"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7f95a3" />
            <stop offset="100%" stopColor="#a9bcc6" />
          </linearGradient>
          <linearGradient id={ID + "-torr"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b9a26b" />
            <stop offset="100%" stopColor="#d3bd85" />
          </linearGradient>
        </KlimaDefs>
        <Kart />
        <g opacity={op(s.fjell)}>
          <Fjellkjede x={514} fra={230} til={520} />
        </g>
        {RETT_A.concat(RETT_B).map((p, i) => (
          <Pil key={"r" + i} pts={p} farge={NYTRAL} w={3.5} dash="8 7" opacity={s.rett} />
        ))}
        {BANER_A.map((b, i) => (
          <g key={"a" + i}>
            <Pil pts={del(b, s.lang)} farge={NYTRAL} w={5} opacity={s.boy * (1 - s.kol)} />
            <Pil pts={del(b, s.lang)} farge={TORR} w={5} opacity={s.boy * s.kol} />
          </g>
        ))}
        {BANER_B.map((b, i) => (
          <g key={"b" + i}>
            <Pil pts={del(b, s.lang)} farge={NYTRAL} w={5} opacity={s.boy * (1 - s.kol)} />
            <Pil pts={del(b, s.lang)} farge={FUKT} w={5} opacity={s.boy * s.kol} />
          </g>
        ))}
        {BANER_A.map((b, i) => (
          <Strom key={"sa" + i} pts={b} farge={TORR} fase={(f + i * 0.13) % 1} antall={3} r={3.5} opacity={s.kol > 0.99 ? 0.9 : 0} />
        ))}
        {BANER_B.map((b, i) => (
          <Strom key={"sb" + i} pts={b} farge={FUKT} fase={(f + i * 0.13) % 1} antall={3} r={3.5} opacity={s.kol > 0.99 ? 0.9 : 0} />
        ))}
        <Pil pts={ROT_A} farge={ROT} w={3.5} opacity={s.rot} />
        <Pil pts={ROT_B} farge={ROT} w={3.5} opacity={s.rot} />
        <Sol id={ID} x={196} y={96} r={20} opacity={s.sol} />
        <Sky id={ID} x={534} y={360} s={0.5} opacity={Math.max(0.001, s.sky)} regn={s.sky} fase={sek} mork={0.7} />
        <Sky id={ID} x={534} y={432} s={0.5} opacity={Math.max(0.001, s.sky)} regn={s.sky} fase={sek + 0.4} mork={0.7} />
      </>
    );
  },
};

export const KlimaVindkystKartFigur = lagFigur(def);
