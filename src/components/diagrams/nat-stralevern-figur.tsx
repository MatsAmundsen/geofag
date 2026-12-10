/**
 * Figur 7.10 (Naturfag, kapittel 7 Radioaktivitet): strålevern med tid, avstand og skjerming, og hvorfor det
 * ikke er nok mot radon (stegfigur, 4 trinn). Tallene er et tenkt eksempel med samme doserate som oppgave 3
 * (40 µSv per time ved 1 m). Doseraten fra en liten kilde avtar med kvadratet av avstanden: 40, 10 og ca. 4,4.
 * Antall piler i skjermingstrinnet er bare illustrasjon (NRC, 2020, 2026).
 */
import { NAT, NatStegFigur, Pil, T } from "./nat-kit";

const HEADING = "Figur 7.10 – Tid, avstand og skjerming";
const CAPTION =
  "Tenkt eksempel med en liten gammakilde som gir 40 µSv per time på 1 meters avstand. Halvert tid gir halvert dose. På dobbel avstand fordeles strålingen på fire ganger så stort areal, så doseraten blir en firedel. Skjerming stopper betastråling og svekker gammastråling. Når radon pustes inn, er kilden inne i kroppen, og da må vi hindre at radonet kommer inn i lufta (NRC, 2020, 2026; DSA, u.å.-b).";
const TITLE =
  "Fire trinn. Tid: en person står 1 meter fra en liten kilde med doserate 40 mikrosievert per time. En halv time gir 20, en time 40 og to timer 80 mikrosievert. Avstand: strålene fra kilden sprer seg, og på 1, 2 og 3 meter treffer de 1, 4 og 9 ruter. Doseraten blir 40, 10 og ca. 4,4 mikrosievert per time. Skjerming: betastråling stoppes av noen millimeter pleksiglass, mens gammastråling svekkes gradvis av bly eller betong, men stoppes aldri helt. Radon: radon siver fra grunnen inn i et hus og pustes inn. Da hjelper ikke avstand og skjerming. Tiltak er tetting mot grunnen, radonsug og bedre ventilasjon.";

const FASER = ["Tid", "Avstand", "Skjerming", "Radon"];
const STATUS = [
  "1. Tid: Dosen er doseraten ganget med tiden. Med 40 µSv per time gir en halv time 20 µSv og to timer 80 µSv.",
  "2. Avstand: Strålingen sprer seg i alle retninger. På dobbel avstand treffer den samme strålingen fire ganger så stort areal, og doseraten blir en firedel.",
  "3. Skjerming: Noen millimeter pleksiglass stopper betastråling. Bly eller betong svekker gammastråling gradvis, men stopper den aldri helt.",
  "4. Radon: Når radon pustes inn, er kilden inne i lungene. Da hjelper ikke avstand og skjerming. Vi må hindre at radonet kommer inn i lufta.",
];
type S = { t: number; a: number; sk: number; r: number };
const BILDER: S[] = [
  { t: 0, a: 0, sk: 0, r: 0 },
  { t: 1, a: 0, sk: 0, r: 0 },
  { t: 0, a: 1, sk: 0, r: 0 },
  { t: 0, a: 0, sk: 1, r: 0 },
  { t: 0, a: 0, sk: 0, r: 1 },
];

const KILDE = NAT.gamma;
const PLEKSI = "#9bd8e8";
const BLY = "#6b7280";
const GRUNN = "#d9a56b";
const RADON = NAT.gul;
const r1 = (v: number) => Math.round(v * 10) / 10;

function Kilde({ x, y, scale, etikett = true }: { x: number; y: number; scale: number; etikett?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={22} fill={KILDE} opacity={0.18} />
      <circle cx={x} cy={y} r={11} fill={KILDE} stroke={NAT.halo} strokeWidth={2} />
      {etikett ? (
        <T x={x} y={y + 44} size={15} weight={700} anchor="middle" fill={NAT.dempet} scale={scale}>
          Kilde
        </T>
      ) : null}
    </g>
  );
}

