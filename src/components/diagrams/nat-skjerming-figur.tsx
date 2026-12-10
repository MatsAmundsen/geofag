/**
 * Figur 7.2 (Naturfag, kapittel 7 Radioaktivitet): alfa, beta og gamma – rekkevidde og skjerming.
 * Etikettene er ordrett fra figurbestillingen. Der en etikett ikke får plass på én linje, er den delt ved « · » eller « – ».
 * Tegningen er skjematisk: tykkelsene og avstandene er ikke i målestokk.
 */
import { useId } from "react";
import { KuleGradient, Kjerne, Linjer, NAT, NatFigur, T, type NatCtx } from "./nat-kit";

const HEADING = "Figur 7.2 – Alfa, beta og gamma: rekkevidde og skjerming";
const CAPTION =
  "Alfastråling stoppes av et papirark, betastråling av noen millimeter aluminium, mens gammastråling bare svekkes gradvis av tykke lag med bly eller betong (DSA, 2023b; NRC, 2020).";
const TITLE =
  "Tre rader med stråling fra en kilde merket «Kilde» til venstre mot tre sperrer til høyre: papir, aluminium på noen millimeter, og bly eller betong. Alfastråling, en heliumkjerne med 2 protoner og 2 nøytroner og ladning +2, stoppes av papiret og ytterste hudlag og når noen centimeter i luft. Betastråling, et elektron fra kjernen med ladning −1, går gjennom papiret, men stoppes av noen millimeter aluminium og når noen centimeter til et par meter i luft. Gammastråling, et foton med høy energi uten ladning og masse, går gjennom papir og aluminium og svekkes gradvis av tykt bly, betong eller vann, men stoppes aldri helt. Gammabølgen blir lavere og blekere inne i blyet og fortsetter svakt bak det.";

type Rad = {
  id: "a" | "b" | "g";
  farge: string;
  tittel: string[];
  tittelSmal: string[];
  stopp: string[];
  stoppSmal: string[];
};
const RADER: Rad[] = [
  {
    id: "a",
    farge: NAT.alfa,
    tittel: ["Alfa (α): heliumkjerne, 2 p + 2 n · ladning +2"],
    tittelSmal: ["Alfa (α): heliumkjerne, 2 p + 2 n", "ladning +2"],
    stopp: ["stoppes av papir og ytterste hudlag", "når noen cm i luft"],
    stoppSmal: ["stoppes av papir og ytterste hudlag", "når noen cm i luft"],
  },
  {
    id: "b",
    farge: NAT.beta,
    tittel: ["Beta (β⁻): elektron fra kjernen · ladning −1"],
    tittelSmal: ["Beta (β⁻): elektron fra kjernen", "ladning −1"],
    stopp: ["stoppes av noen mm aluminium", "noen cm til et par meter i luft"],
    stoppSmal: ["stoppes av noen mm aluminium", "noen cm til et par meter i luft"],
  },
  {
    id: "g",
    farge: NAT.gamma,
    tittel: ["Gamma (γ): foton med høy energi", "ingen ladning, ingen masse"],
    tittelSmal: ["Gamma (γ): foton med høy energi", "ingen ladning, ingen masse"],
    stopp: ["svekkes av tykt bly, betong eller vann", "– stoppes aldri helt"],
    stoppSmal: ["svekkes av tykt bly, betong eller vann", "– stoppes aldri helt"],
  },
];

type Geo = {
  kildeX: number;
  papir: number;
  al: [number, number];
  bly: [number, number];
  slutt: number;
};

