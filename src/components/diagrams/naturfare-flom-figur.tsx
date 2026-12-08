/**
 * Figur 5.9 (geografi kap. 5, «Flom og overvann»): fra regn til flom og overvann.
 *
 * Tverrsnitt av et lite nedbørsfelt: skog og myr i lien, et tettsted med tette flater og ei elv. Regnet trenger ned
 * (infiltrasjon) der bakken er åpen, men renner av på overflaten der den er tett, mettet eller frossen (overvann).
 * Elven får større vannføring og går over breddene (flom). Til slutt viser figuren tiltak som NVE framhever:
 * infiltrasjon, fordrøyning og trygge flomveier (NVE, 2024a; Varsom, u.å.-a). Kvalitativt, ingen mengder.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Skog, Sky } from "./klima-modell-kit";
import { K, linjeD, op, ruProfil, type P } from "./klima-modell-geo";
import { Hus } from "./naturfare-kit";

const ID = "nfl";
const BY = 356;
const HELL: P[] = ruProfil([[0, 196], [120, 232], [230, 300], [300, BY]], 2, 8, 3);
const PROFIL: P[] = [...HELL, [640, BY], [672, 372], [690, 414], [800, 414], [818, 372], [840, BY], [960, BY - 4]];
const NORMAL = 398;
const FLOM = 346;

const Landskap = memo(function Landskap() {
  return (
    <g aria-hidden="true">
      <path d={`${linjeD(PROFIL)} L960 540 L0 540 Z`} fill={`url(#${ID}-jord)`} />
      <path d={`M0 270 L230 350 L300 ${BY + 40} L960 ${BY + 44} L960 540 L0 540 Z`} fill="#3a2e22" opacity={0.6} data-nocheck="" />
      <Skog pr={HELL} fra={10} til={210} tett={15} seed={21} h={26} />
      {/* myr: våt, flat flekk med tuer øverst i lien */}
      <ellipse cx={30} cy={204} rx={34} ry={6} fill="#5b7f6a" stroke="#93c5fd" strokeOpacity={0.5} data-nocheck="" />
      {/* tette flater */}
      <rect x={300} y={BY - 2} width={340} height={7} fill="#4b5563" data-nocheck="" />
      {[[330, 70, 46], [420, 54, 60], [500, 80, 38], [600, 30, 30]].map(([x, w, h], i) => (
        <g key={i} data-nocheck="">
          <rect x={x} y={BY - 2 - h} width={w} height={h} fill={i % 2 ? "#94a3b8" : "#a8a29e"} stroke="#1f2937" />
          {Array.from({ length: Math.floor(w / 16) }, (_, j) => (
            <rect key={j} x={x + 5 + j * 16} y={BY - h + 6} width={8} height={8} fill="#fde68a" opacity={0.7} />
          ))}
        </g>
      ))}
      <Skog pr={PROFIL} fra={860} til={950} tett={16} seed={5} h={22} />
    </g>
  );
});

type S = { regn: number; inf: number; avr: number; over: number; elv: number; tiltak: number; a: number; q: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });
const SKOG = L("skog og myr", 120, 470, { color: "#bbf7d0", size: 13, badge: [120, 470] });
const BYEN = L("tettsted med tette flater", 470, 470, { color: "#e5e7eb", size: 13, badge: [470, 470] });
const ELV = L("elv", 745, 470, { color: "#bae6fd", size: 13, badge: [745, 470] });

