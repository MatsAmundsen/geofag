/**
 * Figur 7.11 (Naturfag, kapittel 7 Radioaktivitet): PET – fra positron til bilde (stegfigur, 3 trinn).
 * Etikettene i tekstpanelet er ordrett fra figurbestillingen. Tverrsnittet med detektorring er uten tekst,
 * så det kan skaleres på mobil. Antall prikker og linjer er bare illustrasjon (Borthne og Kløw, 2025).
 */
import { useId, type ReactNode } from "react";
import { NAT, NatStegFigur, Pil, T } from "./nat-kit";
import { nuklide } from "./nat-nuklide";
import { prng } from "./prosess-kit";

const HEADING = "Figur 7.11 – PET: fra positron til bilde";
const CAPTION =
  "I PET henfaller fluor-18 og sender ut positroner. Hvert positron og et elektron blir til to gammafotoner som går i motsatt retning, og detektorringen finner hvor de kom fra (Borthne og Kløw, 2025).";
const TITLE =
  "Tverrsnitt av en pasient på en benk inne i en ring av detektorer. Trinn 1: Sporstoff: fluor-18 bundet til sukker sprøytes inn; svulster med høyt stoffskifte tar opp mye sukker. ¹⁸₉F → ¹⁸₈O + positron (β⁺), T½ ≈ 110 min. Trinn 2: Positronet møter et elektron, begge forsvinner, og det blir to gammafotoner i motsatt retning. Trinn 3: Detektorringen registrerer fotonpar. Der linjene krysser, er sporstoffet. PET kombineres ofte med CT.";

const FASER = ["Sporstoffet", "Positron og elektron", "Detektorringen"];
const STATUS = [
  "1. Sporstoffet: Fluor-18 bundet til sukker sprøytes inn. Svulster med høyt stoffskifte tar opp mye sukker. Fluor-18 henfaller og sender ut positroner.",
  "2. Positronet møter et elektron. Begge forsvinner, og det blir to gammafotoner som går i motsatt retning.",
  "3. Detektorringen registrerer fotonpar. Der linjene krysser, er sporstoffet. PET kombineres ofte med CT.",
];
type S = { spor: number; ann: number; ring: number };
const BILDER: S[] = [
  { spor: 0, ann: 0, ring: 0 },
  { spor: 1, ann: 0, ring: 0 },
  { spor: 1, ann: 1, ring: 0 },
  { spor: 1, ann: 1, ring: 1 },
];

const SW = 560;
const SH = 540;
const CX = 280;
const CY = 262;
const RR = 228;
const SV = { x: 338, y: 226 };
const r1 = (v: number) => Math.round(v * 10) / 10;
const SPOR = "#86efac";

const DETEKTORER = 40;
const PRIKKER = (() => {
  const r = prng(18);
  const ut: { x: number; y: number }[] = [];
  while (ut.length < 34) {
    const x = CX + (r() * 2 - 1) * 140;
    const y = CY + (r() * 2 - 1) * 96;
    if (((x - CX) / 140) ** 2 + ((y - CY) / 96) ** 2 < 0.9) ut.push({ x, y });
  }
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 15;
    ut.push({ x: SV.x + Math.cos(a) * d, y: SV.y + Math.sin(a) * d });
  }
  return ut;
})();
/** Vinkler for fotonparene (grader); hvert par går gjennom svulsten. */
const PAR = [12, 38, 64, 92, 118, 146, 168];
const PAR2 = 26;

/** Skjæring mellom en linje gjennom svulsten med retning a og ringen. */
function ende(aGrader: number, fortegn: 1 | -1) {
  const a = (aGrader * Math.PI) / 180;
  const dx = Math.cos(a) * fortegn;
  const dy = Math.sin(a) * fortegn;
  const ox = SV.x - CX;
  const oy = SV.y - CY;
  const b = ox * dx + oy * dy;
  const c = ox * ox + oy * oy - (RR - 14) ** 2;
  const t = -b + Math.sqrt(b * b - c);
  return { x: SV.x + dx * t, y: SV.y + dy * t };
}
const vinkel = (p: { x: number; y: number }) =>
  ((Math.atan2(p.y - CY, p.x - CX) * 180) / Math.PI + 360) % 360;

