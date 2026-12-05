/**
 * Geofag 1, «Vulkaner»: overvåking og varsling, fra rolig vulkan til utbrudd, med fargekoden for luftfart.
 *
 * Tverrsnitt av en vulkan med magmakammer og instrumenter: seismografer, GNSS på flankene, radar fra satellitt
 * (InSAR), gassmåler og varmekamera. Til høyre fire måleserier som endrer seg etter hvert. Fargekodene grønn, gul,
 * oransje og rød følger definisjonene til USGS (u.å.-g), som ICAO anbefaler for observatoriene. Signalene følger
 * kapitlet (Sigurdsson mfl., 2015). Konstruert forløp, ikke en bestemt vulkan; ikke alle utbrudd varsles slik.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { Stjerne } from "./indre-kit";
import { GK, Stasjon, sus } from "./g1-fare-kit";

const ID = "g1vv";
const TOPP: P = [270, 150];
const BAKKE = 300;
const KAMMER: P = [270, 452];
const PX = 600;
const PW = 340;
const PY = [118, 222, 326, 430];
const PH = 78;

type S = { tid: number; heving: number; gang: number; gass: number; utbrudd: number; kode: number };

const KODER = [
  { navn: "GRØNN", farge: GK.kodeGronn },
  { navn: "GUL", farge: GK.kodeGul },
  { navn: "ORANSJE", farge: GK.kodeOransje },
  { navn: "RØD", farge: GK.kodeRod },
];

/** Måleseriene, t = 0–1 langs tidsaksen. Verdiene er bare relative. */
const SERIER: { navn: string; farge: string; f: (t: number) => number }[] = [
  { navn: "små jordskjelv per dag", farge: GK.skjelv, f: (t) => 0.08 + 0.05 * Math.abs(sus(t, 2)) + (t > 0.42 ? Math.min(0.85, (t - 0.42) * 2.6) * (0.75 + 0.25 * Math.abs(sus(t, 3))) : 0) },
  { navn: "bakkeheving (GNSS og InSAR)", farge: GK.gnss, f: (t) => 0.06 + (t > 0.2 ? Math.min(0.85, (t - 0.2) * 1.3) : 0) },
  { navn: "SO₂-utslipp", farge: GK.gass, f: (t) => 0.08 + 0.03 * sus(t, 1.5) + (t > 0.58 ? Math.min(0.82, (t - 0.58) * 2.4) : 0) },
  { navn: "varme i krateret", farge: GK.magma, f: (t) => 0.1 + 0.02 * sus(t, 1.1) + (t > 0.62 ? Math.min(0.8, (t - 0.62) * 2.4) : 0) },
];

function profil(x: number, heving: number) {
  const d = Math.abs(x - TOPP[0]);
  const kjegle = d > 230 ? BAKKE : TOPP[1] + (BAKKE - TOPP[1]) * Math.pow(d / 230, 0.8);
  return kjegle - heving * 16 * Math.exp(-((x - TOPP[0]) ** 2) / (2 * 120 * 120));
}

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: GK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const kodeLab = (i: number) => L(`fargekode for luftfart: ${KODER[i].navn}`, PX + PW / 2, 40, { color: KODER[i].farge, weight: 800, badge: [PX + 20, 40] });
const serieLab = SERIER.map((sr, i) => L(sr.navn, PX + 8, PY[i] - 8, { color: sr.farge, size: 13, anchor: "start", badge: [PX + 2, PY[i] - 8] }));
const KAM = L("magmakammer", 120, 500, { color: GK.magmaLys, size: 13, at: [KAMMER[0] - 60, KAMMER[1]], badge: [110, 500] });

