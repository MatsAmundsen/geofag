/**
 * Figur 4.11 (geografi kap. 4, «Konvektiv nedbør»): byger som dannes når sola varmer bakken kraftig.
 *
 * Et forenklet tverrsnitt over et innlandslandskap en varm sommerdag. Sola varmer bakken, og noen flater blir
 * varmere enn andre. Varm luft stiger i bobler (konveksjon), avkjøles og blir mettet, og det dannes cumulusskyer.
 * Med sterke oppvinder vokser skya til en bygesky (cumulonimbus) med ambolt på toppen, der is og hagl kan dannes.
 * Bygen gir kraftig, men kortvarig og lokal nedbør, mens områdene like ved kan være tørre
 * (kapitteltekst: Dannevig et al., u.å.; UCAR, u.å.-a). Kvalitativt, uten høyder, temperaturer eller millimeter.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil, Skog, Sky, Sol, Strom } from "./klima-modell-kit";
import { K, bue, flateUnder, linjeD, op, ruProfil, yPaa, type P } from "./klima-modell-geo";

const ID = "kkv";
const XC = 480;
const SKYBASE = 300;
const PROFIL = ruProfil([[0, 436], [200, 428], [360, 440], [480, 444], [600, 440], [760, 426], [960, 432]], 21, 10, 4);

const Landskap = memo(function Landskap() {
  return (
    <g aria-hidden="true">
      <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-himmel)`} data-nocheck="" />
      <path d={flateUnder(PROFIL, 540)} fill={`url(#${ID}-bakke)`} />
      {/* åker som varmes mer enn skogen rundt */}
      <path d={`M${XC - 110} ${yPaa(PROFIL, XC - 110) + 1} ${PROFIL.filter(([x]) => x > XC - 110 && x < XC + 110).map(([x, y]) => `L${x} ${y.toFixed(1)}`).join(" ")} L${XC + 110} ${yPaa(PROFIL, XC + 110) + 1} L${XC + 110} ${yPaa(PROFIL, XC + 110) + 12} L${XC - 110} ${yPaa(PROFIL, XC - 110) + 12} Z`} fill="#d9b55a" data-nocheck="" />
      <Skog pr={PROFIL} fra={20} til={340} tett={13} seed={11} h={26} />
      <Skog pr={PROFIL} fra={620} til={940} tett={13} seed={12} h={26} farge="#2f6b45" />
      {[160, 186, 820].map((x, i) => (
        <g key={x} data-nocheck="">
          <rect x={x} y={yPaa(PROFIL, x) - 13} width={16} height={12} fill={i % 2 ? "#c9a27a" : "#b4483c"} />
          <polygon points={`${x - 2},${yPaa(PROFIL, x) - 13} ${x + 8},${yPaa(PROFIL, x) - 21} ${x + 18},${yPaa(PROFIL, x) - 13}`} fill="#3a2b25" />
        </g>
      ))}
      <path d={linjeD(PROFIL)} fill="none" stroke="#0b141d" strokeOpacity={0.5} strokeWidth={2} data-nocheck="" />
    </g>
  );
});

/** Varmebobler som stiger fra åkeren. */
function Bobler({ o, sek, topp }: { o: number; sek: number; topp: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={op(o)} aria-hidden="true" data-nocheck="">
      {Array.from({ length: 7 }, (_, i) => {
        const t = (sek * 0.18 + i / 7) % 1;
        const x = XC - 60 + ((i * 37) % 120) + Math.sin(t * 6 + i) * 8;
        const y = 430 - t * (430 - topp);
        const r = 10 + t * 12;
        return <circle key={i} cx={x} cy={y} r={r} fill="#ff9f5a" fillOpacity={0.18 * (1 - t * 0.6)} stroke="#ffb27a" strokeOpacity={0.55 * (1 - t * 0.5)} strokeWidth={2} />;
      })}
    </g>
  );
}

/** Kraftig, lokal byge under skya. */
function Byge({ o, sek }: { o: number; sek: number }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={op(o)} aria-hidden="true" data-nocheck="">
      <path d={`M${XC - 92} ${SKYBASE + 20} L${XC + 92} ${SKYBASE + 20} L${XC + 76} 440 L${XC - 104} 440 Z`} fill="#64748b" opacity={0.35} />
      {Array.from({ length: 22 }, (_, i) => {
        const x = XC - 92 + i * 8.6;
        return [0, 0.5].map((k) => {
          const off = (sek * 230 + i * 29 + k * 120) % 120;
          return <line key={`${i}-${k}`} x1={x} y1={SKYBASE + 24 + off} x2={x - 7} y2={SKYBASE + 48 + off} stroke={K.regn} strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />;
        });
      })}
    </g>
  );
}

