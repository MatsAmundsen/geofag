/**
 * Figur 5.5 (geografi kap. 5, «Skred i Norge»): fra sprekk i fjellet til flodbølge og oppskylling.
 *
 * Tverrsnitt av en fjord. Et fjellparti med en sprekk bak glir ut langs et glideplan og stuper i fjorden. Vannet
 * fortrenges og lager en flodbølge som krysser fjorden og skyller opp på land på motsatt side. Tallene i teksten
 * gjelder Tafjord-skredet 7. april 1934: om lag 3 millioner kubikkmeter, oppskylling på det meste 61 høydemeter,
 * en sprekk som var kjent i 60 år, og mange steinsprang månedene før (NVE, u.å.-a). Tegningen er konstruert,
 * ikke et snitt gjennom Tafjorden, og ikke i målestokk.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Pil, Skog } from "./klima-modell-kit";
import { K, linjeD, op, ruProfil, type P } from "./klima-modell-geo";
import { Hus } from "./naturfare-kit";

const ID = "nff";
const HAV = 372;
const V0 = 318;
const V1 = 770;
const VENSTRE: P[] = ruProfil([[0, 70], [90, 62], [150, 96], [250, 230], [300, 330], [V0, HAV]], 3, 9, 6);
const HOYRE: P[] = ruProfil([[V1, HAV], [820, 330], [880, 270], [960, 190]], 6, 9, 4);
const MAKS = 236;

/** Runup-flate langs høyre skråning opp til høyde y. */
function oppskyll(y: number): string {
  const pts: P[] = [];
  for (const p of HOYRE) if (p[1] >= y) pts.push(p);
  const siste = pts[pts.length - 1];
  return `M${V1 - 20} ${HAV} ${pts.map((p) => `L${p[0]} ${p[1] - 4}`).join(" ")} L${siste[0]} ${y} Q ${siste[0] - 30} ${y + 18} ${V1 - 40} ${HAV - 2} Z`;
}

const Landskap = memo(function Landskap() {
  return (
    <g aria-hidden="true">
      <path d={`M0 540 ${VENSTRE.map((p) => `L${p[0]} ${p[1]}`).join(" ")} L${V0 + 40} 470 L${V1 - 40} 470 ${HOYRE.map((p) => `L${p[0]} ${p[1]}`).join(" ")} L960 540 Z`} fill={`url(#${ID}-berg)`} />
      <path d={`M0 540 L0 110 L120 120 L200 250 L290 400 L${V0 + 40} 480 L${V1 - 40} 480 L860 360 L960 290 L960 540 Z`} fill="#2a2f36" opacity={0.5} data-nocheck="" />
      <Skog pr={HOYRE} fra={850} til={950} tett={15} seed={4} h={22} />
      <Skog pr={VENSTRE} fra={10} til={80} tett={15} seed={9} h={20} />
    </g>
  );
});

type S = { sprekk: number; glid: number; sprut: number; bolge: number; opp: number; varsel: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });
const FJORD = L("fjord", 540, 452, { color: "#bae6fd", size: 13, badge: [540, 452] });
const BYGD = L("bygd på motsatt side", 860, 410, { color: "#f8fafc", size: 13, at: [830, 326], badge: [860, 410] });

const etiketter: Lab[][] = [
  [FJORD, BYGD, L("sprekk bak fjellpartiet utvider seg", 330, 70, { color: "#fca5a5", weight: 800, at: [150, 100], badge: [330, 70] }), L("varseltegn: mange steinsprang", 360, 160, { color: "#fde68a", size: 13, at: [250, 236], badge: [360, 160] })],
  [FJORD, BYGD, L("fjellpartiet glir ut langs et glideplan", 420, 120, { color: "#fca5a5", weight: 800, at: [230, 220], badge: [420, 120] })],
  [FJORD, BYGD, L("massene fortrenger vannet", 420, 250, { color: K.regn, weight: 800, at: [345, 330], badge: [420, 250] })],
  [FJORD, BYGD, L("flodbølgen krysser fjorden", 560, 280, { color: K.regn, weight: 800, at: [620, 350], badge: [560, 280] })],
  [
    FJORD, BYGD,
    L("oppskyllingshøyde", 590, 214, { color: K.varm, weight: 800, at: [690, MAKS], badge: [590, 214] }),
    L("Tafjord 1934: inntil 61 moh.", 590, 236, { color: "#fed7aa", size: 13, badge: [590, 236] }),
  ],
];

