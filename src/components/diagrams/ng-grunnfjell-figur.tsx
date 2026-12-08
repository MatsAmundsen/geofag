/**
 * Figur 8.1 (Geofag 1, «Norges geologiske historie», «Grunnfjellet – det eldste Norge»): fra den svekonorvegiske
 * fjellkjeden til det subkambriske peneplanet og de første lagene fra kambrium.
 *
 * Tall fra teksten: svekonorvegisk fjellkjededannelse for ca. 1140–900 millioner år siden (Bingen mfl., 2008),
 * granitter ca. 1100–900 millioner år gamle, nedsliting i flere hundre millioner år, peneplanet mot slutten av
 * prekambrium og kambrium fra ca. 539 millioner år siden (Bryhni og Fossen, 2024). Snittet er konstruert og
 * ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala } from "./bg-geo";

const ID = "ngg";
const FLATE = 300;
type S = { fold: number; gran: number; slit: number; flat: number; kamb: number };

const fjell = (x: number) =>
  150 * Math.exp(-(((x - 420) / 230) ** 2)) + 60 * Math.exp(-(((x - 760) / 120) ** 2));

const etiketter: Lab[][] = [
  [
    L("skorpa presses sammen og foldes", 470, 60, {
      color: BG.tekst,
      at: [420, 170],
      badge: [470, 60],
    }),
    L("gneis: omdannet og foldet berg", 240, 470, {
      color: BG.metamorfLys,
      at: [240, 420],
      badge: [240, 470],
    }),
    Skala("ca. 1140–900 millioner år siden", 800, 40),
  ],
  [
    L("granitt trenger opp i skorpa", 720, 470, {
      color: "#f6b7c1",
      at: [640, 380],
      badge: [720, 470],
    }),
    Skala("granittene er ca. 1100–900 millioner år gamle", 700, 40),
  ],
  [
    L("vann, is og vind sliter fjellkjeden ned", 470, 60, {
      color: BG.tekst,
      at: [430, 230],
      badge: [470, 60],
    }),
    Skala("i flere hundre millioner år", 800, 40),
  ],
  [
    L("nesten flat slette: det subkambriske peneplanet", 480, 250, {
      color: BG.gul,
      at: [480, FLATE],
      badge: [480, 250],
    }),
    L("granitten kommer fram i dagen", 760, 240, {
      color: "#f6b7c1",
      size: 13,
      at: [640, FLATE + 6],
      badge: [760, 240],
    }),
  ],
  [
    L("havet legger nye lag oppå", 470, 150, {
      color: BG.sedimentaerLys,
      at: [470, FLATE - 30],
      badge: [470, 150],
    }),
    L("grensen ser vi i dag mellom grunnfjell og kambriske lag", 470, 400, {
      color: BG.gul,
      size: 13,
      at: [300, FLATE],
      badge: [470, 400],
    }),
    Skala("kambrium: fra ca. 539 millioner år siden", 800, 40),
  ],
];

const def: Def<S> = {
  id: "ng-grunnfjell",
  tekst: {
    heading: "Grunnfjellet: fjellkjede, slette og nye lag",
    title:
      "Et konstruert snitt gjennom grunnfjellet i Sør-Norge. Først presses skorpa sammen og foldes til en fjellkjede av gneis for ca. 1140–900 millioner år siden. Så trenger granitt opp i skorpa. Deretter sliter vann, is og vind fjellkjeden ned i flere hundre millioner år, til landet er en nesten flat slette, det subkambriske peneplanet, der granitten kommer fram i dagen. Til slutt legger havet nye lag fra kambrium oppå sletten. Grensen mellom grunnfjellet og de kambriske lagene kan vi se i dag.",
    caption: "",
  },
  faser: ["Fjellkjeden", "Granitt", "Nedsliting", "Peneplanet", "Nye lag"],
  status: [
    "1. For ca. 1140–900 millioner år siden blir Sør-Norge formet av den svekonorvegiske fjellkjededannelsen. Skorpa presses sammen, og bergartene blir foldet og omdannet til gneis.",
    "2. Mot slutten av fjellkjededannelsen trenger store mengder granittisk magma opp i skorpa og størkner langsomt i dypet. Iddefjordsgranitten er en av disse granittene.",
    "3. Etter fjellkjededannelsen sliter vann, is og vind fjellkjeden ned. Det tar flere hundre millioner år.",
    "4. Mot slutten av prekambrium er store deler av landet en nesten flat slette. Den kalles det subkambriske peneplanet. Erosjonen har skåret gjennom gneisen og granitten.",
    "5. Fra kambrium dekker havet sletten og legger nye lag oppå. Der lagene ligger rett på grunnfjellet, kan vi se den gamle sletten i dag.",
  ],
  bilder: [
    { fold: 0, gran: 0, slit: 0, flat: 0, kamb: 0 },
    { fold: 1, gran: 0, slit: 0, flat: 0, kamb: 0 },
    { fold: 1, gran: 1, slit: 0, flat: 0, kamb: 0 },
    { fold: 1, gran: 1, slit: 0.7, flat: 0, kamb: 0 },
    { fold: 1, gran: 1, slit: 1, flat: 1, kamb: 0 },
    { fold: 1, gran: 1, slit: 1, flat: 1, kamb: 1 },
  ],
  etiketter,
  keys: [
    { text: "gneis", color: BG.metamorf, kind: "fill" },
    { text: "granitt", color: "#e58f9e", kind: "fill" },
    { text: "kambriske lag", color: BG.sedimentaer, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const topp = (x: number) => FLATE - fjell(x) * s.fold * (1 - s.slit);
    const toppD = xs.map((x) => x + " " + r1(topp(x))).join(" L");
    const kambH = 64 * s.kamb;
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill="#4d3f5f" data-nocheck="" />
        {Array.from({ length: 13 }, (_, k) => {
          const y0 = 150 + k * 30;
          const d = xs
            .map(
              (x) =>
                x +
                " " +
                r1(y0 + s.fold * 26 * Math.sin(x / 70 + k * 0.5) + s.fold * 14 * Math.sin(x / 23)),
            )
            .join(" L");
          return (
            <path
              key={k}
              d={"M" + d}
              stroke={k % 2 ? "#c9b8ee" : "#6f5b98"}
              strokeWidth={k % 2 ? 5 : 9}
              fill="none"
              opacity={0.85}
              data-nocheck=""
            />
          );
        })}
        <g opacity={op(s.gran)}>
          <path
            d={
              "M520 540 C520 470 540 " +
              r1(330 + 40 * (1 - s.gran)) +
              " 640 " +
              r1(320 + 40 * (1 - s.gran)) +
              " C740 " +
              r1(330 + 40 * (1 - s.gran)) +
              " 770 470 760 540 Z"
            }
            fill="#e58f9e"
            stroke="#7a2e3c"
            strokeWidth={1.5}
          />
          {Array.from({ length: 30 }, (_, i) => (
            <circle
              key={i}
              cx={545 + ((i * 47) % 200)}
              cy={350 + ((i * 29) % 180)}
              r={2.4}
              fill={i % 3 ? "#fde2e7" : "#3a3340"}
              data-nocheck=""
            />
          ))}
        </g>
        <path
          d={
            "M0 0 L960 0 L960 " +
            r1(topp(960)) +
            " L" +
            [...xs]
              .reverse()
              .map((x) => x + " " + r1(topp(x)))
              .join(" L") +
            " Z"
          }
          fill={"url(#" + ID + "-him)"}
        />
        <path d={"M" + toppD} stroke="#2b2238" strokeWidth={2} fill="none" />
        <g opacity={op(s.kamb)}>
          <rect
            x={0}
            y={r1(FLATE - kambH)}
            width={960}
            height={r1(kambH)}
            fill={BG.sedimentaer}
            stroke="#3b2a20"
            strokeWidth={1}
          />
          <rect
            x={0}
            y={r1(FLATE - kambH * 0.45)}
            width={960}
            height={r1(kambH * 0.45)}
            fill="#3f3a36"
            opacity={0.85}
          />
          <path
            d={"M0 " + r1(FLATE - kambH * 0.75) + " L960 " + r1(FLATE - kambH * 0.75)}
            stroke="#a08a5c"
            strokeWidth={1}
          />
          <rect
            x={0}
            y={r1(FLATE - kambH - 60)}
            width={960}
            height={60}
            fill={"url(#" + ID + "-hav)"}
            opacity={0.7}
          />
        </g>
        <path
          d={"M0 " + FLATE + " L960 " + FLATE}
          stroke={BG.gul}
          strokeWidth={2.5}
          strokeDasharray="10 6"
          opacity={op(s.flat)}
        />
        <g opacity={op(s.fold * (1 - s.gran))}>
          <Pil
            pts={[
              [40, 380],
              [140, 380],
            ]}
            farge={BG.bevegelse}
            w={5}
          />
          <Pil
            pts={[
              [920, 380],
              [820, 380],
            ]}
            farge={BG.bevegelse}
            w={5}
          />
        </g>
        <g opacity={op(s.slit * (1 - s.flat))}>
          {[300, 420, 540].map((x) => (
            <Pil
              key={x}
              pts={[
                [x, 120],
                [x + 30, 190],
              ]}
              farge={BG.vann}
              w={3}
              dash="5 4"
            />
          ))}
        </g>
      </>
    );
  },
};

export const NgGrunnfjellFigur = lagFigur(def);
