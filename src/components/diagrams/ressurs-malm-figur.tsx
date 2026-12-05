/**
 * Figur 6.4 (geografi kap. 6, «Fra mineralforekomst til mulig malm»): fra mineralforekomst til gruve.
 *
 * Et snitt gjennom berggrunnen. Magma krystalliserer og tunge mineraler kan samles. Varme væsker frakter stoffer
 * gjennom sprekker, og mineraler felles ut i årer. Forvitring og erosjon kan samle tunge korn i elvegrus. Deretter
 * viser figuren leting med prøveboring, at grensen for hva som er drivverdig malm flytter seg med pris og teknologi,
 * og et dagbrudd med deponi som krever plan og tillatelser (Rui, 2024; NGU, u.å.-a). Kvalitativt, ingen mengder.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Strom } from "./klima-modell-kit";
import { K, glatt, linjeD, op, yPaa, type P } from "./klima-modell-geo";
import { Boretaarn } from "./ressurs-kit";

const ID = "rma";
const OVERFLATE: P[] = [[0, 170], [120, 140], [250, 122], [400, 148], [520, 188], [640, 214], [700, 228], [790, 228], [860, 206], [960, 200]];
const AARE = "#facc15";
const MAGMA = "#f97316";
const AARER: P[][] = [
  [[262, 322], [250, 260], [240, 190], [236, 126]],
  [[300, 318], [304, 250], [298, 180], [296, 124]],
  [[338, 324], [352, 260], [356, 200], [366, 140]],
];
const SMAA: P[] = [[262, 300], [246, 210], [270, 150], [330, 140], [356, 200], [352, 300], [300, 310]];
const STOR: P[] = [[232, 330], [214, 220], [232, 132], [300, 116], [376, 136], [392, 220], [372, 336], [300, 344]];

type S = { magma: number; krystall: number; hydro: number; aare: number; elv: number; bor: number; pris: number; gruve: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#1c2430", ...extra });

const etiketter: Lab[][] = [
  [L("magma krystalliserer langsomt", 300, 476, { color: "#fdba74", weight: 800, at: [300, 430], badge: [300, 476] }), L("tunge mineraler kan samles", 560, 430, { color: "#fde68a", at: [390, 418], badge: [560, 430] })],
  [L("varme væsker stiger i sprekker", 560, 268, { color: "#fdba74", weight: 800, at: [348, 270], badge: [560, 268] }), L("mineraler felles ut i årer", 560, 292, { color: AARE, weight: 800, at: [356, 210], badge: [560, 292] })],
  [L("forvitring og erosjon", 470, 96, { color: K.tekst, weight: 800, at: [400, 160], badge: [470, 96] }), L("tunge korn samles i elvegrus", 745, 300, { color: AARE, weight: 800, at: [745, 240], badge: [745, 300] })],
  [L("prøveboring", 300, 40, { color: "#e2e8f0", weight: 800, at: [300, 62], badge: [300, 40] }), L("kjerneprøvene viser innholdet", 560, 268, { color: AARE, at: [360, 250], badge: [560, 268] })],
  [L("drivverdig ved lav pris", 600, 268, { color: "#fde68a", weight: 800, at: [356, 240], badge: [600, 268] }), L("drivverdig ved høyere pris eller ny teknologi", 600, 294, { color: "#fb923c", weight: 800, at: [390, 300], badge: [600, 294] })],
  [L("dagbrudd", 300, 40, { color: "#e2e8f0", weight: 800, at: [300, 150], badge: [300, 40] }), L("deponi for avgangsmasser", 560, 110, { color: "#d6d3d1", weight: 800, at: [560, 168], badge: [560, 110] }), L("krever plan og tillatelser", 300, 476, { color: K.teal, weight: 800, badge: [300, 476] })],
];

const def: Def<S> = {
  id: "ressurs-malm",
  tekst: {
    heading: "Fra mineralforekomst til gruve",
    title:
      "Snitt gjennom berggrunnen med åser, en dal med en elv og et magmalegeme dypt nede. Først krystalliserer magmaen langsomt, og tunge mineraler kan samles nederst. Så stiger varme væsker i sprekker over magmalegemet, og mineraler felles ut i gule årer. Forvitring og erosjon bryter ned berggrunnen der årene når overflaten, og tunge korn samles i elvegrusen i dalen. Et boretårn tar kjerneprøver av årene. To omriss viser at den drivverdige delen er liten ved lav pris og større ved høyere pris eller ny teknologi. Til slutt er det gravd et dagbrudd med et deponi for avgangsmasser ved siden av. Ingen mengder.",
    caption: "",
  },
  faser: ["Magma krystalliserer", "Varme væsker", "Forvitring og avsetning", "Leting", "Malm eller ikke", "Gruve og deponi"],
  status: [
    "1. Når magma avkjøles langsomt dypt i jordskorpa, krystalliserer mineralene. Noen tunge mineraler kan samles i deler av magmalegemet.",
    "2. Varme væsker fra magmaen kan frakte oppløste stoffer gjennom sprekker. Når væskene avkjøles, felles mineraler ut og danner årer.",
    "3. Forvitring og erosjon bryter ned berggrunnen. Rennende vann sorterer kornene, og tunge mineraler kan samles i elvegrus og andre avsetninger.",
    "4. En forekomst må undersøkes før noen vet hvor mye den inneholder. Kjerneprøver fra boring viser innholdet av nyttige stoffer.",
    "5. Malm er den delen som kan utvinnes med økonomisk overskudd. Høyere priser eller ny teknologi kan gjøre en større del drivverdig, uten at berggrunnen har endret seg.",
    "6. Et dagbrudd tar ut malmen fra overflaten. Avgangsmassene må lagres i et deponi. Gruvedrift krever arealplan, miljøvurderinger og andre tillatelser.",
  ],
  bilder: [
    { magma: 1, krystall: 0, hydro: 0, aare: 0, elv: 0, bor: 0, pris: 0, gruve: 0 },
    { magma: 0.7, krystall: 1, hydro: 0, aare: 0, elv: 0, bor: 0, pris: 0, gruve: 0 },
    { magma: 0.3, krystall: 1, hydro: 1, aare: 1, elv: 0, bor: 0, pris: 0, gruve: 0 },
    { magma: 0, krystall: 1, hydro: 0, aare: 1, elv: 1, bor: 0, pris: 0, gruve: 0 },
    { magma: 0, krystall: 1, hydro: 0, aare: 1, elv: 0.5, bor: 1, pris: 0, gruve: 0 },
    { magma: 0, krystall: 1, hydro: 0, aare: 1, elv: 0.5, bor: 0.4, pris: 1, gruve: 0 },
    { magma: 0, krystall: 1, hydro: 0, aare: 1, elv: 0.5, bor: 0, pris: 0.5, gruve: 1 },
  ],
  etiketter,
  keys: [
    { text: "magma og varme væsker", color: MAGMA, kind: "fill" },
    { text: "årer med nyttige mineraler", color: AARE, kind: "line" },
    { text: "drivverdig del", color: "#fb923c", kind: "dash" },
    { text: "deponi", color: "#a8a29e", kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke en bestemt forekomst", "Ikke i målestokk, ingen mengder"],
  viewBox: "0 0 960 500",
  under: (s) => (
    <Maalere
      rader={[
        { navn: "Konsentrasjon av nyttige mineraler", verdi: Math.min(1, 0.2 + 0.4 * s.krystall + 0.4 * s.aare), farge: "linear-gradient(90deg,#64748b,#facc15)", tekst: s.aare > 0.5 ? "høy i årene" : s.krystall > 0.5 ? "noe samlet" : "spredt" },
        { navn: "Drivverdig del av forekomsten", verdi: s.bor > 0.5 || s.pris > 0 ? 0.35 + 0.5 * s.pris : 0, farge: "linear-gradient(90deg,#fde68a,#ea580c)", tekst: s.gruve > 0.5 ? "tas ut i dagbruddet" : s.pris > 0.8 ? "større ved høyere pris" : s.bor > 0.5 || s.pris > 0 ? "liten" : "ukjent" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const f = (sek * 0.4) % 1;
    const pit = s.gruve;
    const grop: P[] = [[220, yPaa(OVERFLATE, 220)], [238, 126 + 30 * pit], [262, 126 + 30 * pit], [272, 126 + 70 * pit], [328, 126 + 70 * pit], [340, 130 + 30 * pit], [366, 136 + 30 * pit], [388, yPaa(OVERFLATE, 388)]];
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="500" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#24425f" />
            <stop offset="100%" stopColor="#7d9bb3" />
          </linearGradient>
          <linearGradient id={`${ID}-berg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5b616b" />
            <stop offset="100%" stopColor="#2d323a" />
          </linearGradient>
          <radialGradient id={`${ID}-magma`} cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="50%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#b91c1c" />
          </radialGradient>
          <clipPath id={`${ID}-under`}>
            <path d={`${linjeD(OVERFLATE)} L960 500 L0 500 Z`} />
          </clipPath>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={500} fill={`url(#${ID}-him)`} data-nocheck="" />
        <path d={`${linjeD(OVERFLATE)} L960 500 L0 500 Z`} fill={`url(#${ID}-berg)`} data-nocheck="" />
        {/* lagdeling i berggrunnen */}
        {[230, 280, 330, 380, 430].map((y, i) => (
          <path key={y} d={`M0 ${y} Q 240 ${y - 14 + (i % 2) * 10} 480 ${y + 4} T 960 ${y - 6}`} stroke="#6b7280" strokeWidth={1.2} fill="none" opacity={0.5} data-nocheck="" />
        ))}
        {/* magmalegeme: glødende, deretter størknet */}
        <ellipse cx={300} cy={392} rx={150} ry={72} fill="#9f7a72" stroke="#3f2d2a" strokeWidth={1.5} data-nocheck="" />
        <ellipse cx={300} cy={392} rx={150} ry={72} fill={`url(#${ID}-magma)`} opacity={op(s.magma)} data-nocheck="" />
        <g opacity={op(s.krystall)} data-nocheck="">
          {Array.from({ length: 34 }, (_, i) => {
            const a = (i * 137.5 * Math.PI) / 180;
            const r = 0.25 + ((i * 53) % 70) / 100;
            return <rect key={i} x={300 + Math.cos(a) * 130 * r - 3} y={392 + Math.sin(a) * 58 * r - 2} width={6} height={4} fill="#e7d4cf" opacity={0.75} transform={`rotate(${(i * 37) % 180} ${300 + Math.cos(a) * 130 * r} ${392 + Math.sin(a) * 58 * r})`} />;
          })}
          <path d="M190 420 Q 300 470 410 420 Q 300 450 190 420 Z" fill="#1f2937" opacity={0.85} />
        </g>
        {/* varme væsker og årer */}
        {AARER.map((a, i) => (
          <g key={i} clipPath={`url(#${ID}-under)`}>
            <path d={glatt(a)} stroke="#111827" strokeWidth={5} fill="none" opacity={op(0.5 + 0.5 * Math.max(s.hydro, s.aare))} data-nocheck="" />
            <path d={glatt(a)} stroke={AARE} strokeWidth={3.5} fill="none" opacity={op(s.aare)} />
            <Strom pts={a} farge={MAGMA} fase={f + i * 0.33} antall={4} r={4} opacity={s.hydro} />
          </g>
        ))}
        {/* forvitring, elv og elvegrus */}
        <path d="M640 214 L700 228 L790 228 L860 206 L860 222 L790 248 L700 248 L640 228 Z" fill="#a8916b" data-nocheck="" />
        <g opacity={op(s.elv)}>
          {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={684 + ((i * 41) % 104)} cy={236 + ((i * 17) % 10)} r={2.6} fill={AARE} />)}
          <g opacity={op(1 - pit)}>
            <Pil pts={[[380, 150], [480, 176], [600, 206], [690, 226]]} farge="#e5e7eb" w={3} dash="8 6" />
          </g>
          {[[250, 128], [300, 126], [362, 140]].map(([x, y], i) => <circle key={i} cx={x + 8 + ((sek * 14 + i * 9) % 26)} cy={y + 4 + ((sek * 6 + i * 4) % 14)} r={2.2} fill={AARE} />)}
        </g>
        <rect x={700} y={222} width={90} height={8} fill="#3b82f6" data-nocheck="" />
        {/* prøveboring */}
        <g opacity={op(s.bor)}>
          <Boretaarn x={300} y={126} h={60} dyp={300} />
          {[[262, 150, 330], [338, 140, 320]].map(([x, y0, y1], i) => <line key={i} x1={300} y1={y0 - 8} x2={x} y2={y1} stroke="#e5e7eb" strokeWidth={2} strokeDasharray="5 4" />)}
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={160 + i * 10} y={70} width={8} height={36} fill={i === 2 || i === 4 ? AARE : "#9ca3af"} stroke="#111827" strokeWidth={0.6} />)}
        </g>
        {/* drivverdig del */}
        <g clipPath={`url(#${ID}-under)`}>
          <g opacity={op(s.bor > 0.5 || s.pris > 0 ? 1 : 0)}>
            <path d={glatt(SMAA, true)} stroke="#fde68a" strokeWidth={2.5} strokeDasharray="7 5" fill="#fde68a" fillOpacity={0.08} />
          </g>
          <path d={glatt(STOR, true)} stroke="#fb923c" strokeWidth={2.5} strokeDasharray="7 5" fill="#fb923c" fillOpacity={0.06} opacity={op(s.pris)} />
        </g>
        {/* dagbrudd og deponi */}
        <g opacity={op(pit)}>
          <path d={`${linjeD([[220, yPaa(OVERFLATE, 220)], [250, 122], [388, yPaa(OVERFLATE, 388)], ...grop.slice(1, -1).reverse()])} Z`} fill={`url(#${ID}-him)`} data-nocheck="" />
          <path d={linjeD(grop)} stroke="#cbd5e1" strokeWidth={2.5} fill="none" />
          <path d={`M470 ${yPaa(OVERFLATE, 470)} L500 ${yPaa(OVERFLATE, 500) - 26 * pit} L610 ${yPaa(OVERFLATE, 610) - 30 * pit} L650 ${yPaa(OVERFLATE, 650)} Z`} fill="#a8a29e" stroke="#57534e" />
          <Pil pts={[[390, 150], [480, 150]]} farge="#d6d3d1" w={3} />
        </g>
      </>
    );
  },
};

export const RessursMalmFigur = lagFigur(def);
