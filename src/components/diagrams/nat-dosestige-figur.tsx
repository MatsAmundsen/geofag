/**
 * Figur 7.8 (Naturfag, kapittel 7 Radioaktivitet): dosestige på logaritmisk skala fra 0,001 til 10 000 mSv.
 * Markører og soner er ordrett fra figurbestillingen (DSA, 2024a, 2024b, 2024c; strålevernforskriften, 2016).
 * Hvert trinn på aksen er ti ganger større enn det forrige. Etikettene spres så de ikke overlapper, med en leder
 * til riktig punkt på aksen.
 */
import { Linjer, NAT, NatFigur, T } from "./nat-kit";

const HEADING = "Figur 7.8 – Dosestige fra tannrøntgen til akutte skader";
const CAPTION =
  "Stråledoser spenner over mange tierpotenser. Hvert trinn på aksen er ti ganger større enn det forrige (DSA, 2024a, 2024b, 2024c; Strålevernforskriften, 2016).";
const TITLE =
  "Loddrett logaritmisk akse for effektiv dose fra 0,001 til 10 000 mSv, der hvert trinn er 10 ganger større. Markører fra bunnen: tannrøntgen, ett bilde, under 0,0015 mSv; røntgen av lunger, armer eller bein, under 0,1 mSv; grense for allmennheten fra planlagt strålebruk, 1 mSv per år; de fleste CT-undersøkelser, 1–10 mSv; gjennomsnittlig årsdose i Norge, 5,2 mSv; dosegrense for yrkeseksponerte, 20 mSv per år; kreftrisiko godt dokumentert fra ca. 100 mSv; akutte, dødelige skader kan oppstå fra ca. 2000 mSv. Under 100 mSv er sonen merket «Lave doser: en økning i kreftrisiko kan ikke påvises statistisk». Fra 2000 mSv er sonen merket «Akutte skader».";

type Merke = {
  v: number;
  v2?: number;
  tekst: string;
  smal: string[];
  farge: string;
  form: "prikk" | "grense" | "spenn";
};
const MERKER: Merke[] = [
  {
    v: 0.0015,
    tekst: "Tannrøntgen, ett bilde: under 0,0015 mSv",
    smal: ["Tannrøntgen, ett bilde:", "under 0,0015 mSv"],
    farge: NAT.teal,
    form: "prikk",
  },
  {
    v: 0.1,
    tekst: "Røntgen av lunger, armer eller bein: under 0,1 mSv",
    smal: ["Røntgen av lunger,", "armer eller bein:", "under 0,1 mSv"],
    farge: NAT.teal,
    form: "prikk",
  },
  {
    v: 1,
    tekst: "Grense for allmennheten fra planlagt strålebruk: 1 mSv per år",
    smal: ["Grense for allmennheten", "fra planlagt strålebruk:", "1 mSv per år"],
    farge: NAT.gul,
    form: "grense",
  },
  {
    v: 1,
    v2: 10,
    tekst: "De fleste CT-undersøkelser: 1–10 mSv",
    smal: ["De fleste", "CT-undersøkelser:", "1–10 mSv"],
    farge: NAT.elektron,
    form: "spenn",
  },
  {
    v: 5.2,
    tekst: "Gjennomsnittlig årsdose i Norge: 5,2 mSv",
    smal: ["Gjennomsnittlig årsdose", "i Norge: 5,2 mSv"],
    farge: "#c4a5f5",
    form: "prikk",
  },
  {
    v: 20,
    tekst: "Dosegrense for yrkeseksponerte: 20 mSv per år",
    smal: ["Dosegrense for", "yrkeseksponerte:", "20 mSv per år"],
    farge: NAT.gul,
    form: "grense",
  },
  {
    v: 100,
    tekst: "Kreftrisiko godt dokumentert fra ca. 100 mSv",
    smal: ["Kreftrisiko godt", "dokumentert fra", "ca. 100 mSv"],
    farge: "#fdba74",
    form: "prikk",
  },
  {
    v: 2000,
    tekst: "Akutte, dødelige skader kan oppstå fra ca. 2000 mSv",
    smal: ["Akutte, dødelige skader", "kan oppstå fra", "ca. 2000 mSv"],
    farge: NAT.rod,
    form: "prikk",
  },
];
const TIERE = [0.001, 0.01, 0.1, 1, 10, 100, 1000, 10000];
const tierTekst = (v: number) => (v >= 10000 ? "10 000" : String(v).replace(".", ","));
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Spres etiketter langs y: minst `h[i]` mellom nabo-etikettene, innenfor [min, maks]. Indeks 0 er nederst. */
function spre(mal: number[], h: number[], min: number, maks: number): number[] {
  const y = [...mal];
  for (let runde = 0; runde < 40; runde++) {
    let endret = false;
    for (let i = 1; i < y.length; i++) {
      // i ligger over i-1: y[i] <= y[i-1] - avstand
      const avst = (h[i] + h[i - 1]) / 2;
      if (y[i] > y[i - 1] - avst) {
        const over = y[i] - (y[i - 1] - avst);
        y[i] -= over / 2;
        y[i - 1] += over / 2;
        endret = true;
      }
    }
    for (let i = 0; i < y.length; i++) {
      const lo = min + h[i] / 2;
      const hi = maks - h[i] / 2;
      if (y[i] < lo) {
        y[i] = lo;
        endret = true;
      }
      if (y[i] > hi) {
        y[i] = hi;
        endret = true;
      }
    }
    if (!endret) break;
  }
  return y;
}

