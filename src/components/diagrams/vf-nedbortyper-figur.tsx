/**
 * Figur 11.2 (Geofag 1, «Vann og flom», «Hvordan dannes nedbøren?»): de tre hovedtypene nedbør.
 *
 * Følger teksten: I en front presses varm luft over kald luft, og det gir ofte jevn nedbør over et stort område
 * (Sivle, 2026). Orografisk nedbør utløses når terrenget tvinger fuktig luft til å stige. På lesiden synker lufta,
 * blir varmere og tørrere, og det blir regnskygge (MetLex, 2026a; SNL, 2026). Byger kommer fra bygeskyer når
 * lufta nær bakken varmes opp og stiger, og nedbøren er kortvarig og lokal (Dannevig, Bjørndalen og Sivle, 2026).
 * Snittene er skjematiske og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "vfn";
type S = { f: number; fr: number; o: number; le: number; k: number };

const VARM = "#fb923c";
const KALD = "#60a5fa";
const SKY = "#d1d5db";
const BAKKE = 470;

const fjell = (x: number) => {
  if (x < 200 || x > 760) return BAKKE;
  if (x <= 480) {
    const t = (x - 200) / 280;
    return BAKKE - 270 * (t * t * (3 - 2 * t));
  }
  const t = (x - 480) / 280;
  return BAKKE - 270 * (1 - t * t * (3 - 2 * t));
};
const frontflate = (x: number) => BAKKE - (x - 150) * 0.5;

const sky = (cx: number, cy: number, w: number, h: number) =>
  Array.from({ length: 7 }, (_, i) => {
    const t = i / 6;
    return {
      cx: r1(cx - w / 2 + t * w),
      cy: r1(cy + Math.sin(t * Math.PI * 3) * h * 0.15),
      r: r1(h * (0.45 + 0.25 * Math.sin(t * Math.PI))),
    };
  });

const etiketter: Lab[][] = [
  [
    L("varm luft glir opp over kald luft", 300, 120, {
      color: VARM,
      at: [430, 300],
      badge: [300, 120],
    }),
    L("kald luft", 820, 420, { color: KALD }),
    L("jevn nedbør over et stort område", 470, 510, { color: BG.vann, size: 13 }),
  ],
  [
    L("luvside: lufta stiger, kjøles ned og gir nedbør", 250, 110, {
      color: BG.vann,
      size: 13,
      at: [360, 300],
      badge: [250, 110],
    }),
  ],
  [
    L("leside: lufta synker og blir varmere og tørrere", 720, 110, {
      color: BG.gul,
      size: 13,
      at: [640, 330],
      badge: [720, 110],
    }),
    L("regnskygge", 830, 450, { color: BG.gul }),
  ],
  [
    L("sola varmer bakken", 170, 200, { color: BG.gul, at: [300, 460], badge: [170, 200] }),
    L("bygesky: lufta stiger og kjøles ned", 760, 120, {
      color: SKY,
      size: 13,
      at: [560, 200],
      badge: [760, 120],
    }),
    L("kraftig, lokal byge", 760, 400, { color: BG.vann, at: [540, 420], badge: [760, 400] }),
  ],
];

const def: Def<S> = {
  id: "vf-nedbortyper",
  tekst: {
    heading: "Tre måter lufta løftes på",
    title:
      "Tre skjematiske snitt. I det første glir varm luft opp over en kile av kald luft i en front, og det dannes et bredt skylag med jevn nedbør. I det andre blåser fuktig luft fra havet mot et fjell. Lufta stiger på luvsiden, og det regner der. På lesiden synker lufta, skyene løses opp, og det blir regnskygge. I det tredje varmer sola bakken. Varm luft stiger og danner en høy bygesky med en kraftig, lokal byge.",
    caption: "",
  },
  faser: ["Frontnedbør", "Orografisk nedbør", "Regnskygge", "Byger"],
  status: [
    "1. I en front presses varm luft opp over kald luft. Lufta kjøles ned, vanndampen kondenserer, og det blir ofte jevn nedbør over et stort område i lang tid.",
    "2. Fuktig luft fra havet tvinges av fjellet til å stige. Lufta kjøles ned, det dannes skyer, og nedbøren faller på luvsiden.",
    "3. På lesiden synker lufta. Den blir varmere og tørrere fordi mye av vannet er lagt igjen på luvsiden. Skyene løses opp, og det blir regnskygge.",
    "4. Sola varmer bakken, og lufta over stiger. I en bygesky blir nedbøren kortvarig, lokal og ofte kraftig.",
  ],
  bilder: [
    { f: 1, fr: 0, o: 0, le: 0, k: 0 },
    { f: 1, fr: 1, o: 0, le: 0, k: 0 },
    { f: 0, fr: 0, o: 1, le: 0, k: 0 },
    { f: 0, fr: 0, o: 1, le: 1, k: 0 },
    { f: 0, fr: 0, o: 0, le: 0, k: 1 },
  ],
  etiketter,
  keys: [
    { text: "varm luft", color: VARM, kind: "fill" },
    { text: "kald luft", color: KALD, kind: "fill" },
    { text: "sky", color: SKY, kind: "fill" },
    { text: "nedbør", color: BG.vann, kind: "fill" },
  ],
  notes: ["Skjematiske snitt, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const fase = (k.sek * 0.8) % 1;
    const regn = (
      x0: number,
      x1: number,
      yTop: number,
      bunn: (x: number) => number,
      n: number,
      key: string,
    ) =>
      Array.from({ length: n }, (_, i) => {
        const x = x0 + ((i * 37) % Math.max(1, x1 - x0));
        const yb = bunn(x);
        const t = (fase + ((i * 0.618) % 1)) % 1;
        const y = yTop + t * (yb - yTop - 12);
        return (
          <line
            key={key + i}
            x1={x}
            y1={r1(y)}
            x2={x - 3}
            y2={r1(y + 12)}
            stroke={BG.vann}
            strokeWidth={2}
          />
        );
      });
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const fjellD = "M" + xs.map((x) => x + " " + r1(fjell(x))).join(" L") + " L960 540 L0 540 Z";
    const kald =
      "M150 " +
      BAKKE +
      " L900 " +
      r1(frontflate(900)) +
      " L960 " +
      r1(frontflate(900)) +
      " L960 " +
      BAKKE +
      " Z";
    const bobler = Array.from({ length: 5 }, (_, i) => {
      const t = (fase * 0.6 + i / 5) % 1;
      return [440 + (i % 3) * 30, 450 - t * 190, 8 + t * 10] as const;
    });
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        {/* Front */}
        <g opacity={op(s.f)}>
          <rect x={0} y={BAKKE} width={960} height={70} fill="#4d6b3c" />
          <path d={kald} fill={KALD} opacity={0.35} />
          <path
            d={"M150 " + BAKKE + " L900 " + r1(frontflate(900))}
            stroke={KALD}
            strokeWidth={3}
          />
          <path
            d={
              "M" +
              xs
                .filter((x) => x >= 360 && x <= 880)
                .map(
                  (x) =>
                    x +
                    " " +
                    r1(
                      frontflate(x) -
                        6 -
                        (64 + 8 * Math.sin(x / 22)) * Math.min(1, (x - 360) / 70, (880 - x) / 40),
                    ),
                )
                .join(" L") +
              " L880 " +
              r1(frontflate(880) - 6) +
              " L360 " +
              r1(frontflate(360) - 6) +
              " Z"
            }
            fill={SKY}
            opacity={0.9}
          />
          <Pil
            pts={
              [
                [60, 440],
                [300, 395],
                [600, 245],
                [820, 140],
              ] as P[]
            }
            farge={VARM}
            w={4}
          />
          <g opacity={op(s.fr)}>{regn(380, 820, 290, () => BAKKE, 34, "f")}</g>
        </g>
        {/* Fjell */}
        <g opacity={op(s.o)}>
          <rect x={0} y={BAKKE} width={200} height={70} fill="#1e5a7a" />
          <path d={fjellD} fill="#5b6b4a" stroke="#2b3324" strokeWidth={1.5} />
          <path
            d={
              "M480 " +
              r1(fjell(480)) +
              " " +
              xs
                .filter((x) => x > 480)
                .map((x) => "L" + x + " " + r1(fjell(x)))
                .join(" ") +
              " L960 " +
              (BAKKE + 70) +
              " L480 " +
              (BAKKE + 70) +
              " Z"
            }
            fill={BG.gul}
            opacity={0.25 * s.le}
          />
          {sky(390, 210, 200, 70).map((c, i) => (
            <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={SKY} opacity={0.9} />
          ))}
          {sky(560, 200, 80, 40).map((c, i) => (
            <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={SKY} opacity={0.6 * (1 - s.le)} />
          ))}
          {regn(290, 450, 250, fjell, 18, "o")}
          <Pil
            pts={
              [
                [20, 440],
                [210, 430],
                [360, 300],
                [470, 160],
              ] as P[]
            }
            farge={BG.vann}
            w={4}
          />
          <g opacity={op(s.le)}>
            <Pil
              pts={
                [
                  [500, 160],
                  [610, 290],
                  [730, 420],
                  [930, 445],
                ] as P[]
              }
              farge={VARM}
              w={4}
            />
          </g>
        </g>
        {/* Byger */}
        <g opacity={op(s.k)}>
          <rect x={0} y={BAKKE} width={960} height={70} fill="#6b8e3a" />
          <circle cx={110} cy={90} r={34} fill="#fde047" />
          <path
            d="M420 300 Q400 200 450 140 L380 120 Q480 90 600 110 L660 130 L560 140 Q600 210 580 300 Z"
            fill={SKY}
            stroke="#9ca3af"
          />
          {bobler.map(([x, y, r], i) => (
            <circle
              key={i}
              cx={x}
              cy={r1(y)}
              r={r1(r)}
              fill="none"
              stroke={VARM}
              strokeWidth={2}
              opacity={0.8}
            />
          ))}
          {regn(470, 570, 305, () => BAKKE, 22, "k")}
          {[230, 300, 370].map((x) => (
            <path
              key={x}
              d={"M" + x + " 460 q6 -14 0 -28 q-6 -14 0 -28"}
              stroke={VARM}
              strokeWidth={2}
              fill="none"
            />
          ))}
        </g>
      </>
    );
  },
};

export const VfNedbortyperFigur = lagFigur(def);
