/**
 * Figur 7.8 (Naturfag, kapittel 7 Radioaktivitet): hvor kommer stråledosen fra?
 * Gjennomsnittlig effektiv dose per person i Norge, ca. 5,2 mSv per år, fordelt på kilder (Komperød mfl., 2015).
 * Tallene er ordrett fra figurbestillingen og tabellen i teksten. Søylen er i målestokk (mSv), største kilde først.
 * «Andre stoffer i luft og forurensning» er under 0,01 mSv og tegnes som en hårstrek.
 */
import { Linjer, NAT, NatFigur, T } from "./nat-kit";

const HEADING = "Figur 7.8 – Hvor kommer stråledosen fra?";
const CAPTION =
  "Gjennomsnittlig effektiv dose per person i Norge er ca. 5,2 mSv per år. Nesten halvparten kommer fra radon i inneluft (Komperød mfl., 2015; Statens strålevern, 2015).";
const MERKNAD = "Gjennomsnitt. Radondosen varierer svært mye fra bolig til bolig.";
const TITLE =
  "Stablet søyle for gjennomsnittlig effektiv dose per person i Norge, sum ca. 5,2 mSv per år, største kilde først: radon i inneluft 2,5 mSv (ca. 48 prosent), medisinske undersøkelser 1,1 mSv, mat og drikke 0,53 mSv, gammastråling fra bakken og bygninger 0,47 mSv, kosmisk stråling inkludert flyreiser 0,35 mSv, thoron (radon-220) i inneluft 0,22 mSv og andre stoffer i luft og forurensning under 0,01 mSv. Hver kilde har et eget symbol: hus med kjeller, sykehus, eple, fjell med hus, fly, hus og fabrikkpipe.";

type Ikon = "radon" | "medisin" | "mat" | "bakke" | "fly" | "thoron" | "andre";
type Kilde = {
  navn: string;
  smal: string[];
  verdi: number;
  tekst: string;
  farge: string;
  ikon: Ikon;
};

const KILDER: Kilde[] = [
  {
    navn: "Radon i inneluft",
    smal: ["Radon i inneluft"],
    verdi: 2.5,
    tekst: "2,5 mSv",
    farge: "#c4a5f5",
    ikon: "radon",
  },
  {
    navn: "Medisinske undersøkelser",
    smal: ["Medisinske undersøkelser"],
    verdi: 1.1,
    tekst: "1,1 mSv",
    farge: "#7dd3fc",
    ikon: "medisin",
  },
  {
    navn: "Mat og drikke",
    smal: ["Mat og drikke"],
    verdi: 0.53,
    tekst: "0,53 mSv",
    farge: "#86efac",
    ikon: "mat",
  },
  {
    navn: "Gammastråling fra bakken og bygninger",
    smal: ["Gammastråling fra bakken", "og bygninger"],
    verdi: 0.47,
    tekst: "0,47 mSv",
    farge: "#fdba74",
    ikon: "bakke",
  },
  {
    navn: "Kosmisk stråling, inkludert flyreiser",
    smal: ["Kosmisk stråling,", "inkludert flyreiser"],
    verdi: 0.35,
    tekst: "0,35 mSv",
    farge: "#fde68a",
    ikon: "fly",
  },
  {
    navn: "Thoron (radon-220) i inneluft",
    smal: ["Thoron (radon-220)", "i inneluft"],
    verdi: 0.22,
    tekst: "0,22 mSv",
    farge: "#f0abfc",
    ikon: "thoron",
  },
  {
    navn: "Andre stoffer i luft og forurensning",
    smal: ["Andre stoffer i luft", "og forurensning"],
    verdi: 0.005,
    tekst: "under 0,01 mSv",
    farge: "#cbd5e1",
    ikon: "andre",
  },
];
const SUM = KILDER.reduce((s, k) => s + k.verdi, 0);
const r1 = (v: number) => Math.round(v * 10) / 10;

