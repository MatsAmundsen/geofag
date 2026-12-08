/**
 * Figur 5.6 (Geofag 1, «Tsunami», «Storegga: spor etter en forhistorisk tsunami»): hvordan Storeggaskredet
 * utviklet seg bakover, og hvor sporene etter tsunamien ligger.
 *
 * Tall og prosesser fra Store norske leksikon (Bondevik, 2026): ca. 8150 år siden, volum 2400–3200 km³,
 * skredkant 310 km, helling på store deler av skråningen bare 0,3–2°, glideplan i myk leire (konturitt) under
 * kompakt morenemateriale, retrogressivt skred, jordskjelv som utløser er en teori, spor i innsjøer nær
 * havnivået 3–20 m over datidens havnivå. Snittet er konstruert, og høydene er overdrevet svært mye.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs, Stjerne } from "./indre-kit";
import { BG, L, Skala, type P } from "./bg-geo";

const ID = "tss";
const HAV = 170;
const EGG: P = [500, 240]; // eggakanten
const FOT: P = [910, 470];
const ys = (x: number) => EGG[1] + ((x - EGG[0]) * (FOT[1] - EGG[1])) / (FOT[0] - EGG[0]);
const ANG = Math.atan2(FOT[1] - EGG[1], FOT[0] - EGG[0]);
const N = 8;
const BW = (FOT[0] - 40 - EGG[0]) / N;

type S = { lag: number; forst: number; bak: number; tsu: number; spor: number };

const etiketter: Lab[][] = [
  [
    L("kontinentalsokkelen, ca. 250 m dyp", 300, 280, { color: BG.tekst, size: 13, at: [330, 236], badge: [300, 280] }),
    L("kompakt morenemateriale", 760, 250, { color: BG.sedimentaerLys, size: 13, at: [650, ys(650) - 8], badge: [760, 250] }),
    L("myk leire med mye vann (konturitt)", 560, 440, { color: "#c4b59c", size: 13, at: [640, ys(640) + 18], badge: [560, 440] }),
    Skala("hellingen er ofte bare 0,3–2°", 760, 520),
  ],
  [
    L("første utglidning nederst i skråningen", 660, 520, { color: BG.tekst, size: 13, at: [840, ys(840)], badge: [660, 520] }),
    L("et jordskjelv? En teori, ikke observert", 760, 300, { color: BG.skjelv, size: 13, at: [830, ys(830) + 40], badge: [760, 300] }),
  ],
  [
    L("skredet griper bakover, bit for bit", 700, 260, { color: BG.tekst, at: [660, ys(660)], badge: [700, 260] }),
    L("skredkanten Storegga, 310 km lang", 360, 330, { color: BG.varmLys, size: 13, at: [520, 252], badge: [360, 330] }),
    L("2400–3200 km³ glir ut", 800, 520, { color: BG.sedimentaerLys, at: [880, 470], badge: [800, 520] }),
  ],
  [
    L("havflaten løftes og senkes over skredet", 640, 110, { color: BG.vann, at: [640, HAV - 8], badge: [640, 110] }),
    L("tsunamien mot kysten", 260, 110, { color: BG.vann, at: [260, HAV - 6], badge: [260, 110] }),
  ],
  [
    L("sandlag i innsjø nær havet", 200, 300, { color: BG.sand, size: 13, at: [80, 152], badge: [200, 300] }),
    L("spor 3–20 m over datidens havnivå", 230, 70, { color: BG.vann, at: [120, 132], badge: [230, 70] }),
    Skala("for ca. 8150 år siden", 480, 30),
  ],
];

const def: Def<S> = {
  id: "ts-storegga",
  tekst: {
    heading: "Storeggaskredet: fra skråning til spor på land",
    title:
      "Et konstruert snitt fra kysten av Møre ut over kontinentalsokkelen og ned kontinentalskråningen i Norskehavet. Skråningen består av kompakt morenemateriale over myk leire med mye vann. Først glir et lite parti ut nederst i skråningen, kanskje utløst av et jordskjelv, men det er en teori. Så griper skredet bakover bit for bit, til skredkanten Storegga. Mellom 2400 og 3200 kubikkilometer glir ut. Havflaten over skredet løftes og senkes, og en tsunami går mot kysten. Til slutt viser figuren et sandlag i en innsjø nær havet, som er spor etter tsunamien 3–20 meter over datidens havnivå.",
    caption: "",
  },
  faser: ["Skråningen", "Første utglidning", "Skredet går bakover", "Tsunamien", "Sporene på land"],
  status: [
    "1. På kontinentalskråningen ligger kompakt morenemateriale fra istidene over myk leire med mye vann. Leira er det svake laget, og hellingen er ofte bare 0,3–2°.",
    "2. Et lite parti glir ut nederst i skråningen. Hva som utløste det, vet vi ikke sikkert. Én teori er et stort jordskjelv.",
    "3. Massene bak har mistet støtten og glir etter, bit for bit, oppover skråningen. Et slikt skred kalles retrogressivt. Det stoppet ved skredkanten Storegga, som er 310 km lang.",
    "4. Skredet flytter vannet over seg. Havflaten løftes og senkes, og en tsunami brer seg mot kysten og ut i havet.",
    "5. I innsjøer nær havet la bølgen igjen sand og grus i leira på bunnen. Slike spor finnes 3–20 m over datidens havnivå. Det er feltspor, ikke en målt bølgehøyde.",
  ],
  bilder: [
    { lag: 0, forst: 0, bak: 0, tsu: 0, spor: 0 },
    { lag: 1, forst: 0, bak: 0, tsu: 0, spor: 0 },
    { lag: 1, forst: 1, bak: 0, tsu: 0, spor: 0 },
    { lag: 1, forst: 1, bak: 1, tsu: 0, spor: 0 },
    { lag: 1, forst: 1, bak: 1, tsu: 1, spor: 0 },
    { lag: 1, forst: 1, bak: 1, tsu: 0.3, spor: 1 },
  ],
  etiketter,
  keys: [
    { text: "morenemateriale", color: "#9b8a74", kind: "fill" },
    { text: "myk leire (konturitt)", color: BG.leire, kind: "fill" },
    { text: "tsunamisand", color: BG.sand, kind: "fill" },
  ],
  notes: ["Konstruert snitt. Høydene er overdrevet svært mye"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.4) % 1;
    const bunnD = "M0 150 L40 140 L150 150 L170 " + HAV + " L200 236 L" + EGG.join(" ") + " L" + FOT.join(" ") + " L960 476 L960 540 L0 540 Z";
    const blokk = (i: number) => {
      // nederste blokk (i = N - 1) glir først
      const forst = i >= N - 2 ? s.forst : 0;
      const bak = i < N - 2 ? Math.max(0, Math.min(1, s.bak * N - (N - 3 - i) * 0.9)) : 0;
      const m = (forst + bak) * (36 + i * 6);
      const x0 = EGG[0] + 10 + i * BW;
      const x1 = x0 + BW - 1;
      const dx = m * Math.cos(ANG);
      const dy = m * Math.sin(ANG);
      const p = (x: number, off: number): string => r1(x + dx) + "," + r1(ys(x) + dy - off);
      return { mor: [p(x0, 34), p(x1, 34), p(x1, 16), p(x0, 16)].join(" "), lei: [p(x0, 16), p(x1, 16), p(x1, 0), p(x0, 0)].join(" ") };
    };
    const bolge = (x: number) => {
      const v = 330 * f;
      return s.tsu * (14 * Math.exp(-(((x - (650 - v)) / 50) ** 2)) - 8 * Math.exp(-(((x - (700 + v * 0.6)) / 60) ** 2)));
    };
    const xs = Array.from({ length: 98 }, (_, i) => 170 + i * 8);
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <path d={"M170 " + HAV + " " + xs.map((x) => "L" + x + " " + r1(HAV - bolge(x))).join(" ") + " L960 540 L170 540 Z"} fill={"url(#" + ID + "-hav)"} />
        <path d={bunnD} fill="#6b5a4c" stroke="#3b2a20" strokeWidth={1.5} />
        <g opacity={op(s.lag)}>
          {Array.from({ length: N }, (_, i) => {
            const b = blokk(i);
            return (
              <g key={i}>
                <polygon points={b.lei} fill={BG.leire} stroke="#3b2a20" strokeWidth={0.8} />
                <polygon points={b.mor} fill="#9b8a74" stroke="#3b2a20" strokeWidth={0.8} />
              </g>
            );
          })}
          <path d={"M200 236 L" + (EGG[0] + 10) + " 236"} stroke="#9b8a74" strokeWidth={8} />
        </g>
        <path d={"M" + (FOT[0] - 40) + " " + r1(FOT[1] - 4) + " Q930 " + r1(FOT[1] - 14 - 18 * s.bak) + " 960 " + (FOT[1] + 2)} fill="#8a7a68" opacity={op(s.forst * 0.6 + s.bak * 0.4)} />
        <Stjerne x={830} y={r1(ys(830) + 40)} r={11} opacity={op(s.forst * (1 - s.bak))} fase={f} />
        <g opacity={op(s.tsu)}>
          <Pil pts={[[560, HAV - 30], [380, HAV - 30]]} farge={BG.vann} w={4} />
          <Pil pts={[[720, HAV - 30], [880, HAV - 30]]} farge={BG.vann} w={3} />
        </g>
        <g opacity={op(s.spor)}>
          <path d="M40 140 Q80 168 120 142 Z" fill={"url(#" + ID + "-hav)"} />
          <path d="M50 148 Q80 164 112 148" stroke={BG.sand} strokeWidth={4} fill="none" />
          <path d="M44 143 Q80 168 118 143" stroke={BG.leire} strokeWidth={2} fill="none" />
          <path d="M150 150 Q140 136 120 132" stroke={BG.vann} strokeWidth={3} strokeDasharray="5 4" fill="none" />
        </g>
      </>
    );
  },
};

export const TsStoreggaFigur = lagFigur(def);
