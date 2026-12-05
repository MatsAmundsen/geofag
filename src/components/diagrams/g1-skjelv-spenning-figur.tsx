/**
 * Geofag 1, «Jordskjelv og jordas indre»: fra låst forkastning til elastisk tilbakefjæring, sett ovenfra.
 *
 * Kart over en sidelengs forkastning (transformforkastning) med en vei, et gjerde og GNSS-mottakere. Platene
 * glir forbi hverandre, men forkastningen er låst. Veien bøyes mens spenningen bygges opp. Bruddet starter i
 * hyposenteret (innfelt tverrsnitt) og sprer seg langs forkastningen. Fjellet spretter tilbake, og veien blir
 * stående forskjøvet. Etterpå kommer etterskjelv langs bruddet. Prinsippet ble beskrevet etter San Francisco-
 * skjelvet i 1906 (elastisk tilbakefjæring, NGU og USGS). Tegningen er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { Stjerne } from "./indre-kit";
import { GK } from "./g1-fare-kit";
import { Hus } from "./naturfare-kit";

const ID = "g1sp";
const FX = 470; // forkastningen (x) på kartet
const VEI = 250;
const GJERDE = 392;
const A = 34; // halv forskyvning (viewBox-enheter)
const W = 120;
const EPI: P = [FX, 318];

type S = { last: number; brudd: number; front: number; etter: number; glid: number };

/** Forskyvning nordover (negativ y) til venstre og sørover til høyre, låst ved forkastningen. */
function u(x: number, s: S) {
  const d = x - FX;
  return A * ((1 - s.brudd) * s.last * Math.tanh(d / W) + s.brudd * Math.sign(d));
}

function linje(y0: number, s: S): [P[], P[]] {
  const v: P[] = [];
  const h: P[] = [];
  for (let x = 20; x <= 940; x += 10) {
    if (Math.abs(x - FX) < 2) continue;
    (x < FX ? v : h).push([x, r1(y0 + u(x, s))]);
  }
  v.push([FX - 1, r1(y0 + u(FX - 1, s))]);
  h.unshift([FX + 1, r1(y0 + u(FX + 1, s))]);
  return [v, h];
}

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: GK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const FORK = L("forkastning", FX + 70, 40, { color: "#fecaca", at: [FX, 70], badge: [FX + 30, 48] });
const KART = L("kart sett ovenfra", 110, 30, { color: GK.dempet, size: 13, badge: [60, 30] });

const etiketter: Lab[][] = [
  [FORK, KART, L("platene glir forbi hverandre", 220, 120, { color: GK.bevegelse, weight: 800, at: [190, 150], badge: [130, 120] }), L("låst av friksjon", FX + 120, 300, { color: "#fde68a", at: [FX + 4, 300], badge: [FX + 40, 300] })],
  [FORK, KART, L("veien bøyes: berget lagrer energi", 250, 200, { color: "#fde68a", weight: 800, at: [FX - 60, VEI - 6], badge: [FX - 90, 205] }), L("GNSS: lite bevegelse nær forkastningen", 720, 470, { color: GK.gnss, at: [FX + 60, 452], badge: [720, 480] })],
  [FORK, KART, L("episenter: bruddet starter", FX + 150, 350, { color: GK.skjelv, weight: 800, at: EPI, badge: [FX + 40, 350] }), L("bruddet sprer seg langs forkastningen", 230, 470, { color: GK.skjelv, at: [FX - 4, 430], badge: [FX - 60, 470] }), L("hyposenter i dypet", 815, 196, { color: GK.skjelv, size: 13, at: [815, 132], badge: [870, 196] })],
  [FORK, KART, L("veien blir stående forskjøvet", 250, 200, { color: "#fde68a", weight: 800, at: [FX - 8, VEI - 30], badge: [FX - 90, 205] }), L("energien går ut som seismiske bølger", 720, 470, { color: GK.skjelv, at: [FX + 150, 400], badge: [720, 480] })],
  [FORK, KART, L("etterskjelv langs bruddet", 230, 470, { color: GK.skjelv, weight: 800, at: [FX - 14, 400], badge: [FX - 60, 470] }), L("ny spenning bygges opp", 720, 470, { color: "#fde68a", at: [FX + 120, VEI + 30], badge: [720, 480] })],
];