/** Lyn som blinker av og til. */
function Lyn({ o, sek }: { o: number; sek: number }) {
  if (o <= 0.01) return null;
  const blink = sek === 0 ? 1 : (sek * 0.9) % 3 < 0.25 ? 1 : 0.12;
  return (
    <polyline points={`${XC + 40},${SKYBASE + 10} ${XC + 22},${SKYBASE + 60} ${XC + 40},${SKYBASE + 64} ${XC + 18},${SKYBASE + 120}`} fill="none" stroke="#fde047" strokeWidth={4} strokeLinejoin="round" opacity={op(o * blink)} aria-hidden="true" data-nocheck="" />
  );
}

const AMBOLT = `M${XC - 70} 92 Q ${XC - 150} 70 ${XC - 190} 60 Q ${XC - 40} 36 ${XC + 210} 52 Q ${XC + 250} 62 ${XC + 200} 74 Q ${XC + 90} 82 ${XC + 70} 96 Z`;

type S = { sol: number; varme: number; bobler: number; cu: number; cb: number; byge: number; vind: number; oppvind: number; regn: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#1f3a52", ...extra });
const AKER = L("åker som varmes raskt", XC, 486, { color: "#fde68a", size: 13, at: [XC, 446], badge: [XC, 486] });

const etiketter: Lab[][] = [
  [AKER, L("sola varmer bakken kraftig", 250, 160, { color: K.sol, at: [XC - 40, 420], badge: [250, 160] }), L("skogen varmes langsommere", 800, 380, { color: K.gronn, size: 13, badge: [800, 380] })],
  [AKER, L("varm luft stiger i bobler: konveksjon", XC + 200, 330, { color: K.varm, at: [XC + 40, 360], badge: [XC + 200, 330] }), L("lufta avkjøles når den stiger", XC + 200, 360, { color: K.kald, size: 13, badge: [XC + 200, 370] })],
  [AKER, L("lufta blir mettet: cumulus", XC + 220, 250, { color: K.tekst, at: [XC + 70, 270], badge: [XC + 220, 250] }), L("kondensasjonsnivå", 900, SKYBASE + 8, { color: K.dempet, size: 12, anchor: "end", badge: [910, SKYBASE] })],
  [
    AKER,
    L("sterke oppvinder: skya vokser høyt", XC + 230, 200, { color: K.varm, at: [XC + 30, 220], badge: [XC + 230, 200] }),
    L("bygesky (cumulonimbus)", 210, 230, { color: K.tekst, at: [XC - 70, 220], badge: [210, 230] }),
    L("ambolt: is og hagl kan dannes øverst", 480, 26, { color: K.is, size: 13, at: [XC + 120, 60], badge: [480, 26] }),
  ],
  [
    L("bygesky (cumulonimbus)", 210, 230, { color: K.tekst, at: [XC - 70, 220], badge: [210, 230] }),
    L("kraftig, kortvarig byge på et lite område", XC, 500, { color: K.regn, at: [XC, 440], badge: [XC, 500] }),
    L("kald luft strømmer ut langs bakken", 800, 400, { color: K.kald, size: 13, at: [XC + 180, 420], badge: [800, 400] }),
    L("tørt og sol like ved", 130, 380, { color: K.sol, size: 13, badge: [130, 380] }),
  ],
];

const def: Def<S> = {
  id: "klima-konvektiv",
  tekst: {
    heading: "Konvektiv nedbør: byger en varm sommerdag",
    title:
      "Tverrsnitt over et innlandslandskap en varm sommerdag. Sola varmer bakken, og en åker blir varmere enn skogen rundt. Varm luft stiger i bobler, avkjøles og blir mettet, og det dannes en cumulussky. Sterke oppvinder får skya til å vokse til en bygesky, cumulonimbus, med ambolt på toppen. Bygen gir kraftig, kortvarig regn og kanskje torden på et lite område, mens det er tørt like ved. Ingen tall.",
    caption: "",
  },
  faser: ["Sterk oppvarming", "Lufta stiger", "Cumulus", "Cumulonimbus", "Kraftig byge"],
  status: [
    "1. En varm sommerdag varmer sola bakken kraftig. Noen flater, som en åker, blir varmere enn skogen rundt, og lufta over dem varmes mest.",
    "2. Den varme lufta stiger i bobler. Det kalles konveksjon. Mens lufta stiger, utvider den seg og avkjøles.",
    "3. Når lufta er avkjølt til den er mettet, kondenserer vanndampen, og det dannes en cumulussky med flat bunn.",
    "4. Er lufta ustabil, fortsetter den å stige med sterke oppvinder. Skya vokser til en høy bygesky, cumulonimbus. Øverst er det så kaldt at det dannes is og kanskje hagl.",
    "5. Bygen gir kraftig regn, kanskje torden og hagl, men bare i kort tid og på et lite område. Konvektiv nedbør er vanligst over land om sommeren.",
  ],
  bilder: [
    { sol: 0.6, varme: 0.2, bobler: 0, cu: 0, cb: 0, byge: 0, vind: 0, oppvind: 0.05, regn: 0 },
    { sol: 1, varme: 1, bobler: 0, cu: 0, cb: 0, byge: 0, vind: 0, oppvind: 0.1, regn: 0 },
    { sol: 1, varme: 1, bobler: 1, cu: 0, cb: 0, byge: 0, vind: 0, oppvind: 0.4, regn: 0 },
    { sol: 1, varme: 1, bobler: 1, cu: 1, cb: 0, byge: 0, vind: 0, oppvind: 0.55, regn: 0 },
    { sol: 0.8, varme: 0.9, bobler: 1, cu: 1, cb: 1, byge: 0, vind: 0, oppvind: 1, regn: 0.1 },
    { sol: 0.8, varme: 0.4, bobler: 0.3, cu: 1, cb: 1, byge: 1, vind: 1, oppvind: 0.6, regn: 1 },
  ],
  etiketter,
  keys: [
    { text: "varm luft som stiger", color: K.varm, kind: "line" },
    { text: "kald luft fra bygen", color: K.kald, kind: "line" },
    { text: "nedbør", color: K.regn, kind: "dash" },
  ],
  notes: ["Forenklet tverrsnitt, ikke i målestokk", "Kvalitativt: ingen høyder, temperaturer eller millimeter"],
  viewBox: "0 0 960 540",
  under: (s, fase) => (
    <Maalere
      rader={[
        { navn: "Oppvind", verdi: s.oppvind, farge: "#f4a259", tekst: fase <= 1 ? "svak" : fase <= 3 ? "tiltar" : fase === 4 ? "sterk" : "svekkes" },
        { navn: "Nedbørintensitet under skya", verdi: s.regn, farge: "#93c5fd", tekst: fase <= 3 ? "ingen" : fase === 4 ? "begynner" : "svært høy" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const f = (sek * 0.08) % 1;
    const opp: P[] = [[XC, 420], [XC + 6, SKYBASE + 20], [XC, 110]];
    const utL: P[] = bue([XC - 60, 432], [XC - 140, 434], [XC - 250, 430], 10);
    const utR: P[] = bue([XC + 60, 432], [XC + 140, 434], [XC + 250, 430], 10);
    const cbO = Math.max(0.001, s.cb);
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-himmel`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2f5f8a" />
            <stop offset="100%" stopColor="#82b4d6" />
          </linearGradient>
          <linearGradient id={`${ID}-bakke`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f7a3a" />
            <stop offset="100%" stopColor="#253b1d" />
          </linearGradient>
        </KlimaDefs>
        <Landskap />
        <Sol id={ID} x={120} y={80} r={32} opacity={0.4 + 0.6 * s.sol} />
        <g opacity={op(s.sol * (1 - s.cb * 0.7))}>
          {[XC - 80, XC, XC + 80].map((x) => (
            <Pil key={x} pts={[[x - 160, 70], [x - 20, 410]]} farge={K.sol} w={3} kant={false} />
          ))}
        </g>
        <path d={`M${XC - 110} 438 Q ${XC} 420 ${XC + 110} 438`} stroke="#ff7a45" strokeWidth={8} fill="none" opacity={op(s.varme * 0.7)} data-nocheck="" />
        <Bobler o={s.bobler * (1 - s.byge * 0.7)} sek={sek} topp={SKYBASE + 20} />
        {/* cumulus som vokser til cumulonimbus */}
        <Sky id={ID} x={XC} y={SKYBASE - 16} s={1.25} opacity={Math.max(0.001, s.cu)} mork={0.4 + 0.6 * s.cb} />
        {[[XC - 10, SKYBASE - 80, 1.25], [XC + 10, SKYBASE - 140, 1.15], [XC - 6, SKYBASE - 196, 1.05], [XC + 4, 120, 0.95]].map(([x, y, sc], i) => (
          <Sky key={i} id={ID} x={x} y={y} s={sc} opacity={cbO} />
        ))}
        <path d={AMBOLT} fill={`url(#${ID}-sky)`} opacity={op(s.cb)} data-nocheck="" />
        <g opacity={op(s.cb * (1 - s.byge * 0.5))}>
          <Pil pts={opp} farge={K.varmSterk} w={6} />
          <Strom pts={opp} farge="#f8fafc" fase={(f * 1.8) % 1} antall={4} r={4.5} />
        </g>
        <Byge o={s.byge} sek={sek} />
        <Lyn o={s.byge} sek={sek} />
        <g opacity={op(s.vind)}>
          <Pil pts={utL} farge={K.kald} w={5} />
          <Pil pts={utR} farge={K.kald} w={5} />
        </g>
        <line x1={260} y1={SKYBASE + 4} x2={700} y2={SKYBASE + 4} stroke="#e2e8f0" strokeOpacity={0.4 * s.cu} strokeDasharray="6 8" strokeWidth={1.5} data-nocheck="" />
      </>
    );
  },
};

export const KlimaKonvektivFigur = lagFigur(def);