export function NatSkjermingFigur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const ids = {
    p: `${uid}-p`,
    n: `${uid}-n`,
    al: `${uid}-al`,
    bly: `${uid}-bly`,
    papir: `${uid}-papir`,
    kilde: `${uid}-kilde`,
    alfaSpor: `${uid}-as`,
    gSvak: `${uid}-gs`,
  };
  return (
    <NatFigur
      id="nat-skjerming"
      heading={heading}
      caption={caption}
      title={TITLE}
      bred="0 0 960 520"
      smal="0 0 360 690"
    >
      {(ctx) => (
        <>
          <defs>
            <KuleGradient id={ids.p} lys={NAT.protonLys} farge={NAT.proton} mork={NAT.protonMork} />
            <KuleGradient
              id={ids.n}
              lys={NAT.noytronLys}
              farge={NAT.noytron}
              mork={NAT.noytronMork}
            />
            <linearGradient id={ids.al} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#7d8a96" />
              <stop offset="0.35" stopColor="#e6edf3" />
              <stop offset="0.6" stopColor="#aab6c1" />
              <stop offset="1" stopColor="#6b7783" />
            </linearGradient>
            <linearGradient id={ids.bly} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#4a525b" />
              <stop offset="0.25" stopColor="#5d6670" />
              <stop offset="1" stopColor="#3a4048" />
            </linearGradient>
            <linearGradient id={ids.papir} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#d9cfb8" />
              <stop offset="0.5" stopColor="#f6f0e1" />
              <stop offset="1" stopColor="#cfc4aa" />
            </linearGradient>
            <radialGradient id={ids.kilde} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff7d6" />
              <stop offset="0.35" stopColor="#fde047" />
              <stop offset="1" stopColor="#fde047" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={ids.alfaSpor} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor={NAT.alfa} stopOpacity="0.15" />
              <stop offset="1" stopColor={NAT.alfa} stopOpacity="0.9" />
            </linearGradient>
          </defs>
          {ctx.small ? <Smal ctx={ctx} ids={ids} /> : <Bred ctx={ctx} ids={ids} />}
        </>
      )}
    </NatFigur>
  );
}

type Ids = Record<"p" | "n" | "al" | "bly" | "papir" | "kilde" | "alfaSpor" | "gSvak", string>;

function Bred({ ctx, ids }: { ctx: NatCtx; ids: Ids }) {
  const { scale } = ctx;
  const g: Geo = { kildeX: 430, papir: 604, al: [722, 738], bly: [830, 906], slutt: 944 };
  const radY = [148, 300, 452];
  return (
    <>
      <rect x={12} y={12} width={936} height={496} rx={14} fill={NAT.flate} />
      {/* sperrene, over hele høyden */}
      <Sperrer g={g} y0={78} y1={500} ids={ids} />
      <T x={g.papir} y={52} size={17} weight={700} anchor="middle" scale={scale}>
        Papir
      </T>
      <T x={(g.al[0] + g.al[1]) / 2} y={52} size={17} weight={700} anchor="middle" scale={scale}>
        Aluminium, noen mm
      </T>
      <T
        x={(g.bly[0] + g.bly[1]) / 2 + 8}
        y={52}
        size={17}
        weight={700}
        anchor="middle"
        scale={scale}
      >
        Bly eller betong
      </T>
      <T x={g.kildeX} y={52} size={17} weight={700} anchor="middle" scale={scale}>
        Kilde
      </T>
      {/* kilden */}
      <Kilde x={g.kildeX} y0={96} y1={492} ids={ids} />
      {RADER.map((r, i) => {
        const y = radY[i];
        const linjer = r.tittel.length;
        return (
          <g key={r.id}>
            <Linjer
              x={28}
              y={y - 34}
              lh={24}
              linjer={r.tittel}
              size={17}
              weight={800}
              fill={r.farge}
              scale={scale}
            />
            <Linjer
              x={28}
              y={y - 34 + linjer * 24 + 4}
              lh={22}
              linjer={r.stopp}
              size={16}
              weight={600}
              fill={NAT.dempet}
              scale={scale}
            />
            <Straale rad={r} y={y - 10} g={g} ids={ids} k={1.25} />
          </g>
        );
      })}
    </>
  );
}

