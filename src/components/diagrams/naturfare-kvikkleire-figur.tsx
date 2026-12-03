/**
 * Figur 5.7 (geografi kap. 5, «Skred i Norge»): fra marin leire til kvikkleireskred.
 *
 * Tverrsnitt med innfelt mikrobilde av leirpartiklene. Leiren avsettes i sjøen, der saltet binder de flate partiklene
 * i en korthusstruktur. Landhevingen etter istiden løfter leiren over havet. Ferskt grunnvann vasker gradvis ut saltet,
 * og det dannes kvikkleire i lag eller lommer. Erosjon fra en bekk eller inngrep (graving i foten, fylling på toppen)
 * overbelaster skråningen. Strukturen kollapser, leiren blir flytende, og skredet forplanter seg bakover og sideveis
 * (NVE, 2026a; Gjerdrumutvalget, 2021, s. 8–12). Prinsippsnitt, ikke Gjerdrum, ingen tider eller stabilitetsberegning.
 */
import { memo } from "react";
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Pil, Sky } from "./klima-modell-kit";
import { K, linjeD, op, yPaa, type P } from "./klima-modell-geo";
import { Hus } from "./naturfare-kit";

const ID = "nfk";
const TOPP = 262;
const XS: number[] = [0, 560, 610, 680, 728, 752, 792, 830, 890, 960];
const DAL: number[] = [TOPP, TOPP, 268, 330, 380, 392, 392, 366, 330, 314];
const profil = (dal: number): P[] => XS.map((x, i) => [x, TOPP + (DAL[i] - TOPP) * dal]);
const FJELL = "M0 540 L0 470 Q 160 440 300 468 T 620 452 Q 800 430 960 456 L960 540 Z";

/** Partikler i korthus (x, y, vinkel) og liggende etter kollaps. */
const KORT: [number, number, number][] = [[-30, -26, 40], [-6, -32, -35], [22, -24, 50], [-34, 4, -50], [-6, 0, 20], [24, 8, -40], [-18, 32, 60], [12, 34, -15]];
const FLATT: [number, number, number][] = [[-28, 30, 0], [6, 30, 0], [-40, 38, 0], [-6, 38, 2], [26, 38, -2], [-22, 46, 0], [10, 46, 0], [38, 46, 0]];

