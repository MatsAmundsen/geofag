/**
 * Figur 2.17 (geografi kap. 2, «Norges berggrunn»): Norge og platetektonikken gjennom 500 millioner år.
 *
 * Tverrsnitt fra Grønland til Norge. (1) Den kaledonske fjellkjededannelsen for 400–500 millioner år siden, da
 * landområder i dagens Europa og Amerika/Grønland kolliderte og store bergflak ble skjøvet over hverandre som
 * skyvedekker. (2) Osloriften fra om lag 310 millioner år siden, med strekk, forkastninger og vulkanisme.
 * (3) Oppsprekkingen i trias, jura og kritt da åpningen av Atlanterhavet tok til, og forkastningssoner som mange
 * fjorder og daler følger i dag. (4) Istidene i kvartær fra om lag 2,6 millioner år siden (NGU, u.å.-a). Isen var
 * opptil om lag 3000 m tykk og presset jordskorpa ned (Kartverket, 2021). (5) I dag: landhevning etter istiden og
 * 10–15 jordskjelv som merkes hvert år, ofte knyttet til spenninger fra midthavsryggen eller landhevningen
 * (NORSAR, 2025). Konstruert snitt, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { IK, IndreDefs, Stjerne, Draper, Vulkan } from "./indre-kit";

const ID = "ino";
const HAV = 250;
const MIDT = 480;
const MAKS = 340;

type S = { kal: number; fjell: number; rift: number; apning: number; forkast: number; is: number; hev: number };

const kanter = (s: S) => [MIDT - (MAKS / 2) * s.apning, MIDT + (MAKS / 2) * s.apning] as const;

function profil(s: S, side: "v" | "h") {
  const [gL, gR] = kanter(s);
  const fra = side === "v" ? -10 : gR;
  const til = side === "v" ? gL : 970;
  const topp: P[] = [];
  const bunn: P[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = fra + ((til - fra) * i) / 60;
    const kant = side === "v" ? gL - x : x - gR;
    const sentrum = side === "v" ? gL - 70 * s.apning : gR + 70 * s.apning;
    const m = s.fjell * Math.exp(-(((x - sentrum) / 120) ** 2));
    const tynn = s.apning * Math.exp(-kant / 70);
    const isform = side === "h" ? Math.exp(-(((x - 830) / 170) ** 2)) : 0;
    const press = 26 * s.is * isform + 10 * (1 - s.hev) * s.is * isform;
    const rift = side === "h" ? s.rift * 26 * Math.exp(-(((x - 840) / 26) ** 2)) : 0;
    topp.push([x, HAV - 18 - m + 52 * tynn + press + rift]);
    bunn.push([x, 372 + m * 0.55 - 40 * tynn + press]);
  }
  return { topp, bunn };
}
const blokk = (p: { topp: P[]; bunn: P[] }) => `${linjeD(p.topp)} L${[...p.bunn].reverse().map(([x, y]) => `${r1(x)} ${r1(y)}`).join(" L")} Z`;
const yPaa = (pts: P[], x: number) => {
  let b = pts[0];
  for (const p of pts) if (Math.abs(p[0] - x) < Math.abs(b[0] - x)) b = p;
  return b[1];
};

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const NAVN = [L("Grønland (Amerika)", 120, 330, { color: "#3b2a1a", halo: "#e9d6b4", size: 13, badge: [120, 330] }), L("Norge (Europa)", 880, 330, { color: "#3b2a1a", halo: "#e9d6b4", size: 13, badge: [880, 330] })];
const etiketter: Lab[][] = [
  [...NAVN, L("kaledonsk fjellkjede, 400–500 millioner år siden", 480, 40, { color: IK.tekst, weight: 800, at: [MIDT, 80], badge: [480, 40] }), L("skyvedekker: bergflak skjøvet over hverandre", 760, 150, { color: "#fde68a", at: [640, 190], badge: [760, 150] })],
  [...NAVN, L("fjellkjeden slites ned", 400, 160, { color: IK.tekst, at: [MIDT - 70, 196], badge: [400, 160] }), L("Osloriften: strekk og vulkaner, ca. 310 millioner år siden", 640, 90, { color: IK.magmaLys, weight: 800, at: [840, 236], badge: [640, 90] })],
  [...NAVN, L("kontinentene sprekker opp: Atlanterhavet åpnes", 480, 90, { color: IK.tekst, weight: 800, at: [MIDT, 300], badge: [480, 90] }), L("forkastninger som fjorder og daler følger i dag", 640, 170, { color: "#fecaca", at: [612, 262], badge: [640, 170] })],
  [...NAVN, L("innlandsis, opptil ca. 3000 m tykk", 640, 70, { color: IK.is, weight: 800, at: [800, 110], badge: [640, 70] }), L("isen presser jordskorpa ned", 760, 450, { color: IK.tekst, at: [820, 395], badge: [760, 450] }), L("midthavsrygg", 480, 200, { color: IK.varmLys, at: [MIDT, 318], badge: [480, 200] })],
  [...NAVN, L("landhevning: opptil ca. 7 mm i året i øst", 760, 110, { color: "#bbf7d0", weight: 800, at: [840, 184], badge: [760, 110] }), L("10–15 jordskjelv merkes hvert år", 800, 470, { color: IK.skjelv, weight: 800, at: [790, 290], badge: [800, 470] }), L("spenning fra midthavsryggen", 480, 170, { color: IK.varmLys, at: [560, 300], badge: [480, 170] })],
];

const def: Def<S> = {
  id: "indre-norge",
  tekst: {
    heading: "Norge og platetektonikken",
    title:
      "Tverrsnitt fra Grønland til Norge i fem tidsbilder. Først kolliderer landområdene, og en høy fjellkjede med skyvedekker dannes. Så slites fjellkjeden ned, og i øst sprekker jordskorpa opp i Osloriften med vulkaner. Deretter sprekker kontinentene fra hverandre, og Atlanterhavet åpnes med forkastninger langs kantene. Under istidene dekker en tykk innlandsis Norge og presser jordskorpa ned. I dag ligger en midthavsrygg mellom Grønland og Norge, landet hever seg etter istiden, og det er små jordskjelv.",
    caption: "",
  },
  faser: ["Kaledonsk kollisjon", "Osloriften", "Atlanterhavet åpnes", "Istidene", "Norge i dag"],
  status: [
    "1. For 400–500 millioner år siden kolliderte landområder i dagens Europa og Amerika/Grønland. Store bergflak ble skjøvet over hverandre som skyvedekker, og den kaledonske fjellkjeden ble dannet.",
    "2. Fjellkjeden ble slitt ned. For om lag 310 millioner år siden sprakk jordskorpa opp der Oslo ligger i dag. Osloriften fikk strekk, store forkastninger og kraftig vulkanisme.",
    "3. I trias, jura og kritt begynte kontinentene å sprekke opp, og åpningen av Atlanterhavet tok til. Forkastningssonene fra denne tiden er svake soner i fjellet. Mange fjorder og daler følger dem i dag.",
    "4. Fra om lag 2,6 millioner år siden kom istidene. Isen eroderte daler og fjorder. Innlandsisen var opptil om lag 3000 m tykk og presset jordskorpa ned. Den siste isen var borte for om lag 10 000 år siden.",
    "5. Jordskorpa hever seg fortsatt etter at isen smeltet, med opptil om lag 7 mm i året i østlige deler av landet. 10–15 jordskjelv merkes hvert år. De skyldes ofte spenninger fra midthavsryggen eller landhevningen.",
  ],
  bilder: [
    { kal: 0, fjell: 60, rift: 0, apning: 0, forkast: 0, is: 0, hev: 0 },
    { kal: 1, fjell: 170, rift: 0, apning: 0, forkast: 0, is: 0, hev: 0 },
    { kal: 0, fjell: 50, rift: 1, apning: 0, forkast: 0, is: 0, hev: 0 },
    { kal: 0, fjell: 34, rift: 0.4, apning: 0.6, forkast: 1, is: 0, hev: 0 },
    { kal: 0, fjell: 30, rift: 0.3, apning: 1, forkast: 0.4, is: 1, hev: 0 },
    { kal: 0, fjell: 30, rift: 0.3, apning: 1, forkast: 0.4, is: 0, hev: 1 },
  ],
  etiketter,
  keys: [
    { text: "kontinentalskorpe", color: IK.kontinent, kind: "fill" },
    { text: "magma og varmt materiale", color: IK.magma, kind: "fill" },
    { text: "is", color: IK.is, kind: "fill" },
    { text: "jordskjelv", color: IK.skjelv, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Tidsbilder, ikke en jevn film"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.3) % 1;
    const [gL, gR] = kanter(s);
    const v = profil(s, "v");
    const h = profil(s, "h");
    const havbunn = 340;
    const ryggAkt = Math.max(0, s.apning - 0.3) / 0.7;
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={HAV} width={960} height={290} fill={`url(#${ID}-hav)`} data-nocheck="" />
        <rect x={0} y={372} width={960} height={168} fill={`url(#${ID}-litm)`} data-nocheck="" />
        <rect x={0} y={440} width={960} height={100} fill={`url(#${ID}-asteno)`} opacity={0.85} data-nocheck="" />
        {/* havbunn og rygg */}
        {s.apning > 0.01 ? (
          <g>
            <path d={`M${r1(gL - 40)} ${havbunn + 8} L${r1(MIDT - 30)} ${havbunn} Q ${MIDT} ${havbunn - 22 * ryggAkt} ${r1(MIDT + 30)} ${havbunn} L${r1(gR + 40)} ${havbunn + 8} L${r1(gR + 40)} 380 L${r1(gL - 40)} 380 Z`} fill={IK.havbunn} stroke="#2b3640" strokeWidth={1.2} />
            <g opacity={op(ryggAkt)}>
              <path d={`M${MIDT - 40} 540 Q ${MIDT - 16} 420 ${MIDT - 6} ${havbunn - 4} L${MIDT + 6} ${havbunn - 4} Q ${MIDT + 16} 420 ${MIDT + 40} 540 Z`} fill={IK.magma} opacity={0.85} />
              <Draper pts={[[MIDT, 530], [MIDT, havbunn + 6]]} farge={IK.magmaLys} antall={4} fase={f} r={4} />
              <Pil pts={[[MIDT - 20, 400], [MIDT - 90, 400]]} farge={IK.bevegelse} w={4} />
              <Pil pts={[[MIDT + 20, 400], [MIDT + 90, 400]]} farge={IK.bevegelse} w={4} />
            </g>
          </g>
        ) : null}
        <path d={blokk(v)} fill={`url(#${ID}-kont)`} stroke="#5b4630" strokeWidth={1.5} />
        <path d={blokk(h)} fill={`url(#${ID}-kont)`} stroke="#5b4630" strokeWidth={1.5} />
        {/* skyvedekker: bergflak som ligger oppå hverandre langs flanken mot Norge */}
        <g opacity={op(s.kal)}>
          {[0, 1, 2].map((i) => {
            const fra = MIDT + 6 + i * 30;
            const til = MIDT + 230 - i * 20;
            const xs = Array.from({ length: 21 }, (_, k) => fra + ((til - fra) * k) / 20);
            const topp: P[] = xs.map((x, k) => [x, yPaa(h.topp, x) + 4 + i * 16 + Math.sin((k / 20) * Math.PI) * 2]);
            const bunn: P[] = xs.map((x, k) => [x, yPaa(h.topp, x) + 4 + i * 16 + 13 * Math.sin((k / 20) * Math.PI)]);
            return <path key={i} d={`${linjeD(topp)} L${[...bunn].reverse().map(([x, y]) => `${r1(x)} ${r1(y)}`).join(" L")} Z`} fill={i % 2 ? "#a3845e" : "#c4a074"} stroke="#5b4630" strokeWidth={1.4} />;
          })}
          <Pil pts={[[MIDT + 70, yPaa(h.topp, MIDT + 70) - 16], [MIDT + 190, yPaa(h.topp, MIDT + 190) - 16]]} farge={IK.bevegelse} w={4} />
          <Pil pts={[[150, 300], [300, 300]]} farge={IK.bevegelse} w={5} />
          <Pil pts={[[820, 300], [680, 300]]} farge={IK.bevegelse} w={5} />
        </g>
        {/* Osloriften */}
        <g opacity={op((s.rift - 0.5) * 2)}>
          <path d={`M828 ${r1(yPaa(h.bunn, 840) - 6)} Q 840 ${r1(yPaa(h.topp, 840) + 30)} 852 ${r1(yPaa(h.bunn, 840) - 6)} Z`} fill={IK.magma} opacity={0.9} />
          <ellipse cx={840} cy={r1(yPaa(h.bunn, 840) - 10)} rx={40} ry={12} fill={IK.magma} stroke="#7c2d12" strokeWidth={1.2} />
          <Vulkan x={812} y={yPaa(h.topp, 812) + 2} h={18 * s.rift} w={36} aktiv={s.rift > 0.6 ? 1 : 0} />
          <Vulkan x={868} y={yPaa(h.topp, 868) + 2} h={14 * s.rift} w={30} aktiv={s.rift > 0.6 ? 1 : 0} />
          <line x1={820} y1={yPaa(h.topp, 818)} x2={826} y2={yPaa(h.topp, 818) + 50} stroke="#7c2d12" strokeWidth={2} />
          <line x1={860} y1={yPaa(h.topp, 862)} x2={854} y2={yPaa(h.topp, 862) + 50} stroke="#7c2d12" strokeWidth={2} />
        </g>
        <g opacity={op(s.rift > 0.9 ? 1 : 0)}>
          <Pil pts={[[790, 214], [740, 214]]} farge={IK.bevegelse} w={4} />
          <Pil pts={[[890, 214], [940, 214]]} farge={IK.bevegelse} w={4} />
        </g>
        {/* forkastninger langs kantene */}
        <g opacity={op(s.forkast)}>
          {[30, 80, 130].map((d) => (
            <g key={d}>
              <line x1={r1(gR + d)} y1={r1(yPaa(h.topp, gR + d))} x2={r1(gR + d - 26)} y2={r1(yPaa(h.bunn, gR + d - 26) - 4)} stroke="#7f1d1d" strokeWidth={2.4} />
              <line x1={r1(gL - d)} y1={r1(yPaa(v.topp, gL - d))} x2={r1(gL - d + 26)} y2={r1(yPaa(v.bunn, gL - d + 26) - 4)} stroke="#7f1d1d" strokeWidth={2.4} />
            </g>
          ))}
        </g>
        {/* is: en kuppel som er tykkest inne i landet */}
        <g opacity={op(s.is)}>
          {(() => {
            const xs = Array.from({ length: 41 }, (_, k) => 668 + (300 * k) / 40);
            const tykk = (x: number) => 150 * Math.sqrt(Math.max(0, 1 - ((x - 860) / 200) ** 2));
            const topp: P[] = xs.map((x) => [x, yPaa(h.topp, x) - tykk(x)]);
            const bunn: P[] = xs.map((x) => [x, yPaa(h.topp, x)]);
            return <path d={`${linjeD(topp)} L${[...bunn].reverse().map(([x, y]) => `${r1(x)} ${r1(y)}`).join(" L")} Z`} fill={IK.is} stroke="#94a3b8" strokeWidth={1.5} />;
          })()}
          {[760, 860].map((x) => (
            <Pil key={x} pts={[[x, 150], [x, 196]]} farge="#475569" w={3} kant={false} />
          ))}
        </g>
        {/* landhevning og jordskjelv i dag */}
        <g opacity={op(s.hev)}>
          {[760, 840, 920].map((x, i) => (
            <Pil key={x} pts={[[x, 236 - ((sek * 8 + i * 4) % 10)], [x, 196 - ((sek * 8 + i * 4) % 10)]]} farge="#86efac" w={4} />
          ))}
          {[[700, 300], [790, 280], [880, 310], [660, 268]].map(([x, y], i) => (
            <Stjerne key={i} x={x} y={y} r={7} fase={(sek * 0.5 + i * 0.25) % 1} />
          ))}
          <Pil pts={[[MIDT + 40, 330], [gR + 2, 300]]} farge={IK.varmLys} w={3} dash="7 5" />
        </g>
      </>
    );
  },
};

export const IndreNorgeFigur = lagFigur(def);