const etiketter: Lab[][] = [
  [SKOG, BYEN, ELV, L("kraftig regn over hele nedbørsfeltet", 480, 200, { color: K.regn, weight: 800, badge: [480, 200] })],
  [SKOG, BYEN, ELV, L("infiltrasjon: vannet trenger ned i bakken", 210, 160, { color: K.gronn, weight: 800, at: [150, 290], badge: [210, 160] })],
  [SKOG, BYEN, ELV, L("overvann: vannet renner av på tette flater", 470, 230, { color: K.varm, weight: 800, at: [460, BY - 6], badge: [470, 230] }), L("vann samler seg i lave områder", 470, 252, { color: "#fed7aa", size: 13, badge: [470, 252] })],
  [SKOG, BYEN, ELV, L("flom: elven går over breddene", 745, 230, { color: K.regn, weight: 800, at: [745, FLOM + 6], badge: [745, 230] })],
  [
    SKOG, BYEN, ELV,
    L("regnbed og grønne flater: infiltrasjon", 410, 196, { color: K.gronn, weight: 800, at: [395, BY - 4], badge: [410, 196] }),
    L("fordrøyning holder vannet tilbake", 560, 250, { color: K.teal, weight: 800, at: [560, BY + 8], badge: [560, 250] }),
    L("flomvei leder vannet trygt ut", 650, 300, { color: "#fde68a", weight: 800, at: [656, BY + 2], badge: [650, 300] }),
  ],
];

