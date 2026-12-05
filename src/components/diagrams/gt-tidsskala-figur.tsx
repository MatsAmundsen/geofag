/**
 * Figur 7.1 (Geofag 1, «Geologisk tid og datering», «Hvor gammel er jorda, og hvordan deler vi inn tiden?»):
 * den geologiske tidsskalaen i tre zoomtrinn, fra hele jordas historie til fanerozoikum og kenozoikum,
 * med de fem store masseutryddelsene.
 *
 * Alle grenser er fra ICS-kartet v2026/06 (Cohen mfl., 2026), og lengdene er tegnet i riktig forhold innenfor
 * hver stolpe. Masseutryddelsene følger Earle (2019b) og Delsett mfl. (2022). Sen devon er plassert
 * ved ca. 374 millioner år etter Delsett mfl. (2022). Fargene er ICS-fargene.
 */
import { createElement } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { GT, ICS, L } from "./gt-geo";

const X0 = 60;
const X1 = 900;
const W = X1 - X0;
const tA = (ma: number) => X0 + (W * (4567 - ma)) / 4567;
const tB = (ma: number) => X0 + (W * (538.8 - ma)) / 538.8;
const tC = (ma: number) => X0 + (W * (66 - ma)) / 66;

const Y1 = 58;
const H1 = 50;
const Y2 = 190;
const H2E = 34;
const H2P = 58;
const Y3 = 412;
const H3 = 52;

type Seg = { navn: string; fra: number; til: number; farge: string; kort?: string; mork?: boolean };

const EONER: Seg[] = [
  { navn: "Hadeikum", fra: 4567, til: 4031, farge: ICS.hadeikum, mork: true },
  { navn: "Arkeikum", fra: 4031, til: 2500, farge: ICS.arkeikum, mork: true },
  { navn: "Proterozoikum", fra: 2500, til: 538.8, farge: ICS.proterozoikum, mork: true },
  { navn: "Fanerozoikum", fra: 538.8, til: 0, farge: ICS.fanerozoikum, kort: "F" },
];
const ERAER: Seg[] = [
  { navn: "Paleozoikum", fra: 538.8, til: 251.902, farge: ICS.paleozoikum },
  { navn: "Mesozoikum", fra: 251.902, til: 66, farge: ICS.mesozoikum },
  { navn: "Kenozoikum", fra: 66, til: 0, farge: ICS.kenozoikum },
];
const PERIODER: Seg[] = [
  { navn: "Kambrium", kort: "Є", fra: 538.8, til: 486.85, farge: ICS.kambrium },
  { navn: "Ordovicium", kort: "O", fra: 486.85, til: 443.1, farge: ICS.ordovicium, mork: true },
  { navn: "Silur", kort: "S", fra: 443.1, til: 419.62, farge: ICS.silur },
  { navn: "Devon", kort: "D", fra: 419.62, til: 358.86, farge: ICS.devon },
  { navn: "Karbon", kort: "C", fra: 358.86, til: 298.9, farge: ICS.karbon },
  { navn: "Perm", kort: "P", fra: 298.9, til: 251.902, farge: ICS.perm },
  { navn: "Trias", kort: "T", fra: 251.902, til: 201.4, farge: ICS.trias, mork: true },
  { navn: "Jura", kort: "J", fra: 201.4, til: 143.1, farge: ICS.jura },
  { navn: "Kritt", kort: "K", fra: 143.1, til: 66, farge: ICS.kritt },
  { navn: "Paleogen", kort: "Pg", fra: 66, til: 23.04, farge: ICS.paleogen },
  { navn: "Neogen", kort: "N", fra: 23.04, til: 2.58, farge: ICS.neogen },
  { navn: "Kvartær", kort: "Q", fra: 2.58, til: 0, farge: ICS.kvartaer },
];
const KENO: Seg[] = [
  { navn: "Paleogen", fra: 66, til: 23.04, farge: ICS.paleogen },
  { navn: "Neogen", fra: 23.04, til: 2.58, farge: ICS.neogen },
  { navn: "Kvartær", kort: "Q", fra: 2.58, til: 0, farge: ICS.kvartaer },
];
const UTRYDDELSER = [
  { navn: "slutten av ordovicium", ma: 443.1, tall: "ca. 445–443" },
  { navn: "sen devon", ma: 374, tall: "ca. 374" },
  { navn: "perm–trias", ma: 251.902, tall: "251,9" },
  { navn: "trias–jura", ma: 201.4, tall: "201,4" },
  { navn: "kritt–paleogen", ma: 66, tall: "66,0" },
];

