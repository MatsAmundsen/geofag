/**
 * Figur 6.7 (geografi kap. 6, «Vannkraft bruker fallhøyde og vannføring»): fra nedbør til strøm.
 *
 * Nedbør og snø gir tilsig til et magasin bak en dam. Vannet føres gjennom en trykksjakt ned til en kraftstasjon i
 * fjellet, der turbinen driver en generator. Effekten avhenger av fallhøyde og vannføring. Strømmen går ut på nettet,
 * og vannet slippes ut i elven nedenfor. Til slutt vises reguleringssonen når magasinet tappes ned (NVE, 2026b;
 * Rosvold og Halleraker, 2026). Kvalitativt, ingen mengder.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Sky, Strom } from "./klima-modell-kit";
import { K, glatt, linjeD, op, type P } from "./klima-modell-geo";
import { Hus } from "./naturfare-kit";

const ID = "rvk";
const FJELL: P[] = [[0, 160], [80, 96], [160, 62], [236, 112], [262, 198], [418, 198], [446, 100], [520, 82], [600, 150], [700, 300], [790, 378], [960, 384]];
const TOM = 194;
const FULL = 120;
const TURB: P = [700, 430];
const SJAKT: P[] = [[420, 188], [470, 220], [560, 300], [640, 380], [680, 426]];
const UTLOP: P[] = [[720, 432], [790, 420], [840, 400]];
const VANN = "#3b82f6";

type S = { regn: number; sno: number; tilsig: number; fyll: number; flyt: number; fall: number; turb: number; nett: number; regul: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });
const MAG = L("magasin", 340, 236, { color: "#bfdbfe", weight: 800, badge: [340, 236] });
const DAM = L("dam", 470, 70, { color: "#e5e7eb", size: 13, at: [440, 140], badge: [470, 70] });

const etiketter: Lab[][] = [
  [MAG, DAM, L("nedbør og snø i fjellet", 300, 22, { color: K.regn, weight: 800, badge: [300, 22] })],
  [MAG, DAM, L("tilsig fyller magasinet", 150, 250, { color: K.regn, weight: 800, at: [250, 170], badge: [150, 250] }), L("snøsmelting om våren", 150, 274, { color: "#e0f2fe", size: 13, badge: [150, 274] })],
  [MAG, DAM, L("trykksjakt", 560, 360, { color: K.kald, weight: 800, at: [560, 300], badge: [560, 360] }), L("fallhøyde", 500, 250, { color: "#fde68a", weight: 800, at: [610, 260], badge: [500, 250] })],
  [MAG, DAM, L("turbin og generator", 600, 474, { color: "#fde68a", weight: 800, at: [690, 436], badge: [600, 474] }), L("effekt: fallhøyde × vannføring", 300, 474, { color: K.tekst, size: 13, badge: [300, 474] })],
  [
    MAG, DAM,
    L("strøm ut på nettet", 870, 250, { color: "#fde68a", weight: 800, at: [840, 300], badge: [870, 250] }),
    L("vannet slippes ut i elven", 880, 470, { color: K.kald, weight: 800, at: [850, 404], badge: [880, 470] }),
    L("reguleringssone når magasinet tappes ned", 340, 286, { color: "#d6d3d1", size: 13, at: [246, 150], badge: [340, 286] }),
  ],
];

const def: Def<S> = {
  id: "ressurs-vannkraft",
  tekst: {
    heading: "Fra nedbør til strøm",
    title:
      "Snitt gjennom et fjellområde. Øverst til venstre ligger et magasin bak en dam. Regn og snø faller over fjellet, og tilsig fra snøsmelting fyller magasinet. En trykksjakt fører vannet gjennom fjellet ned til en kraftstasjon dypt nede, og en gul pil viser fallhøyden fra vannflaten ned til turbinen. Turbinen driver en generator. Strømmen går opp til en kraftlinje og videre til et tettsted, mens vannet slippes ut i elven. Til slutt er magasinet tappet ned, og en lys stripe av bar strand viser reguleringssonen. Ingen mengder.",
    caption: "",
  },
  faser: ["Nedbør og snø", "Magasinet fylles", "Fallhøyde", "Turbin og generator", "Strøm til nettet"],
  status: [
    "1. Nedbør faller som regn og snø i fjellet. Vann som kommer i elver og bekker, kalles tilsig.",
    "2. Om våren smelter snøen, og tilsiget fyller magasinet. Magasinet gjør det mulig å spare vann til senere, for eksempel til vinteren.",
    "3. Vannet føres i en trykksjakt ned til kraftstasjonen. Jo større høydeforskjell, fallhøyde, desto mer energi har hver liter vann.",
    "4. Vannet driver turbinen, og turbinen driver generatoren som lager strøm. Effekten avhenger av både fallhøyde og hvor mye vann som renner gjennom, vannføringen.",
    "5. Strømmen sendes ut på nettet. Når magasinet tappes ned, blir strandsonen liggende tørr. Regulering endrer vannstand og vannføring og kan påvirke planter, dyr og fisk.",
  ],
  bilder: [
    { regn: 0.3, sno: 0.4, tilsig: 0, fyll: 0.35, flyt: 0, fall: 0, turb: 0, nett: 0, regul: 0 },
    { regn: 1, sno: 1, tilsig: 0.3, fyll: 0.35, flyt: 0, fall: 0, turb: 0, nett: 0, regul: 0 },
    { regn: 0.3, sno: 0.25, tilsig: 1, fyll: 1, flyt: 0, fall: 0, turb: 0, nett: 0, regul: 0 },
    { regn: 0, sno: 0.2, tilsig: 0.3, fyll: 0.95, flyt: 1, fall: 1, turb: 0.2, nett: 0, regul: 0 },
    { regn: 0, sno: 0.2, tilsig: 0.2, fyll: 0.85, flyt: 1, fall: 0.35, turb: 1, nett: 0.3, regul: 0 },
    { regn: 0, sno: 0.4, tilsig: 0, fyll: 0.3, flyt: 1, fall: 0, turb: 1, nett: 1, regul: 1 },
  ],
  etiketter,
  keys: [
    { text: "vann og tilsig", color: VANN, kind: "line" },
    { text: "fallhøyde", color: "#fde68a", kind: "dash" },
    { text: "strøm", color: "#facc15", kind: "line" },
    { text: "reguleringssone", color: "#d6d3d1", kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke et bestemt kraftverk", "Ikke i målestokk, ingen mengder"],
  viewBox: "0 0 960 500",
  under: (s) => (
    <Maalere
      rader={[
        { navn: "Fyllingsgrad i magasinet", verdi: s.fyll, farge: "linear-gradient(90deg,#bfdbfe,#2563eb)", tekst: s.fyll > 0.8 ? "høy" : s.fyll > 0.5 ? "middels" : "lav" },
        { navn: "Kraftproduksjon", verdi: s.turb, farge: "linear-gradient(90deg,#fef3c7,#f59e0b)", tekst: s.turb > 0.8 ? "full drift" : s.turb > 0.1 ? "starter" : "stopp" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const f = (sek * 0.5) % 1;
    const vy = TOM - (TOM - FULL) * s.fyll;
    const rot = sek * 240 * s.turb;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#24425f" />
            <stop offset="100%" stopColor="#89a7bf" />
          </linearGradient>
          <linearGradient id={`${ID}-berg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6b7280" />
            <stop offset="100%" stopColor="#374151" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={500} fill={`url(#${ID}-him)`} data-nocheck="" />
        {[150, 400].map((x, i) => (
          <Sky key={x} id={ID} x={x} y={46 + i * 8} s={0.75} regn={s.regn} fase={sek + i * 0.4} mork={0.6} opacity={op(0.2 + s.regn * 0.8)} />
        ))}
        {/* magasinet ligger bak fjellet */}
        <rect x={250} y={vy} width={190} height={TOM + 6 - vy} fill={VANN} data-nocheck="" />
        <path d={`${linjeD(FJELL)} L960 500 L0 500 Z`} fill={`url(#${ID}-berg)`} data-nocheck="" />
        <path d="M790 378 L960 384 L960 500 L790 500 Z" fill="#4d5b3a" data-nocheck="" />
        {/* reguleringssone: lys stripe der vannet har stått */}
        <g opacity={op(s.regul)}>
          <path d={`M${236 + (FULL - 112) * 0.3} ${FULL} L${262 - ((TOM - vy) * 0.2)} ${vy} M${446 - (FULL - 100) * 0.3} ${FULL} L${418 + (TOM - vy) * 0.2} ${vy}`} stroke="#e7e5e4" strokeWidth={7} opacity={0.75} />
          <line x1={248} y1={FULL} x2={442} y2={FULL} stroke="#e7e5e4" strokeWidth={1.5} strokeDasharray="6 5" />
        </g>
        {/* dam */}
        <path d="M434 96 L446 96 L458 200 L430 200 Z" fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} data-nocheck="" />
        {/* snø */}
        <g opacity={op(s.sno)} data-nocheck="">
          <path d="M120 78 L160 62 L200 86 L184 92 L160 80 L136 94 Z" fill="#f8fafc" />
          <path d="M486 92 L520 82 L560 110 L540 112 L520 98 L500 106 Z" fill="#f8fafc" />
        </g>
        {/* tilsig */}
        <g opacity={op(s.tilsig)}>
          <Pil pts={[[140, 110], [200, 150], [252, 178]]} farge={VANN} w={4} />
          <Pil pts={[[540, 120], [480, 108], [452, 120]]} farge={VANN} w={3} dash="6 5" />
        </g>
        {/* trykksjakt, kraftstasjon og utløp */}
        <path d={glatt(SJAKT)} stroke="#1f2937" strokeWidth={14} fill="none" data-nocheck="" />
        <path d={glatt(SJAKT)} stroke="#475569" strokeWidth={9} fill="none" data-nocheck="" />
        <Strom pts={SJAKT} farge="#93c5fd" fase={f} antall={7} r={3.5} opacity={s.flyt} />
        <path d={glatt(UTLOP)} stroke="#1f2937" strokeWidth={12} fill="none" data-nocheck="" />
        <Strom pts={UTLOP} farge="#93c5fd" fase={f} antall={3} r={3.2} opacity={s.flyt} />
        <rect x={650} y={404} width={110} height={52} rx={6} fill="#111827" stroke="#94a3b8" data-nocheck="" />
        <g transform={`translate(${TURB[0]} ${TURB[1]})`} data-nocheck="">
          <circle r={18} fill="#334155" stroke="#e2e8f0" strokeWidth={2} />
          {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={0} y1={0} x2={16 * Math.cos(((a + rot) * Math.PI) / 180)} y2={16 * Math.sin(((a + rot) * Math.PI) / 180)} stroke="#fde68a" strokeWidth={3} />)}
        </g>
        <rect x={724} y={416} width={26} height={28} rx={4} fill="#facc15" opacity={0.25 + 0.75 * s.turb} stroke="#1f2937" data-nocheck="" />
        {/* elv og tettsted */}
        <path d="M820 392 Q 860 404 960 400 L960 412 Q 860 418 820 404 Z" fill={VANN} data-nocheck="" />
        {[870, 905, 935].map((x, i) => <Hus key={x} x={x} y={384 - (i % 2)} w={20} farge={i % 2 ? "#d6b48a" : "#c9a27a"} />)}
        {/* fallhøyde */}
        <g opacity={op(s.fall)}>
          <line x1={612} y1={vy} x2={612} y2={TURB[1]} stroke="#fde68a" strokeWidth={2.5} strokeDasharray="8 5" />
          <line x1={430} y1={vy} x2={624} y2={vy} stroke="#fde68a" strokeWidth={1.5} strokeDasharray="4 4" />
          <polygon points={`612,${vy} 604,${vy + 14} 620,${vy + 14}`} fill="#fde68a" />
          <polygon points={`612,${TURB[1]} 604,${TURB[1] - 14} 620,${TURB[1] - 14}`} fill="#fde68a" />
        </g>
        {/* strøm ut på nettet */}
        <g opacity={op(s.nett)}>
          <line x1={737} y1={404} x2={760} y2={330} stroke="#facc15" strokeWidth={3} />
          {[[760, 330], [830, 300], [900, 330]].map(([x, y]) => <path key={x} d={`M${x - 10} ${y + 40} L${x} ${y - 20} L${x + 10} ${y + 40} M${x - 14} ${y - 12} L${x + 14} ${y - 12}`} stroke="#cbd5e1" strokeWidth={2} fill="none" />)}
          <path d="M760 318 Q 795 330 830 288 Q 865 330 900 318" stroke="#facc15" strokeWidth={2} fill="none" />
          <Strom pts={[[760, 318], [830, 288], [900, 318]]} farge="#facc15" fase={f} antall={4} r={3} opacity={1} />
        </g>
      </>
    );
  },
};

export const RessursVannkraftFigur = lagFigur(def);