const def: Def<S> = {
  id: "naturfare-fjellskred",
  tekst: {
    heading: "Fjellskred i fjord blir flodbølge",
    title:
      "Tverrsnitt av en fjord med en bratt fjellside til venstre og en bygd i lien på motsatt side. Først utvider en sprekk seg bak et fjellparti, og det går mange steinsprang. Så glir fjellpartiet ut langs et glideplan og stuper i fjorden. Massene fortrenger vannet og lager en flodbølge som krysser fjorden. På motsatt side skyller vannet høyt opp på land. Oppskyllingshøyden ved Tafjord-skredet i 1934 var på det meste 61 meter over havet.",
    caption: "",
  },
  faser: ["Sprekken vokser", "Fjellpartiet glir ut", "Vannet fortrenges", "Bølgen krysser fjorden", "Oppskylling"],
  status: [
    "1. En sprekk bak et fjellparti kan utvide seg over mange år. Ved Tafjord var sprekken kjent i 60 år, og fjellet var urolig med mange steinsprang månedene før skredet.",
    "2. Når fjellpartiet mister festet, glir det ut langs et glideplan. I Tafjord i 1934 løsnet om lag 3 millioner kubikkmeter stein.",
    "3. Store steinmasser som treffer fjorden, fortrenger vannet brått. Det lager en flodbølge.",
    "4. Flodbølgen sprer seg over fjorden og kan ramme bygder et stykke unna selve skredet.",
    "5. På land skyller vannet oppover lien. Oppskyllingshøyden er hvor høyt vannet når opp i terrenget, ikke bølgehøyden ute på fjorden. I Tafjord nådde vannet på det meste 61 meter over havet.",
  ],
  bilder: [
    { sprekk: 0.2, glid: 0, sprut: 0, bolge: 0, opp: 0, varsel: 0 },
    { sprekk: 1, glid: 0, sprut: 0, bolge: 0, opp: 0, varsel: 1 },
    { sprekk: 1, glid: 1, sprut: 0, bolge: 0, opp: 0, varsel: 0 },
    { sprekk: 1, glid: 1, sprut: 1, bolge: 0.1, opp: 0, varsel: 0 },
    { sprekk: 1, glid: 1, sprut: 0.2, bolge: 1, opp: 0, varsel: 0 },
    { sprekk: 1, glid: 1, sprut: 0, bolge: 1, opp: 1, varsel: 0 },
  ],
  etiketter,
  keys: [
    { text: "fjellpartiet som glir ut", color: "#b45309", kind: "fill" },
    { text: "sprekk og glideplan", color: "#fca5a5", kind: "dash" },
    { text: "flodbølge og oppskylling", color: K.regn, kind: "fill" },
    { text: "oppskyllingshøyde", color: K.varm, kind: "dash" },
  ],
  notes: ["Konstruert fjord, ikke i målestokk", "Tall fra Tafjord 1934 (NVE)"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const g = Math.min(1, s.glid);
    const dx = 150 * g * g;
    const dy = 205 * g * g;
    const rot = 18 * g;
    const sprekkB = 3 + s.sprekk * 9;
    const xc = V0 + 30 + (V1 - V0 - 70) * Math.min(1, s.bolge);
    const amp = 30 * Math.min(1, s.sprut + s.bolge) * (1 - 0.5 * s.opp);
    const flate: P[] = [];
    for (let x = V0 - 6; x <= V1 + 10; x += 8) flate.push([x, HAV - amp * Math.exp(-(((x - xc) / 46) ** 2)) + Math.sin(x / 18 + sek * 2) * 1.5]);
    const oppY = HAV - (HAV - MAKS) * Math.min(1, s.opp);
    const sb = (sek * 0.5) % 1;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#35597a" />
            <stop offset="100%" stopColor="#9bbad0" />
          </linearGradient>
          <linearGradient id={`${ID}-berg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c838a" />
            <stop offset="100%" stopColor="#3f454c" />
          </linearGradient>
          <linearGradient id={`${ID}-vann`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3f86b8" />
            <stop offset="100%" stopColor="#123a59" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <path d={`${linjeD(flate)} L${V1 + 10} 540 L${V0 - 6} 540 Z`} fill={`url(#${ID}-vann)`} data-nocheck="" />
        <Landskap />
        {/* sprekk og glideplan */}
        <path d={`M150 ${100} L${150 + sprekkB} 104 L${158 + sprekkB} 160 L${150} 156 Z`} fill="#111827" opacity={op(1 - g)} />
        <path d="M150 100 L290 330" stroke="#fca5a5" strokeWidth={2.5} strokeDasharray="7 6" opacity={op(0.4 + 0.6 * Math.max(s.sprekk * (1 - g), g))} />
        {/* fjellpartiet */}
        <g transform={`translate(${dx} ${dy}) rotate(${rot} 200 170)`}>
          <path d="M154 98 L196 116 L262 228 L250 252 L214 236 L160 160 Z" fill="#b45309" stroke="#fde68a" strokeWidth={1.6} opacity={0.95} />
          <path d="M170 130 L230 210 M190 120 L240 200" stroke="#7c2d12" strokeWidth={1.5} opacity={0.7} data-nocheck="" />
        </g>
        {/* vannet foran det som er under vannflaten */}
        <path d={`${linjeD(flate)} L${V1 + 10} 540 L${V0 - 6} 540 Z`} fill="#1f5f8f" opacity={0.55} data-nocheck="" />
        {/* steinsprang som varseltegn */}
        <g opacity={op(s.varsel)}>
          {[0, 0.4, 0.75].map((o, i) => {
            const t = (sb + o) % 1;
            return <circle key={i} cx={230 + t * 70} cy={200 + t * 150} r={5} fill="#d1d5db" stroke="#111827" strokeWidth={1} />;
          })}
        </g>
        {/* sprut */}
        <g opacity={op(s.sprut)}>
          {[-30, -12, 6, 22, 40].map((o, i) => (
            <path key={i} d={`M${340 + o} ${HAV - 4} q ${o * 0.4} -${40 + i * 6} ${o * 0.9} -${10 + i * 4}`} fill="none" stroke="#e0f2fe" strokeWidth={3} strokeLinecap="round" />
          ))}
        </g>
        <Pil pts={[[xc - 60, HAV - 50], [xc + 40, HAV - 50]]} farge={K.regn} w={4} opacity={op(Math.min(s.bolge, 1 - s.opp) * 1.2)} />
        {/* oppskylling */}
        {s.opp > 0.02 ? <path d={oppskyll(oppY)} fill="#5aa7d6" stroke="#e0f2fe" strokeWidth={1.5} opacity={0.9} /> : null}
        <line x1={690} y1={MAKS} x2={940} y2={MAKS} stroke={K.varm} strokeWidth={2.5} strokeDasharray="8 6" opacity={op(s.opp)} />
        <Pil pts={[[750, HAV - 4], [750, MAKS + 6]]} farge={K.varm} w={3} opacity={op(s.opp)} />
        <Hus x={818} y={336} w={22} />
        <Hus x={852} y={302} w={22} farge="#d6b48a" />
        <Hus x={900} y={246} w={22} farge="#cbbfa6" />
      </>
    );
  },
};

export const NaturfareFjellskredFigur = lagFigur(def);