const tall = (v: number) => String(v).replace(".", ",");

type S = { eon: number; zoom: number; per: number; mass: number; keno: number };

const etiketter: Lab[][] = [
  [
    L("jorda og solsystemet: 4567 millioner år", 150, 140, { color: GT.tekst, size: 13, at: [tA(4567) + 2, Y1 + H1], badge: [40, 140] }),
    L("i dag", 905, 140, { color: GT.tekst, size: 13, anchor: "end", at: [tA(0) - 2, Y1 + H1], badge: [920, 140] }),
    L("fanerozoikum: bare ca. 12 prosent av tiden", 760, 30, { color: ICS.fanerozoikum, size: 13, at: [tA(270), Y1], badge: [760, 30] }),
  ],
  [
    L("fanerozoikum forstørret over åtte ganger", 480, 166, { color: GT.skala, size: 13, at: [600, 160], badge: [480, 166] }),
    L("538,8 millioner år", X0 + 4, Y2 - 10, { color: GT.tekst, size: 13, anchor: "start", at: [X0 + 2, Y2], badge: [40, Y2 - 14] }),
  ],
  [
    L("12 perioder med ICS-fargene", 480, 372, { color: GT.skala, size: 13, badge: [480, 372] }),
    L("kambrium: mange fossiler", tB(512), 372, { color: GT.tekst, size: 13, at: [tB(512), Y2 + H2E + H2P], badge: [tB(512), 372] }),
  ],
  [
    ...UTRYDDELSER.map((u, i) =>
      L(`${u.navn}: ${u.tall} millioner år`, [150, 300, 470, 640, 800][i], i % 2 ? 380 : 356, {
        color: GT.hvit,
        size: 13,
        at: [tB(u.ma), Y2 + H2E + H2P + 4],
        badge: [[150, 300, 470, 640, 800][i], i % 2 ? 380 : 356],
      }),
    ),
  ],
  [
    L("kvartær: istidene, 2,58 millioner år", 800, 492, { color: ICS.kvartaer, size: 13, at: [tC(1.3), Y3 + H3], badge: [800, 492] }),
    L("holocen: de siste 11 700 årene", 860, 392, { color: GT.tekst, size: 13, anchor: "end", at: [X1 - 1, Y3], badge: [900, 392] }),
    L("66,0 millioner år", X0 + 4, Y3 - 10, { color: GT.tekst, size: 13, anchor: "start", at: [X0 + 2, Y3], badge: [40, Y3 - 14] }),
  ],
];