/** Symbol for kilden, tegnet i en boks på 24 × 24 med øvre venstre hjørne i (x, y). */
function Symbol({
  ikon,
  x,
  y,
  farge,
  s = 1,
}: {
  ikon: Ikon;
  x: number;
  y: number;
  farge: string;
  s?: number;
}) {
  const strek = {
    stroke: farge,
    strokeWidth: 2,
    fill: "none",
    strokeLinejoin: "round" as const,
    strokeLinecap: "round" as const,
  };
  let innhold;
  switch (ikon) {
    case "radon":
    case "thoron":
      innhold = (
        <>
          <path d="M3 12 L12 4 L21 12 M5 11 V19 H19 V11" {...strek} />
          <rect x="3" y="19" width="18" height="4" fill={farge} opacity="0.35" />
          {ikon === "radon" ? (
            <>
              <circle cx="9" cy="21" r="1.3" fill={farge} />
              <circle cx="12" cy="16" r="1.3" fill={farge} />
              <circle cx="15" cy="13" r="1.3" fill={farge} />
            </>
          ) : (
            <>
              <circle cx="10" cy="15" r="1.3" fill={farge} />
              <circle cx="14" cy="15" r="1.3" fill={farge} />
            </>
          )}
        </>
      );
      break;
    case "medisin":
      innhold = (
        <>
          <rect x="3" y="6" width="18" height="16" rx="1.5" {...strek} />
          <path d="M12 9 V17 M8 13 H16" stroke={farge} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M9 6 V3 H15 V6" {...strek} />
        </>
      );
      break;
    case "mat":
      innhold = (
        <>
          <path
            d="M12 8 C8 5 3 7 4 13 C5 19 9 23 12 21 C15 23 19 19 20 13 C21 7 16 5 12 8 Z"
            {...strek}
          />
          <path d="M12 8 C12 5 13 3 15 2" {...strek} />
          <path d="M13 5 C15 3 18 3 19 4 C17 6 15 6 13 5 Z" fill={farge} opacity="0.7" />
        </>
      );
      break;
    case "bakke":
      innhold = (
        <>
          <path d="M1 21 L8 9 L12 14 L16 7 L23 21 Z" {...strek} />
          <path d="M6 21 L8 17 L10 21" {...strek} />
          <path d="M14 21 V17 H19 V21" {...strek} />
        </>
      );
      break;
    case "fly":
      innhold = (
        <path
          d="M12 2 C13 2 13.5 3 13.5 5 V10 L22 15 V17 L13.5 14.5 V19 L16 21 V22.5 L12 21.5 L8 22.5 V21 L10.5 19 V14.5 L2 17 V15 L10.5 10 V5 C10.5 3 11 2 12 2 Z"
          fill={farge}
          opacity="0.9"
        />
      );
      break;
    default:
      innhold = (
        <>
          <path d="M3 22 V12 L9 15 V12 L15 15 V5 H19 V22 Z" {...strek} />
          <circle cx="17" cy="3" r="1.4" fill={farge} />
          <circle cx="20" cy="1.5" r="1.1" fill={farge} />
        </>
      );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} aria-hidden="true">
      {innhold}
    </g>
  );
}