const Grunn = memo(function Grunn() {
  return (
    <g aria-hidden="true">
      <path d={FJELL} fill="#4b5563" />
      {[[80, 500], [260, 510], [520, 498], [760, 490], [900, 505]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} l 26 8 l -10 14`} stroke="#374151" strokeWidth={2} fill="none" data-nocheck="" />
      ))}
    </g>
  );
});

function Mikro({ salt, kollaps, vann }: { salt: number; kollaps: number; vann: number }) {
  const cx = 104;
  const cy = 110;
  return (
    <g aria-hidden="true">
      <circle cx={cx} cy={cy} r={78} fill="#0f1c29" stroke="#cbd5e1" strokeWidth={2} />
      <clipPath id={`${ID}-mk`}>
        <circle cx={cx} cy={cy} r={76} />
      </clipPath>
      <g clipPath={`url(#${ID}-mk)`}>
        <rect x={cx - 80} y={cy - 80} width={160} height={160} fill="#1e3a5f" opacity={0.35 + 0.35 * vann} data-nocheck="" />
        {KORT.map(([x, y, a], i) => {
          const [fx, fy, fa] = FLATT[i];
          const px = x + (fx - x) * kollaps;
          const py = y + (fy - y) * kollaps;
          const pa = a + (fa - a) * kollaps;
          return <rect key={i} x={cx + px - 17} y={cy + py - 3} width={34} height={6} rx={2} fill="#c08457" stroke="#3b2414" strokeWidth={1} transform={`rotate(${pa} ${cx + px} ${cy + py})`} />;
        })}
        {[[-18, -30], [8, -12], [-20, 14], [14, 20], [30, -8], [-36, -10]].map(([x, y], i) => (
          <g key={i} opacity={op(salt * (1 - kollaps))}>
            <circle cx={cx + x} cy={cy + y} r={6} fill="#facc15" />
            <text x={cx + x} y={cy + y + 4} textAnchor="middle" fontSize={11} fontWeight={800} fill="#1f2937" data-nocheck="">
              +
            </text>
          </g>
        ))}
        {[[-30, -40], [20, -46], [0, -20], [-40, 10], [34, 0]].map(([x, y], i) => (
          <path key={i} d={`M${cx + x} ${cy + y - 5} q 5 7 0 10 q -5 -3 0 -10`} fill="#7dd3fc" opacity={op(kollaps)} data-nocheck="" />
        ))}
      </g>
    </g>
  );
}

type S = { hav: number; dal: number; salt: number; utvask: number; lomme: number; ero: number; u1: number; u2: number; kollaps: number; flyt: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#16283a", ...extra });
const LEIRE = L("marin leire", 140, 390, { color: "#fde68a", size: 13, badge: [140, 390] });
const BERG = L("berggrunn", 140, 512, { color: "#d1d5db", size: 13, badge: [140, 512] });
const MIKRO = L("leirpartikler sett i mikroskop", 104, 210, { color: "#cbd5e1", size: 12, badge: [104, 210] });

const etiketter: Lab[][] = [
  [LEIRE, BERG, MIKRO, L("leiren avsettes i sjøen", 520, 200, { color: K.regn, weight: 800, badge: [520, 200] }), L("salt binder partiklene i en korthusstruktur", 330, 80, { color: "#fde68a", weight: 800, at: [176, 96], badge: [330, 80] })],
  [LEIRE, BERG, MIKRO, L("landhevingen løfter leiren over havet", 520, 160, { color: K.gronn, weight: 800, at: [520, TOPP - 4], badge: [520, 160] })],
  [
    LEIRE, BERG, MIKRO,
    L("ferskt grunnvann vasker ut saltet", 470, 200, { color: K.regn, weight: 800, at: [430, 300], badge: [470, 200] }),
    L("kvikkleire i lag eller lommer", 420, 422, { color: "#d8b4fe", weight: 800, at: [430, 348], badge: [420, 422] }),
    L("saltet forsvinner, bindingene svekkes", 330, 80, { color: "#fde68a", size: 13, at: [176, 96], badge: [330, 80] }),
  ],
  [
    LEIRE, BERG, MIKRO,
    L("bekken graver i foten", 860, 440, { color: K.kald, weight: 800, at: [748, 384], badge: [860, 440] }),
    L("fylling på toppen gir ekstra last", 640, 196, { color: K.varm, weight: 800, at: [630, TOPP - 14], badge: [640, 196] }),
  ],
  [
    LEIRE, BERG, MIKRO,
    L("første utglidning ved bekken", 720, 196, { color: "#fca5a5", weight: 800, at: [690, 320], badge: [720, 196] }),
    L("strukturen kollapser, leiren blir flytende", 330, 80, { color: "#fca5a5", size: 13, at: [176, 96], badge: [330, 80] }),
  ],
  [
    LEIRE, BERG, MIKRO,
    L("skredet forplanter seg bakover", 470, 180, { color: "#fca5a5", weight: 800, at: [400, 290], badge: [470, 180] }),
    L("omrørt leire strømmer ut", 860, 440, { color: "#fdba74", weight: 800, at: [800, 388], badge: [860, 440] }),
  ],
];

const def: Def<S> = {
  id: "naturfare-kvikkleire",
  tekst: {
    heading: "Fra marin leire til kvikkleireskred",
    title:
      "Tverrsnitt gjennom marin leire over berggrunn, med et innfelt mikrobilde av leirpartiklene. Først avsettes leiren i sjøen, der salt binder de flate partiklene i en korthusstruktur. Landhevingen løfter leiren over havet, og en bekk graver ut en dal. Ferskt grunnvann vasker ut saltet, og det dannes kvikkleire i en lomme. Bekken graver i foten av skråningen, og en fylling på toppen gir ekstra last. Den første utglidningen skjer ved bekken, korthusstrukturen kollapser og leiren blir flytende. Skredet forplanter seg bakover, husene på toppen raser ut, og omrørt leire strømmer ut i bekken.",
    caption: "",
  },
  faser: ["Avsatt i sjøen", "Landheving", "Saltet vaskes ut", "Erosjon og inngrep", "Første utglidning", "Skredet sprer seg"],
  status: [
    "1. Leirpartiklene er små og flate og avsettes i sjøen. Saltet i sjøvannet binder dem sammen i en korthusstruktur som holder på vann.",
    "2. Landhevingen etter siste istid har løftet den marine leiren opp på land. Alle steder under marin grense kan ha marin leire.",
    "3. Ferskt grunnvann strømmer gjennom leiren og vasker ut saltet over flere tusen år. Bindingene svekkes, og det dannes kvikkleire i lag eller lommer.",
    "4. Erosjon fra en bekk fjerner støtte i foten av skråningen. Menneskelige inngrep, som graving i foten eller fylling på toppen, kan også overbelaste den.",
    "5. Blir leiren overbelastet, kollapser korthusstrukturen. Partiklene flyter i det frigjorte vannet, og den første utglidningen skjer nær bekken.",
    "6. Bakkanten mister støtte, og nye utglidninger sprer skredet bakover og sideveis til kvikkleirelommen er tømt. Det kalles retrogressiv skredutvikling.",
  ],
  bilder: [
    { hav: 1, dal: 0, salt: 1, utvask: 0, lomme: 0, ero: 0, u1: 0, u2: 0, kollaps: 0, flyt: 0 },
    { hav: 1, dal: 0, salt: 1, utvask: 0, lomme: 0, ero: 0, u1: 0, u2: 0, kollaps: 0, flyt: 0 },
    { hav: 0, dal: 1, salt: 1, utvask: 0, lomme: 0, ero: 0, u1: 0, u2: 0, kollaps: 0, flyt: 0 },
    { hav: 0, dal: 1, salt: 0.15, utvask: 1, lomme: 1, ero: 0, u1: 0, u2: 0, kollaps: 0, flyt: 0 },
    { hav: 0, dal: 1, salt: 0.15, utvask: 0.3, lomme: 1, ero: 1, u1: 0, u2: 0, kollaps: 0, flyt: 0 },
    { hav: 0, dal: 1, salt: 0.15, utvask: 0, lomme: 1, ero: 0.5, u1: 1, u2: 0, kollaps: 1, flyt: 0.4 },
    { hav: 0, dal: 1, salt: 0.15, utvask: 0, lomme: 1, ero: 0, u1: 1, u2: 1, kollaps: 1, flyt: 1 },
  ],
  etiketter,
  keys: [
    { text: "marin leire", color: "#a87c52", kind: "fill" },
    { text: "kvikkleire", color: "#a855f7", kind: "fill" },
    { text: "salt (ladde partikler)", color: "#facc15", kind: "fill" },
    { text: "ferskt grunnvann", color: K.regn, kind: "line" },
  ],
  notes: ["Prinsippsnitt, ikke Gjerdrum", "Ingen tider, mål eller stabilitetsberegning"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const pr = profil(s.dal);
    const flate = `${linjeD(pr)} L960 540 L0 540 Z`;
    const havY = 150 + (1 - s.hav) * 420;
    const e = 700 - 90 * s.u1 - 330 * s.u2;
    const d = Math.min(1, s.u1 + s.u2 * 0.2);
    const grop: P[] = [[e, TOPP], [e + 14, TOPP + 70 * d], [e + 50, TOPP + 98 * d], [Math.max(e + 80, 700), 360 + 8 * d], [728, 380], [752, 392]];
    const kutt = `${linjeD(pr.filter((p) => p[0] >= e && p[0] <= 752).length ? [[e, yPaa(pr, e)], ...pr.filter((p) => p[0] > e && p[0] < 752), [752, yPaa(pr, 752)]] : [])} ${[...grop].reverse().map((p) => `L${p[0]} ${p[1]}`).join(" ")} Z`;
    const f = (sek * 0.3) % 1;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-him`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="540">
            <stop offset="0%" stopColor="#35597a" />
            <stop offset="60%" stopColor="#9bbad0" />
            <stop offset="100%" stopColor="#b9d0de" />
          </linearGradient>
          <linearGradient id={`${ID}-leire`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b08a5e" />
            <stop offset="100%" stopColor="#7a5a3a" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={havY} width={960} height={540} fill="#2c6a94" opacity={0.85} data-nocheck="" />
        <path d={flate} fill={`url(#${ID}-leire)`} />
        <path d={`M0 ${TOPP + 6} L560 ${TOPP + 6}`} stroke="#5d7a43" strokeWidth={12} opacity={op(1 - s.hav)} data-nocheck="" />
        {[300, 340, 380, 420].map((y) => (
          <path key={y} d={`M0 ${y} Q 480 ${y - 6} 960 ${y + 4}`} stroke="#6b4d31" strokeWidth={1.2} opacity={0.5} fill="none" data-nocheck="" />
        ))}
        {/* kvikkleirelomme */}
        <ellipse cx={430} cy={322} rx={190} ry={28} fill="#a855f7" opacity={op(s.lomme * 0.75)} stroke="#e9d5ff" strokeWidth={1.5} strokeDasharray="6 5" />
        <Grunn />
        {/* grunnvann */}
        <g opacity={op(s.utvask)}>
          {[180, 300, 420, 540].map((x, i) => (
            <Pil key={x} pts={[[x, 280 + (i % 2) * 10], [x + 60, 330 + (i % 2) * 10], [x + 150, 360 + (i % 2) * 6]]} farge={K.regn} w={3} dash="9 6" />
          ))}
          <Sky id={ID} x={420} y={120} s={0.7} regn={1} fase={sek} />
        </g>
        {/* bekk og erosjon */}
        <path d="M752 392 L792 392" stroke="#7fb8dc" strokeWidth={6} opacity={op(s.dal)} />
        <g opacity={op(s.ero)}>
          <path d="M724 378 q 10 -14 24 -6" fill="none" stroke={K.kald} strokeWidth={4} />
          <Pil pts={[[790, 400], [760, 384]]} farge={K.kald} w={3} />
          <path d={`M600 ${TOPP} q 30 -28 62 0 Z`} fill="#8b6b4a" stroke={K.varm} strokeWidth={2} />
          <Pil pts={[[630, TOPP - 56], [630, TOPP - 22]]} farge={K.varm} w={3} />
        </g>
        {/* skredgropa */}
        {s.u1 > 0.01 ? (
          <>
            <path d={kutt} fill={`url(#${ID}-him)`} />
            <path d={linjeD(grop)} fill="none" stroke="#fca5a5" strokeWidth={2.5} strokeDasharray="6 4" />
            {Array.from({ length: Math.round(2 + 6 * s.u2) }, (_, i) => {
              const x = e + 40 + i * ((740 - e - 40) / (2 + 6 * s.u2));
              return <rect key={i} x={x} y={yPaa(grop, x) - 22} width={30} height={20} fill="#9a7348" stroke="#5a3d22" transform={`rotate(${i % 2 ? 18 : -14} ${x + 15} ${yPaa(grop, x) - 12})`} />;
            })}
          </>
        ) : null}
        <path d={`M740 388 Q 800 ${380 - 10 * s.flyt} ${790 + 160 * s.flyt} 396 L740 400 Z`} fill="#8b6a46" stroke="#fdba74" strokeWidth={1.5} opacity={op(s.flyt)} />
        <path d={`M760 392 L${780 + 140 * s.flyt} 392`} stroke="#fdba74" strokeWidth={3} strokeDasharray="10 8" strokeDashoffset={-f * 36} opacity={op(s.flyt)} />
        {/* hus på toppen */}
        {[330, 420, 500, 580].map((x) => {
          const faller = s.u1 > 0.01 && x + 13 > e;
          const fall = faller ? yPaa(grop, x + 13) - TOPP - 6 : 0;
          return (
            <g key={x} transform={faller ? `translate(0 ${fall}) rotate(${x % 160 > 80 ? 22 : -18} ${x + 13} ${TOPP})` : undefined}>
              <Hus x={x} y={TOPP} w={26} opacity={op(1 - s.hav)} farge={faller ? "#a3a3a3" : "#c9a27a"} />
            </g>
          );
        })}
        <Mikro salt={s.salt} kollaps={s.kollaps} vann={s.hav} />
      </>
    );
  },
};

export const NaturfareKvikkleireFigur = lagFigur(def);
