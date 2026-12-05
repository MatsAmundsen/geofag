/**
 * Figur 2.2 (Geofag 1, «Platetektonikk», «Den magnetiske båndopptakeren»): midthavsrygg med lagdelt havbunnsskorpe,
 * hydrotermale skorsteiner, magnetiske striper og havbunnens alder.
 *
 * Polaritetsskalaen er den samme som i den interaktive modellen (plate-tectonics-geometry.ts): Brunhes normal
 * 0–0,78 millioner år, Matuyama revers 0,78–2,58 med Jaramillo-hendelsen 0,99–1,07, Gauss normal 2,58–3,60 og
 * Gilbert revers 3,60–6,03. Siste polvending var for om lag 780 000 år siden (USGS, u.å.-b). Curie-temperaturen for
 * magnetitt er ca. 580 °C og skorpelagene følger ofiolittrekken i kapitlet. Tegningen er konstruert og ikke i
 * målestokk; avstanden fra ryggen er proporsjonal med alderen.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { linjeD, op } from "./klima-modell-geo";
import { Draper, IndreDefs, Stjerne } from "./indre-kit";
import { JARAMILLO, MAG_CHRONS } from "../models/plate-tectonics-geometry";
import { L, PT, Skala, baand, type P } from "./pt-geo";

const ID = "ptr";
const AKSE = 480;
const HALV = 440;
const PXMA = HALV / 6;
const HAV = 150;
const XS = Array.from({ length: 97 }, (_, i) => i * 10);
const andel = (x: number) => Math.min(1, Math.abs(x - AKSE) / HALV);
const bunn = (x: number) => 192 + 54 * Math.sqrt(andel(x));
const sed = (x: number) => 10 * Math.pow(andel(x), 1.2);
const topp = (x: number) => bunn(x) + sed(x);
const moho = (x: number) => topp(x) + 34;
const litB = (x: number) => moho(x) + 6 + 150 * Math.sqrt(andel(x));
const linje = (f: (x: number) => number): P[] => XS.map((x) => [x, f(x)]);

/** Polaritetsintervaller (millioner år) fra modellens skala, med Jaramillo-hendelsen satt inn. */
const INTERVALL: { a: number; b: number; n: boolean }[] = (() => {
  const ut: { a: number; b: number; n: boolean }[] = [];
  for (const c of [...MAG_CHRONS].sort((x, y) => x.startMa - y.startMa)) {
    if (c.name === "Matuyama") {
      ut.push({ a: c.startMa, b: JARAMILLO.startMa, n: false });
      ut.push({ a: JARAMILLO.startMa, b: JARAMILLO.endMa, n: true });
      ut.push({ a: JARAMILLO.endMa, b: c.endMa, n: false });
    } else ut.push({ a: c.startMa, b: c.endMa, n: c.polarity === "normal" });
  }
  return ut;
})();
const polaritet = (alder: number) => INTERVALL.find((i) => alder >= i.a && alder < i.b)?.n ?? false;

type S = { stig: number; skorpe: number; skorstein: number; mag: number; tid: number; prof: number; skip: number; alder: number; skjelv: number };