function Stolpe({ seg, t, y, h, op: o, font, visKort }: { seg: Seg[]; t: (ma: number) => number; y: number; h: number; op: number; font: number; visKort?: boolean }) {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      {seg.map((s) => {
        const x = t(s.fra);
        const w = t(s.til) - x;
        const tekst = w > s.navn.length * font * 0.62 ? s.navn : visKort && s.kort && w > font * 0.9 ? s.kort : "";
        return (
          <g key={s.navn + s.fra}>
            <rect x={r1(x)} y={y} width={r1(Math.max(w, 1.2))} height={h} fill={s.farge} stroke="#0b1620" strokeWidth={1.2} />
            {tekst ? (
              <text x={r1(x + w / 2)} y={y + h / 2 + font * 0.36} textAnchor="middle" fontSize={font} fontWeight={800} fill={s.mork ? "#ffffff" : "#0b1620"}>
                {tekst}
              </text>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

const CHIP = "inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-0.5 text-xs leading-snug";
function Chips({ rader }: { rader: { farge: string; tekst: string }[] }) {
  return createElement(
    "ul",
    { className: "mt-2 flex flex-wrap gap-1.5", "aria-label": "Tidsavsnitt i dette steget" },
    rader.map((r) =>
      createElement(
        "li",
        { key: r.tekst, className: CHIP },
        createElement("span", { "aria-hidden": true, className: "inline-block size-3 shrink-0 rounded-sm", style: { background: r.farge } }),
        r.tekst,
      ),
    ),
  );
}
const rad = (s: Seg) => ({ farge: s.farge, tekst: `${s.navn} ${tall(s.fra)}–${s.til === 0 ? "i dag" : tall(s.til)}` });

const def: Def<S> = {
  id: "gt-tidsskala",
  tekst: {
    heading: "Den geologiske tidsskalaen: zoom inn på jordas historie",
    title:
      "Tre vannrette stolper. Den øverste viser hele jordas historie fra 4567 millioner år siden til i dag, delt i de fire eonene hadeikum, arkeikum, proterozoikum og fanerozoikum. Fanerozoikum er bare en smal stripe helt til høyre. Den midterste stolpen forstørrer fanerozoikum og viser æraene paleozoikum, mesozoikum og kenozoikum og de tolv periodene fra kambrium til kvartær. Fem hvite streker markerer de store masseutryddelsene. Den nederste stolpen forstørrer kenozoikum, de siste 66 millioner årene, med paleogen, neogen og kvartær.",
    caption: "",
  },
  faser: ["Fire eoner", "Zoom: fanerozoikum", "Perioder", "Masseutryddelser", "Zoom: kenozoikum"],
  status: [
    "1. Hele jordas historie på én stolpe. Prekambrium, de tre første eonene, utgjør nesten 90 prosent av tiden.",
    "2. Vi forstørrer fanerozoikum, tiden med mange fossiler. Den er delt i tre æraer: oldtiden, middeltiden og nytiden.",
    "3. Æraene er delt i perioder. Grensene er satt der fossilene i lagene endrer seg mye.",
    "4. De fem store masseutryddelsene. To av dem markerer grensene mellom æraene: perm–trias og kritt–paleogen.",
    "5. Vi forstørrer kenozoikum. Kvartær, perioden med istidene, er bare en smal stripe, og holocen er så kort at den ikke syns.",
  ],
  bilder: [
    { eon: 0.35, zoom: 0, per: 0, mass: 0, keno: 0 },
    { eon: 1, zoom: 0, per: 0, mass: 0, keno: 0 },
    { eon: 1, zoom: 1, per: 0, mass: 0, keno: 0 },
    { eon: 1, zoom: 1, per: 1, mass: 0, keno: 0 },
    { eon: 1, zoom: 1, per: 1, mass: 1, keno: 0 },
    { eon: 1, zoom: 1, per: 1, mass: 0.6, keno: 1 },
  ],
  etiketter,
  notes: ["Lengdene er i riktig forhold innenfor hver stolpe", "Årstall i millioner år (ICS v2026/06)"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const yP = Y2 + H2E;
    const zoomA = op(s.zoom);
    const kenoA = op(s.keno);
    return (
      <>
        <rect x={0} y={0} width={960} height={540} fill={GT.bakgrunn} data-nocheck="" />
        {/* stolpe 1: eonene */}
        <Stolpe seg={EONER} t={tA} y={Y1} h={H1} op={op(s.eon)} font={20} />
        <g opacity={op(s.eon)} aria-hidden="true">
          {[4000, 3000, 2000, 1000].map((ma) => (
            <line key={ma} x1={r1(tA(ma))} x2={r1(tA(ma))} y1={Y1 + H1} y2={Y1 + H1 + 8} stroke={GT.skala} strokeWidth={1.6} />
          ))}
        </g>
        {/* zoomkile til stolpe 2 */}
        <path d={`M${r1(tA(538.8))} ${Y1 + H1} L${X1} ${Y1 + H1} L${X1} ${Y2} L${X0} ${Y2} Z`} fill={ICS.fanerozoikum} opacity={op(0.16 * s.zoom)} data-nocheck="" />
        <rect x={r1(tA(538.8))} y={Y1 - 4} width={r1(X1 - tA(538.8))} height={H1 + 8} fill="none" stroke={GT.hvit} strokeWidth={2.5} opacity={zoomA} />
        {/* stolpe 2: æraer og perioder */}
        <Stolpe seg={ERAER} t={tB} y={Y2} h={H2E} op={zoomA} font={17} />
        <Stolpe seg={PERIODER} t={tB} y={yP} h={H2P} op={op(s.per)} font={22} visKort />
        <rect x={X0} y={yP} width={W} height={H2P} fill={ICS.fanerozoikum} opacity={op(zoomA * (1 - s.per))} stroke="#0b1620" />
        {/* æragrensene og masseutryddelsene */}
        <g opacity={op(s.mass)}>
          {UTRYDDELSER.map((u) => (
            <g key={u.navn}>
              <line x1={r1(tB(u.ma))} x2={r1(tB(u.ma))} y1={Y2 - 6} y2={yP + H2P + 6} stroke={GT.halo} strokeWidth={7} />
              <line x1={r1(tB(u.ma))} x2={r1(tB(u.ma))} y1={Y2 - 6} y2={yP + H2P + 6} stroke={GT.hvit} strokeWidth={3} />
              <circle cx={r1(tB(u.ma))} cy={Y2 - 10} r={6} fill={GT.hvit} stroke={GT.halo} strokeWidth={2} />
            </g>
          ))}
        </g>
        {/* zoomkile til stolpe 3 */}
        <path d={`M${r1(tB(66))} ${yP + H2P} L${X1} ${yP + H2P} L${X1} ${Y3} L${X0} ${Y3} Z`} fill={ICS.kenozoikum} opacity={op(0.12 * s.keno)} data-nocheck="" />
        <rect x={r1(tB(66))} y={Y2 - 4} width={r1(X1 - tB(66))} height={H2E + H2P + 8} fill="none" stroke={GT.hvit} strokeWidth={2.5} opacity={kenoA} />
        <Stolpe seg={KENO} t={tC} y={Y3} h={H3} op={kenoA} font={20} />
        <g opacity={kenoA} aria-hidden="true">
          {[60, 50, 40, 30, 20, 10].map((ma) => (
            <g key={ma}>
              <line x1={r1(tC(ma))} x2={r1(tC(ma))} y1={Y3 + H3} y2={Y3 + H3 + 8} stroke={GT.skala} strokeWidth={1.6} />
              <text x={r1(tC(ma))} y={Y3 + H3 + 26} textAnchor="middle" fontSize={16} fontWeight={700} fill={GT.skala}>
                {ma}
              </text>
            </g>
          ))}
        </g>
      </>
    );
  },
  under: (_s, fase) => {
    const f = Math.max(1, fase);
    if (f === 1) return createElement(Chips, { rader: EONER.map(rad) });
    if (f === 2) return createElement(Chips, { rader: ERAER.map(rad) });
    if (f === 3) return createElement(Chips, { rader: PERIODER.map(rad) });
    if (f === 4) return createElement(Chips, { rader: UTRYDDELSER.map((u) => ({ farge: GT.hvit, tekst: `${u.navn}: ${u.tall} mill. år` })) });
    return createElement(Chips, {
      rader: [...KENO.map(rad), { farge: ICS.pleistocen, tekst: "Pleistocen 2,58–0,0117" }, { farge: ICS.holocen, tekst: "Holocen 0,0117–i dag" }],
    });
  },
};

export const GtTidsskalaFigur = lagFigur(def);