function Smal({ ctx, ids }: { ctx: NatCtx; ids: Ids }) {
  const { scale } = ctx;
  const g: Geo = { kildeX: 26, papir: 152, al: [216, 228], bly: [278, 330], slutt: 356 };
  return (
    <>
      <T x={g.kildeX} y={30} size={15} weight={700} anchor="middle" scale={scale}>
        Kilde
      </T>
      <T x={g.papir} y={30} size={15} weight={700} anchor="middle" scale={scale}>
        Papir
      </T>
      <Linjer
        x={(g.al[0] + g.al[1]) / 2}
        y={22}
        lh={19}
        linjer={["Aluminium,", "noen mm"]}
        size={15}
        weight={700}
        anchor="middle"
        scale={scale}
      />
      <Linjer
        x={(g.bly[0] + g.bly[1]) / 2}
        y={22}
        lh={19}
        linjer={["Bly eller", "betong"]}
        size={15}
        weight={700}
        anchor="middle"
        scale={scale}
      />
      {RADER.map((r, i) => {
        const y0 = 56 + i * 210;
        const bandY = y0 + 58;
        return (
          <g key={r.id}>
            <rect x={4} y={y0} width={352} height={200} rx={12} fill={NAT.flate} />
            <Linjer
              x={14}
              y={y0 + 24}
              lh={20}
              linjer={r.tittelSmal}
              size={16}
              weight={800}
              fill={r.farge}
              scale={scale}
            />
            <Sperrer g={g} y0={bandY} y1={bandY + 76} ids={ids} />
            <Kilde x={g.kildeX} y0={bandY + 8} y1={bandY + 68} ids={ids} />
            <Straale rad={r} y={bandY + 38} g={g} ids={ids} k={0.62} />
            <Linjer
              x={14}
              y={bandY + 104}
              lh={20}
              linjer={r.stoppSmal}
              size={15}
              weight={600}
              fill={NAT.dempet}
              scale={scale}
            />
          </g>
        );
      })}
    </>
  );
}

/** Kilden: en liten beholder med lysende prøve. */
function Kilde({ x, y0, y1, ids }: { x: number; y0: number; y1: number; ids: Ids }) {
  const h = y1 - y0;
  return (
    <g>
      <rect
        x={x - 14}
        y={y0}
        width={28}
        height={h}
        rx={10}
        fill="#263540"
        stroke="#4b5f6d"
        strokeWidth={2}
      />
      <rect x={x - 6} y={y0 + 6} width={12} height={h - 12} rx={6} fill="#fde047" opacity={0.85} />
      <ellipse
        cx={x}
        cy={(y0 + y1) / 2}
        rx={30}
        ry={h / 2 + 10}
        fill={`url(#${ids.kilde})`}
        opacity={0.35}
      />
    </g>
  );
}

/** Papirark, aluminiumsplate og blokk av bly eller betong, med litt dybde (toppflate). */
function Sperrer({ g, y0, y1, ids }: { g: Geo; y0: number; y1: number; ids: Ids }) {
  const d = 8;
  const flekker = Array.from({ length: Math.round((y1 - y0) / 7) }, (_, i) => {
    const a = (i * 97) % 61;
    const b = (i * 53) % 89;
    return {
      x: g.bly[0] + 4 + (a / 61) * (g.bly[1] - g.bly[0] - 8),
      y: y0 + 4 + ((i * 7) % (y1 - y0 - 8)),
      r: 0.8 + (b % 3) * 0.5,
    };
  });
  return (
    <g data-nocheck="">
      {/* papir: tynt ark */}
      <polygon
        points={`${g.papir - 3},${y0 + d} ${g.papir - 3 + d},${y0} ${g.papir + 3 + d},${y0} ${g.papir + 3},${y0 + d}`}
        fill="#fbf7ec"
      />
      <rect x={g.papir - 3} y={y0 + d} width={6} height={y1 - y0 - d} fill={`url(#${ids.papir})`} />
      {/* aluminium */}
      <polygon
        points={`${g.al[0]},${y0 + d} ${g.al[0] + d},${y0} ${g.al[1] + d},${y0} ${g.al[1]},${y0 + d}`}
        fill="#f1f5f9"
      />
      <polygon
        points={`${g.al[1]},${y0 + d} ${g.al[1] + d},${y0} ${g.al[1] + d},${y1 - d} ${g.al[1]},${y1}`}
        fill="#5b6672"
      />
      <rect
        x={g.al[0]}
        y={y0 + d}
        width={g.al[1] - g.al[0]}
        height={y1 - y0 - d}
        fill={`url(#${ids.al})`}
      />
      {/* bly eller betong */}
      <polygon
        points={`${g.bly[0]},${y0 + d} ${g.bly[0] + d},${y0} ${g.bly[1] + d},${y0} ${g.bly[1]},${y0 + d}`}
        fill="#7b858f"
      />
      <polygon
        points={`${g.bly[1]},${y0 + d} ${g.bly[1] + d},${y0} ${g.bly[1] + d},${y1 - d} ${g.bly[1]},${y1}`}
        fill="#2b3036"
      />
      <rect
        x={g.bly[0]}
        y={y0 + d}
        width={g.bly[1] - g.bly[0]}
        height={y1 - y0 - d}
        fill={`url(#${ids.bly})`}
      />
      {flekker.map((f, i) => (
        <circle
          key={i}
          cx={Math.round(f.x * 10) / 10}
          cy={Math.round(f.y * 10) / 10}
          r={f.r}
          fill={i % 3 ? "#6c757f" : "#2f353c"}
        />
      ))}
    </g>
  );
}

