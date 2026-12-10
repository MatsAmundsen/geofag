/**
 * Figur 4.6 (geografi kap. 4, «Når den avbøyde vinden når land»): fra trykkforskjell til vind mot kysten.
 *
 * Et konstruert kart over to kontinenter med et hav mellom. Trykkbeltene ligger som i den forenklede modellen i
 * figur 4.4: lavtrykk ved ca. 60° og ved ekvator, høytrykk ved ca. 30° (Met Office, u.å.). Luft strømmer fra
 * høytrykk mot lavtrykk (stiplede piler), men jordrotasjonen avbøyer bevegelsen mot høyre på nordlig og mot venstre
 * på sørlig halvkule (UCAR, u.å.-b). Resultatet er passatvind med østlig komponent mot ekvator og vestavind mot
 * høyere breddegrader. Vestavinden treffer vestkysten av kontinentet i øst, og passaten treffer østkysten av
 * kontinentet i vest. Konstruert kart, ikke et bestemt sted, og vindbanene er kvalitative.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Pil, Sky, Strom } from "./klima-modell-kit";
import { K, bue, langsPkt, op, type P } from "./klima-modell-geo";

const ID = "kvk";

/** Breddegradene (y): 60° N, 30° N, ekvator, 30° S, 60° S. */
const Y = { n60: 70, n30: 170, ekv: 270, s30: 370, s60: 470 } as const;

const PASSAT = "#5eead4";
const VEST = "#7cc4ff";

/** Hver vindbane: en bue med avbøyning, og så rett fram mot kysten. */
const lag = (a: P, k: P, b: P, c: P): P[] => [...bue(a, k, b, 14), c];
const BANER = {
  nPassat: lag([430, 182], [430, 252], [350, 252], [252, 252]),
  sPassat: lag([430, 358], [430, 288], [350, 288], [252, 288]),
  nVest: lag([540, 158], [540, 90], [630, 90], [734, 90]),
  sVest: lag([540, 382], [540, 450], [630, 450], [734, 450]),
};
/** Retningen uten avbøyning: rett fra høytrykk mot lavtrykk. */
const RETT: P[][] = [
  [[430, 182], [430, 256]],
  [[430, 358], [430, 284]],
  [[540, 158], [540, 84]],
  [[540, 382], [540, 456]],
];

const lengde = (pts: P[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
/** Andel av hele banen som er selve avbøyningen (buen). */
const F_BUE = lengde(BANER.nPassat.slice(0, 15)) / lengde(BANER.nPassat);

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

const VENSTRE_LAND =
  "M0 0 L206 0 Q228 60 212 112 Q202 160 230 204 Q242 240 224 276 Q216 322 234 362 Q242 410 216 452 Q202 500 222 540 L0 540 Z";
const HOYRE_LAND =
  "M960 0 L764 0 Q744 70 758 122 Q772 172 746 216 Q738 262 752 302 Q762 352 744 396 Q732 440 750 482 Q760 522 746 540 L960 540 Z";

const Kart = memo(function Kart() {
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-hav)`} data-nocheck="" />
      {[Y.n60, Y.n30, Y.ekv, Y.s30, Y.s60].map((y) => (
        <line key={y} x1={0} y1={y} x2={960} y2={y} stroke="#e2e8f0" strokeOpacity={0.22} strokeDasharray="3 9" strokeWidth={1.4} data-nocheck="" />
      ))}
      {[Y.n60, Y.ekv, Y.s60].map((y) => (
        <rect key={y} x={252} y={y - 18} width={476} height={36} rx={18} fill="#3b82f6" opacity={0.2} data-nocheck="" />
      ))}
      {[Y.n30, Y.s30].map((y) => (
        <rect key={y} x={252} y={y - 18} width={476} height={36} rx={18} fill="#ff7a45" opacity={0.2} data-nocheck="" />
      ))}
      {[Y.n60, Y.ekv, Y.s60].map((y) => (
        <g key={y} data-nocheck="">
          <circle cx={490} cy={y} r={15} fill="#1e3a8a" stroke="#93c5fd" strokeWidth={2} />
          <text x={490} y={y + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="#e0f2fe">L</text>
        </g>
      ))}
      {[Y.n30, Y.s30].map((y) => (
        <g key={y} data-nocheck="">
          <circle cx={490} cy={y} r={15} fill="#9a3412" stroke="#fdba74" strokeWidth={2} />
          <text x={490} y={y + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="#ffedd5">H</text>
        </g>
      ))}
      <path d={VENSTRE_LAND} fill={`url(#${ID}-land)`} stroke="#0b141d" strokeOpacity={0.55} strokeWidth={2} data-nocheck="" />
      <path d={HOYRE_LAND} fill={`url(#${ID}-land)`} stroke="#0b141d" strokeOpacity={0.55} strokeWidth={2} data-nocheck="" />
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
        const dx = Math.sin(i * 1.7) * 8;
        return <polygon key={i} points={`${x + dx - 11},${y + 9} ${x + dx},${y - 10} ${x + dx + 11},${y + 9}`} fill="#cbd5c0" stroke="#2b3a2c" strokeOpacity={0.7} strokeWidth={1.2} />;
      })}
    </g>
  );
});

