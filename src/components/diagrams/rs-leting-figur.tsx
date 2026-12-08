/**
 * Figur 13.4 (Geofag 1, «Geologiske ressurser», «Hvordan finner vi ressursene?»): letingen går fra store
 * områder og grove metoder til detaljerte undersøkelser av én forekomst.
 *
 * Følger teksten: geologisk kartlegging av bergarter og strukturer (SNL, 2025), geokjemiske prøver av jord og
 * bekkesand (Bryhni, 2024b), elektromagnetiske målinger fra helikopter som viser ledende sulfidmalm
 * (SNL, 2025) og kjerneboring som viser hvor stor og rik forekomsten er (SNL, 2024b; SNL, 2025).
 * Landskapet, forekomsten og målekurven er konstruerte og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L } from "./bg-geo";

const ID = "rsl";
type S = { kart: number; kjemi: number; fys: number; bor: number };

const GNEIS = "#8a7ba8";
const GRONN = "#5f7a5a";
const MALM = "#d4a72c";
const LOS = "#a08c6c";
const MALMX = 615;

const flate = (x: number) => 230 - 30 * Math.sin((x / 960) * Math.PI) + 14 * Math.sin(x / 70);
/** Kontakten mellom gneisen og grønnsteinen heller mot høyre. */
const kontakt = (y: number) => 430 + (y - 200) * 0.45;

const etiketter: Lab[][] = [
  [
    L("geologen kartlegger bergarter og strukturer", 260, 70, {
      color: BG.gul,
      at: [300, 196],
      badge: [260, 70],
      size: 13,
    }),
    L("gneis", 180, 420, { color: "#ddd6fe" }),
    L("grønnstein", 800, 470, { color: "#bbf7d0" }),
  ],
  [
    L("prøver av jord og bekkesand: mer metall nær forekomsten", 600, 70, {
      color: BG.gul,
      at: [640, 222],
      badge: [600, 70],
      size: 13,
    }),
  ],
  [
    L("elektromagnetisk måling: ledende malm gir utslag", 600, 40, {
      color: BG.gul,
      at: [MALMX, 130],
      badge: [600, 40],
      size: 13,
    }),
  ],
  [
    L("borekjernen viser hvor tykk og rik malmen er", 300, 440, {
      color: BG.gul,
      at: [255, 470],
      badge: [300, 440],
      size: 13,
    }),
  ],
];

