/**
 * Figur 8.7 (Geofag 1, «Norges geologiske historie», «Utforsk geologien der du bor»): hvordan berggrunn,
 * løsmasser og jordsmonn leses som en lokal geologisk historie, og hva den betyr for ressursene.
 *
 * Følger teksten: en gang som skjærer gjennom et lag, er yngre enn laget; morene er usortert, breelvavsetninger
 * er sortert sand og grus, marin leire ligger under marin grense, myr er dannet etter istiden; grus og sand
 * brukes som byggeråstoff og kan inneholde mye grunnvann, og marin leire gir god jordbruksjord, men kan gi
 * kvikkleirefare (NGU, u.å.-a, u.å.-b). Landskapet er konstruert og ikke et bestemt sted.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Skog } from "./klima-modell-kit";
import { op, yPaa } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala, type P } from "./bg-geo";

const ID = "ngl";
type S = { berg: number; los: number; jord: number; les: number; res: number };

const BERG: P[] = [
  [0, 120],
  [120, 140],
  [240, 200],
  [330, 280],
  [420, 330],
  [560, 350],
  [700, 352],
  [820, 340],
  [900, 320],
  [960, 310],
];
const MG = 250; // marin grense
const TERR: P[] = [
  [250, 250],
  [300, 252],
  [345, 262],
  [360, 298],
];
const LEIRE = 318;

const flate = (x: number, s: S) => {
  const b = yPaa(BERG, x) - 8 * s.los;
  const t = x >= 250 && x <= 360 ? yPaa(TERR, x) : 999;
  const l = x > 360 && x < 900 ? LEIRE : 999;
  return Math.min(b, s.los > 0.5 ? Math.min(t, l) : 999);
};

const num = (
  n: string,
  x: number,
  y: number,
  at: [number, number],
  tekst: string,
  farge: string,
): Lab => L(n + " " + tekst, x, y, { color: farge, size: 13, at, badge: [x, y] });

const etiketter: Lab[][] = [
  [
    L("gneis i grunnfjellet", 180, 420, {
      color: BG.metamorfLys,
      at: [180, 380],
      badge: [180, 420],
    }),
    L("gang som skjærer gjennom gneisen", 520, 470, {
      color: "#9ca3af",
      at: [372, 430],
      badge: [520, 470],
    }),
  ],
  [
    L("morene: usortert", 110, 90, { color: "#d8cbb5", at: [150, 142], badge: [110, 90] }),
    L("breelvavsetning: sortert sand og grus", 330, 190, {
      color: BG.sand,
      size: 13,
      at: [300, 256],
      badge: [330, 190],
    }),
    L("marin leire under marin grense", 640, 290, {
      color: "#c4b59c",
      at: [640, 330],
      badge: [640, 290],
    }),
    Skala("marin grense", 880, MG - 8),
  ],
  [
    L("steinrikt og porøst jordsmonn på morene", 200, 70, {
      color: "#e7c9a0",
      size: 13,
      at: [200, 166],
      badge: [200, 70],
    }),
    L("tett og næringsrikt jordsmonn på leire", 660, 270, {
      color: "#e7c9a0",
      size: 13,
      at: [700, 316],
      badge: [660, 270],
    }),
    L("myr etter istiden", 840, 280, { color: "#86efac", at: [850, 314], badge: [840, 280] }),
  ],
  [
    num("1", 180, 440, [180, 380], "eldst: gneisen", BG.metamorfLys),
    num("2", 470, 470, [372, 430], "gangen er yngre enn gneisen", "#d1d5db"),
    num("3", 110, 90, [150, 142], "morenen fra isen", "#d8cbb5"),
    num("4", 360, 190, [300, 256], "smeltevann og hav: sand, grus og leire", BG.sand),
    num("5", 840, 280, [850, 314], "yngst: myr og elv", "#86efac"),
  ],
  [
    L("grustak: byggeråstoff", 320, 190, { color: BG.sand, at: [312, 262], badge: [320, 190] }),
    L("brønn: grunnvann i sand og grus", 470, 230, {
      color: BG.vann,
      size: 13,
      at: [345, 280],
      badge: [470, 230],
    }),
    L("jordbruk på leira", 640, 280, { color: "#bef264", at: [620, 312], badge: [640, 280] }),
    L("kvikkleirefare der bekken graver", 720, 440, {
      color: BG.gul,
      size: 13,
      at: [760, 330],
      badge: [720, 440],
    }),
  ],
];

const def: Def<S> = {
  id: "ng-lokal",
  tekst: {
    heading: "Fra kart og felt til områdets historie",
    title:
      "Et konstruert landskap med en ås til venstre og en dal til høyre. Berggrunnen er gneis, og en mørk gang skjærer gjennom gneisen. Oppå ligger løsmasser: usortert morene på åsen, en terrasse av sortert sand og grus i dalsiden og marin leire i dalbunnen under marin grense. Øverst er det jordsmonn og en myr. Så nummereres lagene fra eldst til yngst: gneisen, gangen, morenen, sand, grus og leire, og til slutt myra. Til slutt viser figuren ressursene: et grustak, en brønn i sand og grus, jordbruk på leira og kvikkleirefare der en bekk graver.",
    caption: "",
  },
  faser: ["Berggrunnen", "Løsmassene", "Jordsmonnet", "Les historien", "Ressurser og fare"],
  status: [
    "1. Berggrunnen forteller om de eldste delene av historien. Her er det gneis fra grunnfjellet, og en gang skjærer gjennom gneisen.",
    "2. Oppå berggrunnen ligger løsmasser. Morene er usortert materiale fra isen. Breelvavsetninger er sortert sand og grus. Marin leire viser at dalen lå under marin grense.",
    "3. Øverst forvitrer berg og løsmasser og blandes med planterester til jordsmonn. På morene blir det steinrikt og porøst, på marin leire tett og næringsrikt.",
    "4. Nå kan vi lese rekkefølgen. En gang som skjærer gjennom gneisen, er yngre enn gneisen. Løsmassene er fra istiden og tiden etter, og myra er yngst.",
    "5. Geologien bestemmer ressursene. Sand og grus er byggeråstoff og kan inneholde mye grunnvann. Leira gir god jordbruksjord, men der bekker graver, kan den gi fare for kvikkleireskred.",
  ],
  bilder: [
    { berg: 0, los: 0, jord: 0, les: 0, res: 0 },
    { berg: 1, los: 0, jord: 0, les: 0, res: 0 },
    { berg: 1, los: 1, jord: 0, les: 0, res: 0 },
    { berg: 1, los: 1, jord: 1, les: 0, res: 0 },
    { berg: 1, los: 1, jord: 1, les: 1, res: 0 },
    { berg: 1, los: 1, jord: 1, les: 0.3, res: 1 },
  ],
  etiketter,
  keys: [
    { text: "gneis", color: BG.metamorf, kind: "fill" },
    { text: "morene", color: "#9b8a74", kind: "fill" },
    { text: "sand og grus", color: BG.sand, kind: "fill" },
    { text: "marin leire", color: BG.leire, kind: "fill" },
  ],
  notes: ["Konstruert landskap, ikke et bestemt sted. Høydene er overdrevet"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const bergD =
      "M" + xs.map((x) => x + " " + r1(yPaa(BERG, x))).join(" L") + " L960 540 L0 540 Z";
    const lag = (
      top: (x: number) => number,
      bunn: (x: number) => number,
      fra: number,
      til: number,
    ) => {
      const xx = xs.filter((x) => x >= fra && x <= til);
      return (
        "M" +
        xx.map((x) => x + " " + r1(top(x))).join(" L") +
        " L" +
        [...xx]
          .reverse()
          .map((x) => x + " " + r1(bunn(x)))
          .join(" L") +
        " Z"
      );
    };
    const over: P[] = xs.map((x) => [x, r1(flate(x, s))]);
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <path d={bergD} fill={BG.metamorf} stroke="#2b2238" strokeWidth={1.5} />
        {Array.from({ length: 9 }, (_, k) => (
          <path
            key={k}
            d={
              "M" +
              xs
                .map(
                  (x) =>
                    x +
                    " " +
                    r1(Math.max(yPaa(BERG, x) + 6, 200 + k * 38 + 10 * Math.sin(x / 60 + k))),
                )
                .join(" L")
            }
            stroke="#c9b8ee"
            strokeWidth={3}
            fill="none"
            opacity={0.5}
            data-nocheck=""
          />
        ))}
        <path
          d={
            "M340 540 L360 " +
            r1(yPaa(BERG, 360) + 4) +
            " L390 " +
            r1(yPaa(BERG, 390) + 4) +
            " L380 540 Z"
          }
          fill="#374151"
          opacity={op(s.berg)}
        />
        <g opacity={op(s.los)}>
          <path
            d={lag(
              (x) => yPaa(BERG, x) - 8,
              (x) => yPaa(BERG, x),
              0,
              250,
            )}
            fill="#9b8a74"
          />
          <path
            d={lag(
              (x) => yPaa(TERR, x),
              (x) => yPaa(BERG, x),
              250,
              360,
            )}
            fill={BG.sand}
            stroke="#3b2a20"
            strokeWidth={0.8}
          />
          <path
            d={lag(
              () => LEIRE,
              (x) => yPaa(BERG, x) - 1,
              360,
              900,
            )}
            fill={BG.leire}
            stroke="#3b2a20"
            strokeWidth={0.8}
          />
          <path
            d={"M0 " + MG + " L960 " + MG}
            stroke={BG.vann}
            strokeWidth={1.6}
            strokeDasharray="8 6"
          />
        </g>
        <g opacity={op(s.jord)}>
          <path
            d={
              "M" +
              over
                .filter(([x]) => x < 820)
                .map((p) => p.join(" "))
                .join(" L")
            }
            stroke="#5a3d26"
            strokeWidth={5}
            fill="none"
          />
          <ellipse cx={850} cy={LEIRE - 2} rx={44} ry={6} fill="#2f5d3a" />
          <Skog pr={over} fra={20} til={230} tett={20} h={26} />
        </g>
        <g opacity={op(s.res)}>
          <path
            d="M296 255 L304 268 L322 268 L330 255"
            fill="#1e2a33"
            stroke={BG.sand}
            strokeWidth={1.5}
          />
          <rect x={342} y={262} width={6} height={30} fill="#cbd5e1" />
          <path d="M345 292 L345 310" stroke={BG.vann} strokeWidth={3} />
          {[560, 600, 640, 680].map((x) => (
            <path
              key={x}
              d={"M" + x + " " + (LEIRE - 2) + " L" + (x + 30) + " " + (LEIRE - 2)}
              stroke="#bef264"
              strokeWidth={3}
            />
          ))}
          <path
            d={
              "M740 " +
              LEIRE +
              " L756 " +
              (LEIRE + 18) +
              " L768 " +
              (LEIRE + 18) +
              " L784 " +
              LEIRE +
              " Z"
            }
            fill="#1e2a33"
          />
          <path
            d={"M762 " + (LEIRE - 36) + " L774 " + (LEIRE - 14) + " L750 " + (LEIRE - 14) + " Z"}
            fill={BG.gul}
            stroke="#0b1620"
            strokeWidth={1}
          />
        </g>
      </>
    );
  },
};

export const NgLokalFigur = lagFigur(def);
