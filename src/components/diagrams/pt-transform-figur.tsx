/**
 * Figur 2.12 (Geofag 1, «Platetektonikk», «Transforme plategrenser»): kart over en midthavsrygg som er delt i to
 * segmenter av en transformforkastning, med inaktive bruddsoner utenfor.
 *
 * Følger kapitteltekstens forklaring (Wilson, 1965): bare mellom ryggsegmentene beveger platene seg mot hverandre
 * sidelengs, og der kommer jordskjelvene. Utenfor ryggaksene beveger havbunnen seg i samme retning på begge sider
 * av bruddsonen, så den er uten jordskjelv. Ligger det høyre segmentet lenger nord enn det venstre, er bevegelsen
 * venstregående (sinistral). Fargene viser alder: rød er ung og varm havbunn ved ryggen, blå er eldre og kaldere.
 * Konstruert kart, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { Stjerne } from "./indre-kit";
import { L, PT, blandFarge } from "./pt-geo";

const V = 380;
const H = 580;
const TY = 290;
const UNG = "#e2553a";
const GAMMEL = "#2f5f8f";

type S = { alder: number; bev: number; trans: number; brudd: number };

const etiketter: Lab[][] = [
  [
    L("ryggsegment", 230, 470, { color: PT.varmLys, at: [V, 440], badge: [230, 470] }),
    L("ryggsegment", 730, 80, { color: PT.varmLys, at: [H, 110], badge: [730, 80] }),
    L("forskjøvet: ryggen er ikke én rett linje", 480, 520, { color: PT.dempet, size: 13, weight: 600, badge: [480, 520] }),
  ],
  [
    L("ung, varm havbunn ved ryggen", 760, 470, { color: PT.varmLys, at: [H + 14, 400], badge: [760, 470] }),
    L("eldre, kaldere havbunn", 140, 60, { color: PT.kaldLys, at: [100, 160], badge: [140, 60] }),
    L("havbunnen glir bort fra ryggen", 480, 520, { color: PT.bevegelse, size: 13, badge: [480, 520] }),
  ],
  [
    L("transformforkastning: aktiv", 480, 200, { color: PT.skjelv, at: [470, TY - 2], badge: [480, 200] }),
    L("platene glir motsatt vei", 480, 380, { color: PT.bevegelse, at: [480, TY + 36], badge: [480, 380] }),
    L("venstregående (sinistral)", 480, 520, { color: PT.dempet, size: 13, weight: 600, badge: [480, 520] }),
  ],
  [
    L("bruddsone: inaktiv", 170, 220, { color: PT.kaldLys, at: [180, TY], badge: [170, 220] }),
    L("bruddsone: inaktiv", 800, 220, { color: PT.kaldLys, at: [780, TY], badge: [800, 220] }),
    L("samme retning, ingen jordskjelv", 170, 380, { color: PT.bevegelse, at: [180, TY + 30], badge: [170, 380] }),
    L("ulik alder på hver side", 800, 380, { color: PT.dempet, at: [780, TY + 10], badge: [800, 380] }),
  ],
];

const def: Def<S> = {
  id: "pt-transform",
  tekst: {
    heading: "Transformforkastning og bruddsone sett ovenfra",
    title:
      "Kart over havbunnen sett ovenfra. En midthavsrygg er delt i to segmenter, tegnet som røde linjer, og det høyre segmentet ligger lenger nord enn det venstre. En vannrett linje binder dem sammen. Fargen på havbunnen viser alderen, fra rød og ung ved ryggene til blå og eldre lenger ut. Hvite piler viser at havbunnen glir bort fra ryggene. Mellom segmentene glir platene motsatt vei, og der viser gule stjerner jordskjelv: Det er den aktive transformforkastningen. Utenfor segmentene fortsetter linjen som en inaktiv bruddsone. Der glir havbunnen samme vei på begge sider, og det er ingen jordskjelv.",
    caption: "",
  },
  faser: ["Forskjøvet rygg", "Havbunnen glir", "Aktiv transform", "Inaktiv bruddsone"],
  status: [
    "1. En midthavsrygg er ikke én rett linje. Den er delt i segmenter som er forskjøvet i forhold til hverandre.",
    "2. Fra hvert segment glir ny havbunn ut til begge sider. Havbunnen er yngst og varmest ved ryggen og eldre og kaldere lenger unna.",
    "3. Mellom de to segmentene glir platene forbi hverandre i motsatt retning. Her låser forkastningen seg, og det kommer mange grunne jordskjelv.",
    "4. Utenfor ryggsegmentene glir havbunnen samme vei på begge sider. Bruddsonen er et arr i havbunnen uten jordskjelv, men alderen er ulik på hver side.",
  ],
  bilder: [
    { alder: 0, bev: 0, trans: 0, brudd: 0 },
    { alder: 0.25, bev: 0, trans: 0, brudd: 0 },
    { alder: 1, bev: 1, trans: 0, brudd: 0 },
    { alder: 1, bev: 0.5, trans: 1, brudd: 0 },
    { alder: 1, bev: 0.5, trans: 0.3, brudd: 1 },
  ],
  etiketter,
  keys: [
    { text: "midthavsrygg", color: UNG, kind: "line" },
    { text: "ung, varm havbunn", color: UNG, kind: "fill" },
    { text: "eldre, kald havbunn", color: GAMMEL, kind: "fill" },
    { text: "jordskjelv", color: PT.skjelv, kind: "fill" },
  ],
  notes: ["Konstruert kart sett ovenfra, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.2) % 1;
    const kol = Array.from({ length: 48 }, (_, i) => i * 20);
    const farge = (alder: number) => blandFarge(UNG, GAMMEL, Math.min(1, alder / 380));
    const grunn = "#2b4a66";
    return (
      <>
        <rect x={0} y={0} width={960} height={540} fill={grunn} data-nocheck="" />
        <g opacity={op(s.alder)}>
          {kol.map((x) => (
            <g key={x}>
              <rect x={x} y={0} width={20.5} height={TY} fill={farge(Math.abs(x + 10 - H))} />
              <rect x={x} y={TY} width={20.5} height={540 - TY} fill={farge(Math.abs(x + 10 - V))} />
            </g>
          ))}
        </g>
        {/* bruddsoner */}
        <g opacity={op(0.45 + 0.55 * s.brudd)}>
          <path d={`M0 ${TY} L${V} ${TY}`} stroke="#dbeafe" strokeWidth={2.5} strokeDasharray="10 7" />
          <path d={`M${H} ${TY} L960 ${TY}`} stroke="#dbeafe" strokeWidth={2.5} strokeDasharray="10 7" />
        </g>
        {/* transformforkastningen */}
        <path d={`M${V} ${TY} L${H} ${TY}`} stroke={PT.skjelv} strokeWidth={3 + 3 * s.trans} opacity={op(0.6 + 0.4 * s.trans)} />
        {/* ryggsegmenter */}
        <path d={`M${V} ${TY} L${V} 540`} stroke={UNG} strokeWidth={9} />
        <path d={`M${V} ${TY} L${V} 540`} stroke={PT.magmaLys} strokeWidth={2.5} />
        <path d={`M${H} 0 L${H} ${TY}`} stroke={UNG} strokeWidth={9} />
        <path d={`M${H} 0 L${H} ${TY}`} stroke={PT.magmaLys} strokeWidth={2.5} />
        {/* bevegelse fra ryggene */}
        <g opacity={op(s.bev)}>
          {[150, 230].map((y) => (
            <g key={y}>
              <Pil pts={[[H - 20, y], [H - 110, y]]} farge={PT.bevegelse} w={4} />
              <Pil pts={[[H + 20, y], [H + 110, y]]} farge={PT.bevegelse} w={4} />
            </g>
          ))}
          {[360, 440].map((y) => (
            <g key={y}>
              <Pil pts={[[V - 20, y], [V - 110, y]]} farge={PT.bevegelse} w={4} />
              <Pil pts={[[V + 20, y], [V + 110, y]]} farge={PT.bevegelse} w={4} />
            </g>
          ))}
        </g>
        {/* relativ bevegelse langs transformen */}
        <g opacity={op(s.trans)}>
          <Pil pts={[[540, TY - 28], [420, TY - 28]]} farge={PT.bevegelse} w={5} />
          <Pil pts={[[420, TY + 28], [540, TY + 28]]} farge={PT.bevegelse} w={5} />
          <Strom pts={[[560, TY - 28], [400, TY - 28]]} farge={PT.hvit} antall={3} fase={fase} r={3} />
          <Strom pts={[[400, TY + 28], [560, TY + 28]]} farge={PT.hvit} antall={3} fase={fase} r={3} />
          {[410, 450, 500, 545].map((x, i) => (
            <Stjerne key={x} x={x} y={TY + (i % 2 ? 3 : -3)} r={9} fase={((sek * 0.6) + i * 0.27) % 1} />
          ))}
        </g>
        {/* samme retning langs bruddsonene */}
        <g opacity={op(s.brudd)}>
          <Pil pts={[[300, TY - 16], [200, TY - 16]]} farge={PT.bevegelse} w={4} />
          <Pil pts={[[300, TY + 16], [200, TY + 16]]} farge={PT.bevegelse} w={4} />
          <Pil pts={[[660, TY - 16], [760, TY - 16]]} farge={PT.bevegelse} w={4} />
          <Pil pts={[[660, TY + 16], [760, TY + 16]]} farge={PT.bevegelse} w={4} />
        </g>
        <g aria-hidden="true">
          <path d="M920 40 L920 14" stroke={PT.tekst} strokeWidth={2.5} />
          <path d={`M913 24 L920 12 L927 24 Z`} fill={PT.tekst} />
          <text x={920} y={58} textAnchor="middle" fontSize={14} fontWeight={800} fill={PT.tekst}>N</text>
        </g>
        <rect x={0} y={0} width={960} height={540} fill="none" stroke="#0b1620" strokeWidth={r1(2)} />
      </>
    );
  },
};

export const PtTransformFigur = lagFigur(def);