const etiketter: Lab[][] = [
  [kodeLab(0), ...serieLab, KAM, L("rolig: målingene ligger på bakgrunnsnivå", 280, 40, { color: GK.tekst, size: 13, badge: [200, 40] })],
  [kodeLab(1), ...serieLab, KAM, L("magma fyller kammeret, bakken hever seg", 280, 40, { color: GK.gnss, weight: 800, at: [380, profil(380, 1) - 12], badge: [200, 40] }), L("InSAR fra satellitt", 90, 80, { color: "#93c5fd", size: 13, at: [80, 104], badge: [60, 80] })],
  [kodeLab(2), ...serieLab, KAM, L("jordskjelvsverm: magmaen bryter seg oppover", 280, 40, { color: GK.skjelv, weight: 800, at: [TOPP[0] + 10, 360], badge: [200, 40] }), L("seismograf", 470, 270, { color: "#e2e8f0", size: 13, at: [470, profil(470, 1) - 14], badge: [500, 260] })],
  [kodeLab(2), ...serieLab, KAM, L("mer SO₂ og varme: magmaen er nær overflaten", 280, 40, { color: GK.gass, weight: 800, at: [TOPP[0] + 30, TOPP[1] - 40], badge: [200, 40] })],
  [kodeLab(3), ...serieLab, L("utbrudd med aske: varsel til flytrafikken (VONA)", 280, 40, { color: GK.kodeRod, weight: 800, at: [TOPP[0] + 60, 90], badge: [200, 40] })],
];

