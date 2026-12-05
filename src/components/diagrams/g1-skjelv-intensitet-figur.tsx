/**
 * Geofag 1, «Jordskjelv og jordas indre»: magnitude og intensitet.
 *
 * Til høyre: energien for magnitude 5, 6 og 7 som kvadrater der arealet er proporsjonalt med energien
 * (ca. 32 ganger så mye energi per trinn, USGS u.å.-c). Til venstre: et kart med soner for intensitet etter
 * EMS-98 (Grünthal, 1998). Intensiteten avtar utover fra episenteret, men sonene buer seg ut over et basseng
 * med bløte masser, der rystelsene forsterkes. Til slutt: intensitetskart lages fra meldinger om hva folk
 * merket, og slik kan også historiske skjelv anslås. Kartet er konstruert og ikke en bestemt hendelse.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { Stjerne } from "./indre-kit";
import { GK } from "./g1-fare-kit";

const ID = "g1in";
const E: P = [240, 290];
const SONER = [
  { navn: "VIII", r: 46, farge: "#b91c1c", tekst: "store skader" },
  { navn: "VII", r: 92, farge: "#ea580c", tekst: "skader" },
  { navn: "VI", r: 148, farge: "#f97316", tekst: "lette skader" },
  { navn: "V", r: 212, farge: "#fbbf24", tekst: "sterkt merket" },
  { navn: "IV", r: 282, farge: "#fde68a", tekst: "merket av mange" },
];
const BASSENG: P = [452, 300];

type S = { mag: number; soner: number; grunn: number; obs: number };

function sone(r: number, grunn: number): P[] {
  const pts: P[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const c = Math.max(0, Math.cos(a));
    const f = 1 + 0.42 * grunn * c * c * Math.min(1, r / 120);
    pts.push([r1(E[0] + Math.cos(a) * r * f), r1(E[1] + Math.sin(a) * r * f * 0.92)]);
  }
  return pts;
}

/** Konstruerte meldinger (punkter) med intensitet som avtar utover og øker over bassenget. */
const OBS: { p: P; i: number }[] = (() => {
  const ut: { p: P; i: number }[] = [];
  let k = 7;
  const rnd = () => {
    k = (k * 9301 + 49297) % 233280;
    return k / 233280;
  };
  for (let n = 0; n < 70; n++) {
    const a = rnd() * Math.PI * 2;
    const r = 20 + rnd() * 270;
    const p: P = [r1(E[0] + Math.cos(a) * r), r1(E[1] + Math.sin(a) * r * 0.92)];
    if (p[0] < 24 || p[0] > 586 || p[1] < 24 || p[1] > 516) continue;
    const c = Math.max(0, Math.cos(a));
    const eff = r / (1 + 0.42 * c * c * Math.min(1, r / 120));
    const i = eff < 46 ? 0 : eff < 92 ? 1 : eff < 148 ? 2 : eff < 212 ? 3 : 4;
    ut.push({ p, i });
  }
  return ut;
})();

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: GK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const MAG = [
  L("M 5", 652, 470, { color: GK.tekst, size: 13, badge: [652, 470] }),
  L("M 6", 700, 470, { color: GK.tekst, size: 13, badge: [700, 470] }),
  L("M 7: ca. 1000 ganger energien til M 5", 820, 238, { color: GK.skjelv, size: 13, badge: [820, 238] }),
];
const EPIL = L("episenter", E[0], E[1] + 34, { color: GK.skjelv, size: 13, at: E, badge: [E[0] + 22, E[1] + 22] });
const sonLab = (grunn: number) =>
  SONER.map((z, i) => {
    const r = z.r - (i === 0 ? z.r * 0.5 : (z.r - (SONER[i - 1]?.r ?? 0)) / 2);
    // annenhver sone merkes nord og sør for episenteret, så merkene ikke kolliderer på smal skjerm
    const nord = i % 2 === 0;
    const y = r1(nord ? E[1] - r * 0.92 + 5 : E[1] + r * 0.92 + 5);
    return L(z.navn, E[0], y, { color: i < 2 ? "#fff7ed" : "#1c1917", halo: i < 2 ? "#450a0a" : "#fef3c7", weight: 800, size: 14, badge: [E[0] - 14 * (grunn > 0.5 ? 1 : 0), y - 5] });
  });

const etiketter: Lab[][] = [
  [...MAG, EPIL, L("magnitude: ett tall for hele skjelvet", 300, 40, { color: GK.skjelv, weight: 800, badge: [110, 40] }), L("ett trinn opp: ca. 32 ganger så mye energi", 790, 40, { color: "#fde68a", size: 13, badge: [790, 40] })],
  [...MAG, EPIL, ...sonLab(0), L("intensitet: hvordan skjelvet merkes på hvert sted", 300, 40, { color: "#fdba74", weight: 800, badge: [110, 40] })],
  [...MAG, EPIL, ...sonLab(1), L("bløte masser: sonene buer seg utover", 470, 470, { color: GK.blottLys, weight: 800, at: [BASSENG[0] + 40, BASSENG[1] + 70], badge: [470, 470] }), L("fast fjell", 90, 470, { color: GK.fjellLys, size: 13, at: [90, 440], badge: [90, 470] })],
  [...MAG, EPIL, ...sonLab(1), L("meldinger fra folk som merket skjelvet", 300, 40, { color: GK.tekst, weight: 800, at: [OBS[3].p[0], OBS[3].p[1]], badge: [110, 40] }), L("slik anslås også historiske skjelv", 470, 470, { color: "#fde68a", size: 13, badge: [470, 470] })],
];

