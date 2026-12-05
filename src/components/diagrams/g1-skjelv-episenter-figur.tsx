/**
 * Geofag 1, «Jordskjelv og jordas indre»: slik finner vi episenteret med tre stasjoner (triangulering).
 *
 * Kart med tre seismografer (A, B og C) og seismogrammene deres. S–P-tiden leses av på hvert seismogram og
 * gjøres om til avstand med tommelfingerregelen i kapitlet (ca. 8 km per sekund S–P-tid for skjelv i
 * nærheten). Hver avstand gir en sirkel rundt stasjonen, og episenteret ligger der de tre sirklene krysser.
 * Avstandene er et konstruert regneeksempel. P-bølgen er tegnet med ca. 6 km/s (USGS, u.å.-a).
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op, type P } from "./klima-modell-geo";
import { Stjerne } from "./indre-kit";
import { GK, Spor, Stasjon, sus } from "./g1-fare-kit";

const ID = "g1ep";
const PX_KM = 1.1;
const E: P = [250, 290];
const MAKS_S = 60;
const ST = [
  { navn: "A", sp: 10, vinkel: 200 },
  { navn: "B", sp: 17, vinkel: -40 },
  { navn: "C", sp: 24, vinkel: 98 },
].map((st) => {
  const km = st.sp * 8;
  const r = km * PX_KM;
  const a = (st.vinkel * Math.PI) / 180;
  const pos: P = [r1(E[0] + Math.cos(a) * r), r1(E[1] + Math.sin(a) * r)];
  return { ...st, km, r, pos, tp: km / 6 };
});
const GX = 520;
const GW = 420;
const GY = [52, 196, 340];
const GH = 96;
const tx = (sek: number) => r1(GX + 10 + (sek / MAKS_S) * (GW - 20));

type S = { bolge: number; gram: number; sp: number; a: number; bc: number; epi: number };

function amp(tp: number, ts: number) {
  return (t: number) => {
    const sek = t * MAKS_S;
    let a = 0.8 * sus(t, 1.7);
    if (sek > tp) a += 9 * Math.exp(-(sek - tp) * 0.5) * Math.sin(sek * 9) + 2 * Math.sin(sek * 7);
    if (sek > ts) a += 22 * Math.exp(-(sek - ts) * 0.25) * Math.sin(sek * 5.2);
    return Math.max(-GH / 2 + 6, Math.min(GH / 2 - 6, a));
  };
}
const AMP = ST.map((st) => amp(st.tp, st.tp + st.sp));

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: GK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const stLab = ST.map((st, i) => L(`stasjon ${st.navn}`, st.pos[0] + (i === 1 ? 0 : 0), st.pos[1] - 22, { color: "#e2e8f0", size: 13, badge: [st.pos[0] + 18, st.pos[1] - 18] }));
const gramLab = ST.map((st, i) => L(`seismogram ${st.navn}`, GX + 12, GY[i] - 10, { color: GK.dempet, size: 13, anchor: "start", badge: [GX + 6, GY[i] - 10] }));
const spLab = ST.map((st, i) => L(`S–P = ${st.sp} s`, tx(st.tp + st.sp / 2), GY[i] + GH + 18, { color: "#fde68a", weight: 800, size: 13, at: [tx(st.tp + st.sp / 2), GY[i] + GH - 6], badge: [tx(st.tp + st.sp / 2), GY[i] + GH + 18] }));
const kmLab = ST.map((st) => `${st.sp} s · 8 km/s ≈ ${st.km} km`);

const SIRKEL = ["#67e8f9", "#f8fafc", "#bef264"];
const ALAB = L(`A: ${kmLab[0]}`, 130, 446, { color: SIRKEL[0], weight: 800, at: [r1(ST[0].pos[0] - ST[0].r * 0.7), r1(ST[0].pos[1] + ST[0].r * 0.7)], badge: [70, 446] });
const SKALA = L("50 km", 390, 486, { color: "#f8fafc", size: 13, badge: [420, 486] });

const etiketter: Lab[][] = [
  [...stLab, ...gramLab, L("P-bølgen kommer først", tx(ST[0].tp) + 70, GY[0] + 20, { color: GK.pbolge, size: 13, at: [tx(ST[0].tp), GY[0] + 30], badge: [tx(ST[0].tp) - 14, GY[0] + 16], anchor: "start" })],
  [...stLab, ...gramLab, ...spLab],
  [...stLab, ...gramLab, ...spLab, ALAB, SKALA],
  [...stLab, ...gramLab, ...spLab, ALAB, SKALA, L(`B: ${kmLab[1]}`, 360, 34, { color: SIRKEL[1], weight: 800, badge: [300, 34] }), L(`C: ${kmLab[2]}`, 130, 510, { color: SIRKEL[2], weight: 800, badge: [70, 510] })],
  [...stLab, ...gramLab, ...spLab, SKALA, L("episenteret: der sirklene krysser", 250, 380, { color: GK.skjelv, weight: 800, at: E, badge: [E[0] + 30, E[1] + 26] })],
];

const def: Def<S> = {
  id: "g1-skjelv-episenter",
  tekst: {
    heading: "Slik finner vi episenteret",
    title:
      "Til venstre et kart med tre seismografstasjoner, A, B og C. Til høyre seismogrammene fra de tre stasjonene. Først når bølgene stasjonene, og P-bølgen kommer først på hvert seismogram. Så leses tiden mellom P og S av: 10 sekunder ved A, 17 ved B og 24 ved C. Tiden gjøres om til avstand med ca. 8 km per sekund: 80, 136 og 192 km. Rundt hver stasjon tegnes en sirkel med denne avstanden. Der de tre sirklene krysser hverandre, ligger episenteret.",
    caption: "",
  },
  faser: ["Bølgene når fram", "Les av S–P", "Avstand fra A", "Tre sirkler", "Episenteret"],
  status: [
    "1. Bølgene sprer seg ut fra skjelvet. Stasjonen nærmest skjelvet får bølgene først. På hvert seismogram kommer P-bølgen først, fordi den er raskest.",
    "2. Tiden mellom P og S kaller vi S–P-tiden. Jo lenger unna stasjonen er, desto lenger blir S–P-tiden. Her er den 10, 17 og 24 sekunder.",
    "3. For skjelv i nærheten tilsvarer hvert sekund S–P-tid ca. 8 km. Ved A er avstanden ca. 80 km. Én stasjon gir bare avstanden, så skjelvet kan ligge hvor som helst på sirkelen.",
    "4. B og C gir to sirkler til, med radius 136 og 192 km. To sirkler krysser i to punkter. Den tredje sirkelen avgjør hvilket av dem som er riktig.",
    "5. Episenteret ligger der alle tre sirklene krysser. Dette kalles triangulering. I dag regner datamaskiner ut episenter og dybde fra hundrevis av stasjoner i løpet av noen minutter.",
  ],
  bilder: [
    { bolge: 0, gram: 0, sp: 0, a: 0, bc: 0, epi: 0 },
    { bolge: 1, gram: 1, sp: 0, a: 0, bc: 0, epi: 0 },
    { bolge: 0.4, gram: 1, sp: 1, a: 0, bc: 0, epi: 0 },
    { bolge: 0, gram: 1, sp: 1, a: 1, bc: 0, epi: 0 },
    { bolge: 0, gram: 1, sp: 1, a: 1, bc: 1, epi: 0 },
    { bolge: 0, gram: 1, sp: 1, a: 1, bc: 1, epi: 1 },
  ],
  etiketter,
  keys: [
    { text: "P-bølge kommer", color: "#b45309", kind: "dash" },
    { text: "S-bølge kommer", color: "#7e22ce", kind: "dash" },
    { text: "S–P-tid", color: "#fde68a", kind: "fill" },
    { text: "seismografstasjon", color: "#e2e8f0", kind: "fill" },
    { text: "avstandssirkel", color: "#67e8f9", kind: "dash" },
    { text: "episenter", color: GK.skjelv, kind: "fill" },
  ],
  notes: ["Konstruert regneeksempel", "Kartet er i målestokk, seismogrammene er skjematiske"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const farger = SIRKEL;
    const vis = [s.a, s.bc, s.bc];
    return (
      <>
        <defs>
          <clipPath id={`${ID}-kart`}>
            <rect x={14} y={14} width={480} height={512} rx={10} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={960} height={540} fill="#0f1c29" data-nocheck="" />
        {/* kartet */}
        <g clipPath={`url(#${ID}-kart)`}>
          <rect x={14} y={14} width={480} height={512} fill="#3e5a3c" data-nocheck="" />
          <path d="M14 14 L170 14 Q 120 60 90 120 Q 60 170 14 190 Z" fill="#1f4f77" data-nocheck="" />
          <path d="M494 330 Q 440 360 430 430 Q 420 490 470 526 L494 526 Z" fill="#1f4f77" data-nocheck="" />
          {/* bølgefronter */}
          <g opacity={op(s.bolge)}>
            {[0, 0.33, 0.66].map((o) => {
              const t = (sek * 0.35 + o) % 1;
              return <circle key={o} cx={E[0]} cy={E[1]} r={r1(10 + t * 300)} fill="none" stroke={GK.skjelv} strokeWidth={2.5} opacity={op(0.9 - t * 0.9)} />;
            })}
          </g>
          {/* avstandssirkler */}
          {ST.map((st, i) => (
            <g key={st.navn} opacity={op(vis[i])}>
              <circle cx={st.pos[0]} cy={st.pos[1]} r={r1(st.r)} fill={farger[i]} fillOpacity={0.07} stroke={farger[i]} strokeWidth={3} strokeDasharray="10 6" />
              <line x1={st.pos[0]} y1={st.pos[1]} x2={r1(st.pos[0] - st.r * 0.7)} y2={r1(st.pos[1] + st.r * 0.7)} stroke={farger[i]} strokeWidth={2} opacity={i === 0 ? 1 : 0} />
            </g>
          ))}
        </g>
        <rect x={14} y={14} width={480} height={512} rx={10} fill="none" stroke="#64748b" strokeWidth={1.5} />
        {/* målestokk */}
        <g>
          <line x1={360} y1={500} x2={r1(360 + 50 * PX_KM)} y2={500} stroke="#f8fafc" strokeWidth={3} />
          <line x1={360} y1={494} x2={360} y2={506} stroke="#f8fafc" strokeWidth={2} />
          <line x1={r1(360 + 50 * PX_KM)} y1={494} x2={r1(360 + 50 * PX_KM)} y2={506} stroke="#f8fafc" strokeWidth={2} />
        </g>
        {ST.map((st) => (
          <Stasjon key={st.navn} x={st.pos[0]} y={st.pos[1]} />
        ))}
        <g opacity={op(s.epi)}>
          <Stjerne x={E[0]} y={E[1]} r={15} fase={(sek * 0.6) % 1} />
        </g>
        {/* seismogrammene */}
        {ST.map((st, i) => (
          <g key={st.navn}>
            <Spor x={GX} y={GY[i]} w={GW} h={GH} amp={AMP[i]} slutt={s.gram} />
            <g opacity={op(s.gram)}>
              <line x1={tx(st.tp)} y1={GY[i] + 6} x2={tx(st.tp)} y2={GY[i] + GH - 6} stroke="#b45309" strokeWidth={2} strokeDasharray="4 3" />
              <line x1={tx(st.tp + st.sp)} y1={GY[i] + 6} x2={tx(st.tp + st.sp)} y2={GY[i] + GH - 6} stroke="#7e22ce" strokeWidth={2} strokeDasharray="4 3" />
            </g>
            <g opacity={op(s.sp)}>
              <rect x={tx(st.tp)} y={GY[i] + GH - 12} width={r1(tx(st.tp + st.sp) - tx(st.tp))} height={8} rx={3} fill="#fde68a" stroke="#78350f" strokeWidth={1} />
            </g>
          </g>
        ))}
      </>
    );
  },
};

export const G1SkjelvEpisenterFigur = lagFigur(def);
