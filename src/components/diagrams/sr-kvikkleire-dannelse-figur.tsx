/**
 * Figur 12.3 (Geofag 1, «Skred», «Hva er kvikkleire?»): hvordan marin leire blir til kvikkleire, og hvorfor den
 * blir flytende når den overbelastes.
 *
 * Følger teksten: Marin leire ble avsatt i salt sjøvann i en åpen korthusstruktur. Synker saltinnholdet i
 * porevannet fra ca. 35 til under 2 gram per liter, svekkes bindingene. Utvaskingen tar mange hundre til flere
 * tusen år, og lag av silt eller sand eller berg nær leira kan gjøre den raskere. Erosjon og graving og fylling
 * overbelaster leira, strukturen kollapser, og i omrørt tilstand er den flytende (NGU, u.å.-a, u.å.-b;
 * NVE, 2021b). Snittet og nærbildet er skjematiske og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "srk";
type S = { hav: number; land: number; utv: number; last: number; kollaps: number };

const STEIN = "#6b7280";
const LEIRE = "#7d6f5c";
const KVIKK = "#a78b6d";
const NB = { cx: 790, cy: 120, r: 92 };

const berg = (x: number) =>
  470 - 220 * Math.exp(-(((x - 0) / 260) ** 2)) - 60 * Math.exp(-(((x - 960) / 200) ** 2));
const leireTopp = (x: number, s: S) => {
  const y = 300 + 0.04 * (x - 300);
  const bekk = s.last * 26 * Math.exp(-(((x - 640) / 36) ** 2));
  return Math.min(berg(x) - 2, y + bekk);
};

const PLATER: { a: P; v: number; b: P }[] = Array.from({ length: 16 }, (_, i) => {
  const rad = Math.floor(i / 4);
  const kol = i % 4;
  return {
    a: [NB.cx - 60 + kol * 38 + (rad % 2) * 14, NB.cy - 56 + rad * 32],
    v: [35, -50, 70, -20, 10, 60, -40, 25][i % 8]!,
    b: [NB.cx - 54 + kol * 34, NB.cy + 34 + rad * 10],
  };
});

const etiketter: Lab[][] = [
  [
    L("leirpartikler synker til bunns i saltvann", 330, 40, {
      color: "#e7d3b0",
      at: [330, 290],
      badge: [330, 40],
    }),
    L("korthus: saltet binder partiklene", 650, 250, {
      color: BG.gul,
      size: 13,
      at: [NB.cx - 40, NB.cy + 30],
      badge: [650, 250],
    }),
  ],
  [
    L("landhevingen løfter leira over havet", 330, 200, {
      color: "#e7d3b0",
      at: [330, 304],
      badge: [330, 200],
    }),
  ],
  [
    L("ferskt grunnvann vasker ut saltet", 120, 520, {
      color: BG.vann,
      at: [170, 390],
      badge: [120, 520],
    }),
    L("kvikkleire i en lomme", 460, 520, { color: KVIKK, at: [460, 380], badge: [460, 520] }),
    L("lite salt igjen mellom partiklene", 650, 250, {
      color: "#e5e7eb",
      size: 13,
      at: [NB.cx, NB.cy],
      badge: [650, 250],
    }),
  ],
  [
    L("bekken graver i foten", 700, 470, { color: BG.vann, at: [640, 330], badge: [700, 470] }),
    L("fylling på toppen", 240, 200, { color: "#e5e7eb", at: [250, 292], badge: [240, 200] }),
  ],
  [
    L("strukturen kollapser, leira blir flytende", 640, 260, {
      color: "#fca5a5",
      size: 13,
      at: [NB.cx, NB.cy + 40],
      badge: [640, 260],
    }),
  ],
];

const def: Def<S> = {
  id: "sr-kvikkleire-dannelse",
  tekst: {
    heading: "Fra marin leire til kvikkleire",
    title:
      "Et snitt gjennom en dal fylt med marin leire, og et rundt nærbilde av leirpartiklene øverst til høyre. Først synker leirpartikler til bunns i saltvann og legger seg som et korthus. Så hever landet seg, og leira kommer over havet. Ferskt grunnvann vasker ut saltet, og det blir en lomme med kvikkleire. En bekk graver i foten, og det legges en fylling på toppen. Til slutt kollapser korthuset i nærbildet, og leira blir flytende.",
    caption: "",
  },
  faser: [
    "Leire i saltvann",
    "Landet hever seg",
    "Saltet vaskes ut",
    "Overbelastning",
    "Omrørt leire",
  ],
  status: [
    "1. Under og etter siste istid ble leire avsatt på sjøbunnen. I salt sjøvann la partiklene seg i en åpen korthusstruktur med mye vann i hulrommene. Saltet holder strukturen stabil.",
    "2. Etter istiden hevet landet seg, og den gamle sjøbunnen med marin leire kom opp over havet.",
    "3. Ferskt grunnvann strømmer sakte gjennom leira og vasker ut saltet, raskest langs lag av silt og sand og nær berget. Synker saltinnholdet fra ca. 35 til under 2 gram per liter, kan det bli kvikkleire. Det tar mange hundre til flere tusen år.",
    "4. Erosjon i bekker og elver og menneskers tiltak, som graving i foten og fylling på toppen, er det som oftest overbelaster leira.",
    "5. Belastes kvikkleira for mye, kollapser korthuset. I omrørt tilstand er leira flytende, fordi hulrommene er fylt med vann. Etter skredet ligger partiklene tettere.",
  ],
  bilder: [
    { hav: 0, land: 0, utv: 0, last: 0, kollaps: 0 },
    { hav: 1, land: 0, utv: 0, last: 0, kollaps: 0 },
    { hav: 1, land: 1, utv: 0, last: 0, kollaps: 0 },
    { hav: 1, land: 1, utv: 1, last: 0, kollaps: 0 },
    { hav: 1, land: 1, utv: 1, last: 1, kollaps: 0 },
    { hav: 1, land: 1, utv: 1, last: 1, kollaps: 1 },
  ],
  etiketter,
  keys: [
    { text: "marin leire", color: LEIRE, kind: "fill" },
    { text: "kvikkleire", color: KVIKK, kind: "fill" },
    { text: "salt (ioner)", color: BG.gul, kind: "fill" },
    { text: "lag av silt og sand", color: "#b8c4a0", kind: "line" },
  ],
  notes: ["Skjematisk snitt og nærbilde, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const havY = 150 + 260 * s.land;
    const bergD = "M" + xs.map((x) => x + " " + r1(berg(x))).join(" L") + " L960 540 L0 540 Z";
    const leireD =
      "M" +
      xs.map((x) => x + " " + r1(leireTopp(x, s))).join(" L") +
      " L" +
      [...xs]
        .reverse()
        .map((x) => x + " " + r1(berg(x)))
        .join(" L") +
      " Z";
    const lomme =
      "M340 360 Q460 " +
      r1(340 - 20 * s.utv) +
      " 590 362 Q470 " +
      r1(400 + 10 * s.utv) +
      " 340 360 Z";
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <rect x={0} y={havY} width={960} height={540 - havY} fill="#1d4e6b" opacity={op(s.hav)} />
        <path d={leireD} fill={LEIRE} opacity={op(s.hav)} stroke="#3b2a20" strokeWidth={1} />
        <path
          d="M300 420 Q480 400 700 418"
          stroke="#b8c4a0"
          strokeWidth={6}
          fill="none"
          opacity={op(s.hav)}
        />
        <path d={lomme} fill={KVIKK} opacity={op(s.utv)} stroke="#e7d3b0" strokeDasharray="5 4" />
        <path d={bergD} fill={STEIN} stroke="#374151" strokeWidth={2} />
        <g opacity={op(s.utv)}>
          {[
            [140, 380, 330, 418],
            [520, 412, 690, 418],
          ].map(([x1, y1, x2, y2], i) => (
            <Pil
              key={i}
              pts={[
                [x1!, y1!],
                [x2!, y2!],
              ]}
              farge={BG.vann}
              w={3.5}
              dash="8 5"
            />
          ))}
        </g>
        <g opacity={op(s.last)}>
          <path d="M200 300 L300 300 L280 284 L215 284 Z" fill="#9ca3af" stroke="#374151" />
          <path d="M610 316 Q640 344 670 318" stroke={BG.vann} strokeWidth={6} fill="none" />
        </g>
        <circle
          cx={NB.cx}
          cy={NB.cy}
          r={NB.r}
          fill="#13202b"
          stroke="#94a3b8"
          strokeWidth={2}
          opacity={op(s.hav)}
        />
        <g opacity={op(s.hav)}>
          <rect
            x={NB.cx - 80}
            y={r1(NB.cy + 30 - 40 * s.kollaps)}
            width={160}
            height={r1(40 + 40 * s.kollaps)}
            fill="#1d4e6b"
            opacity={op(0.6 * s.kollaps)}
          />
          {PLATER.map((p, i) => {
            const x = p.a[0] + (p.b[0] - p.a[0]) * s.kollaps;
            const y = p.a[1] + (p.b[1] - p.a[1]) * s.kollaps;
            const v = p.v * (1 - s.kollaps);
            return (
              <rect
                key={i}
                x={r1(x - 15)}
                y={r1(y - 2.5)}
                width={30}
                height={5}
                rx={1.5}
                fill="#d6c3a5"
                transform={"rotate(" + r1(v) + " " + r1(x) + " " + r1(y) + ")"}
              />
            );
          })}
          {PLATER.map((p, i) => (
            <circle
              key={"n" + i}
              cx={p.a[0] + 10}
              cy={p.a[1] + 10}
              r={3.5}
              fill={BG.gul}
              opacity={op((1 - s.utv) * (1 - s.kollaps))}
            />
          ))}
        </g>
      </>
    );
  },
};

export const SrKvikkleireDannelseFigur = lagFigur(def);