export function NatStraledoseFigur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  return (
    <NatFigur
      id="nat-straledose"
      heading={heading}
      caption={caption}
      title={TITLE}
      bred="0 0 960 470"
      smal="0 0 360 700"
      remark={MERKNAD}
    >
      {({ small, scale }) => {
        if (small) {
          // loddrett søyle til venstre, kildene i en liste til høyre med ledere
          const top = 74;
          const per = 100;
          const bx = 40;
          const bw = 64;
          let acc = top;
          const seg = KILDER.map((k) => {
            const h = k.verdi * per;
            const y = acc;
            acc += h;
            return { ...k, y, h, mid: y + h / 2 };
          });
          // listeplasser: minst 74 enheter mellom, så nær midten av segmentet som mulig
          const gap = 76;
          const ly: number[] = [];
          seg.forEach((s, i) => (ly[i] = Math.max(s.mid, i ? ly[i - 1] + gap : top + 18)));
          const slutt = 660;
          for (let i = seg.length - 1; i >= 0; i--)
            ly[i] = Math.min(ly[i], i === seg.length - 1 ? slutt - 30 : ly[i + 1] - gap);
          return (
            <>
              <rect x={4} y={4} width={352} height={692} rx={12} fill={NAT.flate} />
              <T x={14} y={36} size={18} weight={800} scale={scale}>
                Sum ca. 5,2 mSv per år
              </T>
              <T
                x={bx - 9}
                y={top - 16}
                size={13}
                weight={700}
                anchor="end"
                fill={NAT.dempet}
                scale={scale}
              >
                mSv
              </T>
              {/* skala */}
              {[0, 1, 2, 3, 4, 5].map((v) => (
                <g key={v}>
                  <line
                    x1={bx - 6}
                    x2={bx}
                    y1={top + v * per}
                    y2={top + v * per}
                    stroke={NAT.dempet}
                    strokeWidth={1.5}
                  />
                  <T
                    x={bx - 9}
                    y={top + v * per + 5}
                    size={13}
                    weight={600}
                    anchor="end"
                    fill={NAT.dempet}
                    scale={scale}
                  >
                    {v}
                  </T>
                </g>
              ))}
              {seg.map((s) => (
                <rect
                  key={s.navn}
                  x={bx}
                  y={r1(s.y)}
                  width={bw}
                  height={Math.max(1.5, r1(s.h))}
                  fill={s.farge}
                  stroke={NAT.flate}
                  strokeWidth={s.h > 4 ? 1.5 : 0}
                />
              ))}
              <T
                x={bx + bw / 2}
                y={top + 2.5 * per * 0.5 - 4}
                size={14}
                weight={800}
                anchor="middle"
                fill="#1e1035"
                halo="#c4a5f5"
                scale={scale}
              >
                ca. 48
              </T>
              <T
                x={bx + bw / 2}
                y={top + 2.5 * per * 0.5 + 14}
                size={14}
                weight={800}
                anchor="middle"
                fill="#1e1035"
                halo="#c4a5f5"
                scale={scale}
              >
                prosent
              </T>
              {seg.map((s, i) => (
                <g key={`l-${s.navn}`}>
                  <path
                    d={`M${bx + bw + 2} ${r1(s.mid)} C${bx + bw + 20} ${r1(s.mid)} ${bx + bw + 18} ${r1(ly[i] - 6)} ${bx + bw + 34} ${r1(ly[i] - 6)}`}
                    fill="none"
                    stroke={s.farge}
                    strokeWidth={1.6}
                    opacity={0.85}
                  />
                  <Symbol ikon={s.ikon} x={bx + bw + 38} y={ly[i] - 18} farge={s.farge} />
                  <Linjer
                    x={bx + bw + 72}
                    y={ly[i] - 2}
                    lh={19}
                    linjer={s.smal}
                    size={15}
                    weight={700}
                    scale={scale}
                  />
                  <T
                    x={bx + bw + 72}
                    y={ly[i] - 2 + s.smal.length * 19}
                    size={15}
                    weight={800}
                    fill={s.farge}
                    scale={scale}
                  >
                    {s.tekst}
                  </T>
                </g>
              ))}
            </>
          );
        }
        const x0 = 40;
        const per = 880 / 5.2;
        const y0 = 118;
        const h = 64;
        let acc = x0;
        const seg = KILDER.map((k) => {
          const w = k.verdi * per;
          const x = acc;
          acc += w;
          return { ...k, x, w, mid: x + w / 2 };
        });
        // symbolene over søylen: spres så de ikke overlapper
        const sx: number[] = [];
        seg.forEach((s, i) => (sx[i] = Math.max(s.mid, i ? sx[i - 1] + 42 : 0)));
        for (let i = seg.length - 1; i >= 0; i--)
          sx[i] = Math.min(sx[i], i === seg.length - 1 ? 922 : sx[i + 1] - 42);
        return (
          <>
            <rect x={12} y={12} width={936} height={446} rx={14} fill={NAT.flate} />
            <T x={x0} y={48} size={20} weight={800} scale={scale}>
              Sum ca. 5,2 mSv per år
            </T>
            <T x={920} y={48} size={16} weight={600} anchor="end" fill={NAT.dempet} scale={scale}>
              Gjennomsnittlig effektiv dose per person i Norge
            </T>
            {seg.map((s, i) => (
              <g key={`s-${s.navn}`}>
                <Symbol ikon={s.ikon} x={r1(sx[i] - 15)} y={64} farge={s.farge} s={1.25} />
                {Math.abs(sx[i] - s.mid) > 2 ? (
                  <path
                    d={`M${r1(sx[i])} 96 L${r1(s.mid)} ${y0 - 2}`}
                    stroke={s.farge}
                    strokeWidth={1.5}
                    fill="none"
                  />
                ) : (
                  <line
                    x1={r1(s.mid)}
                    x2={r1(s.mid)}
                    y1={96}
                    y2={y0 - 2}
                    stroke={s.farge}
                    strokeWidth={1.5}
                  />
                )}
              </g>
            ))}
            {seg.map((s) => (
              <rect
                key={s.navn}
                x={r1(s.x)}
                y={y0}
                width={Math.max(1.5, r1(s.w))}
                height={h}
                fill={s.farge}
                stroke={NAT.flate}
                strokeWidth={s.w > 4 ? 2 : 0}
              />
            ))}
            <T
              x={r1(seg[0].mid)}
              y={y0 + h / 2 + 7}
              size={19}
              weight={800}
              anchor="middle"
              fill="#1e1035"
              halo="#c4a5f5"
              scale={scale}
            >
              ca. 48 prosent
            </T>
            {/* skala i mSv */}
            <line
              x1={x0}
              x2={x0 + SUM * per}
              y1={y0 + h + 8}
              y2={y0 + h + 8}
              stroke={NAT.dempet}
              strokeWidth={1.5}
            />
            {[0, 1, 2, 3, 4, 5].map((v) => (
              <g key={v}>
                <line
                  x1={r1(x0 + v * per)}
                  x2={r1(x0 + v * per)}
                  y1={y0 + h + 8}
                  y2={y0 + h + 15}
                  stroke={NAT.dempet}
                  strokeWidth={1.5}
                />
                <T
                  x={r1(x0 + v * per)}
                  y={y0 + h + 34}
                  size={15}
                  weight={600}
                  anchor="middle"
                  fill={NAT.dempet}
                  scale={scale}
                >
                  {v}
                </T>
              </g>
            ))}
            <T
              x={r1(x0 + 5.2 * per)}
              y={y0 + h + 34}
              size={15}
              weight={700}
              anchor="middle"
              fill={NAT.dempet}
              scale={scale}
            >
              mSv
            </T>
            {/* liste i to kolonner */}
            {seg.map((s, i) => {
              const kol = i < 4 ? 0 : 1;
              const rad = i < 4 ? i : i - 4;
              const lx = kol ? 500 : 24;
              const ly = 286 + rad * 42;
              return (
                <g key={`n-${s.navn}`}>
                  <rect x={lx} y={ly - 16} width={10} height={22} rx={2} fill={s.farge} />
                  <Symbol ikon={s.ikon} x={lx + 18} y={ly - 17} farge={s.farge} />
                  <T x={lx + 52} y={ly} size={15.5} weight={600} scale={scale}>
                    {s.navn}
                  </T>
                  <T
                    x={kol ? 936 : 476}
                    y={ly}
                    size={15.5}
                    weight={800}
                    anchor="end"
                    fill={s.farge}
                    scale={scale}
                  >
                    {s.tekst}
                  </T>
                </g>
              );
            })}
          </>
        );
      }}
    </NatFigur>
  );
}