function Person({ x, y, h = 1 }: { x: number; y: number; h?: number }) {
  return (
    <g fill="none" stroke={NAT.tekst} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={x} cy={y - 46 * h} r={11 * h} fill={NAT.flate2} />
      <path d={"M" + x + " " + r1(y - 34 * h) + " V" + r1(y + 6 * h) + " M" + r1(x - 18 * h) + " " + r1(y - 20 * h) + " H" + r1(x + 18 * h) + " M" + x + " " + r1(y + 6 * h) + " L" + r1(x - 13 * h) + " " + r1(y + 34 * h) + " M" + x + " " + r1(y + 6 * h) + " L" + r1(x + 13 * h) + " " + r1(y + 34 * h)} />
    </g>
  );
}

/** Målestokk med piler i begge ender og tekst under. */
function Avstand({ x1, x2, y, tekst, scale }: { x1: number; x2: number; y: number; tekst: string; scale: number }) {
  return (
    <g>
      <Pil x1={(x1 + x2) / 2} y1={y} x2={x1} y2={y} farge={NAT.dempet} bredde={2} spiss={9} />
      <Pil x1={(x1 + x2) / 2} y1={y} x2={x2} y2={y} farge={NAT.dempet} bredde={2} spiss={9} />
      <T x={(x1 + x2) / 2} y={y + 24} size={15} weight={700} anchor="middle" fill={NAT.dempet} scale={scale}>
        {tekst}
      </T>
    </g>
  );
}

function Sikksakk({ x1, x2, y, farge }: { x1: number; x2: number; y: number; farge: string }) {
  const pts: string[] = [];
  for (let x = x1, i = 0; x <= x2; x += 10, i++) pts.push(r1(x) + "," + r1(y + (i % 2 === 0 ? -7 : 7)));
  return <polyline points={pts.join(" ")} fill="none" stroke={farge} strokeWidth={2.6} strokeLinejoin="round" />;
}

/* ---------- trinn 1: tid ---------- */
const TIDER = [
  { t: "½ time", d: 20 },
  { t: "1 time", d: 40 },
  { t: "2 timer", d: 80 },
];
function Tid({ small, scale }: { small: boolean; scale: number }) {
  if (small)
    return (
      <g>
        <T x={14} y={34} size={16} weight={800} scale={scale}>
          40 µSv per time ved 1 m
        </T>
        <T x={14} y={58} size={14} weight={600} fill={NAT.dempet} scale={scale}>
          Tenkt eksempel
        </T>
        <Kilde x={70} y={140} scale={scale} />
        <Person x={250} y={138} />
        <Avstand x1={70} x2={250} y={208} tekst="1 m" scale={scale} />
        {TIDER.map((r, i) => (
          <g key={r.t}>
            <T x={14} y={290 + i * 56} size={15} weight={700} scale={scale}>
              {r.t}
            </T>
            <rect x={96} y={274 + i * 56} width={r1((r.d / 80) * 170)} height={22} rx={5} fill={KILDE} opacity={0.85} />
            <T x={104 + r1((r.d / 80) * 170)} y={291 + i * 56} size={15} weight={800} scale={scale}>
              {r.d + " µSv"}
            </T>
          </g>
        ))}
        <T x={14} y={480} size={15} weight={700} scale={scale}>
          Dose = doserate · tid
        </T>
        <T x={14} y={506} size={15} weight={600} fill={NAT.dempet} scale={scale}>
          Halvert tid gir halvert dose.
        </T>
      </g>
    );
  return (
    <g>
      <T x={40} y={62} size={18} weight={800} scale={scale}>
        Doserate 40 µSv per time ved 1 m (tenkt eksempel)
      </T>
      <Kilde x={110} y={230} scale={scale} />
      <Person x={310} y={228} h={1.2} />
      <Avstand x1={110} x2={310} y={320} tekst="1 m" scale={scale} />
      {TIDER.map((r, i) => (
        <g key={r.t}>
          <T x={560} y={176 + i * 70} size={17} weight={700} anchor="end" scale={scale}>
            {r.t}
          </T>
          <rect x={580} y={156 + i * 70} width={r1((r.d / 80) * 260)} height={28} rx={6} fill={KILDE} opacity={0.85} />
          <T x={590 + r1((r.d / 80) * 260)} y={177 + i * 70} size={17} weight={800} scale={scale}>
            {r.d + " µSv"}
          </T>
        </g>
      ))}
      <T x={440} y={420} size={17} weight={700} scale={scale}>
        Dose = doserate · tid. Halvert tid gir halvert dose.
      </T>
    </g>
  );
}