function Bolge({
  x1,
  y1,
  x2,
  y2,
  t,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  t: number;
}) {
  const L = Math.hypot(x2 - x1, y2 - y1) * t;
  const ux = (x2 - x1) / Math.hypot(x2 - x1, y2 - y1);
  const uy = (y2 - y1) / Math.hypot(x2 - x1, y2 - y1);
  const pts: string[] = [];
  for (let d = 0; d <= L; d += 3) {
    const w = Math.sin(d / 5) * 4.5;
    pts.push(`${r1(x1 + ux * d - uy * w)},${r1(y1 + uy * d + ux * w)}`);
  }
  return (
    <polyline
      points={pts.join(" ")}
      fill="none"
      stroke={NAT.gamma}
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function Scene({ s, sek, fase, id }: { s: S; sek: number; fase: number; id: string }) {
  const tent = new Set<number>();
  const lor = fase === 3 ? PAR : fase === 2 ? [PAR2] : [];
  for (const a of lor)
    for (const f of [1, -1] as const)
      tent.add(Math.round(vinkel(ende(a, f)) / (360 / DETEKTORER)) % DETEKTORER);
  const puls = fase === 2 && sek > 0 ? 0.6 + 0.4 * Math.abs(Math.sin(sek * 2)) : 1;
  const ea = ende(PAR2, 1);
  const eb = ende(PAR2, -1);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-bak`} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#1c2a35" />
          <stop offset="1" stopColor="#0d151b" />
        </radialGradient>
        <radialGradient id={`${id}-hud`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#5a4a44" />
          <stop offset="0.85" stopColor="#7a6158" />
          <stop offset="1" stopColor="#a07e70" />
        </radialGradient>
        <radialGradient id={`${id}-lunge`} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#2a2f3a" />
          <stop offset="1" stopColor="#3b3a48" />
        </radialGradient>
        <radialGradient id={`${id}-svulst`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fef08a" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#4ade80" stopOpacity="0.6" />
          <stop offset="1" stopColor="#4ade80" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-blokk`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#64748b" />
          <stop offset="1" stopColor="#334155" />
        </linearGradient>
        <radialGradient id={`${id}-blink`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.4" stopColor="#fde047" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect
        x={0}
        y={0}
        width={SW}
        height={SH}
        rx={12}
        fill={`url(#${id}-bak)`}
        stroke={NAT.kant}
        strokeWidth={2}
      />
      {/* gantry */}
      <circle cx={CX} cy={CY} r={RR + 22} fill="#1e2a33" stroke="#3b4b57" strokeWidth={2} />
      <circle cx={CX} cy={CY} r={RR - 16} fill="#0f171c" stroke="#3b4b57" strokeWidth={2} />
      {Array.from({ length: DETEKTORER }, (_, i) => {
        const a = (i * 360) / DETEKTORER;
        const lit = tent.has(i);
        return (
          <g key={i} transform={`rotate(${a} ${CX} ${CY})`}>
            <rect
              x={CX + RR - 12}
              y={CY - 13}
              width={26}
              height={26}
              rx={3}
              fill={lit ? NAT.gamma : `url(#${id}-blokk)`}
              stroke={lit ? "#fff7cc" : "#1e293b"}
              strokeWidth={1.5}
              opacity={lit ? puls : 1}
            />
            <line
              x1={CX + RR - 8}
              x2={CX + RR + 10}
              y1={CY}
              y2={CY}
              stroke={lit ? "#a16207" : "#475569"}
              strokeWidth={1}
            />
          </g>
        );
      })}
      {/* benk */}
      <rect
        x={CX - 170}
        y={CY + 108}
        width={340}
        height={20}
        rx={8}
        fill="#475569"
        stroke="#1e293b"
      />
      {/* pasientens tverrsnitt */}
      <ellipse
        cx={CX}
        cy={CY}
        rx={150}
        ry={104}
        fill={`url(#${id}-hud)`}
        stroke="#c49a87"
        strokeWidth={2}
      />
      <ellipse cx={CX} cy={CY} rx={138} ry={93} fill="#6b524a" opacity={0.6} />
      <ellipse cx={CX - 62} cy={CY - 10} rx={52} ry={66} fill={`url(#${id}-lunge)`} />
      <ellipse cx={CX + 62} cy={CY - 10} rx={52} ry={66} fill={`url(#${id}-lunge)`} />
      <path
        d={`M${CX - 30} ${CY - 18} C${CX - 40} ${CY + 30} ${CX + 10} ${CY + 46} ${CX + 26} ${CY + 14} C${CX + 34} ${CY - 12} ${CX} ${CY - 40} ${CX - 30} ${CY - 18} Z`}
        fill="#9b3b3b"
        opacity={0.9}
      />
      <circle cx={CX} cy={CY + 70} r={17} fill="#e7e0d4" stroke="#9c948a" strokeWidth={2} />
      <circle cx={CX} cy={CY + 70} r={7} fill="#7a6e62" />
      <path
        d={`M${CX - 8} ${CY - 86} L${CX + 8} ${CY - 86} L${CX + 6} ${CY - 70} L${CX - 6} ${CY - 70} Z`}
        fill="#e7e0d4"
      />
      {[-1, 1].map((f) => (
        <path
          key={f}
          d={`M${CX + f * 18} ${CY + 66} C${CX + f * 90} ${CY + 70} ${CX + f * 140} ${CY + 20} ${CX + f * 134} ${CY - 30}`}
          fill="none"
          stroke="#d9cfc2"
          strokeWidth={4}
          opacity={0.55}
        />
      ))}
      {/* svulst og sporstoff */}
      <circle cx={SV.x} cy={SV.y} r={13} fill="#b45309" opacity={0.85} />
      <circle
        cx={SV.x}
        cy={SV.y}
        r={r1(18 + 16 * s.spor)}
        fill={`url(#${id}-svulst)`}
        opacity={s.spor}
      />
      <g opacity={s.spor * (fase === 1 ? 1 : 0.6)}>
        {PRIKKER.map((p, i) => (
          <circle
            key={i}
            cx={r1(p.x)}
            cy={r1(p.y)}
            r={2.6}
            fill={SPOR}
            stroke={NAT.halo}
            strokeWidth={0.8}
          />
        ))}
      </g>
      {/* sprøyte */}
      <g opacity={fase === 1 ? 1 : 0.35} transform={`rotate(-28 ${CX - 150} ${CY + 40})`}>
        <rect
          x={CX - 236}
          y={CY + 32}
          width={70}
          height={16}
          rx={3}
          fill="#e2e8f0"
          opacity={0.9}
          stroke="#94a3b8"
        />
        <rect
          x={CX - 230}
          y={CY + 35}
          width={r1(48 * (1 - 0.6 * s.spor))}
          height={10}
          fill={SPOR}
          opacity={0.85}
        />
        <rect x={CX - 252} y={CY + 36} width={16} height={8} fill="#94a3b8" />
        <line
          x1={CX - 166}
          x2={CX - 140}
          y1={CY + 40}
          y2={CY + 40}
          stroke="#cbd5e1"
          strokeWidth={2}
        />
      </g>
      {/* trinn 2: positron møter elektron */}
      {fase === 2 ? (
        <g>
          <Bolge x1={SV.x} y1={SV.y} x2={ea.x} y2={ea.y} t={s.ann} />
          <Bolge x1={SV.x} y1={SV.y} x2={eb.x} y2={eb.y} t={s.ann} />
          <circle cx={SV.x} cy={SV.y} r={22} fill={`url(#${id}-blink)`} />
          <g transform={`translate(${SV.x - 34} ${SV.y + 26})`}>
            <circle r={8} fill={NAT.alfa} stroke="#fff" strokeWidth={1.5} />
            <path d="M-4 0 H4 M0 -4 V4" stroke="#fff" strokeWidth={2} />
          </g>
          <Pil
            x1={SV.x - 26}
            y1={SV.y + 20}
            x2={SV.x - 12}
            y2={SV.y + 9}
            farge={NAT.alfa}
            bredde={2}
            spiss={7}
          />
          <g transform={`translate(${SV.x + 34} ${SV.y + 26})`}>
            <circle r={8} fill={NAT.beta} stroke="#fff" strokeWidth={1.5} />
            <path d="M-4 0 H4" stroke="#fff" strokeWidth={2} />
          </g>
          <Pil
            x1={SV.x + 26}
            y1={SV.y + 20}
            x2={SV.x + 12}
            y2={SV.y + 9}
            farge={NAT.beta}
            bredde={2}
            spiss={7}
          />
        </g>
      ) : null}
      {/* trinn 3: linjer mellom fotonparene */}
      {fase === 3 ? (
        <g>
          {PAR.map((a) => {
            const p = ende(a, 1);
            const q = ende(a, -1);
            return (
              <line
                key={a}
                x1={r1(p.x)}
                y1={r1(p.y)}
                x2={r1(q.x)}
                y2={r1(q.y)}
                stroke={NAT.gamma}
                strokeWidth={2}
                strokeOpacity={0.75}
              />
            );
          })}
          <circle cx={SV.x} cy={SV.y} r={10} fill="none" stroke="#fff" strokeWidth={2.5} />
        </g>
      ) : null}
    </g>
  );
}

function Panel({ fase, scale }: { fase: number; scale: number }) {
  const fs = 16;
  let innhold: ReactNode;
  if (fase === 1)
    innhold = (
      <>
        <T x={0} y={28} size={20} weight={800} fill={SPOR} scale={scale}>
          Sporstoffet
        </T>
        <T x={0} y={64} size={fs} weight={700} scale={scale}>
          Sporstoff: fluor-18 bundet til sukker
        </T>
        <T x={0} y={85} size={fs} weight={700} scale={scale}>
          sprøytes inn
        </T>
        <T x={0} y={118} size={fs} weight={600} fill={NAT.dempet} scale={scale}>
          svulster med høyt stoffskifte tar opp
        </T>
        <T x={0} y={139} size={fs} weight={600} fill={NAT.dempet} scale={scale}>
          mye sukker
        </T>
        <rect x={0} y={158} width={352} height={52} rx={10} fill={NAT.flate2} stroke={NAT.kant} />
        <T x={176} y={194} size={20} weight={800} anchor="middle" scale={scale}>
          {nuklide("18", "9", "F", 20, scale, "a")} → {nuklide("18", "8", "O", 20, scale, "b")} +
          positron (β⁺)
        </T>
        <T x={0} y={240} size={fs} weight={700} fill={NAT.gul} scale={scale}>
          T½ ≈ 110 min
        </T>
      </>
    );
  else if (fase === 2)
    innhold = (
      <>
        <T x={0} y={28} size={20} weight={800} fill={NAT.gamma} scale={scale}>
          Positron og elektron
        </T>
        {[
          "Positronet møter et elektron",
          "begge forsvinner",
          "to gammafotoner i motsatt retning",
        ].map((t, i) => (
          <g key={t}>
            <rect
              x={0}
              y={50 + i * 60}
              width={320}
              height={38}
              rx={9}
              fill={NAT.flate2}
              stroke={NAT.gamma}
              strokeOpacity={0.5}
            />
            <T x={14} y={75 + i * 60} size={fs} weight={700} scale={scale}>
              {t}
            </T>
            {i < 2 ? (
              <Pil
                x1={40}
                y1={90 + i * 60}
                x2={40}
                y2={108 + i * 60}
                farge={NAT.gamma}
                bredde={2.5}
                spiss={9}
              />
            ) : null}
          </g>
        ))}
      </>
    );
  else
    innhold = (
      <>
        <T x={0} y={28} size={20} weight={800} fill={NAT.gamma} scale={scale}>
          Detektorringen
        </T>
        <T x={0} y={64} size={fs} weight={700} scale={scale}>
          Detektorringen registrerer fotonpar.
        </T>
        <T x={0} y={88} size={fs} weight={700} scale={scale}>
          Der linjene krysser, er sporstoffet.
        </T>
        <T x={0} y={130} size={fs} weight={600} fill={NAT.dempet} scale={scale}>
          PET kombineres ofte med CT
        </T>
      </>
    );
  return <g>{innhold}</g>;
}

export function NatPetFigur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <NatStegFigur
      id="nat-pet"
      heading={heading}
      caption={caption}
      title={TITLE}
      faser={FASER}
      status={STATUS}
      bilder={BILDER}
      bred="0 0 960 564"
      smal="0 0 360 620"
      keys={[
        { text: "sporstoff (fluor-18 i sukker)", color: SPOR, kind: "fill" },
        { text: "gammafoton", color: NAT.gamma, kind: "line" },
        { text: "positron (+) og elektron (−)", color: NAT.alfa, kind: "fill" },
      ]}
      notes={["Skjematisk tverrsnitt, ikke i målestokk"]}
    >
      {({ small, scale, s, sek, fase }) => (
        <>
          <g transform={small ? "translate(4 4) scale(0.62857)" : "translate(12 12)"}>
            <Scene s={s} sek={sek} fase={fase} id={id} />
          </g>
          <g transform={small ? "translate(6 360)" : "translate(596 150)"}>
            <Panel fase={fase} scale={scale} />
          </g>
        </>
      )}
    </NatStegFigur>
  );
}
