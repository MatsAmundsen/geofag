/**
 * Figur 13.1 (Geofag 1, «Geologiske ressurser», «Hvordan dannes malm?»): de tre hovedtypene av malm
 * slik teksten beskriver dem (Rui, 2024).
 *
 * Magmatisk malm: en svovelrik metallsmelte skiller seg ut som dråper som synker mot bunnen av smelten.
 * Hydrotermal malm fra magma: gasser og metaller fra restsmelten trenger ut i sprekker og blir malmårer.
 * Hydrotermal malm på havbunnen: varme løsninger ved en undersjøisk vulkan avsetter kismalm.
 * Sedimentær malm: feltspat brytes helt ned i fuktig, tropisk klima, og bauxitt blir igjen.
 * Snittet er konstruert. De tre typene dannes på ulike steder og til ulike tider og ligger ikke slik sammen.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "rsm";
type S = { mag: number; hyd: number; hav: number; sed: number };

const SKORPE = "#6b5b53";
const MALM = "#d4a72c";
const BAUXITT = "#c2603a";

/** Overflaten: land til venstre, skråning ned til havbunnen til høyre. */
const flate = (x: number) => {
  if (x < 520) return 140;
  if (x > 620) return 300;
  const t = (x - 520) / 100;
  return 140 + 160 * (t * t * (3 - 2 * t));
};

const etiketter: Lab[][] = [
  [
    L("metallsmelte synker som dråper", 230, 300, {
      color: MALM,
      at: [230, 440],
      badge: [230, 300],
      size: 13,
    }),
    L("magma", 70, 330, { color: BG.magmaLys, at: [150, 410], badge: [70, 330] }),
  ],
  [L("malmårer i sprekker", 420, 250, { color: MALM, at: [330, 290], badge: [420, 250] })],
  [
    L("varme løsninger strømmer ut", 800, 110, {
      color: BG.varmLys,
      at: [790, 220],
      badge: [800, 110],
      size: 13,
    }),
    L("kismalm", 900, 360, { color: MALM, at: [800, 322], badge: [900, 360] }),
  ],
  [
    L("bauxitt: aluminium blir igjen", 200, 100, {
      color: BAUXITT,
      at: [200, 158],
      badge: [200, 100],
    }),
  ],
];

