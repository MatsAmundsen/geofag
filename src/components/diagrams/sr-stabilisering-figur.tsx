/**
 * Figur 12.6 (Geofag 1, «Skred», «Hvordan kan vi forebygge og tilpasse oss?»): tre tiltak som kan bedre
 * stabiliteten i en leirskråning.
 *
 * Følger teksten: fjerne masse og senke terrenget på toppen, fylle masse i bunnen som motvekt, og erosjonssikre
 * bekker og elver, så de ikke graver skråningen brattere (NGU, u.å.-c). Skråningen er konstruert og ikke i
 * målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, korn, tilfeldig, type P } from "./bg-geo";

const ID = "srs";
type S = { fare: number; topp: number; fot: number; sikr: number };

const LEIRE = "#7d6f5c";
const KVIKK = "#a78b6d";

const skraning = (x: number) => {
  if (x < 360) return 220;
  if (x > 640) return 400;
  const t = (x - 360) / 280;
  return 220 + 180 * (t * t * (3 - 2 * t));
};
const senket = (x: number, s: S) => {
  if (x <= 180) return skraning(x);
  return Math.max(skraning(x), 220 + 30 * s.topp * Math.min(1, (x - 180) / 60));
};
const fylling = (x: number) => {
  if (x < 520 || x > 690) return 999;
  const t = (x - 520) / 170;
  return Math.max(skraning(x) - 50 * Math.sin(Math.PI * t), 340);
};

const etiketter: Lab[][] = [
  [
    L("kvikkleire i skråningen", 300, 470, { color: KVIKK, at: [380, 330], badge: [300, 470] }),
    L("bekken graver i foten", 820, 300, { color: BG.vann, at: [740, 398], badge: [820, 300] }),
    L("bratt skråning", 560, 200, { color: "#fca5a5", at: [520, 300], badge: [560, 200] }),
  ],
  [
    L("masse fjernes: mindre trykk på leira under", 300, 120, {
      color: BG.gul,
      size: 13,
      at: [320, 236],
      badge: [300, 120],
    }),
  ],
  [L("motfylling i bunnen", 640, 200, { color: BG.gul, at: [640, 330], badge: [640, 200] })],
  [
    L("stein i bekken: hindrer erosjon", 820, 300, {
      color: BG.gul,
      size: 13,
      at: [760, 402],
      badge: [820, 300],
    }),
  ],
];

const def: Def<S> = {
  id: "sr-stabilisering",
  tekst: {
    heading: "Tre tiltak for en tryggere leirskråning",
    title:
      "Et snitt gjennom en skråning av marin leire med en lomme kvikkleire og en bekk i foten. Først er skråningen bratt, og bekken graver. Så fjernes masse på toppen, slik at terrenget blir lavere. Deretter fylles det masse i bunnen som motvekt. Til slutt legges det stein i bekken, slik at den ikke graver i foten.",
    caption: "",
  },
  faser: ["Ustabil skråning", "Senke toppen", "Fylle i bunnen", "Sikre bekken"],
  status: [
    "1. Skråningen er bratt, det er kvikkleire i den, og bekken i foten graver skråningen stadig brattere.",
    "2. Fjerner vi masse og senker terrenget på toppen, blir trykket på massene under mindre.",
    "3. Fyller vi masse i bunnen av skråningen, virker den som en motvekt som holder skråningen på plass.",
    "4. Erosjonssikrer vi bekken, for eksempel med stein, graver den ikke skråningen brattere. Ofte kombineres tiltakene.",
  ],
  bilder: [
    { fare: 0, topp: 0, fot: 0, sikr: 0 },
    { fare: 1, topp: 0, fot: 0, sikr: 0 },
    { fare: 1, topp: 1, fot: 0, sikr: 0 },
    { fare: 1, topp: 1, fot: 1, sikr: 0 },
    { fare: 1, topp: 1, fot: 1, sikr: 1 },
  ],
  etiketter,
  keys: [
    { text: "marin leire", color: LEIRE, kind: "fill" },
    { text: "kvikkleire", color: KVIKK, kind: "fill" },
    { text: "motfylling og stein", color: "#9ca3af", kind: "fill" },
  ],
  notes: ["Konstruert skråning, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const terr = "M" + xs.map((x) => x + " " + r1(senket(x, s))).join(" L") + " L960 540 L0 540 Z";
    const fXs = xs.filter((x) => x >= 520 && x <= 690);
    const fyllD =
      "M" +
      fXs.map((x) => x + " " + r1(Math.min(fylling(x), skraning(x)))).join(" L") +
      " L" +
      [...fXs]
        .reverse()
        .map((x) => x + " " + r1(skraning(x)))
        .join(" L") +
      " Z";
    const rnd = tilfeldig(4);
    const steiner: P[] = Array.from({ length: 9 }, (_, i) => [726 + i * 7, 404 + (i % 2) * 4]);
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <path d={terr} fill={LEIRE} stroke="#3b2a20" strokeWidth={1.5} />
        <path d="M0 500 Q480 480 960 505 L960 540 L0 540 Z" fill="#6b7280" />
        <path
          d="M250 330 Q400 280 560 360 Q420 380 250 330 Z"
          fill={KVIKK}
          stroke="#e7d3b0"
          strokeDasharray="5 4"
          opacity={op(s.fare)}
        />
        <path
          d={
            "M180 220 L" +
            xs
              .filter((x) => x > 180 && x < 420)
              .map((x) => x + " " + r1(skraning(x)))
              .join(" L")
          }
          stroke="#e5e7eb"
          strokeWidth={1.5}
          strokeDasharray="6 5"
          fill="none"
          opacity={op(s.topp)}
        />
        <path d={fyllD} fill="#9ca3af" stroke="#374151" opacity={op(s.fot)} />
        <path d="M700 400 Q745 428 790 400 Z" fill={BG.vann} />
        <g opacity={op(s.fare * (1 - s.sikr))}>
          <Pil
            pts={[
              [800, 380],
              [730, 404],
            ]}
            farge={BG.vann}
            w={4}
          />
        </g>
        <g opacity={op(s.sikr)}>
          {steiner.map(([x, y], i) => (
            <polygon
              key={i}
              points={korn(x, y, 5, 7, rnd)}
              fill="#9ca3af"
              stroke="#374151"
              strokeWidth={1}
            />
          ))}
        </g>
      </>
    );
  },
};

export const SrStabiliseringFigur = lagFigur(def);
