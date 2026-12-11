/**
 * Figur 7.7 (Naturfag, kapittel 7 Radioaktivitet): henfallsskjema for cesium-137.
 * Klassisk energinivådiagram: energi oppover (uten skala), atomnummeret Z øker mot høyre ved β⁻.
 * Etiketter og tall er ordrett fra figurbestillingen. Tykkelsen på β⁻-pilene viser andelen (ca. 95 og ca. 5 prosent).
 */
import { NAT, NatFigur, Pil, T } from "./nat-kit";
import { nuklide } from "./nat-nuklide";

const HEADING = "Figur 7.7 – Henfallsskjema for cesium-137";
const CAPTION =
  "Cesium-137 henfaller ved betahenfall. Omtrent 95 prosent går via den eksiterte tilstanden barium-137m, som sender ut et gammafoton på 662 keV (IAEA Nuclear Data Section, u.å.).";
const TITLE =
  "Energinivådiagram med energi oppover. Øverst til venstre står nivået for cesium-137, Z = 55, med halveringstid ca. 30 år. Til høyre, med Z = 56, står to nivåer: barium-137m, en eksitert tilstand med halveringstid ca. 2,6 minutter, og under det grunnnivået barium-137, som er stabilt. En tykk skrå pil merket β⁻ ca. 95 prosent går fra cesium til barium-137m. En tynn skrå pil merket β⁻ ca. 5 prosent går direkte til grunnnivået. Fra barium-137m går en loddrett bølget pil ned til grunnnivået, merket γ 662 keV.";

const NIVAA = "#e8eef2";

/** Loddrett bølget pil (gammafoton) fra (x, y1) ned til (x, y2). */
function Bolge({
  x,
  y1,
  y2,
  amp,
  farge,
  bredde,
}: {
  x: number;
  y1: number;
  y2: number;
  amp: number;
  farge: string;
  bredde: number;
}) {
  const slutt = y2 - 14;
  const n = 60;
  const r = (v: number) => Math.round(v * 10) / 10;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const y = y1 + ((slutt - y1) * i) / n;
    return `${r(x + Math.sin((i / n) * Math.PI * 7) * amp)} ${r(y)}`;
  });
  return (
    <g>
      <path
        d={`M${pts.join(" L")} L${x} ${slutt}`}
        fill="none"
        stroke={farge}
        strokeWidth={bredde}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points={`${x},${y2} ${x - 8},${slutt} ${x + 8},${slutt}`} fill={farge} />
    </g>
  );
}

function Nivaa({ x1, x2, y, bredde = 4 }: { x1: number; x2: number; y: number; bredde?: number }) {
  return (
    <g>
      <line
        x1={x1}
        x2={x2}
        y1={y}
        y2={y}
        stroke={NIVAA}
        strokeOpacity={0.18}
        strokeWidth={bredde + 8}
        strokeLinecap="round"
      />
      <line
        x1={x1}
        x2={x2}
        y1={y}
        y2={y}
        stroke={NIVAA}
        strokeWidth={bredde}
        strokeLinecap="round"
      />
    </g>
  );
}

