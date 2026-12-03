/**
 * Figur 5.4 (geografi kap. 5, «Skred i Norge»): der skredet løsner, går og stopper, og tre skredtyper.
 *
 * En fjellside sett forfra med et bekkeløp i midten. De tre første trinnene viser løsneområde, transportsone og
 * utløpsområde. De neste trinnene viser tre typer skred i den samme fjellsiden: steinsprang fra bergveggen, jordskred
 * på åpen, vannmettet skråning og flomskred som følger bekkeløpet og bygger en vifte (NVE, 2024b).
 * Konstruert terreng, ikke en bestemt fjellside eller en farevurdering.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Pil, Skog, Sky } from "./klima-modell-kit";
import { K, glatt, langsPkt, linjeD, op, ruProfil, type P } from "./klima-modell-geo";
import { Hus } from "./naturfare-kit";

const ID = "nfs";
const RYGG: P[] = ruProfil([[0, 175], [120, 112], [260, 74], [420, 52], [560, 62], [720, 94], [860, 132], [960, 162]], 9, 12, 9);
const BUNN = 432;
/** Bekkeløpet fra toppen og ned til viften. */
const BEKK: P[] = [[506, 70], [503, 130], [509, 190], [501, 250], [505, 310], [497, 370], [494, BUNN]];
const BEKK_D = glatt(BEKK);
/** Steinsprang: hopp nedover fra bergveggen til venstre. */
const STEIN: P[] = [[206, 150], [214, 178], [222, 196], [232, 192], [240, 214], [250, 250], [258, 262], [266, 258], [274, 290], [284, 336], [292, 352], [300, 348], [308, 380], [318, 426], [334, 440]];
/** Jordskred på åpen skråning til høyre. */
const JORD_TOPP = 236;
const JORD_BUNN = 446;

const Fjellside = memo(function Fjellside() {
  const flate = `${linjeD(RYGG)} L960 540 L0 540 Z`;
  return (
    <g aria-hidden="true">
      <path d={flate} fill={`url(#${ID}-fjell)`} />
      {/* bergvegg øverst (grå), vegetasjon lenger ned */}
      <path d={`${linjeD(RYGG)} L960 230 Q 700 200 480 214 T 0 236 Z`} fill="#6b7280" opacity={0.55} data-nocheck="" />
      {[[150, 120, 260, 175], [300, 90, 420, 150], [600, 100, 700, 160], [760, 140, 860, 190]].map(([x0, y0, x1, y1], i) => (
        <path key={i} d={`M${x0} ${y0} L${x1} ${y1}`} stroke="#3f4650" strokeWidth={2} opacity={0.6} data-nocheck="" />
      ))}
      <rect x={0} y={BUNN} width={960} height={540 - BUNN} fill="#6f8f4f" data-nocheck="" />
      <path d={`M0 ${BUNN} Q 480 ${BUNN - 14} 960 ${BUNN}`} fill="#5f7d44" data-nocheck="" />
      <path d={`M0 500 L960 488`} stroke="#9ca3af" strokeWidth={8} opacity={0.7} data-nocheck="" />
      <Skog pr={[[0, 300], [960, 300]]} fra={20} til={160} tett={18} seed={3} h={26} />
      <Skog pr={[[0, 330], [960, 330]]} fra={560} til={680} tett={18} seed={7} h={26} />
      <Skog pr={[[0, 400], [960, 400]]} fra={360} til={460} tett={16} seed={11} h={24} />
      <Skog pr={[[0, 380], [960, 380]]} fra={880} til={950} tett={16} seed={13} h={24} />
      {/* bekkeløpet i et søkk (ravine) som blir bredere nedover */}
      <path d={`M498 70 L514 70 L540 250 L548 ${BUNN} L440 ${BUNN} L462 250 Z`} fill="#000" opacity={0.1} data-nocheck="" />
      <path d={BEKK_D} fill="none" stroke="#24313b" strokeWidth={12} strokeLinecap="round" data-nocheck="" />
      <path d={BEKK_D} fill="none" stroke="#7fb8dc" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
});

type S = { los: number; tra: number; utl: number; stein: number; jord: number; flom: number; regn: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });
const BOLIG = L("her bor folk", 640, 525, { color: "#f8fafc", size: 13, badge: [640, 525] });