/* ---------- trinn 2: avstand ---------- */
const AVST = [
  { m: 1, d: "40 µSv per time", ruter: "1 rute" },
  { m: 2, d: "10 µSv per time", ruter: "4 ruter" },
  { m: 3, d: "ca. 4,4 µSv per time", ruter: "9 ruter" },
];
function Ruter({ cx, y, n, side }: { cx: number; y: number; n: number; side: number }) {
  const x0 = cx - (n * side) / 2;
  return (
    <g>
      {Array.from({ length: n * n }, (_, i) => (
        <rect
          key={i}
          x={r1(x0 + (i % n) * side)}
          y={r1(y + Math.floor(i / n) * side)}
          width={side}
          height={side}
          fill={KILDE}
          fillOpacity={0.55 / (n * n) + 0.08}
          stroke={KILDE}
          strokeWidth={1.4}
        />
      ))}
    </g>
  );
}
function Avstandtrinn({ small, scale }: { small: boolean; scale: number }) {
  if (small) {
    const kx = 180;
    const ky = 40;
    const per = 86;
    return (
      <g>
        <Kilde x={kx} y={ky} scale={scale} etikett={false} />
        {[-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((k) => (
          <line key={k} x1={kx} y1={ky} x2={r1(kx + k * 22 * 3.4)} y2={ky + per * 3.4} stroke={KILDE} strokeWidth={1.4} opacity={0.6} />
        ))}
        {AVST.map((a) => (
          <g key={a.m}>
            <rect x={kx - 22 * a.m} y={ky + per * a.m - 4} width={44 * a.m} height={8} rx={3} fill={NAT.dempet} />
            <T x={14} y={ky + per * a.m + 5} size={15} weight={800} scale={scale}>
              {a.m + " m"}
            </T>
          </g>
        ))}
        {AVST.map((a, i) => (
          <T key={a.d} x={14} y={380 + i * 30} size={15} weight={700} scale={scale}>
            {a.m + " m: " + a.ruter + ", " + a.d}
          </T>
        ))}
        <T x={14} y={490} size={15} weight={700} scale={scale}>
          Dobbel avstand gir en firedel
        </T>
        <T x={14} y={514} size={15} weight={700} scale={scale}>
          av doseraten.
        </T>
      </g>
    );
  }
  const kx = 90;
  const ky = 200;
  const per = 180;
  return (
    <g>
      <Kilde x={kx} y={ky} scale={scale} />
      {[-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((k) => (
        <line key={k} x1={kx} y1={ky} x2={kx + per * 3.3} y2={r1(ky + k * 30 * 3.3)} stroke={KILDE} strokeWidth={1.4} opacity={0.6} />
      ))}
      {AVST.map((a) => {
        const x = kx + per * a.m;
        return (
          <g key={a.m}>
            <rect x={x - 4} y={ky - 30 * a.m} width={8} height={60 * a.m} rx={3} fill={NAT.dempet} />
            <T x={x} y={ky - 30 * a.m - 14} size={17} weight={800} anchor="middle" scale={scale}>
              {a.m + " m"}
            </T>
            <Ruter cx={x} y={318} n={a.m} side={18} />
            <T x={x} y={404} size={16} weight={700} anchor="middle" fill={NAT.dempet} scale={scale}>
              {a.ruter}
            </T>
            <T x={x} y={430} size={16} weight={800} anchor="middle" scale={scale}>
              {a.d}
            </T>
          </g>
        );
      })}
      <T x={40} y={486} size={17} weight={700} scale={scale}>
        Dobbel avstand gir en firedel av doseraten. Tredobbel avstand gir en niendedel.
      </T>
    </g>
  );
}

/* ---------- trinn 3: skjerming ---------- */
function Skjerming({ small, scale }: { small: boolean; scale: number }) {
  if (small)
    return (
      <g>
        <T x={14} y={34} size={16} weight={800} fill={NAT.beta} scale={scale}>
          Beta (β⁻)
        </T>
        <Kilde x={34} y={96} scale={scale} etikett={false} />
        <Sikksakk x1={52} x2={176} y={96} farge={NAT.beta} />
        <rect x={180} y={60} width={12} height={72} rx={3} fill={PLEKSI} opacity={0.9} />
        <T x={14} y={168} size={15} weight={700} scale={scale}>
          Stoppes av noen mm pleksiglass
        </T>
        <T x={14} y={236} size={16} weight={800} fill={KILDE} scale={scale}>
          Gamma (γ)
        </T>
        <Kilde x={34} y={310} scale={scale} etikett={false} />
        {[-30, -18, -6, 6, 18, 30].map((dy) => (
          <Pil key={dy} x1={52} y1={310 + dy} x2={170} y2={310 + dy} farge={KILDE} bredde={2.2} spiss={8} />
        ))}
        <rect x={176} y={262} width={56} height={96} rx={4} fill={BLY} stroke={NAT.kant} />
        {[-12, 12].map((dy) => (
          <Pil key={dy} x1={238} y1={310 + dy} x2={340} y2={310 + dy} farge={KILDE} bredde={2.2} spiss={8} opacity={0.6} />
        ))}
        <T x={14} y={396} size={15} weight={700} scale={scale}>
          Bly eller betong svekker
        </T>
        <T x={14} y={420} size={15} weight={700} scale={scale}>
          gammastrålingen gradvis, men
        </T>
        <T x={14} y={444} size={15} weight={700} scale={scale}>
          stopper den aldri helt.
        </T>
      </g>
    );
  return (
    <g>
      <T x={40} y={70} size={18} weight={800} fill={NAT.beta} scale={scale}>
        Beta (β⁻)
      </T>
      <Kilde x={120} y={140} scale={scale} etikett={false} />
      <Sikksakk x1={140} x2={392} y={140} farge={NAT.beta} />
      <rect x={398} y={96} width={14} height={88} rx={3} fill={PLEKSI} opacity={0.9} />
      <T x={440} y={146} size={17} weight={700} scale={scale}>
        Stoppes av noen mm pleksiglass
      </T>
      <T x={40} y={250} size={18} weight={800} fill={KILDE} scale={scale}>
        Gamma (γ)
      </T>
      <Kilde x={120} y={330} scale={scale} etikett={false} />
      {[-40, -24, -8, 8, 24, 40].map((dy) => (
        <Pil key={dy} x1={140} y1={330 + dy} x2={392} y2={330 + dy} farge={KILDE} bredde={2.4} spiss={9} />
      ))}
      <rect x={398} y={270} width={90} height={120} rx={5} fill={BLY} stroke={NAT.kant} />
      <T x={443} y={262} size={16} weight={700} anchor="middle" scale={scale}>
        Bly eller betong
      </T>
      {[-14, 14].map((dy) => (
        <Pil key={dy} x1={494} y1={330 + dy} x2={650} y2={330 + dy} farge={KILDE} bredde={2.4} spiss={9} opacity={0.6} />
      ))}
      <T x={40} y={446} size={17} weight={700} scale={scale}>
        Gammastrålingen svekkes gradvis, men stoppes aldri helt.
      </T>
    </g>
  );
}

/* ---------- trinn 4: radon ---------- */
function Radon({ small, scale }: { small: boolean; scale: number }) {
  const hus = small ? { x: 40, y: 70, w: 280, h: 160, grunn: 230 } : { x: 120, y: 120, w: 380, h: 220, grunn: 340 };
  const sprekk = hus.x + hus.w * 0.38;
  const px = hus.x + hus.w * 0.7;
  const tekst = small
    ? ["Radon pustes inn.", "Da hjelper ikke avstand", "og skjerming.", "Tiltak:", "tetting mot grunnen,", "radonsug og bedre", "ventilasjon."]
    : ["Radon pustes inn.", "Da hjelper ikke avstand", "og skjerming.", "", "Tiltak:", "tetting mot grunnen,", "radonsug og bedre", "ventilasjon."];
  return (
    <g>
      {/* grunnen */}
      <rect x={small ? 8 : 40} y={hus.grunn} width={small ? 344 : 540} height={small ? 70 : 110} fill={GRUNN} opacity={0.35} />
      {/* huset */}
      <path
        d={"M" + hus.x + " " + hus.y + " L" + (hus.x + hus.w / 2) + " " + (hus.y - (small ? 50 : 70)) + " L" + (hus.x + hus.w) + " " + hus.y + " Z"}
        fill={NAT.flate2}
        stroke={NAT.dempet}
        strokeWidth={2}
      />
      <rect x={hus.x} y={hus.y} width={hus.w} height={hus.h} fill="none" stroke={NAT.dempet} strokeWidth={3} />
      <line x1={hus.x} x2={sprekk - 6} y1={hus.grunn} y2={hus.grunn} stroke={NAT.tekst} strokeWidth={6} />
      <line x1={sprekk + 6} x2={hus.x + hus.w} y1={hus.grunn} y2={hus.grunn} stroke={NAT.tekst} strokeWidth={6} />
      {/* radon fra grunnen gjennom sprekken */}
      {[-26, 0, 26].map((dx, i) => (
        <path
          key={dx}
          d={"M" + (sprekk + dx) + " " + (hus.grunn + (small ? 56 : 90)) + " Q" + (sprekk + dx * 0.3) + " " + (hus.grunn + 20) + " " + sprekk + " " + (hus.grunn - 30 - i * 10)}
          fill="none"
          stroke={RADON}
          strokeWidth={2.4}
          strokeDasharray="6 5"
        />
      ))}
      {[[0.5, 0.45], [0.62, 0.3], [0.42, 0.28], [0.78, 0.5]].map(([fx, fy]) => (
        <circle key={fx + "-" + fy} cx={r1(hus.x + hus.w * fx)} cy={r1(hus.y + hus.h * fy)} r={5} fill={RADON} opacity={0.8} />
      ))}
      <Person x={px} y={hus.grunn - (small ? 40 : 46)} h={small ? 0.85 : 1} />
      <T x={sprekk - 40} y={hus.grunn + (small ? 34 : 50)} size={15} weight={800} anchor="end" fill={RADON} scale={scale}>
        radon
      </T>
      {tekst.map((l, i) =>
        l ? (
          <T
            key={l}
            x={small ? 14 : 600}
            y={(small ? 340 : 130) + i * (small ? 26 : 30)}
            size={small ? 15 : 17}
            weight={l === "Tiltak:" || i === 0 ? 800 : 600}
            fill={l === "Tiltak:" ? NAT.gronn : NAT.tekst}
            scale={scale}
          >
            {l}
          </T>
        ) : null,
      )}
    </g>
  );
}

export function NatStralevernFigur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  return (
    <NatStegFigur
      id="nat-stralevern"
      heading={heading}
      caption={caption}
      title={TITLE}
      faser={FASER}
      status={STATUS}
      bilder={BILDER}
      bred="0 0 960 520"
      smal="0 0 360 560"
      notes={["Tenkt eksempel, ikke i målestokk"]}
    >
      {({ small, scale, fase }) => {
        const f = Math.max(1, fase);
        return (
          <g>
            <rect x={small ? 4 : 8} y={small ? 4 : 8} width={small ? 352 : 944} height={small ? 552 : 504} rx={12} fill={NAT.flate} />
            {f === 1 ? <Tid small={small} scale={scale} /> : null}
            {f === 2 ? <Avstandtrinn small={small} scale={scale} /> : null}
            {f === 3 ? <Skjerming small={small} scale={scale} /> : null}
            {f === 4 ? <Radon small={small} scale={scale} /> : null}
          </g>
        );
      }}
    </NatStegFigur>
  );
}