const def: Def<S> = {
  id: "rs-malm",
  tekst: {
    heading: "Tre hovedtyper av malm",
    title:
      "Et konstruert snitt gjennom jordskorpa med land til venstre og hav til høyre. Først synker dråper av metallsmelte mot bunnen av et magmakammer. Så trenger metallrike løsninger fra magmaen ut i sprekker og blir malmårer. Deretter strømmer varme løsninger ut på havbunnen ved en undersjøisk vulkan og avsetter kismalm. Til slutt forvitrer overflaten på land i tropisk klima, og bauxitt blir igjen.",
    caption: "",
  },
  faser: ["Magmatisk", "Hydrotermal fra magma", "Hydrotermal på havbunnen", "Sedimentær"],
  status: [
    "1. Magmatisk malm: I en smelte på dypet kan en svovelrik metallsmelte skille seg ut som dråper. Dråpene synker og samler seg mot bunnen.",
    "2. Hydrotermal malm fra magma: Når smelten størkner, blir gasser og metaller anriket i restsmelten. De trenger ut i sprekker og avsettes som malmårer.",
    "3. Hydrotermal malm på havbunnen: Varme løsninger sirkulerer gjennom havbunnen ved en undersjøisk vulkan. Der de når opp, avsettes svovelrik kismalm med kobber og sink.",
    "4. Sedimentær malm: I fuktig, tropisk klima brytes feltspat helt ned på overflaten. Bare aluminium blir igjen, som bauxitt.",
  ],
  bilder: [
    { mag: 0, hyd: 0, hav: 0, sed: 0 },
    { mag: 1, hyd: 0, hav: 0, sed: 0 },
    { mag: 1, hyd: 1, hav: 0, sed: 0 },
    { mag: 1, hyd: 1, hav: 1, sed: 0 },
    { mag: 1, hyd: 1, hav: 1, sed: 1 },
  ],
  etiketter,
  keys: [
    { text: "jordskorpe", color: SKORPE, kind: "fill" },
    { text: "magma", color: BG.magma, kind: "fill" },
    { text: "malm", color: MALM, kind: "fill" },
    { text: "bauxitt", color: BAUXITT, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk. Typene dannes på ulike steder og til ulike tider."],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const fase = (k.sek * 0.3) % 1;
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const land = "M" + xs.map((x) => x + " " + r1(flate(x))).join(" L") + " L960 540 L0 540 Z";
    const draaper = Array.from({ length: 7 }, (_, i) => {
      const t = (fase + i / 7) % 1;
      return [150 + i * 25, 385 + t * 75] as P;
    });
    const aarer: P[][] = [
      [
        [200, 372],
        [190, 330],
        [210, 290],
        [196, 230],
      ],
      [
        [250, 362],
        [270, 320],
        [262, 280],
        [290, 220],
      ],
      [
        [300, 376],
        [330, 330],
        [322, 300],
        [350, 240],
      ],
    ];
    const plume = Array.from({ length: 6 }, (_, i) => {
      const t = (fase * 1.4 + i / 6) % 1;
      return [780 + Math.sin((t + i) * 5) * 10 * t, 262 - t * 90, 4 + t * 7] as const;
    });
    const regn = Array.from({ length: 10 }, (_, i) => {
      const t = (fase * 2 + i / 10) % 1;
      return [40 + i * 45, 30 + t * 95] as P;
    });
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <rect x={520} y={160} width={440} height={150} fill="#1e5a7a" opacity={0.9} />
        <path d={land} fill={SKORPE} stroke="#2b211c" strokeWidth={1.5} />
        {/* Sedimentær: forvitret lag på land */}
        <g opacity={op(s.sed)}>
          <path d="M0 140 L522 140 L526 158 Q260 176 0 164 Z" fill={BAUXITT} stroke="#7c2d12" />
          <circle cx={880} cy={50} r={22} fill="#fde047" opacity={0.85} />
          {regn.map(([x, y], i) => (
            <line key={i} x1={x} y1={y} x2={x - 3} y2={y + 10} stroke={BG.vann} strokeWidth={2} />
          ))}
        </g>
        {/* Magmatisk: magmakammer med synkende dråper */}
        <ellipse
          cx={230}
          cy={440}
          rx={150}
          ry={70}
          fill={BG.magma}
          stroke="#7c2d12"
          strokeWidth={2}
        />
        <g opacity={op(s.mag)}>
          <path d="M100 470 Q230 520 360 470 Q230 492 100 470 Z" fill={MALM} stroke="#78350f" />
          {draaper.map(([x, y], i) => (
            <circle key={i} cx={r1(x)} cy={r1(y)} r={5} fill={MALM} stroke="#78350f" />
          ))}
        </g>
        {/* Hydrotermal fra magma: årer */}
        <g opacity={op(s.hyd)}>
          {aarer.map((a, i) => (
            <path
              key={i}
              d={"M" + a.map((p) => p.join(" ")).join(" L")}
              stroke={MALM}
              strokeWidth={5}
              fill="none"
              strokeLinejoin="round"
            />
          ))}
          <Strom pts={aarer[1]!} farge={BG.varmLys} antall={4} fase={fase} r={3} />
        </g>
        {/* Hydrotermal på havbunnen */}
        <ellipse cx={780} cy={480} rx={100} ry={40} fill={BG.magma} opacity={op(s.hav)} />
        <g opacity={op(s.hav)}>
          <ellipse cx={780} cy={318} rx={70} ry={14} fill={MALM} stroke="#78350f" />
          <path d="M770 302 L774 262 L786 262 L790 302 Z" fill="#27272a" stroke="#000" />
          {plume.map(([x, y, r], i) => (
            <circle key={i} cx={r1(x)} cy={r1(y)} r={r1(r)} fill="#18181b" opacity={0.75} />
          ))}
          <Pil
            pts={[
              [680, 300],
              [690, 400],
              [760, 450],
            ]}
            farge={BG.kald}
            w={3}
          />
          <Pil
            pts={[
              [800, 450],
              [790, 380],
              [781, 310],
            ]}
            farge={BG.varm}
            w={3}
          />
        </g>
      </>
    );
  },
};

export const RsMalmFigur = lagFigur(def);