const etiketter: Lab[][] = [
  [L("1 · løsneområde", 640, 150, { color: "#fca5a5", weight: 800, at: [600, 120], badge: [640, 150] }), L("bratt: her bryter massene løs", 640, 172, { color: "#fecaca", size: 13, badge: [640, 172] }), BOLIG],
  [L("2 · transportsone", 640, 300, { color: K.varm, weight: 800, at: [520, 300], badge: [640, 300] }), L("massene får fart nedover", 640, 322, { color: "#fed7aa", size: 13, badge: [640, 322] }), BOLIG],
  [L("3 · utløpsområde", 640, 410, { color: K.kald, weight: 800, at: [560, 452], badge: [640, 410] }), L("terrenget flater ut og massene stopper", 640, 388, { color: "#bae6fd", size: 13, badge: [640, 388] }), BOLIG],
  [L("steinsprang: blokker spretter og ruller", 330, 120, { color: "#e5e7eb", weight: 800, at: [222, 190], badge: [330, 120] }), BOLIG],
  [L("jordskred: vannmettet jord på åpen skråning", 790, 210, { color: "#fcd34d", weight: 800, at: [790, 280], badge: [790, 210] }), BOLIG],
  [L("flomskred: vann og masser følger bekkeløpet", 440, 140, { color: "#fdba74", weight: 800, at: [504, 220], badge: [440, 140] }), L("vifte", 360, 450, { color: "#fde68a", at: [450, 446], badge: [360, 450] }), BOLIG],
];