const etiketter: Lab[][] = [
  [
    L("midthavsrygg med riftdal", AKSE, 126, { color: "#e0f2fe", at: [AKSE, 186], badge: [AKSE, 126] }),
    L("platene trekkes fra hverandre", 230, 226, { color: PT.bevegelse, at: [300, 214], badge: [190, 226] }),
    L("varm mantel stiger passivt opp", 250, 470, { color: PT.varmLys, weight: 800, at: [AKSE - 40, 450], badge: [250, 470] }),
    L("trykket faller: dekompresjonssmelting", 720, 380, { color: PT.oransjeLys, at: [AKSE + 40, 330], badge: [720, 380] }),
  ],
  [
    L("putelava", 270, 168, { color: PT.gul, at: [AKSE - 120, topp(AKSE - 120) + 3], badge: [270, 168] }),
    L("basaltganger", 250, 300, { color: "#e2e8f0", at: [AKSE - 70, topp(AKSE - 70) + 13], badge: [210, 300] }),
    L("gabbro fra magmakammeret", 230, 340, { color: "#cbd5e1", at: [AKSE - 50, topp(AKSE - 50) + 27], badge: [200, 340] }),
    L("Moho: skorpe over, mantel under", 250, 384, { color: "#f5e9e2", at: [AKSE - 160, moho(AKSE - 160)], badge: [220, 384] }),
    L("magmakammer", 700, 320, { color: PT.oransjeLys, at: [AKSE + 18, moho(AKSE) - 6], badge: [690, 330] }),
    L("hydrotermal skorstein, over 350 °C", 720, 126, { color: "#e2e8f0", at: [AKSE + 52, bunn(AKSE + 52) - 22], badge: [720, 126] }),
  ],
  [
    L("lava størkner og avkjøles under ca. 580 °C", 260, 126, { color: PT.gul, at: [AKSE - 8, topp(AKSE) + 4], badge: [250, 126] }),
    L("magnetitt låser retningen til magnetfeltet", 720, 126, { color: PT.normal, at: [AKSE + 18, topp(AKSE + 18) + 10], badge: [720, 126] }),
    L("i dag: normal polaritet", AKSE, 92, { color: PT.normal, size: 13, badge: [AKSE, 92] }),
  ],
  [
    L("sett ovenfra: striper parallelt med ryggen", AKSE, 12, { color: PT.dempet, size: 13, weight: 600 }),
    L("polvending: revers polaritet", 200, 300, { color: "#cbd5e1", at: [AKSE - 0.6 * PXMA * 3 - 40, topp(AKSE - 160) + 10], badge: [160, 300] }),
    L("speilbilde på hver side av ryggen", 760, 300, { color: PT.normal, at: [AKSE + 3.1 * PXMA, topp(AKSE + 3.1 * PXMA) + 10], badge: [790, 300] }),
    L("magnetometer slept etter skip", 690, 142, { color: PT.hvit, size: 13, at: [868, 146], badge: [760, 134], anchor: "end" }),
  ],
  [
    L("yngst ved ryggen", AKSE + 80, 138, { color: PT.normal, size: 13, at: [AKSE + 4, 120], badge: [AKSE + 60, 136] }),
    L("eldre havbunn er kaldere og ligger dypere", 760, 172, { color: "#cbd5e1", at: [860, bunn(860) - 2], badge: [790, 172] }),
    L("sedimentene blir tykkere utover", 230, 172, { color: PT.sediment, at: [110, topp(110) - 6], badge: [180, 172] }),
    L("litosfæren blir tykkere med alderen", 760, 470, { color: "#f5e9e2", at: [820, litB(820) - 4], badge: [780, 480] }),
    L("grunne jordskjelv langs ryggaksen", 230, 470, { color: PT.skjelv, at: [AKSE - 26, topp(AKSE) + 12], badge: [240, 480] }),
  ],
];
const ALDERSSKALA: Lab[] = [0, 2, 4, 6].flatMap((a) =>
  a === 0
    ? [Skala("0", AKSE, 84)]
    : [Skala(`${a}`, AKSE - a * PXMA, 84), Skala(a === 6 ? "6 millioner år" : `${a}`, AKSE + a * PXMA, 84, a === 6 ? { anchor: "end" } : {})],
);
etiketter[3] = [...etiketter[3], ...ALDERSSKALA];
etiketter[4] = [...etiketter[4], ...ALDERSSKALA];