const def: Def<S> = {
  id: "rs-leting",
  tekst: {
    heading: "Fra kartlegging til borekjerne",
    title:
      "Et konstruert snitt gjennom et landskap med gneis til venstre, grønnstein til høyre og en skjult malmkropp i grønnsteinen. Først kartlegger en geolog bergartene på overflaten. Så tas det prøver av jord og bekkesand, og prøvene nær forekomsten har mest metall. Deretter flyr et helikopter med elektromagnetisk måleutstyr over området, og målekurven får en topp over malmen. Til slutt bores et hull ned i malmen, og borekjernen viser hvor tykk og rik den er.",
    caption: "",
  },
  faser: ["Kartlegging", "Geokjemi", "Geofysikk", "Kjerneboring"],
  status: [
    "1. Geologen kartlegger bergarter, strukturer og mineraler i felt og bruker også flyfoto, satellittbilder og laserdata.",
    "2. Prøver av jord og bekkesand analyseres. Der metallinnholdet er høyere enn vanlig, kan det ligge en forekomst.",
    "3. Målinger fra helikopter viser bergartenes fysiske egenskaper. Sulfidmalm leder ofte strøm bedre enn bergartene rundt.",
    "4. Et rørformet bor henter opp en borekjerne. Kjernene viser hvor stor forekomsten er og hvor mye den inneholder.",
  ],
  bilder: [
    { kart: 0, kjemi: 0, fys: 0, bor: 0 },
    { kart: 1, kjemi: 0, fys: 0, bor: 0 },
    { kart: 1, kjemi: 1, fys: 0, bor: 0 },
    { kart: 1, kjemi: 1, fys: 1, bor: 0 },
    { kart: 1, kjemi: 1, fys: 1, bor: 1 },
  ],
  etiketter,
  keys: [
    { text: "gneis", color: GNEIS, kind: "fill" },
    { text: "grønnstein", color: GRONN, kind: "fill" },
    { text: "malm", color: MALM, kind: "fill" },
    { text: "høyt metallinnhold i prøven", color: "#f97316", kind: "fill" },
  ],
  notes: ["Konstruert eksempel, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const overflate = xs.map((x) => x + " " + r1(flate(x))).join(" L");
    const terr = "M" + overflate + " L960 540 L0 540 Z";
    const gronn =
      "M" +
      kontakt(flate(430)) +
      " " +
      r1(flate(430)) +
      " " +
      xs
        .filter((x) => x > 430)
        .map((x) => "L" + x + " " + r1(flate(x)))
        .join(" ") +
      " L960 540 L" +
      kontakt(540) +
      " 540 Z";
    const prover = xs.filter((x) => x % 60 === 30);
    const styrke = (x: number) => Math.exp(-(((x - MALMX - 40) / 110) ** 2));
    const kurve =
      "M" + xs.map((x) => x + " " + r1(150 - 60 * Math.exp(-(((x - MALMX) / 45) ** 2)))).join(" L");
    const heliX = 100 + ((k.sek * 0.06) % 1) * 760;
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <path d={terr} fill={GNEIS} stroke="#2b211c" strokeWidth={1.5} />
        <path d={gronn} fill={GRONN} />
        <path d={"M" + overflate} stroke={LOS} strokeWidth={8} fill="none" />
        <path d="M548 400 Q615 352 705 372 Q625 410 548 400 Z" fill={MALM} stroke="#78350f" />
        {/* Kartlegging */}
        <g opacity={op(s.kart)}>
          <line
            x1={kontakt(flate(430))}
            y1={flate(430) + 4}
            x2={kontakt(540)}
            y2={540}
            stroke={BG.gul}
            strokeWidth={2}
            strokeDasharray="7 5"
          />
          <g
            transform={"translate(300 " + r1(flate(300) - 4) + ")"}
            stroke={BG.tekst}
            strokeWidth={3}
            fill="none"
            strokeLinecap="round"
          >
            <circle cx={0} cy={-34} r={6} fill={BG.tekst} />
            <path d="M0 -28 L0 -10 M0 -10 L-7 0 M0 -10 L7 0 M0 -22 L12 -14 L16 -24" />
          </g>
        </g>
        {/* Geokjemi */}
        <g opacity={op(s.kjemi)}>
          {prover.map((x) => (
            <circle
              key={x}
              cx={x}
              cy={r1(flate(x) - 2)}
              r={7}
              fill={
                "rgb(" +
                Math.round(160 + 89 * styrke(x)) +
                "," +
                Math.round(160 - 45 * styrke(x)) +
                "," +
                Math.round(160 - 138 * styrke(x)) +
                ")"
              }
              stroke="#111"
            />
          ))}
        </g>
        {/* Geofysikk */}
        <g opacity={op(s.fys)}>
          <path d={kurve} stroke={BG.gul} strokeWidth={2.5} fill="none" />
          <g opacity={op(1 - s.bor)} transform={"translate(" + r1(heliX) + " 70)"}>
            <ellipse cx={0} cy={0} rx={18} ry={8} fill="#e5e7eb" />
            <line x1={-26} y1={-10} x2={26} y2={-10} stroke="#e5e7eb" strokeWidth={2} />
            <line x1={0} y1={8} x2={-30} y2={50} stroke="#e5e7eb" strokeWidth={1} />
            <rect x={-42} y={48} width={24} height={6} rx={3} fill={BG.gul} />
          </g>
        </g>
        {/* Kjerneboring */}
        <g opacity={op(s.bor)}>
          <path
            d={
              "M470 " + r1(flate(470)) + " L480 " + r1(flate(470) - 60) + " L490 " + r1(flate(470))
            }
            stroke={BG.tekst}
            strokeWidth={3}
            fill="none"
          />
          <line
            x1={480}
            y1={r1(flate(470))}
            x2={MALMX - 10}
            y2={400}
            stroke="#111"
            strokeWidth={4}
          />
          <rect x={60} y={470} width={300} height={16} fill="#9ca3af" stroke="#111" />
          <rect x={220} y={470} width={70} height={16} fill={MALM} stroke="#111" />
        </g>
      </>
    );
  },
};

export const RsLetingFigur = lagFigur(def);
