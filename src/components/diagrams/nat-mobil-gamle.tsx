/**
 * Naturfag-mobilvariant av to gjenbrukte figurer (M1/M2 i QC av kapittel 7):
 * - figur 7.4 `GtHalveringFigur` (Geofag 1)
 * - δ¹⁸O-diagrammet `OxygenIsotopeDiagram` (Geofag 2)
 *
 * De gamle figurene har bare én bred utforming (960 og 900 enheter), så teksten blir 3–5 px på mobil.
 * Her velges utformingen etter figurens egen bredde (samme grense som nat-kit, NAT_BRED_FRA):
 * bred figur → den gamle figuren, uendret; smal figur → en ny smal utforming (360 enheter bred) med samme
 * innhold, tall og etiketter. Geofag 1 og 2 bruker ikke denne fila, så de er uendret.
 */
import type { ReactNode } from "react";
import { GtHalveringFigur } from "./gt-halvering-figur";
import { OxygenIsotopeDiagram } from "./paleo";
import { useFigurSmal } from "./prosess-kit";
import { useBoxWidth, useNarrow } from "./isbre-kit";
import { NAT_BRED_FRA, NatFigur, NatStegFigur, T, Pil, Linjer } from "./nat-kit";
import { GT, L } from "./gt-geo";
import { r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { C } from "./svg-kit";

/* ------------------------------------------------------------------ */
/* Figur 7.4 – Halveringstid                                           */
/* ------------------------------------------------------------------ */

const H_REKKE = Array.from({ length: 64 }, (_, i) => (i * 37 + 11) % 64);
function hNedbrytTid(rang: number): number {
  if (rang < 32) return (rang + 1) / 32;
  if (rang < 48) return 1 + (rang - 31) / 16;
  if (rang < 56) return 2 + (rang - 47) / 8;
  if (rang < 60) return 3 + (rang - 55) / 4;
  return 99;
}

/** Smal utforming: rutenettet øverst, kurven under. 360 enheter bred. */
const SM = {
  gx: 58,
  gy: 66,
  steg: 30,
  r: 11,
  ax: 68,
  ay: 706,
  aw: 272,
  ah: 250,
};
const smx = (n: number) => SM.ax + (SM.aw * n) / 4;
const smy = (andel: number) => SM.ay - SM.ah * andel;

const H_FASER = [
  "1 halveringstid",
  "2 halveringstider",
  "3 halveringstider",
  "4 halveringstider",
  "Regneeksempel",
];
const hStatus = (aar: string) => [
  "1. Etter én halveringstid er halvparten av morisotopene blitt til datterisotoper. Vi kan ikke si hvilke kjerner som brytes ned, bare hvor mange.",
  "2. Etter to halveringstider er en fjerdedel igjen. Det er halvparten av det som var igjen, ikke resten.",
  "3. Etter tre halveringstider er en åttendedel igjen. Jo flere datterisotoper, desto eldre er mineralet.",
  "4. Etter fire halveringstider er 1/16 igjen. Mengden avtar stadig langsommere.",
  "5. Regneeksempel: Et bein har 25 prosent igjen av sitt C-14. Det er to halveringstider: 2 × 5730 år = 11 460 " +
    aar +
    ", før kalibrering.",
];
const hTitle = (aar: string) =>
  `Øverst står 64 runde atomkjerner i et rutenett. Alle er oransje morisotoper i starten. For hver halveringstid blir halvparten av de oransje til blå datterisotoper: 32, så 16, 8 og 4 er oransje igjen. Under viser en kurve andelen morisotop som er igjen, fra 100 prosent ved null halveringstider til 50, 25, 12,5 og 6,25 prosent. Under x-aksen står tilsvarende alder for C-14: 5730, 11 460, 17 190 og 22 920 år. I siste trinn er det tegnet et regneeksempel: 25 prosent C-14 igjen gir to halveringstider, altså 11 460 ${aar}.`;

/** Samme etikettekster som i den gamle figuren, plassert for den smale utformingen. */
const hEtiketter = (aar: string) => [
  [
    L("morisotop: 64 kjerner", 0, 0, { color: GT.mor, badge: [180, 32] }),
    L("etter 1 halveringstid: 32 igjen", 0, 0, {
      color: GT.tekst,
      at: [smx(1), smy(0.5)],
      badge: [smx(1) + 36, smy(0.5) - 40],
    }),
    L("datterisotop", 0, 0, { color: GT.datter, badge: [318, 372] }),
  ],
  [
    L("etter 2: 16 igjen, en fjerdedel", 0, 0, {
      color: GT.tekst,
      at: [smx(2), smy(0.25)],
      badge: [smx(2) + 30, smy(0.25) - 56],
    }),
  ],
  [
    L("etter 3: 8 igjen, en åttendedel", 0, 0, {
      color: GT.tekst,
      at: [smx(3), smy(0.125)],
      badge: [smx(3) - 10, smy(0.125) - 70],
    }),
  ],
  [
    L("etter 4: 4 igjen", 0, 0, {
      color: GT.tekst,
      at: [smx(4), smy(0.0625)],
      badge: [smx(4) - 44, smy(0.0625) - 52],
    }),
    L("kurven flater ut, men når aldri null", 0, 0, {
      color: GT.dempet,
      badge: [200, 392],
    }),
  ],
  [
    L("Regneeksempel: 25 prosent C-14 igjen", 0, 0, {
      color: GT.gul,
      at: [smx(2) + 8, smy(0.25) - 8],
      badge: [236, 404],
    }),
    L(`2 × 5730 år = 11 460 ${aar}`, 0, 0, { color: GT.gul, badge: [250, 470] }),
  ],
];

function HalveringSmal({
  s,
  aar,
  scale,
}: {
  s: { n: number; eks: number };
  aar: string;
  scale: number;
}) {
  void aar;
  const kurve = Array.from({ length: 81 }, (_, i) => i / 20)
    .filter((n) => n <= s.n + 0.001)
    .map((n) => `${r1(smx(n))} ${r1(smy(Math.pow(0.5, n)))}`);
  const igjen = Math.round(64 * Math.pow(0.5, Math.floor(s.n + 0.001)));
  const gridBunn = SM.gy + 8 * SM.steg;
  return (
    <>
      <rect x={4} y={4} width={352} height={812} rx={12} fill={GT.bakgrunn} data-nocheck="" />
      {H_REKKE.map((rang, i) => {
        const x = SM.gx + (i % 8) * SM.steg + SM.steg / 2;
        const y = SM.gy + Math.floor(i / 8) * SM.steg + SM.steg / 2;
        const t = Math.max(0, Math.min(1, (s.n - hNedbrytTid(rang)) * 12 + 1));
        const farge = t >= 0.5 ? GT.datter : GT.mor;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={SM.r - 2.5 * Math.min(t, 1) * (t >= 0.5 ? 1 : 0)}
            fill={farge}
            stroke="#0b1620"
            strokeWidth={1.5}
          />
        );
      })}
      <T
        scale={scale}
        x={SM.gx + 4 * SM.steg}
        y={gridBunn + 36}
        anchor="middle"
        size={24}
        weight={800}
        fill={GT.mor}
      >
        {igjen} av 64 igjen
      </T>
      {/* aksene */}
      <path
        d={`M${SM.ax} ${SM.ay - SM.ah - 10} L${SM.ax} ${SM.ay} L${SM.ax + SM.aw + 10} ${SM.ay}`}
        stroke={GT.skala}
        strokeWidth={2}
        fill="none"
      />
      {[1, 0.5, 0.25, 0.125].map((a) => (
        <g key={a}>
          <line
            x1={SM.ax - 6}
            x2={SM.ax + SM.aw}
            y1={r1(smy(a))}
            y2={r1(smy(a))}
            stroke={GT.skala}
            strokeWidth={a === 1 ? 1 : 0.8}
            strokeDasharray="3 5"
            opacity={0.5}
          />
          <T
            scale={scale}
            x={SM.ax - 10}
            y={r1(smy(a) + 6)}
            anchor="end"
            size={17}
            weight={700}
            fill={GT.skala}
          >
            {String(a * 100).replace(".", ",")}
          </T>
        </g>
      ))}
      <T
        scale={scale}
        x={SM.ax + 4}
        y={SM.ay - SM.ah - 22}
        anchor="start"
        size={15}
        weight={700}
        fill={GT.skala}
      >
        prosent igjen
      </T>
      {[0, 1, 2, 3, 4].map((n) => (
        <g key={n}>
          <line
            x1={r1(smx(n))}
            x2={r1(smx(n))}
            y1={SM.ay}
            y2={SM.ay + 8}
            stroke={GT.skala}
            strokeWidth={2}
          />
          <T
            scale={scale}
            x={r1(smx(n))}
            y={SM.ay + 30}
            anchor="middle"
            size={19}
            weight={800}
            fill={GT.tekst}
          >
            {n}
          </T>
          <T
            scale={scale}
            x={r1(smx(n))}
            y={SM.ay + (n === 4 ? 76 : 54)}
            anchor={n === 4 ? "end" : "middle"}
            size={16}
            weight={600}
            fill={GT.dempet}
          >
            {n === 0 ? "C-14: 0" : (n * 5730).toLocaleString("nb-NO").replace(/\u00a0/g, " ")}
          </T>
        </g>
      ))}
      <T
        scale={scale}
        x={SM.ax + SM.aw / 2}
        y={SM.ay + 106}
        anchor="middle"
        size={15}
        weight={700}
        fill={GT.skala}
      >
        antall halveringstider (og år for C-14)
      </T>
      {kurve.length > 1 ? (
        <path
          d={`M${kurve.join(" L")}`}
          fill="none"
          stroke={GT.mor}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
      ) : null}
      {[0, 1, 2, 3, 4]
        .filter((n) => n <= s.n + 0.001)
        .map((n) => (
          <circle
            key={n}
            cx={r1(smx(n))}
            cy={r1(smy(Math.pow(0.5, n)))}
            r={6}
            fill={GT.oransjeLys}
            stroke="#7c2d12"
            strokeWidth={1.5}
          />
        ))}
      <g opacity={op(s.eks)}>
        <path
          d={`M${SM.ax} ${r1(smy(0.25))} L${r1(smx(2))} ${r1(smy(0.25))} L${r1(smx(2))} ${SM.ay}`}
          fill="none"
          stroke={GT.gul}
          strokeWidth={3}
          strokeDasharray="8 5"
        />
        <circle
          cx={r1(smx(2))}
          cy={r1(smy(0.25))}
          r={10}
          fill="none"
          stroke={GT.gul}
          strokeWidth={3}
        />
      </g>
    </>
  );
}

