/**
 * Figur 7.6 (Geofag 1, «Geologisk tid og datering», «Halveringstid»): 64 radioaktive atomkjerner brytes ned
 * halveringstid for halveringstid, med kurven for andelen som er igjen og et regneeksempel med C-14.
 *
 * Kurven er N/N₀ = (1/2)^n, der n er antall halveringstider (Hofstad, 2026). Halveringstiden for C-14 er 5730 år
 * (Mangerud, 2025a). Hvilke kjerner som brytes ned, er tilfeldig; rekkefølgen her er bare valgt for tegningen.
 * Regneeksemplet er et konstruert eksempel og gir en ukalibrert C-14-alder.
 */
import { useContext, type ReactNode } from "react";
import { FigureScale, figureFont } from "./isbre-kit";
import { StegFigur, type Def, type Lab } from "./steg-figur";
import { r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { GT, L } from "./gt-geo";

/** Rutenettet: 8 × 8 kjerner. */
const GX = 60;
const GY = 110;
const STEG = 40;
/** Fast «tilfeldig» rekkefølge for når hver kjerne brytes ned (0–63), slik at halvparten går hver halveringstid. */
const REKKE = Array.from({ length: 64 }, (_, i) => (i * 37 + 11) % 64);
/** Kjerne nr. k (i rekkefølgen) brytes ned ved n = -log2(1 - (k + 1) / 64)… men vi vil ha nøyaktig halvering per trinn. */
function nedbrytTid(rang: number): number {
  // rang 0–31 går i 1. halveringstid, 32–47 i 2., 48–55 i 3., 56–59 i 4.; 60–63 er igjen etter fire.
  if (rang < 32) return (rang + 1) / 32;
  if (rang < 48) return 1 + (rang - 31) / 16;
  if (rang < 56) return 2 + (rang - 47) / 8;
  if (rang < 60) return 3 + (rang - 55) / 4;
  return 99;
}

/** Grafen. */
const AX = 470;
const AY = 440;
const AW = 440;
const AH = 300;
const ax = (n: number) => AX + (AW * n) / 4;
const ay = (andel: number) => AY - AH * andel;

type S = { n: number; eks: number };

/** `aar` er ordet etter 11 460 i regneeksemplet: «C-14-år» i Geofag 1, «år» i naturfag (alder før kalibrering). */
/**
 * `naturfag`: naturfag-varianten (figur 7.3) flytter «datterisotop» ned under «N av 64 igjen», så de ikke
 * overlapper (M2). Standard false gir Geofag 1-figuren uendret.
 */
const lagEtiketter = (aar: string, naturfag = false): Lab[][] => [
  [
    L("morisotop: 64 kjerner", 220, 80, { color: GT.mor, size: 14, badge: [220, 80] }),
    L("etter 1 halveringstid: 32 igjen", ax(1) + 14, ay(0.5) - 18, { color: GT.tekst, size: 13, anchor: "start", at: [ax(1), ay(0.5)], badge: [ax(1) + 40, ay(0.5) - 30] }),
    naturfag
      ? L("datterisotop", 220, 512, { color: GT.datter, size: 14, badge: [220, 512] })
      : L("datterisotop", 220, 470, { color: GT.datter, size: 14, badge: [220, 470] }),
  ],
  [L("etter 2: 16 igjen, en fjerdedel", ax(2) + 14, ay(0.25) - 18, { color: GT.tekst, size: 13, anchor: "start", at: [ax(2), ay(0.25)], badge: [ax(2) + 40, ay(0.25) - 30] })],
  // Høyrestilt ved x = 950, så etiketten ikke kuttes i høyre kant av viewBox (960) (N2, gjelder også Geofag 1).
  [L("etter 3: 8 igjen, en åttendedel", 950, ay(0.125) - 26, { color: GT.tekst, size: 13, anchor: "end", at: [ax(3), ay(0.125)], badge: [ax(3) + 30, ay(0.125) - 40] })],
  [
    L("etter 4: 4 igjen", ax(4) - 6, ay(0.0625) - 40, { color: GT.tekst, size: 13, anchor: "end", at: [ax(4), ay(0.0625)], badge: [ax(4) - 10, ay(0.0625) - 50] }),
    L("kurven flater ut, men når aldri null", 690, 100, { color: GT.dempet, size: 13, weight: 600, badge: [690, 100] }),
  ],
  [
    L("Regneeksempel: 25 prosent C-14 igjen", 940, 290, { color: GT.gul, size: 14, anchor: "end", at: [ax(2) + 8, ay(0.25) - 8], badge: [760, 290] }),
    L(`2 × 5730 år = 11 460 ${aar}`, 940, 316, { color: GT.gul, size: 14, anchor: "end", badge: [820, 316] }),
  ],
];

const lagDef = (aar: string, naturfag = false): Def<S> => ({
  id: "gt-halvering",
  tekst: {
    heading: "Halveringstid: hvor mye er igjen?",
    title:
      `Til venstre står 64 runde atomkjerner i et rutenett. Alle er oransje morisotoper i starten. For hver halveringstid blir halvparten av de oransje til blå datterisotoper: 32, så 16, 8 og 4 er oransje igjen. Til høyre viser en kurve andelen morisotop som er igjen, fra 100 prosent ved null halveringstider til 50, 25, 12,5 og 6,25 prosent. Under x-aksen står tilsvarende alder for C-14: 5730, 11 460, 17 190 og 22 920 år. I siste trinn er det tegnet et regneeksempel: 25 prosent C-14 igjen gir to halveringstider, altså 11 460 ${aar}.`,
    caption: "",
  },
  faser: ["1 halveringstid", "2 halveringstider", "3 halveringstider", "4 halveringstider", "Regneeksempel"],
  status: [
    "1. Etter én halveringstid er halvparten av morisotopene blitt til datterisotoper. Vi kan ikke si hvilke kjerner som brytes ned, bare hvor mange.",
    "2. Etter to halveringstider er en fjerdedel igjen. Det er halvparten av det som var igjen, ikke resten.",
    "3. Etter tre halveringstider er en åttendedel igjen. Jo flere datterisotoper, desto eldre er mineralet.",
    "4. Etter fire halveringstider er 1/16 igjen. Mengden avtar stadig langsommere.",
    "5. Regneeksempel: Et bein har 25 prosent igjen av sitt C-14. Det er to halveringstider: 2 × 5730 år = 11 460 " + aar + ", før kalibrering.",
  ],
  bilder: [
    { n: 0, eks: 0 },
    { n: 1, eks: 0 },
    { n: 2, eks: 0 },
    { n: 3, eks: 0 },
    { n: 4, eks: 0 },
    { n: 4, eks: 1 },
  ],
  etiketter: lagEtiketter(aar, naturfag),
  keys: [
    { text: "morisotop", color: GT.mor, kind: "fill" },
    { text: "datterisotop", color: GT.datter, kind: "fill" },
  ],
  notes: ["Regneeksemplet er konstruert", "Hvilke kjerner som brytes ned, er tilfeldig"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const kurve = Array.from({ length: 81 }, (_, i) => i / 20)
      .filter((n) => n <= s.n + 0.001)
      .map((n) => `${r1(ax(n))} ${r1(ay(Math.pow(0.5, n)))}`);
    const igjen = Math.round(64 * Math.pow(0.5, Math.floor(s.n + 0.001)));
    return (
      <>
        <rect x={0} y={0} width={960} height={540} fill={GT.bakgrunn} data-nocheck="" />
        {/* kjernene */}
        {REKKE.map((rang, i) => {
          const x = GX + (i % 8) * STEG + STEG / 2;
          const y = GY + Math.floor(i / 8) * STEG + STEG / 2;
          const t = Math.max(0, Math.min(1, (s.n - nedbrytTid(rang)) * 12 + 1));
          const farge = t >= 0.5 ? GT.datter : GT.mor;
          return <circle key={i} cx={x} cy={y} r={14 - 3 * Math.min(t, 1) * (t >= 0.5 ? 1 : 0)} fill={farge} stroke="#0b1620" strokeWidth={1.5} />;
        })}
        <text x={GX + 4 * STEG} y={GY + 8 * STEG + 38} textAnchor="middle" fontSize={22} fontWeight={800} fill={GT.mor}>
          {igjen} av 64 igjen
        </text>
        {/* aksene */}
        <path d={`M${AX} ${AY - AH - 10} L${AX} ${AY} L${AX + AW + 10} ${AY}`} stroke={GT.skala} strokeWidth={2} fill="none" />
        {[1, 0.5, 0.25, 0.125].map((a) => (
          <g key={a}>
            <line x1={AX - 6} x2={AX + AW} y1={r1(ay(a))} y2={r1(ay(a))} stroke={GT.skala} strokeWidth={a === 1 ? 1 : 0.8} strokeDasharray="3 5" opacity={0.5} />
            <Aarstall x={AX - 10} y={r1(ay(a) + 6)} naturfag={naturfag} size={17} anchor="end" weight={700} fill={GT.skala}>
              {String(a * 100).replace(".", ",")}
            </Aarstall>
          </g>
        ))}
        <Aarstall x={AX - 10} y={AY - AH - 22} naturfag={naturfag} size={15} anchor="end" weight={700} fill={GT.skala}>
          prosent igjen
        </Aarstall>
        {[0, 1, 2, 3, 4].map((n) => (
          <g key={n}>
            <line x1={r1(ax(n))} x2={r1(ax(n))} y1={AY} y2={AY + 8} stroke={GT.skala} strokeWidth={2} />
            <text x={r1(ax(n))} y={AY + 28} textAnchor="middle" fontSize={18} fontWeight={800} fill={GT.tekst}>
              {n}
            </text>
            <Aarstall x={r1(ax(n))} y={AY + 50} naturfag={naturfag}>
              {n === 0 ? "C-14: 0" : (n * 5730).toLocaleString("nb-NO").replace(/\u00a0/g, " ")}
            </Aarstall>
          </g>
        ))}
        <Aarstall x={AX + AW / 2} y={AY + 76} naturfag={naturfag} size={15} weight={700} fill={GT.skala}>
          antall halveringstider (og år for C-14)
        </Aarstall>
        {kurve.length > 1 ? <path d={`M${kurve.join(" L")}`} fill="none" stroke={GT.mor} strokeWidth={4.5} strokeLinecap="round" /> : null}
        {[0, 1, 2, 3, 4]
          .filter((n) => n <= s.n + 0.001)
          .map((n) => (
            <circle key={n} cx={r1(ax(n))} cy={r1(ay(Math.pow(0.5, n)))} r={6} fill={GT.oransjeLys} stroke="#7c2d12" strokeWidth={1.5} />
          ))}
        {/* regneeksemplet */}
        <g opacity={op(s.eks)}>
          <path d={`M${AX} ${r1(ay(0.25))} L${r1(ax(2))} ${r1(ay(0.25))} L${r1(ax(2))} ${AY}`} fill="none" stroke={GT.gul} strokeWidth={3} strokeDasharray="8 5" />
          <circle cx={r1(ax(2))} cy={r1(ay(0.25))} r={10} fill="none" stroke={GT.gul} strokeWidth={3} />
        </g>
      </>
    );
  },
});

/**
 * Årstall under x-aksen. Naturfag: minst 12 CSS-piksler (figureFont). Geofag 1: 14 enheter som før.
 */
function Aarstall({
  x,
  y,
  naturfag,
  children,
  size = 14,
  anchor = "middle",
  weight = 600,
  fill = GT.dempet,
}: {
  x: number;
  y: number;
  naturfag: boolean;
  children: ReactNode;
  size?: number;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  fill?: string;
}) {
  const skala = useContext(FigureScale);
  // Naturfag: figureFont kan gi 11,98 px etter avrunding; rund opp så teksten er minst 12,0 CSS-piksler (N3).
  let fs = figureFont(size, skala);
  if (skala > 0 && fs * skala < 12) fs = Math.ceil((12 / skala) * 10 - 1e-6) / 10;
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={naturfag ? fs : size} fontWeight={weight} fill={fill}>
      {children}
    </text>
  );
}

/** Én definisjon per etikett, så StegFigur får samme objekt ved hver tegning (etikettlageret er knyttet til objektet). */
const DEFS = new Map<string, Def<S>>();
function defFor(aar: string, naturfag = false) {
  const nokkel = `${aar}|${naturfag ? "nat" : "gt"}`;
  let d = DEFS.get(nokkel);
  if (!d) DEFS.set(nokkel, (d = lagDef(aar, naturfag)));
  return d;
}

export function GtHalveringFigur({
  heading,
  caption,
  aarEtikett = "C-14-år",
  naturfagEtiketter = false,
}: {
  heading?: string;
  caption?: ReactNode;
  /** Ordet etter 11 460 i regneeksemplet. Standard «C-14-år» (Geofag 1); naturfag bruker «år». */
  aarEtikett?: string;
  /** Naturfag (figur 7.3): «datterisotop» flyttes ned under «N av 64 igjen». Standard false = Geofag 1 uendret. */
  naturfagEtiketter?: boolean;
}) {
  return <StegFigur def={defFor(aarEtikett, naturfagEtiketter)} heading={heading} caption={caption} />;
}