const def: Def<S> = {
  id: "g1-skjelv-intensitet",
  tekst: {
    heading: "Magnitude og intensitet",
    title:
      "Til høyre tre kvadrater for magnitude 5, 6 og 7, der arealet viser energien. Hvert trinn opp gir ca. 32 ganger så mye energi, så kvadratet for magnitude 7 er ca. tusen ganger så stort som for magnitude 5. Til venstre et kart med episenteret. Først vises bare episenteret og magnituden. Så kommer soner for intensitet med romertall fra VIII nær episenteret til IV lengst ute. Deretter vises et basseng med bløte masser øst for episenteret, og sonene buer seg ut over bassenget fordi rystelsene forsterkes der. Til slutt vises prikker for meldinger fra folk som merket skjelvet.",
    caption: "",
  },
  faser: ["Magnitude", "Intensitet", "Grunnen", "Meldinger"],
  status: [
    "1. Magnituden er ett tall for hele skjelvet og beskriver energien som ble frigjort i bruddet. Skalaen er logaritmisk: Ett trinn opp gir ca. 32 ganger så mye energi, og to trinn ca. 1000 ganger.",
    "2. Intensiteten beskriver hvordan skjelvet merkes på ett bestemt sted. Den skrives med romertall etter EMS-98, fra I (ikke merket) til XII. Den er høyest nær episenteret og avtar utover.",
    "3. På bløte masser, som leire, sand og fyllmasser, blir rystelsene forsterket. Derfor buer sonene seg ut over bassenget, og intensiteten kan være høyere der enn på fast fjell like nær episenteret.",
    "4. Intensitetskart lages ut fra hva folk merket og hvilke skader som oppstod. Slik kan seismologene også anslå magnituden til historiske skjelv fra tiden før seismografene, som skjelvet på Helgeland i 1819.",
  ],
  bilder: [
    { mag: 0, soner: 0, grunn: 0, obs: 0 },
    { mag: 1, soner: 0, grunn: 0, obs: 0 },
    { mag: 1, soner: 1, grunn: 0, obs: 0 },
    { mag: 1, soner: 1, grunn: 1, obs: 0 },
    { mag: 1, soner: 1, grunn: 1, obs: 1 },
  ],
  etiketter,
  keys: [
    { text: "intensitet VIII–IV (EMS-98)", color: "#ea580c", kind: "fill" },
    { text: "bløte masser", color: GK.blott, kind: "fill" },
    { text: "episenter", color: GK.skjelv, kind: "fill" },
    { text: "energi (areal) for magnitude 5, 6 og 7", color: GK.skjelv, kind: "dash" },
  ],
  notes: ["Konstruert kart, ikke en bestemt hendelse", "Kvadratene har areal i riktig forhold"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const g = s.grunn;
    // kvadrater: side ∝ √energi, faktor √32 ≈ 5,66 per trinn
    const sider = [6, 6 * Math.sqrt(32), 6 * 32];
    const bunn = 450;
    const xs = [646, 672, 724];
    return (
      <>
        <defs>
          <clipPath id={`${ID}-kart`}>
            <rect x={14} y={14} width={586} height={512} rx={10} />
          </clipPath>
          <pattern id={`${ID}-blott`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="10" height="10" fill={GK.blott} />
            <line x1="0" y1="0" x2="0" y2="10" stroke={GK.blottLys} strokeWidth="3" />
          </pattern>
        </defs>
        <rect x={0} y={0} width={960} height={540} fill="#0f1c29" data-nocheck="" />
        <g clipPath={`url(#${ID}-kart)`}>
          <rect x={14} y={14} width={586} height={512} fill={GK.fjell} data-nocheck="" />
          <ellipse cx={BASSENG[0]} cy={BASSENG[1]} rx={150} ry={118} fill={`url(#${ID}-blott)`} opacity={op(0.15 + 0.85 * g)} />
          <g opacity={op(s.soner * 0.78)}>
            {[...SONER].reverse().map((z) => (
              <path key={z.navn} d={`${linjeD(sone(z.r, g))} Z`} fill={z.farge} stroke="#1c1917" strokeWidth={1.2} />
            ))}
          </g>
          <g opacity={op(s.obs)}>
            {OBS.map((o, i) => (
              <circle key={i} cx={o.p[0]} cy={o.p[1]} r={5} fill={SONER[o.i].farge} stroke="#0f172a" strokeWidth={1.6} />
            ))}
          </g>
        </g>
        <rect x={14} y={14} width={586} height={512} rx={10} fill="none" stroke="#64748b" strokeWidth={1.5} />
        <Stjerne x={E[0]} y={E[1]} r={14} fase={(sek * 0.6) % 1} />
        {/* energikvadrater */}
        <g opacity={op(0.35 + 0.65 * s.mag)}>
          {sider.map((w, i) => (
            <rect key={i} x={xs[i]} y={r1(bunn - w)} width={r1(w)} height={r1(w)} fill={GK.skjelv} fillOpacity={0.25 + i * 0.1} stroke={GK.skjelv} strokeWidth={2} />
          ))}
          <line x1={630} y1={bunn} x2={940} y2={bunn} stroke="#94a3b8" strokeWidth={1.5} />
        </g>
      </>
    );
  },
};

export const G1SkjelvIntensitetFigur = lagFigur(def);
