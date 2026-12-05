/**
 * Figur 6.5 (geografi kap. 6, «Et langt geologisk forløp»): fra plankton til oljefelt.
 *
 * Plankton dør og synker til en oksygenfattig havbunn. Nye lag begraver det organiske laget, og temperaturen øker
 * med dypet, på norsk sokkel om lag 25 grader per kilometer. Ved 60–120 grader dannes olje, ved høyere temperatur
 * hovedsakelig gass. Olje og gass er lettere enn vann og migrerer oppover gjennom porøse lag til de stoppes under en
 * tett takbergart i en felle. Til slutt borer en plattform ned til feltet (Norskpetroleum, 2024). Konstruert snitt,
 * ingen mengder. Farger etter vanlig konvensjon: gass rød, olje grønn, vann blå.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Pil, Strom } from "./klima-modell-kit";
import { K, linjeD, op, type P } from "./klima-modell-geo";
import { Plattform } from "./ressurs-kit";

const ID = "rpe";
const HAV = 46;
const BUNN = 110;
const T60 = 300;
const T120 = 420;
const GASS = "#f87171";
const OLJE = "#4ade80";
const KILDE = "#3f2a1c";
const RES = "#d8b56a";
const TAK = "#6b7280";

const xs = Array.from({ length: 25 }, (_, i) => i * 40);
const g = (x: number) => Math.exp(-(((x - 480) / 260) ** 2));
const band = (x: number, topp: number, fold: number) => topp + 120 * fold * (1 - g(x));
const flate = (topp: number, tykk: number, fold: number, dy: number) => {
  const over: P[] = xs.map((x) => [x, band(x, topp, fold) + dy]);
  const under: P[] = xs.map((x) => [x, band(x, topp + tykk, fold) + dy] as P).reverse();
  return `${linjeD([...over, ...under])} Z`;
};

type S = { plank: number; b: number; temp: number; gen: number; mig: number; felle: number; bronn: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#13202d", ...extra });
const T1 = L("60 grader", 950, T60 - 8, { color: "#fdba74", size: 12, anchor: "end", badge: [920, T60 - 8] });
const T2 = L("120 grader", 950, T120 - 8, { color: "#f87171", size: 12, anchor: "end", badge: [920, T120 - 8] });

const etiketter: Lab[][] = [
  [L("plankton dør og synker", 300, 24, { color: "#bbf7d0", weight: 800, at: [300, 84], badge: [300, 24] }), L("oksygenfattig bunn: organisk materiale bevares", 640, 160, { color: "#fde68a", weight: 800, at: [600, 124], badge: [640, 160] })],
  [T1, T2, L("nye lag begraver det organiske laget", 480, 150, { color: K.tekst, weight: 800, badge: [480, 150] }), L("temperaturen øker om lag 25 grader per kilometer", 230, 486, { color: "#fdba74", size: 13, badge: [230, 486] })],
  [T1, T2, L("olje dannes ved 60–120 grader", 480, 400, { color: OLJE, weight: 800, at: [480, 360], badge: [480, 400] }), L("dypere og varmere: mest gass", 140, 486, { color: GASS, weight: 800, at: [110, 452], badge: [140, 486] })],
  [T1, T2, L("migrasjon: olje og gass stiger fordi de er lettere enn vann", 480, 180, { color: "#fde68a", weight: 800, at: [690, 300], badge: [480, 180] })],
  [
    T1, T2,
    L("tett takbergart", 800, 196, { color: "#d1d5db", weight: 800, at: [760, 262], badge: [800, 196] }),
    L("felle: gass øverst, så olje, så vann", 480, 170, { color: K.tekst, weight: 800, at: [480, 268], badge: [480, 170] }),
    L("porøs reservoarbergart", 200, 196, { color: RES, weight: 800, at: [220, 330], badge: [200, 196] }),
  ],
  [T1, T2, L("plattform og brønn ned til feltet", 300, 24, { color: K.tekst, weight: 800, at: [452, 28], badge: [300, 24] }), L("leting og boring avgjør om funnet kan bli et felt", 480, 486, { color: K.teal, size: 13, badge: [480, 486] })],
];

const def: Def<S> = {
  id: "ressurs-petroleum",
  tekst: {
    heading: "Fra plankton til oljefelt",
    title:
      "Snitt gjennom havet og havbunnen. Først dør plankton og synker til en oksygenfattig bunn, der et mørkt lag med organisk materiale bevares. Så legger nye lag seg over, og laget blir begravd dypere og bøyd opp i midten. Stiplede linjer viser hvor temperaturen er 60 og 120 grader. Der kildebergarten ligger mellom linjene, dannes olje, og dypere ned mest gass. Olje og gass stiger opp i en porøs reservoarbergart og samles i toppen av folden under en tett takbergart: gass øverst, olje under og vann nederst. Til slutt borer en plattform ned til feltet. Ingen mengder.",
    caption: "",
  },
  faser: ["Organisk materiale", "Begravning", "Olje og gass dannes", "Migrasjon", "Felle og takbergart", "Leting og produksjon"],
  status: [
    "1. Plankton dør og synker til bunnen. Der bunnvannet har lite oksygen, brytes ikke alt organisk materiale ned, og det bevares i slam.",
    "2. Nye lag med leire og sand legger seg over i millioner av år. Det organiske laget kommer dypere ned, der trykket og temperaturen er høyere.",
    "3. Laget med organisk materiale er nå en kildebergart. Ved 60–120 grader dannes olje, og ved enda høyere temperatur hovedsakelig gass.",
    "4. Olje og gass er lettere enn vann og siver oppover gjennom porøse bergarter. Denne vandringen kalles migrasjon.",
    "5. En tett takbergart stopper vandringen. Når laget har en form som samler olje og gass, kalles det en felle. Petroleumen ligger i porer mellom korn, ikke i en innsjø.",
    "6. Bare leting og boring kan vise om det finnes petroleum, og hvor mye. Teknologi, økonomi og tillatelser avgjør om et funn blir et felt.",
  ],
  bilder: [
    { plank: 0.5, b: 0, temp: 0, gen: 0, mig: 0, felle: 0, bronn: 0 },
    { plank: 1, b: 0, temp: 0, gen: 0, mig: 0, felle: 0, bronn: 0 },
    { plank: 0, b: 1, temp: 1, gen: 0, mig: 0, felle: 0, bronn: 0 },
    { plank: 0, b: 1, temp: 1, gen: 1, mig: 0, felle: 0, bronn: 0 },
    { plank: 0, b: 1, temp: 1, gen: 1, mig: 1, felle: 0.4, bronn: 0 },
    { plank: 0, b: 1, temp: 1, gen: 0.6, mig: 0.3, felle: 1, bronn: 0 },
    { plank: 0, b: 1, temp: 1, gen: 0.5, mig: 0, felle: 1, bronn: 1 },
  ],
  etiketter,
  keys: [
    { text: "kildebergart", color: KILDE, kind: "fill" },
    { text: "reservoarbergart", color: RES, kind: "fill" },
    { text: "takbergart", color: TAK, kind: "fill" },
    { text: "olje", color: OLJE, kind: "fill" },
    { text: "gass", color: GASS, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke et bestemt norsk felt", "Ikke i målestokk, ingen mengder"],
  viewBox: "0 0 960 500",
  tegn: (s, { sek }) => {
    const dy = -(1 - s.b) * 222;
    const fold = s.b;
    const f = (sek * 0.3) % 1;
    const kildeTopp = 340;
    const resTopp = 262;
    const takTopp = 226;
    const resY = (x: number) => band(x, resTopp, fold) + dy;
    const kildeY = (x: number) => band(x, kildeTopp, fold) + dy;
    // fellen: toppen av reservoaret der laget ligger høyere enn «spillpunktet»
    const fyll = s.felle;
    const crest = resY(480);
    const gassBunn = crest + 14 * fyll;
    const oljeBunn = crest + 34 * fyll + 6;
    return (
      <>
        <KlimaDefs id={ID}>
          <clipPath id={`${ID}-under`}>
            <rect x={0} y={BUNN} width={960} height={390} />
          </clipPath>
          <clipPath id={`${ID}-res`}>
            <path d={flate(resTopp, 36, fold, dy)} />
          </clipPath>
          <linearGradient id={`${ID}-hav`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d4f7a" />
            <stop offset="100%" stopColor="#0d2a44" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={HAV} fill="#3b5a78" data-nocheck="" />
        <rect x={0} y={HAV} width={960} height={BUNN - HAV} fill={`url(#${ID}-hav)`} data-nocheck="" />
        <rect x={0} y={BUNN} width={960} height={390} fill="#7c6a55" data-nocheck="" />
        <g clipPath={`url(#${ID}-under)`}>
          {/* overliggende lag */}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={flate(-80 + i * 60, 60, fold * (0.25 + i * 0.12), dy)} fill={i % 2 ? "#8b7963" : "#9a8770"} data-nocheck="" />
          ))}
          <path d={flate(takTopp, 36, fold, dy)} fill={TAK} stroke="#374151" data-nocheck="" />
          <path d={flate(resTopp, 36, fold, dy)} fill={RES} stroke="#92743a" data-nocheck="" />
          <path d={flate(298, 42, fold, dy)} fill="#8b7963" data-nocheck="" />
          <path d={flate(kildeTopp, 34, fold, dy)} fill={KILDE} stroke="#1c120b" data-nocheck="" />
          <path d={flate(374, 160, fold, dy)} fill="#6b5a48" data-nocheck="" />
          {/* olje og gass dannes i kildebergarten */}
          {s.gen > 0.01
            ? xs.filter((x) => x % 80 === 0).flatMap((x) => [0, 1].map((k) => {
                const y = kildeY(x + k * 30) + 12 + k * 8;
                const gass = y > T120;
                return y > T60 ? <circle key={`${x}-${k}`} cx={x + k * 30} cy={y} r={4} fill={gass ? GASS : OLJE} opacity={op(s.gen)} stroke="#0b1520" strokeWidth={0.6} data-nocheck="" /> : null;
              }))
            : null}
          {/* migrasjon */}
          {[80, 200, 760, 880].map((x, i) => {
            const side = x < 480 ? 1 : -1;
            const pts: P[] = [[x, kildeY(x)], [x + side * 30, resY(x + side * 30) + 24], [x + side * 160, resY(x + side * 160) + 18], [480 - side * 40, resY(480 - side * 40) + 14]];
            return <Strom key={x} pts={pts} farge={i % 3 ? OLJE : GASS} fase={f + i * 0.25} antall={4} r={4} opacity={s.mig} />;
          })}
          {/* fellen fylles */}
          <g clipPath={`url(#${ID}-res)`} opacity={op(fyll * 1.2)}>
            <rect x={0} y={crest - 4} width={960} height={gassBunn - crest + 4} fill={GASS} />
            <rect x={0} y={gassBunn} width={960} height={oljeBunn - gassBunn} fill={OLJE} />
            <rect x={0} y={oljeBunn} width={960} height={500 - oljeBunn} fill="#60a5fa" opacity={0.45} />
          </g>
        </g>
        {/* temperaturlinjer */}
        <g opacity={op(s.temp)} data-nocheck="">
          <line x1={0} y1={T60} x2={960} y2={T60} stroke="#fdba74" strokeWidth={2} strokeDasharray="10 7" />
          <line x1={0} y1={T120} x2={960} y2={T120} stroke="#f87171" strokeWidth={2} strokeDasharray="10 7" />
          <rect x={T60 ? 0 : 0} y={T60} width={960} height={T120 - T60} fill="#4ade80" opacity={0.05} />
        </g>
        {/* plankton */}
        {Array.from({ length: 26 }, (_, i) => {
          const x = 30 + ((i * 71) % 900);
          const y = HAV + 6 + ((i * 13 + sek * 9) % (BUNN - HAV - 8));
          return <circle key={i} cx={x} cy={y} r={2.4} fill="#86efac" opacity={op(s.plank * 0.9)} data-nocheck="" />;
        })}
        <rect x={0} y={BUNN - 4} width={960} height={8} fill={KILDE} opacity={op(s.plank)} data-nocheck="" />
        {/* plattform og brønn */}
        <g opacity={op(s.bronn)}>
          <Plattform x={480} y={HAV} bunn={BUNN} k={0.46} />
          <line x1={480} y1={BUNN} x2={480} y2={crest + 10} stroke="#e5e7eb" strokeWidth={3} />
          <Pil pts={[[500, crest + 6], [500, BUNN + 20]]} farge={OLJE} w={3} />
        </g>
        <path d={`M0 ${HAV} ${xs.map((x) => `Q ${x + 20} ${HAV - 4} ${x + 40} ${HAV}`).join(" ")}`} stroke="#93c5fd" strokeWidth={2} fill="none" data-nocheck="" />
      </>
    );
  },
};

export const RessursPetroleumFigur = lagFigur(def);