const def: Def<S> = {
  id: "g1-skjelv-spenning",
  tekst: {
    heading: "Fra låst forkastning til elastisk tilbakefjæring",
    title:
      "Kart sett ovenfra over en sidelengs forkastning med en vei og et gjerde som krysser den, og grønne GNSS-mottakere på begge sider. Først glir platene forbi hverandre, men forkastningen er låst. Så bøyes veien og gjerdet fordi berget nær forkastningen holdes igjen mens berget lenger unna flytter seg. Deretter starter et brudd i episenteret, og et innfelt tverrsnitt viser hyposenteret i dypet. Bruddet sprer seg langs forkastningen. Berget spretter tilbake, og veien blir stående forskjøvet. Til slutt kommer etterskjelv langs bruddet, og ny spenning begynner å bygge seg opp.",
    caption: "",
  },
  faser: ["Platene glir", "Spenning bygges opp", "Bruddet starter", "Tilbakefjæring", "Etterskjelv"],
  status: [
    "1. Platene på hver side av forkastningen beveger seg i hver sin retning. Langs selve forkastningen er berget låst av friksjon, så blokkene glir ikke jevnt forbi hverandre.",
    "2. Berget lenger unna flytter seg, men berget nær forkastningen holdes igjen. Veien og gjerdet bøyes. GNSS-mottakerne viser at bakken nær forkastningen nesten står stille. Berget lagrer energi, omtrent som en fjær som strammes, over svært lang tid.",
    "3. Når spenningen blir større enn friksjonen, starter et brudd i hyposenteret. Episenteret ligger rett over, på overflaten. Bruddet sprer seg langs forkastningen med flere kilometer i sekundet.",
    "4. Berget spretter tilbake til en form uten spenning. Veien er rett igjen på hver side, men forskjøvet langs forkastningen. Den lagrede energien går ut som seismiske bølger. Dette kaller vi elastisk tilbakefjæring.",
    "5. Spenningen i berget rundt bruddet fordeles på nytt, og det kommer etterskjelv. Platene fortsetter å bevege seg, så ny spenning begynner å bygge seg opp. Derfor kommer store skjelv igjen på de samme forkastningene.",
  ],
  bilder: [
    { last: 0, brudd: 0, front: 0, etter: 0, glid: 0 },
    { last: 0, brudd: 0, front: 0, etter: 0, glid: 1 },
    { last: 1, brudd: 0, front: 0, etter: 0, glid: 1 },
    { last: 1, brudd: 0, front: 1, etter: 0, glid: 1 },
    { last: 1, brudd: 1, front: 1, etter: 0, glid: 1 },
    { last: 0.25, brudd: 1, front: 1, etter: 1, glid: 1 },
  ],
  etiketter,
  keys: [
    { text: "forkastning", color: "#fca5a5", kind: "line" },
    { text: "vei og gjerde", color: GK.vei, kind: "line" },
    { text: "GNSS-mottaker og bevegelse", color: GK.gnss, kind: "fill" },
    { text: "jordskjelv og brudd", color: GK.skjelv, kind: "fill" },
  ],
  notes: ["Konstruert kart, ikke i målestokk", "Forskyvningen er overdrevet"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const [vv, vh] = linje(VEI, s);
    const [gv, gh] = linje(GJERDE, s);
    const fl = s.front;
    const fy0 = EPI[1] - (EPI[1] - 54) * fl;
    const fy1 = EPI[1] + (520 - EPI[1]) * fl;
    const rist = s.brudd > 0.3 && s.etter < 0.5 ? Math.sin(sek * 40) * 1.6 : 0;
    // GNSS-pilene: lange langt unna, korte nær forkastningen mens den er låst
    const gnss = [140, 410, 530, 800].map((x) => {
      const d = x - FX;
      const lenke = s.brudd > 0.5 ? 1 : 1 - (1 - Math.abs(Math.tanh(d / W))) * s.last;
      // venstre side går nordover (opp), høyre side sørover (ned), samme vei som platepilene
      return { x, l: 46 * s.glid * lenke * Math.sign(d) * (1 - 0.6 * s.etter) };
    });
    return (
      <>
        <defs>
          <linearGradient id={`${ID}-v`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4c6b45" />
            <stop offset="100%" stopColor="#3a5637" />
          </linearGradient>
          <linearGradient id={`${ID}-h`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6b6a43" />
            <stop offset="100%" stopColor="#56553a" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={FX} height={540} fill={`url(#${ID}-v)`} data-nocheck="" />
        <rect x={FX} y={0} width={960 - FX} height={540} fill={`url(#${ID}-h)`} data-nocheck="" />
        {/* kartruter */}
        <g opacity={0.12} data-nocheck="">
          {[120, 240, 360, 480, 600, 720, 840].map((x) => (
            <line key={x} x1={x} y1={0} x2={x} y2={540} stroke="#e5e7eb" strokeWidth={1} />
          ))}
          {[90, 180, 270, 360, 450].map((y) => (
            <line key={y} x1={0} y1={y} x2={960} y2={y} stroke="#e5e7eb" strokeWidth={1} />
          ))}
        </g>
        {/* platebevegelse */}
        <g opacity={op(1 - s.etter * 0.5)}>
          <Pil pts={[[190, 190], [190, 110]]} farge={GK.bevegelse} w={6} />
          <Pil pts={[[600, 100], [600, 180]]} farge={GK.bevegelse} w={6} />
        </g>
        {/* forkastningen og bruddet */}
        <line x1={FX} y1={0} x2={FX} y2={540} stroke="#fca5a5" strokeWidth={4} />
        {fl > 0.01 ? <line x1={FX} y1={r1(fy0)} x2={FX} y2={r1(fy1)} stroke={GK.skjelv} strokeWidth={7} opacity={op(0.9 - 0.5 * s.etter)} strokeLinecap="round" /> : null}
        {/* vei */}
        <path d={linjeD(vv)} stroke="#1f2937" strokeWidth={16} fill="none" strokeLinecap="round" data-nocheck="" />
        <path d={linjeD(vh)} stroke="#1f2937" strokeWidth={16} fill="none" strokeLinecap="round" data-nocheck="" />
        <path d={linjeD(vv)} stroke={GK.vei} strokeWidth={2} strokeDasharray="12 10" fill="none" />
        <path d={linjeD(vh)} stroke={GK.vei} strokeWidth={2} strokeDasharray="12 10" fill="none" />
        {/* gjerde */}
        <path d={linjeD(gv)} stroke="#d6b48a" strokeWidth={3} fill="none" />
        <path d={linjeD(gh)} stroke="#d6b48a" strokeWidth={3} fill="none" />
        {[...gv.filter((_, i) => i % 3 === 0), ...gh.filter((_, i) => i % 3 === 0)].map((p, i) => (
          <rect key={i} x={p[0] - 2} y={p[1] - 5} width={4} height={10} fill="#d6b48a" data-nocheck="" />
        ))}
        {/* hus som rister */}
        <g transform={`translate(${r1(rist)} 0)`}>
          <Hus x={640} y={r1(VEI - 30 + u(640, s))} w={30} />
          <Hus x={270} y={r1(VEI - 30 + u(270, s))} w={26} farge="#d6b48a" />
        </g>
        {/* GNSS */}
        {gnss.map((g) => (
          <g key={g.x}>
            <circle cx={g.x} cy={452} r={3} fill="#052e22" data-nocheck="" />
            <Pil pts={[[g.x, 452], [g.x, r1(452 + g.l)]]} farge={GK.gnss} w={3.5} opacity={op(Math.abs(g.l) > 8 ? 1 : 0)} />
            <rect x={g.x - 7} y={445} width={14} height={14} rx={2} fill={GK.gnss} stroke="#052e22" strokeWidth={1.4} />
          </g>
        ))}
        {/* episenter */}
        <g opacity={op(s.front * 3)}>
          <Stjerne x={EPI[0]} y={EPI[1]} r={15} fase={s.etter > 0.5 ? undefined : (sek * 0.6) % 1} />
        </g>
        {/* seismiske bølger ut fra bruddet */}
        <g opacity={op(s.brudd * (1 - s.etter))}>
          {[0, 0.33, 0.66].map((o) => {
            const tt = (sek * 0.5 + o) % 1;
            return <circle key={o} cx={EPI[0]} cy={EPI[1]} r={r1(30 + tt * 260)} fill="none" stroke={GK.skjelv} strokeWidth={3} opacity={op(1 - tt)} />;
          })}
        </g>
        {/* etterskjelv */}
        <g opacity={op(s.etter)}>
          {[[-6, -150], [5, -60], [-4, 60], [6, 120], [-5, -230], [4, 180]].map(([dx, dy], i) => (
            <Stjerne key={i} x={FX + dx} y={EPI[1] + dy} r={8} fase={(sek * 0.5 + i * 0.19) % 1} />
          ))}
        </g>
        {/* innfelt tverrsnitt: hyposenter i dypet */}
        <g opacity={op(s.front * 3)}>
          <rect x={690} y={22} width={250} height={150} rx={10} fill="#0f1c29" stroke="#64748b" strokeWidth={1.5} />
          <rect x={700} y={62} width={230} height={100} fill="#6b5a4a" data-nocheck="" />
          <line x1={700} y1={62} x2={930} y2={62} stroke="#4d7c3a" strokeWidth={4} />
          <line x1={815} y1={62} x2={815} y2={162} stroke="#fca5a5" strokeWidth={3} />
          <line x1={815} y1={62} x2={815} y2={132} stroke={GK.skjelv} strokeWidth={2} strokeDasharray="5 4" />
          <circle cx={815} cy={62} r={6} fill="none" stroke={GK.skjelv} strokeWidth={3} />
          <Stjerne x={815} y={132} r={11} />
        </g>
      </>
    );
  },
};

export const G1SkjelvSpenningFigur = lagFigur(def);