export function NatDosestigeFigur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  return (
    <NatFigur
      id="nat-dosestige"
      heading={heading}
      caption={caption}
      title={TITLE}
      bred="0 0 960 660"
      smal="0 0 360 760"
    >
      {({ small, scale }) => {
        const L = small
          ? {
              ax: 146,
              base: 652,
              per: 84,
              lx: 176,
              lh: 19,
              fs: 15,
              zx: 10,
              zfs: 14,
              w: 360,
              h: 760,
            }
          : {
              ax: 236,
              base: 596,
              per: 78,
              lx: 300,
              lh: 22,
              fs: 16.5,
              zx: 30,
              zfs: 15.5,
              w: 960,
              h: 660,
            };
        const y = (v: number) => L.base - (Math.log10(v) + 3) * L.per;
        const topp = y(10000);
        const anker = MERKER.map((m) => (m.v2 ? y(Math.sqrt(m.v * m.v2)) : y(m.v)));
        const hoyde = MERKER.map((m) => (small ? m.smal.length * L.lh + 12 : L.lh + 10));
        const ly = spre(anker, hoyde, topp - 30, L.base + 20);
        const lav = y(100);
        const hoy = y(2000);
        return (
          <>
            <rect x={4} y={4} width={L.w - 8} height={L.h - 8} rx={12} fill={NAT.flate} />
            {/* soner */}
            <rect
              x={12}
              y={r1(lav)}
              width={L.w - 24}
              height={r1(L.base + 14 - lav)}
              rx={8}
              fill="#22c55e"
              opacity={0.1}
            />
            <line
              x1={12}
              x2={L.ax - (small ? 62 : 74)}
              y1={r1(lav)}
              y2={r1(lav)}
              stroke="#86efac"
              strokeOpacity={0.5}
              strokeWidth={1.5}
              strokeDasharray="6 5"
            />
            <rect
              x={12}
              y={r1(topp - 14)}
              width={L.w - 24}
              height={r1(hoy - topp + 14)}
              rx={8}
              fill="#ef4444"
              opacity={0.16}
            />
            <line
              x1={12}
              x2={L.ax - (small ? 62 : 74)}
              y1={r1(hoy)}
              y2={r1(hoy)}
              stroke={NAT.rod}
              strokeOpacity={0.6}
              strokeWidth={1.5}
              strokeDasharray="6 5"
            />
            {small ? (
              <>
                <Linjer
                  x={L.zx}
                  y={r1(y(0.02)) - 40}
                  lh={18}
                  linjer={[
                    "Lave doser:",
                    "en økning i",
                    "kreftrisiko",
                    "kan ikke",
                    "påvises",
                    "statistisk",
                  ]}
                  size={L.zfs}
                  weight={700}
                  fill={NAT.gronn}
                  scale={scale}
                />
                <Linjer
                  x={L.zx}
                  y={r1((topp + hoy) / 2) - 4}
                  lh={18}
                  linjer={["Akutte", "skader"]}
                  size={L.zfs}
                  weight={800}
                  fill="#fca5a5"
                  scale={scale}
                />
              </>
            ) : (
              <>
                <Linjer
                  x={L.zx}
                  y={r1(y(0.03)) - 44}
                  lh={21}
                  linjer={[
                    "Lave doser:",
                    "en økning i kreftrisiko",
                    "kan ikke påvises",
                    "statistisk",
                  ]}
                  size={L.zfs}
                  weight={700}
                  fill={NAT.gronn}
                  scale={scale}
                />
                <T
                  x={L.zx}
                  y={r1((topp + hoy) / 2 + 6)}
                  size={L.zfs + 1}
                  weight={800}
                  fill="#fca5a5"
                  scale={scale}
                >
                  Akutte skader
                </T>
              </>
            )}
            {/* aksen */}
            <line
              x1={L.ax}
              x2={L.ax}
              y1={r1(L.base + 8)}
              y2={r1(topp - 8)}
              stroke={NAT.dempet}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {TIERE.map((v) => (
              <g key={v}>
                <line
                  x1={L.ax - 8}
                  x2={L.ax}
                  y1={r1(y(v))}
                  y2={r1(y(v))}
                  stroke={NAT.dempet}
                  strokeWidth={2}
                />
                <T
                  x={L.ax - 12}
                  y={r1(y(v) + 5)}
                  size={small ? 14 : 15}
                  weight={700}
                  anchor="end"
                  fill={NAT.dempet}
                  scale={scale}
                >
                  {tierTekst(v)}
                </T>
              </g>
            ))}
            {/* markører med etikett til høyre */}
            {MERKER.map((m, i) => {
              const a = anker[i];
              const l = ly[i];
              const x0 = m.form === "spenn" ? L.ax + 22 : L.ax + 4;
              const tekstY = small ? l - (m.smal.length * L.lh) / 2 + L.fs * 0.75 : l + L.fs * 0.35;
              return (
                <g key={m.tekst}>
                  {m.form === "spenn" ? (
                    <path
                      d={`M${L.ax + 8} ${r1(y(m.v))} H${L.ax + 18} V${r1(y(m.v2 ?? m.v))} H${L.ax + 8}`}
                      fill="none"
                      stroke={m.farge}
                      strokeWidth={3}
                      strokeLinejoin="round"
                    />
                  ) : m.form === "grense" ? (
                    <line
                      x1={L.ax - 9}
                      x2={L.ax + 9}
                      y1={r1(a)}
                      y2={r1(a)}
                      stroke={m.farge}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                  ) : (
                    <circle
                      cx={L.ax}
                      cy={r1(a)}
                      r={6}
                      fill={m.farge}
                      stroke={NAT.halo}
                      strokeWidth={2}
                    />
                  )}
                  <path
                    d={`M${x0 + 6} ${r1(a)} C${x0 + 18} ${r1(a)} ${L.lx - 22} ${r1(l)} ${L.lx - 8} ${r1(l)}`}
                    fill="none"
                    stroke={m.farge}
                    strokeWidth={1.6}
                    opacity={0.8}
                  />
                  {small ? (
                    <Linjer
                      x={L.lx}
                      y={r1(tekstY)}
                      lh={L.lh}
                      linjer={m.smal}
                      size={L.fs}
                      weight={700}
                      fill={m.farge}
                      scale={scale}
                    />
                  ) : (
                    <T
                      x={L.lx}
                      y={r1(tekstY)}
                      size={L.fs}
                      weight={700}
                      fill={m.farge}
                      scale={scale}
                    >
                      {m.tekst}
                    </T>
                  )}
                </g>
              );
            })}
            {small ? (
              <Linjer
                x={16}
                y={L.base + 58}
                lh={19}
                linjer={[
                  "Effektiv dose (mSv), logaritmisk skala",
                  "– hvert trinn er 10 ganger større",
                ]}
                size={15}
                weight={700}
                fill={NAT.dempet}
                scale={scale}
              />
            ) : (
              <T
                x={480}
                y={L.base + 50}
                size={16}
                weight={700}
                anchor="middle"
                fill={NAT.dempet}
                scale={scale}
              >
                Effektiv dose (mSv), logaritmisk skala – hvert trinn er 10 ganger større
              </T>
            )}
          </>
        );
      }}
    </NatFigur>
  );
}