type S = { rett: number; boy: number; lang: number; kyst: number; fjell: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#10283a", ...extra });
const BREDDE = [
  L("60° N", 940, Y.n60 - 14, { anchor: "end", color: K.dempet, size: 12, weight: 600, narrowHide: true }),
  L("30° N", 940, Y.n30 - 14, { anchor: "end", color: K.dempet, size: 12, weight: 600, narrowHide: true }),
  L("ekvator", 940, Y.ekv - 14, { anchor: "end", color: K.dempet, size: 12, weight: 600, narrowHide: true }),
  L("30° S", 940, Y.s30 - 14, { anchor: "end", color: K.dempet, size: 12, weight: 600, narrowHide: true }),
  L("60° S", 940, Y.s60 - 14, { anchor: "end", color: K.dempet, size: 12, weight: 600, narrowHide: true }),
];

const etiketter: Lab[][] = [
  [
    ...BREDDE,
    L("lavtrykk ved polarfronten, stigende luft", 640, Y.n60 - 36, { color: "#93c5fd", size: 13, at: [505, Y.n60], badge: [600, Y.n60 - 36] }),
    L("høytrykk i subtropene, synkende luft", 640, Y.n30 + 36, { color: "#fdba74", size: 13, at: [505, Y.n30], badge: [600, Y.n30 + 36] }),
    L("lavtrykk ved ekvator, stigende luft", 640, Y.ekv + 38, { color: "#93c5fd", size: 13, at: [505, Y.ekv], badge: [600, Y.ekv + 38] }),
    L("uten rotasjon: rett fra høytrykk mot lavtrykk", 330, 128, { color: "#e2e8f0", size: 13, at: [430, 218], badge: [330, 128] }),
  ],
  [
    ...BREDDE,
    L("mot høyre på nordlig halvkule", 330, 128, { color: K.tekst, size: 13, at: [372, 252], badge: [330, 128] }),
    L("mot venstre på sørlig halvkule", 330, 412, { color: K.tekst, size: 13, at: [372, 288], badge: [330, 412] }),
    L("stiplet: retning uten avbøyning", 700, 232, { color: "#e2e8f0", size: 12, at: [542, 120], badge: [700, 232] }),
  ],
  [
    ...BREDDE,
    L("nordøstpassat", 336, 226, { color: PASSAT, size: 14, at: [300, 252], badge: [336, 226] }),
    L("sørøstpassat", 336, 316, { color: PASSAT, size: 14, at: [300, 288], badge: [336, 316] }),
    L("vestavind fra sørvest", 640, Y.n60 - 36, { color: VEST, size: 14, at: [640, 90], badge: [640, Y.n60 - 36] }),
    L("vestavind fra nordvest", 640, 486, { color: VEST, size: 14, at: [640, 450], badge: [640, 486] }),
  ],
  [
    ...BREDDE,
    L("østkysten tar imot passaten", 118, 214, { color: PASSAT, size: 13, at: [238, 252], badge: [118, 214] }),
    L("f.eks. Madagaskars østkyst", 118, 326, { color: PASSAT, size: 13, at: [238, 288], badge: [118, 326] }),
    L("vestkysten tar imot vestavinden", 850, Y.n60 + 62, { color: VEST, size: 13, at: [752, 90], badge: [850, Y.n60 + 62] }),
    L("f.eks. Vestlandet", 850, Y.n60 - 36, { color: VEST, size: 13, at: [752, 78], badge: [850, Y.n60 - 36] }),
    L("fjell fanger fuktig havluft, lesiden blir tørr", 480, 514, { color: "#fde68a", size: 13, at: [840, 330], badge: [480, 514] }),
  ],
];

const def: Def<S> = {
  id: "klima-vindkyst-kart",
  tekst: {
    heading: "Fra trykkforskjell til vind mot kysten",
    title:
      "Konstruert kart sett ovenfra med to kontinenter og et hav mellom. Høytrykk ligger ved omtrent 30 grader nord og sør, lavtrykk ved ekvator og ved omtrent 60 grader. Luft strømmer fra høytrykk mot lavtrykk. Jordrotasjonen avbøyer bevegelsen mot høyre på nordlig halvkule og mot venstre på sørlig. Det gir nordøstpassat og sørøstpassat mot ekvator og vestavind på høyere breddegrader. Passaten treffer østkysten av kontinentet i vest, og vestavinden treffer vestkysten av kontinentet i øst. Kvalitativt, ikke et bestemt sted.",
    caption: "",
  },
  faser: ["Trykkforskjell", "Avbøyning", "Vindretning", "Vinden møter land"],
  status: [
    "1. Høytrykk ved omtrent 30° og lavtrykk ved ekvator og ved omtrent 60° setter lufta i bevegelse. Uten jordrotasjon ville vinden gått rett fra høytrykk mot lavtrykk.",
    "2. Jordrotasjonen avbøyer lufta mot høyre på nordlig halvkule og mot venstre på sørlig, sett i bevegelsesretningen.",
    "3. Avbøyningen gir nordøstpassat og sørøstpassat mot ekvator og vestavind på midlere breddegrader. Vinden får navn etter retningen den kommer fra.",
    "4. Passaten treffer østkysten av kontinentet i vest, og vestavinden treffer vestkysten av kontinentet i øst. Begge kystene tar imot fuktig luft fra havet.",
  ],
  bilder: [
    { rett: 0, boy: 0, lang: 0, kyst: 0, fjell: 0 },
    { rett: 1, boy: 0, lang: 0, kyst: 0, fjell: 0 },
    { rett: 0.5, boy: 1, lang: F_BUE, kyst: 0, fjell: 0 },
    { rett: 0.3, boy: 1, lang: 1, kyst: 0, fjell: 0 },
    { rett: 0, boy: 1, lang: 1, kyst: 1, fjell: 1 },
  ],
  etiketter,
  keys: [
    { text: "uten avbøyning", color: "#e2e8f0", kind: "dash" },
    { text: "passat", color: PASSAT, kind: "line" },
    { text: "vestavind", color: VEST, kind: "line" },
  ],
  notes: ["Konstruert kart, ikke et bestemt havområde", "Kvalitativt: ingen vindstyrker eller trykktall"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.06) % 1;
    const alle = [
      { b: BANER.nPassat, c: PASSAT },
      { b: BANER.sPassat, c: PASSAT },
      { b: BANER.nVest, c: VEST },
      { b: BANER.sVest, c: VEST },
    ];
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-hav`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c5a7d" />
            <stop offset="100%" stopColor="#0d3350" />
          </linearGradient>
          <linearGradient id={`${ID}-land`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4b6b45" />
            <stop offset="50%" stopColor="#7d8a52" />
            <stop offset="100%" stopColor="#4d6b46" />
          </linearGradient>
        </KlimaDefs>
        <Kart />
        <g opacity={op(s.fjell * 0.4)} aria-hidden="true" data-nocheck="">
          <rect x={0} y={0} width={110} height={540} fill="#e8c36a" />
          <rect x={850} y={0} width={110} height={540} fill="#e8c36a" />
        </g>
        <g opacity={op(s.fjell)}>
          <Fjellkjede x={152} fra={30} til={510} />
          <Fjellkjede x={812} fra={30} til={510} />
        </g>
        {RETT.map((p, i) => (
          <Pil key={i} pts={p} farge="#e2e8f0" w={4} dash="9 8" opacity={s.rett} />
        ))}
        {alle.map(({ b, c }, i) => (
          <Pil key={i} pts={del(b, s.lang)} farge={c} w={6} opacity={s.boy} />
        ))}
        {alle.map(({ b, c }, i) => (
          <Strom key={i} pts={b} farge={c} fase={(f + i * 0.17) % 1} antall={5} r={4} opacity={s.lang > 0.99 ? 0.9 : 0} />
        ))}
        <Sky id={ID} x={200} y={238} s={0.5} opacity={Math.max(0.001, s.kyst)} regn={s.kyst} fase={sek} mork={0.7} />
        <Sky id={ID} x={200} y={308} s={0.5} opacity={Math.max(0.001, s.kyst)} regn={s.kyst} fase={sek + 0.4} mork={0.7} />
        <Sky id={ID} x={786} y={104} s={0.5} opacity={Math.max(0.001, s.kyst)} regn={s.kyst} fase={sek + 0.2} mork={0.7} />
        <Sky id={ID} x={786} y={436} s={0.5} opacity={Math.max(0.001, s.kyst)} regn={s.kyst} fase={sek + 0.6} mork={0.7} />
      </>
    );
  },
};

export const KlimaVindkystKartFigur = lagFigur(def);