const def: Def<S> = {
  id: "naturfare-flom",
  tekst: {
    heading: "Fra regn til flom og overvann",
    title:
      "Tverrsnitt av et lite nedbørsfelt med skog og myr i lien til venstre, et tettsted med asfalt og tak i midten og ei elv til høyre. Kraftig regn faller over hele feltet. I skogen og myren trenger mye av vannet ned i bakken. På de tette flatene i tettstedet renner vannet av på overflaten og samler seg i lave områder som overvann. Elven får mer vann og går over breddene. Til slutt vises tiltak: regnbed og grønne flater, et fordrøyningsbasseng og en flomvei som leder vannet trygt til elven. Ingen mengder.",
    caption: "",
  },
  faser: ["Kraftig regn", "Infiltrasjon", "Overvann", "Elven flommer", "Tiltak"],
  status: [
    "1. Kraftig regn faller over nedbørsfeltet, området som leverer vann til elven.",
    "2. Der bakken er åpen, som i skog og myr, trenger mye av vannet ned i jorda. Det kalles infiltrasjon, og det forsinker avrenningen.",
    "3. Asfalt og tak slipper ikke vannet ned. Det samme gjelder bakke som er mettet eller frossen. Vannet renner av på overflaten og samler seg i lave områder: overvann.",
    "4. Elven får mye vann på kort tid, vannføringen stiger, og elven går over breddene. Det er flom i vassdraget.",
    "5. Arealplanlegging kan gi vannet plass: regnbed og grønne flater øker infiltrasjonen, fordrøyningsbasseng holder vannet tilbake, og flomveier leder store vannmengder trygt ut.",
  ],
  bilder: [
    { regn: 0, inf: 0, avr: 0, over: 0, elv: 0, tiltak: 0, a: 0.05, q: 0.25 },
    { regn: 1, inf: 0, avr: 0, over: 0, elv: 0.1, tiltak: 0, a: 0.15, q: 0.3 },
    { regn: 1, inf: 1, avr: 0, over: 0, elv: 0.15, tiltak: 0, a: 0.15, q: 0.35 },
    { regn: 1, inf: 0.5, avr: 1, over: 1, elv: 0.45, tiltak: 0, a: 0.85, q: 0.6 },
    { regn: 1, inf: 0.5, avr: 1, over: 1, elv: 1, tiltak: 0, a: 0.9, q: 0.95 },
    { regn: 1, inf: 1, avr: 0.35, over: 0.15, elv: 0.55, tiltak: 1, a: 0.4, q: 0.65 },
  ],
  etiketter,
  keys: [
    { text: "infiltrasjon", color: K.gronn, kind: "line" },
    { text: "overflateavrenning", color: K.varm, kind: "line" },
    { text: "flomvann og overvann", color: "#3b82f6", kind: "fill" },
    { text: "tiltak", color: K.teal, kind: "fill" },
  ],
  notes: ["Konstruert nedbørsfelt, ikke i målestokk", "Kvalitativt: ingen nedbør- eller vannmengder"],
  viewBox: "0 0 960 540",
  under: (s) => (
    <Maalere
      rader={[
        { navn: "Overflateavrenning i tettstedet", verdi: s.a, farge: "linear-gradient(90deg,#7bd88f,#f4a259)", tekst: s.a > 0.7 ? "stor" : s.a > 0.3 ? "mindre etter tiltak" : "liten" },
        { navn: "Vannføring i elven", verdi: s.q, farge: "linear-gradient(90deg,#7cc4ff,#1d4ed8)", tekst: s.q > 0.8 ? "flom" : s.q > 0.5 ? "høy" : "normal" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const elvY = NORMAL - (NORMAL - FLOM) * s.elv;
    const f = (sek * 0.5) % 1;
    const over = elvY < BY;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2c4a66" />
            <stop offset="100%" stopColor="#7d9bb3" />
          </linearGradient>
          <linearGradient id={`${ID}-jord`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5d7a43" />
            <stop offset="12%" stopColor="#5b4a35" />
            <stop offset="100%" stopColor="#2e2a20" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={540} fill="#0f172a" opacity={op(s.regn * 0.3)} data-nocheck="" />
        {[140, 400, 660].map((x, i) => (
          <Sky key={x} id={ID} x={x} y={70 + (i % 2) * 14} s={0.85} regn={s.regn} fase={sek + i * 0.3} mork={0.8} opacity={op(0.25 + s.regn * 0.75)} />
        ))}
        {/* elven (bak terrenget) */}
        <rect x={660} y={elvY} width={180} height={540 - elvY} fill="#2f6fa6" data-nocheck="" />
        <Landskap />
        <Hus x={860} y={BY - 2} w={24} />
        <Hus x={900} y={BY - 3} w={24} farge="#d6b48a" />
        {/* flom over breddene */}
        {over ? <rect x={610} y={elvY} width={290} height={BY - elvY + 2} fill="#3b82f6" opacity={0.7} data-nocheck="" /> : null}
        {/* infiltrasjon */}
        <g opacity={op(s.inf)}>
          {[40, 100, 160, 220, 270].map((x, i) => {
            const y0 = HELL.find((p) => p[0] >= x)?.[1] ?? 240;
            return <Pil key={x} pts={[[x, y0 + 8], [x + 4, y0 + 40 + (i % 2) * 6]]} farge={K.gronn} w={3} />;
          })}
          <path d="M0 300 Q 200 360 300 400 L960 404" stroke={K.regn} strokeWidth={2} strokeDasharray="6 6" fill="none" opacity={0.7} />
        </g>
        {/* overflateavrenning og overvann */}
        <g opacity={op(s.avr)}>
          <Pil pts={[[310, BY - 12], [420, BY - 12]]} farge={K.varm} w={3.5} />
          <Pil pts={[[520, BY - 12], [632, BY - 12], [664, 376]]} farge={K.varm} w={3.5} />
          <path d={`M300 ${BY - 6} L640 ${BY - 6}`} stroke="#fdba74" strokeWidth={2} strokeDasharray="8 10" strokeDashoffset={-f * 36} />
        </g>
        {[[460, 60], [585, 34]].map(([x, w], i) => (
          <ellipse key={i} cx={x} cy={BY - 2} rx={w * s.over} ry={7 * s.over + 0.1} fill="#3b82f6" opacity={op(s.over * 0.9)} />
        ))}
        {/* tiltak */}
        <g opacity={op(s.tiltak)}>
          <rect x={370} y={BY - 6} width={50} height={10} rx={4} fill="#22c55e" stroke={K.gronn} strokeWidth={1.5} />
          <rect x={330} y={BY - 52} width={70} height={7} fill="#22c55e" />
          <path d={`M530 ${BY - 2} Q 560 ${BY + 26} 592 ${BY - 2} Z`} fill="#0e7490" stroke={K.teal} strokeWidth={2} />
          <Pil pts={[[600, BY - 14], [650, BY - 6], [676, 386]]} farge="#fde68a" w={4} dash="10 6" />
        </g>
      </>
    );
  },
};

export const NaturfareFlomFigur = lagFigur(def);