const def: Def<S> = {
  id: "g1-vulkan-varsling",
  tekst: {
    heading: "Fra uro til utbrudd: overvåking og fargekoder",
    title:
      "Til venstre et tverrsnitt av en vulkan med magmakammer, seismografer, grønne GNSS-mottakere, en satellitt, en gassmåler og et varmekamera. Til høyre fire måleserier: små jordskjelv, bakkeheving, SO₂-utslipp og varme. Øverst står fargekoden for luftfart. Først er alt rolig og koden er grønn. Så fyller magma kammeret, bakken hever seg, og koden blir gul. Deretter bryter magmaen seg oppover med en sverm av små jordskjelv, og koden blir oransje. Så øker gassutslippet og varmen. Til slutt kommer et utbrudd med aske, koden blir rød, og flytrafikken varsles.",
    caption: "",
  },
  faser: ["Grønn", "Gul", "Oransje: skjelv", "Oransje: gass", "Rød"],
  status: [
    "1. Grønn: Vulkanen er i sin vanlige, rolige tilstand. Instrumentene måler hele tiden, så observatoriet vet hva som er normalt for akkurat denne vulkanen.",
    "2. Gul: Uro over bakgrunnsnivået. Når magmakammeret fylles, hever bakken seg. GNSS-mottakere på flankene beveger seg utover og oppover, og radar fra satellitt (InSAR) kan måle at bakken hever seg noen få centimeter.",
    "3. Oransje: Økende uro, og et utbrudd er mer sannsynlig, men tidspunktet er usikkert. Magma som bryter seg oppover, gir mange små jordskjelv som blir grunnere. Magma og gass i sprekker kan gi harmonisk tremor.",
    "4. Når magmaen nærmer seg overflaten, slipper den ut mer gass, og målingene av SO₂ og CO₂ stiger. Varmekameraer og satellitter ser at krateret blir varmere.",
    "5. Rød: Et utbrudd med mye aske er nært forestående eller i gang. Observatoriet sender et varsel til luftfarten (VONA), og flyruter legges om. Ikke alle vulkaner gir like tydelige signaler, og noen utbrudd kommer med kort varsel.",
  ],
  bilder: [
    { tid: 0.1, heving: 0, gang: 0, gass: 0, utbrudd: 0, kode: 0 },
    { tid: 0.24, heving: 0, gang: 0, gass: 0, utbrudd: 0, kode: 0 },
    { tid: 0.42, heving: 1, gang: 0, gass: 0, utbrudd: 0, kode: 1 },
    { tid: 0.6, heving: 1, gang: 1, gass: 0, utbrudd: 0, kode: 2 },
    { tid: 0.8, heving: 1, gang: 1, gass: 1, utbrudd: 0, kode: 2 },
    { tid: 1, heving: 1, gang: 1, gass: 1, utbrudd: 1, kode: 3 },
  ],
  etiketter,
  keys: [
    { text: "magma", color: GK.magma, kind: "fill" },
    { text: "jordskjelv", color: GK.skjelv, kind: "fill" },
    { text: "GNSS og bakkeheving", color: GK.gnss, kind: "fill" },
    { text: "gass (SO₂)", color: GK.gass, kind: "fill" },
  ],
  notes: ["Konstruert forløp, ikke en bestemt vulkan", "Måleseriene viser bare relative verdier"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const bakke: P[] = [];
    for (let x = 0; x <= 560; x += 8) bakke.push([x, r1(profil(x, s.heving))]);
    const gangTopp = KAMMER[1] - (KAMMER[1] - (TOPP[1] + 30)) * Math.min(1, s.gang * 0.75 + s.utbrudd * 0.25);
    const kode = KODER[Math.round(Math.max(0, Math.min(3, s.kode)))];
    const skjelv: P[] = [[262, 420], [282, 400], [268, 380], [276, 352], [264, 330], [280, 300], [270, 270], [274, 240]];
    return (
      <>
        <defs>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d3550" />
            <stop offset="100%" stopColor="#5f809b" />
          </linearGradient>
          <clipPath id={`${ID}-snitt`}>
            <rect x={0} y={0} width={570} height={540} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={960} height={540} fill="#0f1c29" data-nocheck="" />
        <g clipPath={`url(#${ID}-snitt)`}>
          <rect x={0} y={0} width={570} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
          <path d={`${linjeD(bakke)} L570 540 L0 540 Z`} fill="#6b5a4a" />
          <path d={linjeD(bakke)} stroke="#4d7c3a" strokeWidth={4} fill="none" />
          {/* magmakammer og gang */}
          <ellipse cx={KAMMER[0]} cy={KAMMER[1]} rx={r1(90 + 16 * s.heving)} ry={r1(34 + 8 * s.heving)} fill={GK.magma} stroke="#7c2d12" strokeWidth={2} />
          <path d={`M${KAMMER[0] - 7} ${KAMMER[1] - 30} L${KAMMER[0] - 5} ${r1(gangTopp)} L${KAMMER[0] + 5} ${r1(gangTopp)} L${KAMMER[0] + 7} ${KAMMER[1] - 30} Z`} fill={GK.magma} opacity={op(s.gang * 2)} />
          {/* InSAR-ringer */}
          <g opacity={op(s.heving * (1 - s.utbrudd))}>
            {[40, 80, 120].map((r) => (
              <ellipse key={r} cx={TOPP[0]} cy={r1(profil(TOPP[0] + r, s.heving) - 2)} rx={r} ry={8} fill="none" stroke="#93c5fd" strokeWidth={2.5} strokeDasharray="6 4" />
            ))}
            <Pil pts={[[80, 104], [200, 210]]} farge="#93c5fd" w={2.5} dash="5 4" />
          </g>
          {/* satellitt */}
          <g>
            <rect x={60} y={86} width={30} height={16} rx={2} fill="#cbd5e1" stroke="#1e293b" strokeWidth={1.4} />
            <rect x={32} y={90} width={24} height={8} fill="#3b82f6" stroke="#1e293b" strokeWidth={1} />
            <rect x={94} y={90} width={24} height={8} fill="#3b82f6" stroke="#1e293b" strokeWidth={1} />
          </g>
          {/* GNSS på flankene */}
          {[150, 390].map((x) => {
            const y = profil(x, s.heving);
            const ut = x < TOPP[0] ? -1 : 1;
            return (
              <g key={x}>
                <Pil pts={[[x, y - 8], [r1(x + ut * 34 * s.heving), r1(y - 8 - 22 * s.heving)]]} farge={GK.gnss} w={3.5} opacity={op(s.heving * 2)} />
                <rect x={x - 7} y={r1(y - 14)} width={14} height={14} rx={2} fill={GK.gnss} stroke="#052e22" strokeWidth={1.4} />
              </g>
            );
          })}
          {/* seismografer */}
          <Stasjon x={470} y={r1(profil(470, s.heving) - 8)} farge={s.gang > 0.3 ? GK.skjelv : "#e2e8f0"} />
          <Stasjon x={80} y={r1(profil(80, s.heving) - 8)} farge={s.gang > 0.3 ? GK.skjelv : "#e2e8f0"} />
          {/* jordskjelvsverm som blir grunnere */}
          <g opacity={op(s.gang * (1 - 0.6 * s.utbrudd))}>
            {skjelv.map((p, i) => (
              <Stjerne key={i} x={p[0]} y={p[1]} r={7} fase={(sek * 0.7 + i * 0.13) % 1} opacity={op(gangTopp < p[1] + 30 ? 1 : 0)} />
            ))}
          </g>
          {/* gass og varme */}
          <g opacity={op(s.gass * (1 - 0.5 * s.utbrudd))}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${TOPP[0] + 4} ${TOPP[1] - 4} q ${20 + i * 14} -${40 + Math.sin(sek * 1.4 + i) * 6} ${60 + i * 30} -${70 + i * 10}`} stroke={GK.gass} strokeWidth={8 - i * 2} fill="none" strokeLinecap="round" opacity={0.6} />
            ))}
            <ellipse cx={TOPP[0]} cy={TOPP[1] + 2} rx={18} ry={6} fill={GK.magmaLys} />
          </g>
          {/* gassmåler og varmekamera */}
          <rect x={430} y={r1(profil(430, s.heving) - 22)} width={18} height={12} rx={2} fill={GK.gass} stroke="#1e1b4b" strokeWidth={1.4} />
          <rect x={120} y={r1(profil(120, s.heving) - 22)} width={18} height={12} rx={2} fill={GK.magma} stroke="#431407" strokeWidth={1.4} />
          {/* utbrudd */}
          <g opacity={op(s.utbrudd)}>
            <path d={`M${TOPP[0] - 14} ${TOPP[1]} Q ${TOPP[0] - 30} ${TOPP[1] - 60} ${TOPP[0] - 10} ${TOPP[1] - 120} L${TOPP[0] + 50} ${TOPP[1] - 120} Q ${TOPP[0] + 40} ${TOPP[1] - 60} ${TOPP[0] + 14} ${TOPP[1]} Z`} fill="#6b7280" />
            <path d={`M${TOPP[0] - 40} ${TOPP[1] - 110} Q ${TOPP[0] + 80} ${TOPP[1] - 170} ${TOPP[0] + 290} ${TOPP[1] - 120} Q ${TOPP[0] + 160} ${TOPP[1] - 90} ${TOPP[0] - 40} ${TOPP[1] - 110} Z`} fill="#4b5563" />
            <Pil pts={[[470, 22], [400, 22], [360, 8]]} farge="#e2e8f0" w={3} dash="7 5" />
          </g>
        </g>
        {/* fargekode */}
        <rect x={PX} y={58} width={PW} height={22} rx={11} fill={kode.farge} stroke="#0b1620" strokeWidth={2} />
        {/* måleserier */}
        {SERIER.map((sr, i) => {
          const pts: P[] = [];
          const n = Math.round(80 * s.tid);
          for (let k = 0; k <= n; k++) {
            const t = k / 80;
            pts.push([r1(PX + 8 + t * (PW - 16)), r1(PY[i] + PH - 6 - sr.f(t) * (PH - 14))]);
          }
          return (
            <g key={sr.navn}>
              <rect x={PX} y={PY[i]} width={PW} height={PH} rx={8} fill="#132536" stroke="#334155" strokeWidth={1.4} />
              {pts.length > 1 ? <path d={linjeD(pts)} stroke={sr.farge} strokeWidth={2.6} fill="none" /> : null}
            </g>
          );
        })}
      </>
    );
  },
};

export const G1VulkanVarslingFigur = lagFigur(def);