export function NatCs137Figur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  return (
    <NatFigur
      id="nat-cs137"
      heading={heading}
      caption={caption}
      title={TITLE}
      bred="0 0 960 480"
      smal="0 0 360 560"
    >
      {({ small, scale }) =>
        small ? (
          <>
            <rect x={4} y={4} width={352} height={552} rx={12} fill={NAT.flate} />
            {/* energiaksen */}
            <Pil x1={20} y1={520} x2={20} y2={58} farge={NAT.dempet} bredde={2.5} spiss={11} />
            <T x={12} y={42} size={15} weight={700} fill={NAT.dempet} scale={scale}>
              energi
            </T>
            {/* cesium */}
            <Nivaa x1={44} x2={170} y={122} />
            <T x={40} y={102} size={19} weight={800} scale={scale}>
              {nuklide("137", "55", "Cs", 19, scale)} · T½ ≈ 30 år
            </T>
            {/* barium */}
            <Nivaa x1={196} x2={344} y={300} />
            <T x={354} y={258} size={19} weight={700} anchor="end" scale={scale}>
              {nuklide("137m", "56", "Ba", 19, scale)} (eksitert)
            </T>
            <T x={354} y={284} size={17} weight={700} anchor="end" scale={scale}>
              T½ ≈ 2,6 min
            </T>
            <Nivaa x1={176} x2={344} y={470} bredde={5} />
            <T x={348} y={452} size={19} weight={800} anchor="end" scale={scale}>
              {nuklide("137", "56", "Ba", 19, scale)} (stabil)
            </T>
            {/* β⁻ */}
            <Pil x1={150} y1={126} x2={212} y2={294} farge={NAT.beta} bredde={6} spiss={16} />
            <Pil x1={140} y1={126} x2={196} y2={464} farge={NAT.beta} bredde={2.5} spiss={11} />
            <T x={192} y={200} size={16} weight={800} fill={NAT.beta} scale={scale}>
              β⁻ ca. 95 prosent
            </T>
            <T x={160} y={392} size={16} weight={800} anchor="end" fill={NAT.beta} scale={scale}>
              β⁻ ca. 5 prosent
            </T>
            {/* γ */}
            <Bolge x={232} y1={306} y2={464} amp={7} farge={NAT.gamma} bredde={3} />
            <T x={250} y={392} size={16} weight={800} fill={NAT.gamma} scale={scale}>
              γ 662 keV
            </T>
            <T
              x={107}
              y={540}
              size={16}
              weight={700}
              anchor="middle"
              fill={NAT.dempet}
              scale={scale}
            >
              Z = 55
            </T>
            <T
              x={268}
              y={540}
              size={16}
              weight={700}
              anchor="middle"
              fill={NAT.dempet}
              scale={scale}
            >
              Z = 56
            </T>
          </>
        ) : (
          <>
            <rect x={12} y={12} width={936} height={456} rx={14} fill={NAT.flate} />
            {/* kolonnene for Z = 55 og Z = 56 */}
            <rect
              x={110}
              y={40}
              width={280}
              height={392}
              rx={10}
              fill={NAT.flate2}
              opacity={0.55}
            />
            <rect
              x={560}
              y={40}
              width={360}
              height={392}
              rx={10}
              fill={NAT.flate2}
              opacity={0.55}
            />
            <Pil x1={50} y1={430} x2={50} y2={78} farge={NAT.dempet} bredde={3} spiss={13} />
            <T x={50} y={60} size={17} weight={700} anchor="middle" fill={NAT.dempet} scale={scale}>
              energi
            </T>
            {/* cesium */}
            <Nivaa x1={140} x2={360} y={120} bredde={5} />
            <T x={250} y={98} size={21} weight={800} anchor="middle" scale={scale}>
              {nuklide("137", "55", "Cs", 21, scale)} · T½ ≈ 30 år
            </T>
            {/* barium */}
            <Nivaa x1={600} x2={890} y={272} bredde={5} />
            <T x={745} y={252} size={19} weight={700} anchor="middle" scale={scale}>
              {nuklide("137m", "56", "Ba", 19, scale)} (eksitert) · T½ ≈ 2,6 min
            </T>
            <Nivaa x1={590} x2={890} y={404} bredde={6} />
            <T x={890} y={386} size={19} weight={800} anchor="end" scale={scale}>
              {nuklide("137", "56", "Ba", 19, scale)} (stabil)
            </T>
            {/* β⁻ */}
            <Pil x1={334} y1={125} x2={612} y2={266} farge={NAT.beta} bredde={7} spiss={20} />
            <Pil x1={322} y1={125} x2={604} y2={398} farge={NAT.beta} bredde={2.8} spiss={13} />
            <T x={500} y={176} size={19} weight={800} fill={NAT.beta} scale={scale}>
              β⁻ ca. 95 prosent
            </T>
            <T x={470} y={300} size={19} weight={800} anchor="end" fill={NAT.beta} scale={scale}>
              β⁻ ca. 5 prosent
            </T>
            {/* γ */}
            <Bolge x={660} y1={280} y2={398} amp={8} farge={NAT.gamma} bredde={3.4} />
            <T x={684} y={346} size={19} weight={800} fill={NAT.gamma} scale={scale}>
              γ 662 keV
            </T>
            <T
              x={250}
              y={456}
              size={18}
              weight={700}
              anchor="middle"
              fill={NAT.dempet}
              scale={scale}
            >
              Z = 55
            </T>
            <T
              x={740}
              y={456}
              size={18}
              weight={700}
              anchor="middle"
              fill={NAT.dempet}
              scale={scale}
            >
              Z = 56
            </T>
          </>
        )
      }
    </NatFigur>
  );
}