/** Strålen i én rad. `k` skalerer partiklene (smal utforming). */
function Straale({ rad, y, g, ids, k }: { rad: Rad; y: number; g: Geo; ids: Ids; k: number }) {
  const start = g.kildeX + 20;
  const r1 = (v: number) => Math.round(v * 10) / 10;
  if (rad.id === "a") {
    const stopp = g.papir - 4;
    return (
      <g data-nocheck="">
        <rect
          x={start}
          y={y - 5 * k}
          width={stopp - start}
          height={10 * k}
          rx={5 * k}
          fill={`url(#${ids.alfaSpor})`}
        />
        {(k > 1 ? [0.35, 0.82] : [0.32, 0.62, 0.9]).map((t) => (
          <g key={t}>
            <Kjerne
              cx={r1(start + (stopp - start) * t - 6 * k)}
              cy={y}
              p={2}
              n={2}
              r={6.2 * k}
              pId={ids.p}
              nId={ids.n}
              scale={1}
              merke={false}
            />
          </g>
        ))}
        {/* treffet i papiret */}
        {[-1, 1].map((s) => (
          <path
            key={s}
            d={`M${stopp} ${y} l${-14 * k} ${s * 12 * k} M${stopp} ${y} l${-18 * k} ${s * 4 * k}`}
            stroke={NAT.alfa}
            strokeWidth={2.4 * k}
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  }
  if (rad.id === "b") {
    const stopp = g.al[0] + (g.al[1] - g.al[0]) * 0.55;
    // spredning: betapartikler går i sikk-sakk
    const pts = Array.from({ length: 13 }, (_, i) => {
      const x = start + ((stopp - start) * i) / 12;
      const dy = i === 0 || i === 12 ? 0 : (i % 2 ? -1 : 1) * (i > 7 ? 7 : 4) * k;
      return `${r1(x)} ${r1(y + dy)}`;
    });
    return (
      <g data-nocheck="">
        <path
          d={`M${pts.join(" L")}`}
          fill="none"
          stroke={NAT.beta}
          strokeWidth={3 * k}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {[0.25, 0.55, 0.85].map((t) => {
          const x = r1(start + (stopp - start) * t);
          return (
            <g key={t}>
              <circle
                cx={x}
                cy={y}
                r={7.5 * k}
                fill="#0b2338"
                stroke={NAT.beta}
                strokeWidth={2.2 * k}
              />
              <path
                d={`M${r1(x - 3.6 * k)} ${y} H${r1(x + 3.6 * k)}`}
                stroke="#dbeafe"
                strokeWidth={2.2 * k}
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </g>
    );
  }
  // gamma: bølge med konstant utslag til blyet, så avtar utslaget og styrken inne i blyet, og den fortsetter svakt bak
  const N = 220;
  const blyB = g.bly[1] - g.bly[0];
  const seg: { d: string; o: number; w: number }[] = [];
  let forrige: [number, number] | null = null;
  for (let i = 0; i <= N; i++) {
    const x = start + ((g.slutt - start) * i) / N;
    const inne = Math.max(0, Math.min(1, (x - g.bly[0]) / blyB));
    const etter = x > g.bly[1];
    const svekk = x < g.bly[0] ? 1 : etter ? 0.12 : 1 - 0.88 * Math.sqrt(inne);
    const amp = 9 * k * (0.22 + 0.78 * svekk);
    const yy = y + Math.sin(((x - start) / (22 * k)) * Math.PI) * amp;
    if (forrige)
      seg.push({
        d: `M${r1(forrige[0])} ${r1(forrige[1])} L${r1(x)} ${r1(yy)}`,
        o: 0.2 + 0.8 * svekk,
        w: (1.6 + 1.6 * svekk) * k,
      });
    forrige = [x, yy];
  }
  return (
    <g data-nocheck="">
      {seg.map((s, i) => (
        <path
          key={i}
          d={s.d}
          stroke={NAT.gamma}
          strokeWidth={r1(s.w)}
          strokeOpacity={r1(s.o * 100) / 100}
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </g>
  );
}