const def: Def<S> = {
  id: "pt-rygg",
  tekst: {
    heading: "Midthavsryggen: ny havbunn og magnetiske striper",
    title:
      "Tverrsnitt av en midthavsrygg med en smal kartstripe sett ovenfra øverst. Platene trekkes fra hverandre, varm mantel stiger passivt opp med røde piler og smelter når trykket faller. Magma fyller et magmakammer og bygger lagdelt havbunnsskorpe med gabbro nederst, basaltganger i midten og putelava øverst, og sjøvann sirkulerer gjennom en hydrotermal skorstein. Når lavaen kjøles under ca. 580 °C, låser magnetitt retningen til magnetfeltet. Fordi magnetfeltet har snudd mange ganger, får havbunnen striper med normal polaritet i oransje og revers polaritet i grått, som er et speilbilde på hver side av ryggen. Et magnetometer bak et skip måler stripene som en kurve. Til slutt viser figuren at havbunnen blir eldre, dypere og får tykkere sedimenter og tykkere litosfære utover fra ryggen, og at det er grunne jordskjelv langs ryggaksen.",
    caption: "",
  },
  faser: ["Spredning og smelting", "Ny skorpe og skorsteiner", "Magnetisering", "Polvendinger", "Alder og dybde"],
  status: [
    "1. Platene trekkes fra hverandre. Varm mantel stiger passivt opp under ryggen, trykket faller, og en liten del av bergarten smelter (dekompresjonssmelting).",
    "2. Magmaen samler seg i et magmakammer og størkner til gabbro, basaltganger og putelava. Sjøvann varmes opp og strømmer ut gjennom hydrotermale skorsteiner.",
    "3. Når lavaen kjøles under Curie-temperaturen, ca. 580 °C, låser magnetitt retningen til jordas magnetfelt. Den yngste havbunnen har normal polaritet, som i dag.",
    "4. Magnetfeltet har snudd mange ganger, sist for om lag 780 000 år siden. Havbunnen tar vare på hver periode som en stripe, likt på begge sider av ryggen.",
    "5. Avstanden fra ryggen viser alderen. Eldre havbunn er kaldere, tyngre og ligger dypere, får tykkere sedimentlag og tykkere litosfære. Jordskjelvene er grunne.",
  ],
  bilder: [
    { stig: 0.3, skorpe: 0, skorstein: 0, mag: 0, tid: 0, prof: 0, skip: 0, alder: 0, skjelv: 0 },
    { stig: 1, skorpe: 0.3, skorstein: 0, mag: 0, tid: 0, prof: 0, skip: 0, alder: 0, skjelv: 0 },
    { stig: 0.7, skorpe: 1, skorstein: 1, mag: 0, tid: 0, prof: 0, skip: 0, alder: 0, skjelv: 0 },
    { stig: 0.5, skorpe: 1, skorstein: 0.4, mag: 1, tid: 0.78, prof: 0, skip: 0, alder: 0, skjelv: 0 },
    { stig: 0.5, skorpe: 1, skorstein: 0.3, mag: 1, tid: 6.03, prof: 1, skip: 1, alder: 0, skjelv: 0 },
    { stig: 0.5, skorpe: 1, skorstein: 0.3, mag: 1, tid: 6.03, prof: 0.5, skip: 1, alder: 1, skjelv: 1 },
  ],
  etiketter,
  keys: [
    { text: "varm mantel som stiger", color: PT.varm, kind: "fill" },
    { text: "normal polaritet (som i dag)", color: PT.normal, kind: "fill" },
    { text: "revers polaritet", color: PT.revers, kind: "fill" },
    { text: "sjøvann ned, varmt vann opp", color: PT.vann, kind: "fill" },
    { text: "jordskjelv", color: PT.skjelv, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Avstand fra ryggen proporsjonal med alder"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.16) % 1;
    const B = linje(bunn);
    const T = linje(topp);
    const M = linje(moho);
    const LB = linje(litB);
    const hav = `M0 ${HAV} L960 ${HAV} ${B.slice().reverse().map((p) => `L${p[0]} ${r1(p[1] + 2)}`).join(" ")} Z`;
    const skorpe = baand(T, M);
    const lit = baand(M, LB);
    const sedD = baand(B, T);
    const smelte = `M${AKSE - 130} 420 Q ${AKSE - 40} ${moho(AKSE) + 60} ${AKSE} ${moho(AKSE) + 4} Q ${AKSE + 40} ${moho(AKSE) + 60} ${AKSE + 130} 420 Q ${AKSE} 440 ${AKSE - 130} 420 Z`;
    // striper: begge sider, avdekket ut til alderen s.tid
    const striper = INTERVALL.filter((i) => i.a < s.tid).map((i) => ({ a: i.a, b: Math.min(i.b, s.tid), n: i.n }));
    const anomali: P[] = Array.from({ length: 177 }, (_, k) => {
      const x = AKSE - HALV + k * 5;
      let sum = 0;
      for (let d = -4; d <= 4; d++) sum += polaritet(Math.abs(x + d * 3 - AKSE) / PXMA) ? 1 : -1;
      return [x, 112 - (sum / 9) * 16];
    });
    const skipX = 60 + s.skip * 820;
    return (
      <>
        <IndreDefs id={ID}>
          <clipPath id={`${ID}-sk`}>
            <path d={skorpe} />
          </clipPath>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={HAV} fill="#0b1620" data-nocheck="" />
        <path d={hav} fill={`url(#${ID}-hav)`} data-nocheck="" />
        <path d={lit} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1.2} />
        <path d={smelte} fill={`url(#${ID}-glod)`} opacity={op(0.35 + 0.65 * s.stig)} data-nocheck="" />
        {/* sedimenter og skorpe */}
        <path d={sedD} fill={PT.sediment} opacity={op(0.4 + 0.6 * s.alder)} />
        <path d={skorpe} fill={PT.havbunn} stroke="#1f2937" strokeWidth={1.2} />
        <g clipPath={`url(#${ID}-sk)`} opacity={op(s.skorpe)}>
          {/* gabbro nederst */}
          <path d={baand(linje((x) => topp(x) + 20), M)} fill="#6b7280" data-nocheck="" />
          {/* ganger */}
          {XS.filter((_, i) => i % 1 === 0).map((x) => (
            <line key={x} x1={x} x2={x} y1={topp(x) + 8} y2={topp(x) + 20} stroke="#1f2937" strokeWidth={1.2} data-nocheck="" />
          ))}
          {/* putelava */}
          {XS.flatMap((x) => [0, 5].map((o) => <ellipse key={`${x}${o}`} cx={x + o} cy={r1(topp(x + o) + 4)} rx={4.5} ry={3.2} fill="#475569" stroke="#1e293b" strokeWidth={0.8} data-nocheck="" />))}
        </g>
        {/* magnetiske striper i skorpen */}
        <g clipPath={`url(#${ID}-sk)`} opacity={op(s.mag * 0.92)}>
          {striper.flatMap((i, k) => [1, -1].map((side) => {
            const x0 = AKSE + side * i.a * PXMA;
            const x1 = AKSE + side * i.b * PXMA;
            return <rect key={`${k}${side}`} x={r1(Math.min(x0, x1))} y={150} width={r1(Math.abs(x1 - x0) + 0.6)} height={160} fill={i.n ? PT.normal : PT.revers} opacity={0.85} data-nocheck="" />;
          }))}
        </g>
        <path d={skorpe} fill="none" stroke="#1f2937" strokeWidth={1.2} />
        <path d={linjeD(M)} stroke="#fca5a5" strokeWidth={1.6} strokeDasharray="6 4" fill="none" opacity={op(s.skorpe)} />
        {/* magmakammer og ganger i aksen */}
        <g opacity={op(s.skorpe)}>
          <ellipse cx={AKSE} cy={r1(moho(AKSE) - 8)} rx={30} ry={9} fill={PT.magma} stroke="#7c2d12" strokeWidth={1.4} />
          <path d={`M${AKSE} ${r1(moho(AKSE) - 16)} L${AKSE} ${r1(bunn(AKSE) + 1)}`} stroke={PT.magmaLys} strokeWidth={3} />
          <Draper pts={[[AKSE, 400], [AKSE, moho(AKSE) - 6]]} farge={PT.magma} antall={3} fase={fase} r={4.5} />
        </g>
        {/* oppstrømning og spredning */}
        <g opacity={op(s.stig)}>
          <Pil pts={[[AKSE, 535], [AKSE, 430]]} farge={PT.varm} w={6} />
          <Pil pts={[[AKSE - 80, 535], [AKSE - 52, 440]]} farge={PT.varm} w={4} />
          <Pil pts={[[AKSE + 80, 535], [AKSE + 52, 440]]} farge={PT.varm} w={4} />
          <Strom pts={[[AKSE, 540], [AKSE, 420]]} farge={PT.magmaLys} antall={4} fase={fase} r={4} />
          <Pil pts={[[AKSE - 60, 236], [AKSE - 230, 252]]} farge={PT.bevegelse} w={5} />
          <Pil pts={[[AKSE + 60, 236], [AKSE + 230, 252]]} farge={PT.bevegelse} w={5} />
        </g>
        {/* hydrotermal sirkulasjon */}
        <g opacity={op(s.skorstein)}>
          <Pil pts={[[AKSE + 120, bunn(AKSE + 120) + 2], [AKSE + 110, moho(AKSE + 110) - 10], [AKSE + 60, moho(AKSE + 60) - 14]]} farge={PT.vann} w={2.5} />
          <Pil pts={[[AKSE + 48, moho(AKSE + 48) - 16], [AKSE + 52, bunn(AKSE + 52) + 2]]} farge={PT.varm} w={2.5} />
          <path d={`M${AKSE + 46} ${r1(bunn(AKSE + 46) + 1)} L${AKSE + 49} ${r1(bunn(AKSE + 46) - 20)} L${AKSE + 55} ${r1(bunn(AKSE + 46) - 20)} L${AKSE + 58} ${r1(bunn(AKSE + 46) + 1)} Z`} fill="#3f3a36" stroke="#111827" strokeWidth={1} />
          {[0, 1, 2, 3].map((i) => {
            const t = (fase * 1.5 + i / 4) % 1;
            return <circle key={i} cx={r1(AKSE + 52 + Math.sin(i * 1.7) * 6 * t)} cy={r1(bunn(AKSE + 46) - 24 - t * 40)} r={r1(4 + t * 8)} fill="#111827" opacity={op(0.75 * (1 - t))} data-nocheck="" />;
          })}
        </g>
        {/* kart sett ovenfra og magnetometerkurve */}
        <g opacity={op(s.mag)}>
          <rect x={AKSE - HALV} y={22} width={HALV * 2} height={48} fill="#1f2937" stroke={PT.skala} strokeWidth={1.2} />
          {striper.flatMap((i, k) => [1, -1].map((side) => {
            const x0 = AKSE + side * i.a * PXMA;
            const x1 = AKSE + side * i.b * PXMA;
            return <rect key={`k${k}${side}`} x={r1(Math.min(x0, x1))} y={23} width={r1(Math.abs(x1 - x0) + 0.6)} height={46} fill={i.n ? PT.normal : PT.revers} data-nocheck="" />;
          }))}
          <line x1={AKSE} x2={AKSE} y1={18} y2={74} stroke="#ef4444" strokeWidth={2.5} strokeDasharray="5 3" />
          {[0, 2, 4, 6].flatMap((a) => [1, -1].map((side) => <line key={`${a}${side}`} x1={AKSE + side * a * PXMA} x2={AKSE + side * a * PXMA} y1={70} y2={76} stroke={PT.skala} strokeWidth={1.5} />))}
        </g>
        <g opacity={op(s.prof)}>
          <line x1={AKSE - HALV} x2={AKSE + HALV} y1={112} y2={112} stroke="#475569" strokeWidth={1} strokeDasharray="3 4" />
          <path d={linjeD(anomali.filter((p) => p[0] <= skipX))} stroke={PT.hvit} strokeWidth={2.2} fill="none" />
          <path d={`M${r1(skipX - 22)} ${HAV - 2} L${r1(skipX + 22)} ${HAV - 2} L${r1(skipX + 14)} ${HAV + 6} L${r1(skipX - 16)} ${HAV + 6} Z M${r1(skipX - 6)} ${HAV - 2} L${r1(skipX - 6)} ${HAV - 12} L${r1(skipX + 6)} ${HAV - 12} L${r1(skipX + 6)} ${HAV - 2}`} fill="#e2e8f0" stroke="#0f172a" strokeWidth={1.2} />
          <path d={`M${r1(skipX - 22)} ${HAV + 2} Q ${r1(skipX - 50)} ${HAV + 6} ${r1(skipX - 70)} ${HAV + 4}`} stroke="#e2e8f0" strokeWidth={1.2} fill="none" />
        </g>
        {/* alder */}
        <g opacity={op(s.alder)}>
          <path d={linjeD(LB.filter((p) => p[0] >= AKSE))} stroke={PT.gul} strokeWidth={3} strokeDasharray="8 6" fill="none" />
          <Pil pts={[[650, moho(650) + 6], [650, litB(650) - 6]]} farge={PT.gul} w={3} />
          <Pil pts={[[840, moho(840) + 6], [840, litB(840) - 6]]} farge={PT.gul} w={3} />
          <Pil pts={[[600, bunn(600) - 10], [900, bunn(900) - 10]]} farge="#cbd5e1" w={2.5} dash="6 5" />
        </g>
        <g opacity={op(s.skjelv)}>
          <Stjerne x={AKSE - 26} y={r1(topp(AKSE) + 12)} r={9} fase={(sek * 0.6) % 1} />
          <Stjerne x={AKSE + 30} y={r1(topp(AKSE) + 18)} r={8} fase={((sek * 0.6) + 0.4) % 1} />
        </g>
        <path d={`M0 ${HAV} L960 ${HAV}`} stroke="#93c5fd" strokeWidth={1.5} opacity={0.6} data-nocheck="" />
      </>
    );
  },
};

export const PtRyggFigur = lagFigur(def);