const H_BILDER = [
  { n: 0, eks: 0 },
  { n: 1, eks: 0 },
  { n: 2, eks: 0 },
  { n: 3, eks: 0 },
  { n: 4, eks: 0 },
  { n: 4, eks: 1 },
];

function HalveringSmalFigur({
  heading,
  caption,
  aar,
}: {
  heading: string;
  caption?: ReactNode;
  aar: string;
}) {
  return (
    <NatStegFigur
      id="nat-halvering"
      heading={heading}
      caption={caption}
      title={hTitle(aar)}
      faser={H_FASER}
      status={hStatus(aar)}
      bilder={H_BILDER}
      bred="0 0 360 842"
      smal="0 0 360 842"
      etiketter={hEtiketter(aar)}
      keys={[
        { text: "morisotop", color: GT.mor, kind: "fill" },
        { text: "datterisotop", color: GT.datter, kind: "fill" },
      ]}
      notes={["Regneeksemplet er konstruert", "Hvilke kjerner som brytes ned, er tilfeldig"]}
    >
      {({ s, scale }) => <HalveringSmal s={s} aar={aar} scale={scale} />}
    </NatStegFigur>
  );
}

/** Figur 7.4 i naturfag: gammel figur når den er bred, ny smal utforming på mobil. */
export function NatHalveringMobil({
  heading = "Halveringstid: hvor mye er igjen?",
  caption,
  aarEtikett = "år",
}: {
  heading?: string;
  caption?: ReactNode;
  aarEtikett?: string;
}) {
  const [ref, small] = useFigurSmal(NAT_BRED_FRA);
  return (
    <div ref={ref} data-nat-mobil={small ? "smal" : "bred"}>
      {small ? (
        <HalveringSmalFigur heading={heading} caption={caption} aar={aarEtikett} />
      ) : (
        <GtHalveringFigur
          heading={heading}
          caption={caption}
          aarEtikett={aarEtikett}
          naturfagEtiketter
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* δ¹⁸O – oksygenisotoper                                              */
/* ------------------------------------------------------------------ */

/**
 * δ¹⁸O: smal utforming under 520 px figur-bredde. Den gamle figuren (900 enheter, minste skrift 11) gir minst
 * 12 px først fra ca. 985 px figur-bredde; den er bredere enn spalten noen gang blir, så mellom-utformingen
 * brukes ellers. (Diagram i svg-kit har dessuten max-w-3xl = 768 px.)
 */
const O_SMAL_TIL = 520;
const O_GAMMEL_FRA = 990;

const O_TITLE = "Oksygenisotoper (δ¹⁸O): fraksjonering og to motsatte arkiver i is og havbunn";
const O_CAPTION =
  "Vann med lett oksygen (¹⁶O) fordamper lettere fra havet enn vann med tung oksygen (¹⁸O). Når skyer driver mot polene, regner det tunge ¹⁸O ut først. Under en istid blir det lette ¹⁶O-vannet låst i enorme innlandsisdekker på land. Dette skaper to motsatte arkivsignaler: 1) Iskjernene i Antarktis og på Grønland får ekstra lav δ¹⁸O (mye lett ¹⁶O). 2) Havet tømmes for ¹⁶O og blir anriket på tung ¹⁸O, slik at kalkskall (foraminiferer) i havbunnen får høy δ¹⁸O. Huskeregel: Lav δ¹⁸O i is = kaldt. Høy δ¹⁸O i havbunn = kaldt.";

/**
 * Smal utforming, 360 × 1000. Øverst prosessen ovenfra og ned: tropisk hav → vanndamp → skyer som avkjøles
 * (tung ¹⁸O regner ut) → fukttransport mot polene → snøfall → innlandsis på land og rest-havet.
 * Nederst de to arkivene stablet.
 */
function OksygenSmal({ scale }: { scale: number }) {
  const lh = 21;
  return (
    <>
      <T x={180} y={34} size={18} weight={700} anchor="middle" scale={scale}>
        Fraksjonering under en istid
      </T>

      {/* vanndamp fra tropisk hav */}
      <Linjer
        x={16}
        y={70}
        lh={20}
        linjer={["Vanndamp", "anriket på ¹⁶O"]}
        size={15}
        weight={700}
        fill={C.rain}
        scale={scale}
      />
      <Pil x1={58} y1={170} x2={70} y2={112} farge={C.teal} bredde={2.4} spiss={11} />
      <Pil x1={118} y1={170} x2={130} y2={112} farge={C.teal} bredde={2.4} spiss={11} />

      {/* skyer som avkjøles */}
      <ellipse cx={256} cy={90} rx={78} ry={30} fill="#203a48" stroke={C.muted} strokeWidth={1.5} />
      <T x={256} y={96} size={15} anchor="middle" scale={scale}>
        Skyer avkjøles
      </T>
      <Pil x1={256} y1={122} x2={256} y2={166} farge={C.low} bredde={2.4} spiss={11} dash="4 4" />
      <Linjer
        x={256}
        y={192}
        lh={20}
        linjer={["Tung ¹⁸O regner", "ut først"]}
        size={15}
        anchor="middle"
        fill={C.low}
        scale={scale}
      />

      {/* tropisk hav */}
      <rect x={16} y={180} width={150} height={96} fill="#0e2634" rx={6} />
      <path
        d="M 16 180 Q 54 174 91 180 Q 129 186 166 180"
        stroke={C.teal}
        strokeWidth={2.5}
        fill="none"
      />
      <T x={91} y={222} size={16} weight={700} anchor="middle" fill={C.teal} scale={scale}>
        Tropisk hav
      </T>
      <Linjer
        x={91}
        y={244}
        lh={19}
        linjer={["¹⁶O fordamper", "lettest"]}
        size={14}
        anchor="middle"
        fill={C.muted}
        scale={scale}
      />

      {/* fukttransport mot polene */}
      <Pil x1={180} y1={292} x2={180} y2={338} farge={C.teal} bredde={3} spiss={13} />
      <Linjer
        x={196}
        y={308}
        lh={20}
        linjer={["Fukttransport", "mot polene"]}
        size={15}
        weight={600}
        fill={C.teal}
        scale={scale}
      />

      {/* snøfall */}
      <ellipse cx={180} cy={372} rx={78} ry={28} fill="#1b3240" stroke={C.cold} strokeWidth={1.5} />
      <Pil x1={180} y1={402} x2={180} y2={432} farge={C.cold} bredde={2.4} spiss={11} />
      <Linjer
        x={180}
        y={456}
        lh={20}
        linjer={["Snøfall", "(sterkt anriket på ¹⁶O)"]}
        size={15}
        anchor="middle"
        fill={C.cold}
        scale={scale}
      />

      {/* innlandsis og rest-havet */}
      <path
        d="M 16 576 A 100 85 0 0 1 216 576 L 216 606 L 16 606 Z"
        fill="#234556"
        stroke={C.cold}
        strokeWidth={2.6}
      />
      <T x={116} y={556} size={16} weight={700} anchor="middle" fill={C.white} scale={scale}>
        Innlandsis på land
      </T>
      <Linjer
        x={116}
        y={580}
        lh={19}
        linjer={["Låser gigantiske", "mengder lett ¹⁶O"]}
        size={14}
        anchor="middle"
        fill={C.cold}
        scale={scale}
      />
      <rect x={232} y={522} width={112} height={84} fill="#0b1b24" rx={6} />
      <T x={288} y={556} size={15} weight={700} anchor="middle" fill={C.warm} scale={scale}>
        Rest-havet
      </T>
      <T x={288} y={578} size={14} anchor="middle" fill={C.muted} scale={scale}>
        Anrikes på ¹⁸O
      </T>

      {/* arkiv 1 */}
      <rect
        x={12}
        y={630}
        width={336}
        height={262}
        rx={10}
        fill="#10202a"
        stroke={C.cold}
        strokeWidth={1.8}
      />
      <circle cx={38} cy={658} r={14} fill={C.cold} />
      <T
        x={38}
        y={664}
        size={16}
        weight={800}
        anchor="middle"
        fill="#0f171c"
        halo={C.cold}
        scale={scale}
      >
        1
      </T>
      <Linjer
        x={62}
        y={656}
        lh={21}
        linjer={["Arkiv: Iskjernen", "(Grønland / Antarktis)"]}
        size={16}
        weight={700}
        fill={C.cold}
        scale={scale}
      />
      <Linjer
        x={26}
        y={708}
        lh={lh}
        linjer={[
          "• Måler: Nedbøren som falt",
          "   direkte som snø.",
          "• Under istid er lufta kaldere →",
          "   mer ¹⁸O har regnet ut underveis.",
          "• Isen blir derfor sterkt anriket",
          "   på lett ¹⁶O.",
        ]}
        size={15}
        scale={scale}
      />
      <rect x={26} y={838} width={308} height={38} rx={5} fill="#0b151c" />
      <T x={180} y={863} size={15} weight={700} anchor="middle" fill={C.cold} scale={scale}>
        Signal: Lav δ¹⁸O = kaldt klima
      </T>

      {/* arkiv 2 */}
      <rect
        x={12}
        y={906}
        width={336}
        height={282}
        rx={10}
        fill="#10202a"
        stroke={C.warm}
        strokeWidth={1.8}
      />
      <circle cx={38} cy={934} r={14} fill={C.warm} />
      <T
        x={38}
        y={940}
        size={16}
        weight={800}
        anchor="middle"
        fill="#0f171c"
        halo={C.warm}
        scale={scale}
      >
        2
      </T>
      <Linjer
        x={62}
        y={932}
        lh={21}
        linjer={["Arkiv: Havbunnssedimenter", "(Foraminiferer)"]}
        size={16}
        weight={700}
        fill={C.warm}
        scale={scale}
      />
      <Linjer
        x={26}
        y={984}
        lh={lh}
        linjer={[
          "• Måler: Kalkskall (CaCO₃) fra",
          "   encellede organismer i havet.",
          "• Fordi ¹⁶O er låst i innlandsisen",
          "   på land, er havet rikt på ¹⁸O.",
          "• Skallene bygges med det ¹⁸O-rike",
          "   sjøvannet (+ kaldt bunnvann).",
        ]}
        size={15}
        scale={scale}
      />
      <rect x={26} y={1134} width={308} height={38} rx={5} fill="#0b151c" />
      <T x={180} y={1159} size={15} weight={700} anchor="middle" fill={C.warm} scale={scale}>
        Signal: Høy δ¹⁸O = mye is på land (istid)
      </T>
    </>
  );
}

/** δ¹⁸O i naturfag: gammelt diagram når det er bredt, ny smal utforming på mobil. */
export function NatOksygenIsotopMobil({
  heading = "δ¹⁸O: To oksygenisotoper, to motsatte arkiver",
}: {
  heading?: string;
}) {
  // Tre utforminger etter figurens egen bredde: smal (360) på mobil, mellom (720) på nettbrett og bred skjerm
  // der den gamle figuren ville gitt under 12 px tekst, og den gamle figuren bare når den selv gir ≥ 12 px.
  const [ref, width] = useBoxWidth<HTMLDivElement>();
  const smallWindow = useNarrow();
  const inner = width - (smallWindow ? 18 : 42);
  const modus: "smal" | "mellom" | "gammel" =
    width > 0
      ? inner < O_SMAL_TIL
        ? "smal"
        : inner < O_GAMMEL_FRA
          ? "mellom"
          : "gammel"
      : smallWindow
        ? "smal"
        : "mellom";
  return (
    <div ref={ref} data-nat-mobil={modus}>
      {modus === "smal" ? (
        <NatFigur
          id="nat-oksygen-isotop"
          heading={heading}
          caption={O_CAPTION}
          title={O_TITLE}
          bred="0 0 360 1200"
          smal="0 0 360 1200"
        >
          {({ scale }) => <OksygenSmal scale={scale} />}
        </NatFigur>
      ) : modus === "mellom" ? (
        <NatFigur
          id="nat-oksygen-isotop-mellom"
          heading={heading}
          caption={O_CAPTION}
          title={O_TITLE}
          bred="0 0 720 642"
          smal="0 0 720 642"
        >
          {({ scale }) => <OksygenMedium scale={scale} />}
        </NatFigur>
      ) : (
        <OxygenIsotopeDiagram heading={heading} />
      )}
    </div>
  );
}

/**
 * Mellombred utforming for δ¹⁸O (nettbrett/bred skjerm der den gamle 900-enheters figuren gir 9 px tekst):
 * samme vannrette oppsett som den gamle figuren, men 720 enheter bred og med større skrift (minst 15 enheter),
 * så teksten er minst 12 CSS-piksler. Arkivtekstene er de samme, bare delt på flere linjer.
 */
const MB = 720;
function ArkivMedium({
  x,
  nr,
  farge,
  tittel,
  linjer,
  signal,
  scale,
}: {
  x: number;
  nr: string;
  farge: string;
  tittel: string[];
  linjer: string[];
  signal: string;
  scale: number;
}) {
  const y = 318;
  const w = 344;
  const h = 312;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        fill="#10202a"
        stroke={farge}
        strokeWidth={1.8}
      />
      <circle cx={x + 28} cy={y + 32} r={15} fill={farge} />
      <T
        x={x + 28}
        y={y + 38}
        size={17}
        weight={800}
        anchor="middle"
        fill="#0f171c"
        halo={farge}
        scale={scale}
      >
        {nr}
      </T>
      <Linjer
        x={x + 54}
        y={y + 30}
        lh={23}
        linjer={tittel}
        size={17}
        weight={700}
        fill={farge}
        scale={scale}
      />
      <Linjer x={x + 16} y={y + 98} lh={24} linjer={linjer} size={15} scale={scale} />
      <rect x={x + 14} y={y + h - 54} width={w - 28} height={40} rx={5} fill="#0b151c" />
      <T
        x={x + w / 2}
        y={y + h - 28}
        size={15}
        weight={700}
        anchor="middle"
        fill={farge}
        scale={scale}
      >
        {signal}
      </T>
    </g>
  );
}

function OksygenMedium({ scale }: { scale: number }) {
  return (
    <>
      <T x={MB / 2} y={36} size={19} weight={700} anchor="middle" scale={scale}>
        Fraksjonering under en istid
      </T>

      {/* tropisk hav og vanndamp */}
      <rect x={16} y={196} width={150} height={96} fill="#0e2634" rx={6} />
      <path
        d="M 16 196 Q 54 190 91 196 Q 129 202 166 196"
        stroke={C.teal}
        strokeWidth={2.5}
        fill="none"
      />
      <T x={91} y={238} size={17} weight={700} anchor="middle" fill={C.teal} scale={scale}>
        Tropisk hav
      </T>
      <Linjer
        x={91}
        y={260}
        lh={20}
        linjer={["¹⁶O fordamper", "lettest"]}
        size={15}
        anchor="middle"
        fill={C.muted}
        scale={scale}
      />
      <Pil x1={56} y1={188} x2={70} y2={136} farge={C.teal} bredde={2.4} spiss={11} />
      <Pil x1={116} y1={188} x2={130} y2={136} farge={C.teal} bredde={2.4} spiss={11} />
      <Linjer
        x={16}
        y={80}
        lh={21}
        linjer={["Vanndamp", "anriket på ¹⁶O"]}
        size={16}
        weight={700}
        fill={C.rain}
        scale={scale}
      />

      {/* skyer som avkjøles */}
      <ellipse
        cx={262}
        cy={104}
        rx={80}
        ry={30}
        fill="#203a48"
        stroke={C.muted}
        strokeWidth={1.5}
      />
      <T x={262} y={110} size={16} anchor="middle" scale={scale}>
        Skyer avkjøles
      </T>
      <Pil x1={262} y1={136} x2={262} y2={172} farge={C.low} bredde={2.4} spiss={11} dash="4 4" />
      <Linjer
        x={262}
        y={198}
        lh={21}
        linjer={["Tung ¹⁸O regner", "ut først"]}
        size={16}
        anchor="middle"
        fill={C.low}
        scale={scale}
      />

      {/* fukttransport mot polene */}
      <path d="M 186 92 Q 300 62 436 78" fill="none" stroke={C.teal} strokeWidth={3} />
      <Pil x1={432} y1={77} x2={448} y2={80} farge={C.teal} bredde={3} spiss={13} />
      <T x={318} y={62} size={16} weight={600} anchor="middle" fill={C.teal} scale={scale}>
        Fukttransport mot polene
      </T>

      {/* polar sky og snøfall */}
      <ellipse cx={520} cy={104} rx={70} ry={28} fill="#1b3240" stroke={C.cold} strokeWidth={1.5} />
      <Pil x1={520} y1={134} x2={520} y2={164} farge={C.cold} bredde={2.4} spiss={11} />
      <Linjer
        x={520}
        y={190}
        lh={21}
        linjer={["Snøfall", "(sterkt anriket på ¹⁶O)"]}
        size={16}
        anchor="middle"
        fill={C.cold}
        scale={scale}
      />

      {/* innlandsis og rest-havet */}
      <path
        d="M 390 316 Q 510 176 630 316 L 630 326 L 390 326 Z"
        fill="#234556"
        stroke={C.cold}
        strokeWidth={2.6}
      />
      <T x={510} y={280} size={17} weight={700} anchor="middle" fill={C.white} scale={scale}>
        Innlandsis på land
      </T>
      <T x={510} y={304} size={15} anchor="middle" fill={C.cold} scale={scale}>
        Låser gigantiske mengder lett ¹⁶O
      </T>
      <rect x={638} y={236} width={74} height={90} fill="#0b1b24" rx={6} />
      <T x={675} y={274} size={15} weight={700} anchor="middle" fill={C.warm} scale={scale}>
        Rest-havet
      </T>
      <Linjer
        x={675}
        y={296}
        lh={19}
        linjer={["Anrikes", "på ¹⁸O"]}
        size={15}
        anchor="middle"
        fill={C.muted}
        scale={scale}
      />

      <ArkivMedium
        x={12}
        nr="1"
        farge={C.cold}
        tittel={["Arkiv: Iskjernen", "(Grønland / Antarktis)"]}
        linjer={[
          "• Måler: Nedbøren som falt",
          "   direkte som snø.",
          "• Under istid er lufta kaldere →",
          "   mer ¹⁸O har regnet ut underveis.",
          "• Isen blir derfor sterkt anriket",
          "   på lett ¹⁶O.",
        ]}
        signal="Signal: Lav δ¹⁸O = kaldt klima"
        scale={scale}
      />
      <ArkivMedium
        x={364}
        nr="2"
        farge={C.warm}
        tittel={["Arkiv: Havbunnssedimenter", "(Foraminiferer)"]}
        linjer={[
          "• Måler: Kalkskall (CaCO₃) fra",
          "   encellede organismer i havet.",
          "• Fordi ¹⁶O er låst i innlandsisen",
          "   på land, er havet rikt på ¹⁸O.",
          "• Skallene bygges med det ¹⁸O-rike",
          "   sjøvannet (+ kaldt bunnvann).",
        ]}
        signal="Signal: Høy δ¹⁸O = mye is på land (istid)"
        scale={scale}
      />
    </>
  );
}
