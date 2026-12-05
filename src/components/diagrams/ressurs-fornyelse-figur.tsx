/**
 * Figur 6.1 (geografi kap. 6, «Hva er ressurser»): energistrøm, betinget fornybare bestander og lagerressurser.
 *
 * Tre felt side om side. Til venstre kommer solstråling og vind hele tiden, uansett bruk (innstrømmingsressurs).
 * I midten fornyes skog og fisk så lenge uttaket ikke er større enn tilveksten (betinget fornybar). Til høyre
 * tømmes et lager av olje uten at det fylles opp igjen i menneskelig tid (lagerressurs). Til slutt vises at
 * metaller kan gjenvinnes, mens brent olje ikke kan brukes igjen som olje (Olerud, 2025; Hofstad og Seip, 2025).
 * Kvalitativt, ingen mengder.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Sol, Strom } from "./klima-modell-kit";
import { K, op, type P } from "./klima-modell-geo";
import { Boretaarn, Fisk, Tre, Vindturbin } from "./ressurs-kit";

const ID = "rfo";
const BAKKE = 300;
const OLJE = "#d97706";
const LAGER = "#b45309";

type S = { strom: number; tilv: number; uttak: number; skog: number; unge: number; fisk: number; lager: number; prod: number; gjen: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#13202d", ...extra });
const H1 = L("sol og vind", 165, 30, { color: K.sol, weight: 800, size: 15, badge: [165, 30] });
const H2 = L("skog og fisk", 480, 30, { color: K.gronn, weight: 800, size: 15, badge: [480, 30] });
const H3 = L("olje og metaller", 795, 30, { color: "#fbbf24", weight: 800, size: 15, badge: [795, 30] });
const HODE = [H1, H2, H3];

const etiketter: Lab[][] = [
  [...HODE, L("strømmen kommer uansett om vi bruker den", 165, 470, { color: K.sol, size: 13, badge: [165, 470] })],
  [...HODE, L("tilvekst", 395, 120, { color: K.gronn, weight: 800, at: [410, 170], badge: [395, 120] }), L("uttak", 575, 120, { color: K.varm, weight: 800, at: [560, 170], badge: [575, 120] }), L("uttak ≤ tilvekst: bestanden holdes oppe", 480, 470, { color: K.gronn, size: 13, badge: [480, 470] })],
  [...HODE, L("uttak > tilvekst", 575, 120, { color: K.varmSterk, weight: 800, at: [560, 170], badge: [575, 120] }), L("bestanden svekkes, færre nye trær og fisk", 480, 470, { color: "#fca5a5", size: 13, badge: [480, 470] })],
  [...HODE, L("produksjon tømmer lageret", 795, 470, { color: "#fbbf24", size: 13, badge: [795, 470] }), L("dannet over millioner av år", 795, 326, { color: "#fde68a", size: 12, at: [795, 360], badge: [795, 300] })],
  [
    ...HODE,
    L("metaller kan gjenvinnes", 735, 95, { color: K.teal, weight: 800, at: [705, 150], badge: [735, 95] }),
    L("brent olje blir CO₂", 870, 128, { color: K.co2, size: 13, weight: 800, at: [885, 160], badge: [870, 128] }),
    L("lageret fylles ikke opp igjen", 795, 470, { color: "#fbbf24", size: 13, badge: [795, 470] }),
  ],
];

const TRAR = Array.from({ length: 11 }, (_, i) => 352 + i * 25.6);
const FISK: [number, number, number][] = [[380, 380, 1], [430, 410, -1], [470, 372, 1], [520, 430, 1], [560, 395, -1], [400, 432, 1], [495, 400, -1], [600, 425, 1], [455, 425, 1], [540, 365, -1]];

const def: Def<S> = {
  id: "ressurs-fornyelse",
  tekst: {
    heading: "Strøm, bestand og lager",
    title:
      "Tre felt side om side. Til venstre sender sola stråling og vinden blåser hele tiden mot et solcellepanel og en vindturbin. I midten står en skog over et vann med fisk. Grønne piler viser tilvekst og oransje piler viser uttak. Så lenge uttaket ikke er større enn tilveksten, holdes skogen og fiskebestanden oppe. Når uttaket blir større, forsvinner trær og fisk. Til høyre ligger et lager av olje i berggrunnen under et boretårn. Produksjonen tømmer lageret, som ikke fylles opp igjen. Til slutt vises en gjenvinningspil for metaller og en sky av CO₂ fra brent olje. Ingen mengder.",
    caption: "",
  },
  faser: ["Energistrømmer", "Tilvekst og uttak", "Overbeskatning", "Lageret tømmes", "Gjenvinning"],
  status: [
    "1. Solstråling og vind er strømmer av energi. Vi bruker dem ikke opp ved vanlig utnyttelse, men vi kan bare bruke det som kommer når det kommer.",
    "2. Skog og fisk er betinget fornybare. Bestanden holdes oppe så lenge uttaket ikke er større enn tilveksten av nye trær og ny fisk.",
    "3. Hvis uttaket over tid blir større enn tilveksten, svekkes grunnlaget for ny produksjon. Bestanden kan da bli så liten at den ikke klarer å fornye seg.",
    "4. Olje og malm er lagerressurser. De ble dannet over millioner av år, og alt vi tar ut, gjør lageret mindre. I midten er uttaket igjen tilpasset tilveksten.",
    "5. Metaller kan gjenvinnes og brukes igjen, men forekomsten i berggrunnen blir ikke større av det. Brent olje blir til CO₂ og kan ikke brukes igjen som olje.",
  ],
  bilder: [
    { strom: 0.4, tilv: 0, uttak: 0, skog: 1, unge: 0, fisk: 1, lager: 1, prod: 0, gjen: 0 },
    { strom: 1, tilv: 0, uttak: 0, skog: 1, unge: 0, fisk: 1, lager: 1, prod: 0, gjen: 0 },
    { strom: 1, tilv: 1, uttak: 0.5, skog: 0.8, unge: 1, fisk: 0.8, lager: 1, prod: 0, gjen: 0 },
    { strom: 1, tilv: 0.5, uttak: 1, skog: 0.3, unge: 0.15, fisk: 0.3, lager: 1, prod: 0, gjen: 0 },
    { strom: 1, tilv: 1, uttak: 0.5, skog: 0.8, unge: 1, fisk: 0.8, lager: 0.35, prod: 1, gjen: 0 },
    { strom: 1, tilv: 1, uttak: 0.5, skog: 0.8, unge: 1, fisk: 0.8, lager: 0.22, prod: 1, gjen: 1 },
  ],
  etiketter,
  keys: [
    { text: "energistrøm", color: K.sol, kind: "line" },
    { text: "tilvekst", color: K.gronn, kind: "line" },
    { text: "uttak", color: K.varm, kind: "line" },
    { text: "lager av olje", color: OLJE, kind: "fill" },
    { text: "gjenvinning", color: K.teal, kind: "line" },
  ],
  notes: ["Prinsippmodell, ikke i målestokk", "Kvalitativt: ingen mengder eller tidsakser"],
  viewBox: "0 0 960 500",
  under: (s) => (
    <Maalere
      rader={[
        { navn: "Skog og fisk (betinget fornybar)", verdi: s.skog, farge: "linear-gradient(90deg,#f97316,#7bd88f)", tekst: s.skog > 0.7 ? "holdes oppe" : s.skog > 0.45 ? "svekkes" : "overbeskattet" },
        { navn: "Olje igjen i lageret (lagerressurs)", verdi: s.lager, farge: "linear-gradient(90deg,#78350f,#f59e0b)", tekst: s.lager > 0.9 ? "urørt" : s.lager > 0.3 ? "minker" : "mye er tatt ut" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const f = (sek * 0.35) % 1;
    const nivaa = 420 - 90 * s.lager;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#5d86a8" />
          </linearGradient>
          <clipPath id={`${ID}-res`}>
            <path d="M685 420 Q 795 300 905 420 Z" />
          </clipPath>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={500} fill="#0f1c29" data-nocheck="" />
        {/* tre felt */}
        {[15, 330, 645].map((x) => (
          <g key={x} data-nocheck="">
            <rect x={x} y={48} width={300} height={400} rx={10} fill={`url(#${ID}-him)`} />
            <rect x={x} y={BAKKE} width={300} height={148} fill="#3d3326" />
            <rect x={x} y={BAKKE} width={300} height={8} fill="#5d7a43" />
          </g>
        ))}
        {/* 1: sol og vind */}
        <Sol id={ID} x={70} y={100} r={26} />
        {([[90, 120], [100, 110], [110, 100]] as P[]).map(([dx, dy], i) => (
          <Strom key={i} pts={[[dx, dy], [190 + i * 14, 278]]} farge={K.sol} fase={f + i * 0.2} antall={4} r={4} opacity={s.strom} />
        ))}
        <g data-nocheck="">
          <path d={`M170 ${BAKKE} L178 282 L238 282 L230 ${BAKKE} Z`} fill="#1e3a8a" stroke="#93c5fd" strokeWidth={1.5} />
          {[190, 202, 214, 226].map((x) => <line key={x} x1={x} y1={284} x2={x - 2} y2={BAKKE - 2} stroke="#93c5fd" strokeWidth={0.8} />)}
        </g>
        <Vindturbin x={262} y={BAKKE} h={104} vinkel={sek * 60 * s.strom} />
        {[150, 190, 230].map((y, i) => (
          <Strom key={y} pts={[[30, y], [140, y - 6], [220, y + 4]]} farge="#e0f2fe" fase={f * 1.3 + i * 0.3} antall={3} r={3} opacity={s.strom * 0.8} />
        ))}
        {/* 2: skog og fisk */}
        <rect x={330} y={340} width={300} height={108} fill="#1f4f78" data-nocheck="" />
        <rect x={330} y={BAKKE + 8} width={300} height={32} fill="#3d3326" data-nocheck="" />
        {TRAR.map((x, i) => {
          const voksen = i / TRAR.length < s.skog;
          return <Tre key={x} x={x} y={BAKKE + 2} h={40} vekst={voksen ? 1 : 0.3 * s.unge} />;
        })}
        {FISK.map(([x, y, r], i) => (
          <Fisk key={i} x={x + Math.sin(sek * 0.8 + i) * 6} y={y} l={i % 3 ? 20 : 26} retning={r} farge={i % 3 ? "#cbd5e1" : "#e2e8f0"} opacity={i / FISK.length < s.fisk ? 1 : 0} />
        ))}
        <Pil pts={[[410, 255], [410, 175]]} farge={K.gronn} w={6} opacity={s.tilv} />
        <Pil pts={[[545, 255], [575, 175]]} farge={s.uttak > 0.8 ? K.varmSterk : K.varm} w={3 + 7 * s.uttak} opacity={op(s.uttak * 1.6)} />
        {/* 3: olje og metaller */}
        <path d="M645 420 Q 795 290 945 420 L945 448 L645 448 Z" fill="#57534e" data-nocheck="" />
        <path d="M685 420 Q 795 300 905 420 Z" fill="#a8a29e" opacity={0.55} data-nocheck="" />
        <rect x={680} y={nivaa} width={230} height={420 - nivaa + 2} fill={OLJE} clipPath={`url(#${ID}-res)`} data-nocheck="" />
        <path d="M676 414 Q 795 286 914 414" stroke="#44403c" strokeWidth={12} fill="none" opacity={0.9} data-nocheck="" />
        <Boretaarn x={795} y={BAKKE} h={70} dyp={Math.max(nivaa + 6, 320)} />
        <Strom pts={[[795, 400], [795, 300], [840, 290], [905, 290]]} farge={LAGER} fase={f} antall={5} r={4} opacity={s.prod} />
        {/* gjenvinning av metaller og CO₂ fra brent olje */}
        <g opacity={op(s.gjen)}>
          <path d="M675 210 A 34 30 0 1 1 735 214" stroke={K.teal} strokeWidth={4} fill="none" />
          <polygon points="735,214 722,200 744,198" fill={K.teal} />
          <rect x={690} y={196} width={28} height={12} rx={2} fill="#cbd5e1" stroke="#475569" />
          {[[870, 200, 16], [890, 186, 20], [912, 200, 14]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y - 12 * s.gjen} r={r} fill={K.co2} opacity={0.55} />)}
        </g>
      </>
    );
  },
};

export const RessursFornyelseFigur = lagFigur(def);