const def: Def<S> = {
  id: "naturfare-skred",
  tekst: {
    heading: "Der skredet løsner, går og stopper",
    title:
      "En fjellside sett forfra, med bergvegg øverst, et bekkeløp i midten og bebyggelse i dalbunnen. Først markeres løsneområdet øverst, transportsonen i midten og utløpsområdet nederst der terrenget flater ut. Deretter vises tre skredtyper: steinsprang der blokker spretter og ruller ned fra bergveggen, jordskred der vannmettet jord glir ut på en åpen skråning, og flomskred der vann og løsmasser følger bekkeløpet og bygger en vifte i dalbunnen. Ingen tall.",
    caption: "",
  },
  faser: ["Løsneområde", "Transportsone", "Utløpsområde", "Steinsprang", "Jordskred", "Flomskred"],
  status: [
    "1. Løsneområdet er der massene bryter løs. Det er ofte bratt, med berg, løsmasser eller snø som kan miste festet.",
    "2. Transportsonen er strekningen massene beveger seg gjennom. Her kan de få stor fart og rive med seg mer materiale.",
    "3. Utløpsområdet er der terrenget flater ut og massene stopper og avsettes. Bebyggelse langt nede kan derfor bli rammet.",
    "4. Ved steinsprang løsner én eller noen få blokker. De faller, spretter, ruller eller sklir nedover skråningen.",
    "5. Jordskred er raske bevegelser av vannmettede løsmasser ned bratte skråninger, utenfor faste vannveier. Mye regn eller snøsmelting kan utløse dem.",
    "6. Flomskred er raske, flomliknende skred som følger elve- og bekkeløp. Vann og løsmasser avsettes som en vifte der terrenget flater ut.",
  ],
  bilder: [
    { los: 0, tra: 0, utl: 0, stein: 0, jord: 0, flom: 0, regn: 0 },
    { los: 1, tra: 0, utl: 0, stein: 0, jord: 0, flom: 0, regn: 0 },
    { los: 0.35, tra: 1, utl: 0, stein: 0, jord: 0, flom: 0, regn: 0 },
    { los: 0.35, tra: 0.35, utl: 1, stein: 0, jord: 0, flom: 0, regn: 0 },
    { los: 0, tra: 0, utl: 0, stein: 1, jord: 0, flom: 0, regn: 0 },
    { los: 0, tra: 0, utl: 0, stein: 0, jord: 1, flom: 0, regn: 1 },
    { los: 0, tra: 0, utl: 0, stein: 0, jord: 0, flom: 1, regn: 1 },
  ],
  etiketter,
  keys: [
    { text: "løsneområde", color: "#ef4444", kind: "fill" },
    { text: "transportsone", color: K.varm, kind: "fill" },
    { text: "utløpsområde", color: K.kald, kind: "fill" },
    { text: "skredmasser", color: "#a16207", kind: "fill" },
  ],
  notes: ["Konstruert fjellside, ikke en farevurdering", "Ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const t = (sek * 0.22) % 1;
    const jordY = JORD_TOPP + (JORD_BUNN - JORD_TOPP) * Math.min(1, s.jord);
    const midt = JORD_TOPP + (jordY - JORD_TOPP) * 0.62;
    const tunge = `M764 ${JORD_TOPP} Q 790 ${JORD_TOPP - 12} 816 ${JORD_TOPP} L 808 ${midt} Q ${836 + s.jord * 14} ${jordY - 14} 826 ${jordY + 4} Q 790 ${jordY + 18} 754 ${jordY + 4} Q ${744 - s.jord * 14} ${jordY - 14} 772 ${midt} Z`;
    const flomN = Math.max(2, Math.round(BEKK.length * Math.min(1, s.flom)));
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3d6385" />
            <stop offset="100%" stopColor="#a5c3d6" />
          </linearGradient>
          <linearGradient id={`${ID}-fjell`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7d858c" />
            <stop offset="35%" stopColor="#56704a" />
            <stop offset="100%" stopColor="#3f5a35" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={540} fill="#1e293b" opacity={op(s.regn * 0.35)} data-nocheck="" />
        <Fjellside />
        {/* sonene */}
        <path d={`${linjeD(RYGG)} L960 210 Q 480 190 0 230 Z`} fill="#ef4444" opacity={op(s.los * 0.38)} stroke="#fca5a5" strokeWidth={2} strokeDasharray="8 6" strokeOpacity={op(s.los)} />
        <path d={`M0 230 Q 480 190 960 210 L960 ${BUNN - 40} Q 480 ${BUNN - 50} 0 ${BUNN - 30} Z`} fill={K.varm} opacity={op(s.tra * 0.3)} stroke={K.varm} strokeWidth={2} strokeDasharray="8 6" strokeOpacity={op(s.tra)} />
        <path d={`M0 ${BUNN - 30} Q 480 ${BUNN - 50} 960 ${BUNN - 40} L960 474 L0 474 Z`} fill={K.kald} opacity={op(s.utl * 0.32)} stroke={K.kald} strokeWidth={2} strokeDasharray="8 6" strokeOpacity={op(s.utl)} />
        <Pil pts={[[600, 150], [560, 260], [530, 380]]} farge={K.varm} w={5} opacity={op((s.tra - 0.5) * 2)} />
        {/* steinsprang */}
        <g opacity={op(s.stein)}>
          <path d={linjeD(STEIN)} fill="none" stroke="#e5e7eb" strokeWidth={2} strokeDasharray="4 6" />
          <path d="M190 146 L224 146 L230 160 L196 164 Z" fill="#4b5563" stroke="#e5e7eb" strokeWidth={1.5} />
          {[0, 0.33, 0.66].map((o, i) => {
            const p = langsPkt(STEIN, (t + o) % 1);
            return <polygon key={i} points={`${p[0] - 9},${p[1] - 2} ${p[0] - 2},${p[1] - 10} ${p[0] + 9},${p[1] - 5} ${p[0] + 7},${p[1] + 7} ${p[0] - 6},${p[1] + 8}`} fill="#9ca3af" stroke="#111827" strokeWidth={1.4} />;
          })}
          {[[322, 440], [344, 446], [300, 448]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={6} fill="#6b7280" stroke="#111827" strokeWidth={1} />
          ))}
        </g>
        {/* jordskred */}
        <g opacity={op(Math.min(1, s.jord * 3))}>
          <path d={`M748 ${JORD_TOPP + 2} Q 790 ${JORD_TOPP - 20} 832 ${JORD_TOPP + 2}`} fill="none" stroke="#fcd34d" strokeWidth={3} />
          <path d={tunge} fill="#8a5a2b" stroke="#fcd34d" strokeWidth={1.5} opacity={0.95} />
          {[[784, 0.3], [796, 0.5], [780, 0.7], [800, 0.85], [770, 0.95]].map(([x, f], i) => (
            <circle key={i} cx={x} cy={JORD_TOPP + (jordY - JORD_TOPP) * f} r={3.5} fill="#4b3621" data-nocheck="" />
          ))}
          <Pil pts={[[790, JORD_TOPP + 20], [790, Math.max(JORD_TOPP + 40, jordY - 30)]]} farge="#fcd34d" w={3} opacity={op(s.jord)} />
        </g>
        {/* flomskred */}
        <g opacity={op(Math.min(1, s.flom * 2))}>
          <path d={glatt(BEKK.slice(0, flomN))} fill="none" stroke="#9a6a3a" strokeWidth={22} strokeLinecap="round" opacity={0.95} />
          <path d={glatt(BEKK.slice(0, flomN))} fill="none" stroke="#c48a4a" strokeWidth={8} strokeLinecap="round" strokeDasharray="14 10" strokeDashoffset={-sek * 40} />
          <path d={`M440 ${BUNN + 4} Q 492 ${BUNN - 18} 546 ${BUNN + 4} Q 560 ${BUNN + 30} 492 ${BUNN + 34} Q 424 ${BUNN + 30} 440 ${BUNN + 4} Z`} fill="#9a6a3a" stroke="#fdba74" strokeWidth={2} opacity={op(Math.max(0, s.flom - 0.6) * 2.5)} />
        </g>
        {/* bebyggelse */}
        {[[260, 476], [300, 474]].map(([x, y], i) => <Hus key={`a${i}`} x={x} y={y} w={24} />)}
        {[[540, 470], [580, 469], [420, 472]].map(([x, y], i) => <Hus key={`b${i}`} x={x} y={y} w={24} farge="#d6b48a" />)}
        {[[760, 470], [810, 468], [700, 470]].map(([x, y], i) => <Hus key={`c${i}`} x={x} y={y} w={24} farge="#cbbfa6" />)}
        <Sky id={ID} x={300} y={40} s={0.7} regn={s.regn} fase={sek} mork={0.8} opacity={op(s.regn)} />
        <Sky id={ID} x={800} y={50} s={0.75} regn={s.regn} fase={sek + 0.5} mork={0.8} opacity={op(s.regn)} />
      </>
    );
  },
};

export const NaturfareSkredFigur = lagFigur(def);
