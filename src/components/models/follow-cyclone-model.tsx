import { useEffect, useId, useRef, useState } from "react";

type Punkt = [number, number];
type Nokler = readonly (readonly [number, number])[];
type Fronttype = "varm" | "kald" | "okklusjon";

const SLUTT = 36;
const TIMER_PER_SEKUND = 1.5;

const FASER = [
  { navn: "Før varmfronten", tid: 5 },
  { navn: "Varmfrontpassasje", tid: 13 },
  { navn: "Varmsektoren", tid: 18.5 },
  { navn: "Kaldfrontpassasje", tid: 23.5 },
  { navn: "Etter kaldfronten / okklusjon", tid: 31 },
] as const;

/* Skjematisk forløp på stasjonen, gitt som [time, verdi]. */
const TEMPERATUR: Nokler = [[0, 4], [10, 4.1], [11, 4.8], [15, 8.7], [18.5, 9], [22, 8.8], [23.5, 6], [25, 4], [31, 3], [36, 2.8]];
const TRYKK: Nokler = [[0, 1008], [11, 999], [15, 996.4], [18.5, 996], [22, 995.8], [23.5, 996.6], [25, 998.5], [31, 1005], [36, 1006.5]];
const VINDRETNING: Nokler = [[0, 135], [11, 145], [13, 180], [15, 205], [18.5, 225], [22, 230], [23.5, 270], [25, 300], [31, 315], [36, 315]];
const VINDSTYRKE: Nokler = [[0, 6], [11, 7], [18.5, 8], [22, 9], [23.5, 12], [25, 12], [31, 9], [36, 7]];
/* Plasseringen til Bergen i tverrsnittet, der frontene står stille. */
const SNITT_X: Nokler = [[0, 525], [5, 465], [9.5, 400], [13, 300], [18.5, 235], [23.5, 165], [27, 120], [36, 35]];

const RETNINGER = ["nord", "nordøst", "øst", "sørøst", "sør", "sørvest", "vest", "nordvest"];

const STASJON: Punkt = [380, 325];
const VINDPILER = [130, 200, 270, 340];

const FARGE = { varm: "#ef4444", kald: "#3b82f6", okklusjon: "#c084fc" };

const FOKUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400";

const CSS = `
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot {
  --color-slate-100: #f1f5f9;
  --color-slate-200: #e2e8f0;
  --color-slate-300: #cbd5e1;
  --color-slate-400: #94a3b8;
  --color-slate-600: #475569;
  --color-slate-700: #334155;
  --color-slate-800: #1e293b;
  --color-slate-900: #0f172a;
  --color-slate-950: #020617;
  --color-sky-400: #38bdf8;
  --color-sky-500: #0ea5e9;
  --color-yellow-400: #facc15;
  background: #ffffff;
  color: #0f172a;
  border-color: #cbd5e1;
}
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot .fcm-panel { background: #f8fafc; color: #0f172a; border-color: #cbd5e1; }
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot .fcm-knapp { background: #f1f5f9; color: #0f172a; border-color: #94a3b8; }
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot .fcm-knapp:hover { background: #e2e8f0; }
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot button:focus-visible,
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot input:focus-visible { outline-color: #0369a1; }
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot .fcm-tegn-okklusjon { border-color: #6d28d9 !important; }
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot .fcm-tegn-vind { border-color: #047857 !important; }
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot .fcm-valgt { border-color: #075985; box-shadow: inset 0 0 0 1px #075985; }
html:not([data-tema="mork"]) .kapittel-lys .fcm-rot figure.fcm-panel {
  --color-background: #f8fafc;
  --color-foreground: #0f172a;
  --color-card: #f8fafc;
  --color-card-foreground: #0f172a;
  background: #f8fafc;
  color: #0f172a;
  border-color: #cbd5e1;
}
`;

const klem = (v: number, min: number, maks: number) => Math.min(maks, Math.max(min, v));

function formater(verdi: number, desimaler = 0): string {
  const tall = Math.abs(verdi).toFixed(desimaler);
  const minus = verdi < 0 && Number(tall) !== 0 ? "−" : "";
  return minus + tall.replace(".", ",");
}

function mellom(nokler: Nokler, t: number): number {
  if (t <= nokler[0][0]) return nokler[0][1];
  for (let i = 1; i < nokler.length; i++) {
    const [t1, v1] = nokler[i];
    if (t <= t1) {
      const [t0, v0] = nokler[i - 1];
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return nokler[nokler.length - 1][1];
}

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "bg-sky-400 text-slate-950 border-sky-400"
    : "fcm-knapp bg-slate-800 text-slate-100 border-slate-600 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}${valgt ? " fcm-valgt" : ""}`;
}

function faseFor(t: number): number {
  if (t < 11) return 0;
  if (t <= 15) return 1;
  if (t < 22) return 2;
  if (t <= 25) return 3;
  return 4;
}

function nedbor(t: number): string {
  if (t < 9.5) return "ingen nedbør";
  if (t <= 15) return "jevnt regn";
  if (t < 19) return "yr";
  if (t < 22) return "ingen nedbør";
  if (t <= 25) return "kraftige byger";
  if (t <= 33) return "byger som avtar";
  return "ingen nedbør";
}

function skydekke(t: number): string {
  if (t < 4) return "tynne skyer, cirrus";
  if (t < 6.5) return "lyst skyslør, cirrostratus";
  if (t < 9.5) return "overskyet, altostratus";
  if (t <= 15) return "tett overskyet, nimbostratus";
  if (t < 22) return "skyet, lave stratusskyer";
  if (t <= 25) return "mørke bygeskyer, cumulonimbus";
  if (t <= 31) return "klarner delvis, cumulonimbus og cumulus";
  return "delvis skyet, cumulus";
}

/* Jevn kurve gjennom punktene (Catmull–Rom). */
function kurve(p: Punkt[]): Punkt[] {
  const ut: Punkt[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)];
    const b = p[i];
    const c = p[i + 1];
    const d = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < 24; j++) {
      const u = j / 24;
      const verdi = (k: 0 | 1) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * u +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
      ut.push([verdi(0), verdi(1)]);
    }
  }
  ut.push(p[p.length - 1]);
  return ut;
}

const sti = (p: Punkt[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/* Kurven går ovenfra og ned. Symbolene peker da mot østsiden, som er bevegelsesretningen. */
function Front({ punkter, type }: { punkter: Punkt[]; type: Fronttype }) {
  const symboler: string[] = [];
  let neste = 20;
  let lengde = 0;
  for (let i = 1; i < punkter.length; i++) {
    const [ax, ay] = punkter[i - 1];
    const [bx, by] = punkter[i];
    const del = Math.hypot(bx - ax, by - ay);
    while (del > 0 && lengde + del >= neste) {
      const u = (neste - lengde) / del;
      const x = ax + (bx - ax) * u;
      const y = ay + (by - ay) * u;
      const tx = (bx - ax) / del;
      const ty = (by - ay) / del;
      const trekant = type === "kald" || (type === "okklusjon" && symboler.length % 2 === 0);
      const nx = ty;
      const ny = -tx;
      const r = 9;
      const hjorner: Punkt[] = trekant
        ? [
            [x - tx * r, y - ty * r],
            [x + nx * 13, y + ny * 13],
            [x + tx * r, y + ty * r],
          ]
        : Array.from({ length: 9 }, (_, k): Punkt => {
            const v = (Math.PI * k) / 8;
            return [x + r * (-Math.cos(v) * tx + Math.sin(v) * nx), y + r * (-Math.cos(v) * ty + Math.sin(v) * ny)];
          });
      symboler.push(`${sti(hjorner)} Z`);
      neste += 30;
    }
    lengde += del;
  }
  return (
    <g>
      <path d={sti(punkter)} fill="none" stroke={FARGE[type]} strokeWidth={4} strokeLinejoin="round" />
      {symboler.map((d, i) => (
        <path key={i} d={d} fill={FARGE[type]} />
      ))}
    </g>
  );
}

function Pil({ x1, y1, x2, y2, farge, bredde = 4 }: { x1: number; y1: number; x2: number; y2: number; farge: string; bredde?: number }) {
  const n = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / n;
  const uy = (y2 - y1) / n;
  const bx = x2 - ux * 13;
  const by = y2 - uy * 13;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={farge} strokeWidth={bredde} />
      <polygon points={`${x2},${y2} ${bx - uy * 8},${by + ux * 8} ${bx + uy * 8},${by - ux * 8}`} fill={farge} />
    </g>
  );
}

function Sky({ x, y, rx, ry, farge = "#cbd5e1" }: { x: number; y: number; rx: number; ry: number; farge?: string }) {
  return (
    <g fill={farge}>
      <ellipse cx={x} cy={y + ry * 0.2} rx={rx} ry={ry * 0.75} />
      <ellipse cx={x - rx * 0.4} cy={y - ry * 0.25} rx={rx * 0.4} ry={ry * 0.75} />
      <ellipse cx={x + rx * 0.25} cy={y - ry * 0.3} rx={rx * 0.45} ry={ry * 0.8} />
    </g>
  );
}

function Kart({ t, id }: { t: number; id: string }) {
  const [sx, sy] = STASJON;
  const L: Punkt = [170 + 7 * t, 165 - 2 * t];
  const xv = sx + 7 * (t - 13);
  const xk = sx + 8.5 * (t - 23.5);
  const okk = klem((t - 25) / 8, 0, 1);
  const T: Punkt = [L[0] + (xv - L[0]) * 0.55 * okk, L[1] + (sy - L[1]) * 0.5 * okk];

  const varm = kurve([T, [(T[0] + xv) / 2 + 8, (T[1] + sy) / 2 - 12], [xv, sy], [xv + 35, 438]]);
  const kald = kurve([T, [(T[0] + xk) / 2 + 12, (T[1] + sy) / 2], [xk, sy], [xk - 45, 438]]);
  const okkludert = kurve([L, [(L[0] + T[0]) / 2 + 12, (L[1] + T[1]) / 2 - 6], T]);

  /* Isobarene skaleres slik at trykket ved Bergen stemmer med måleverdien. */
  const senter = 976;
  const avstand = Math.hypot(sx - L[0], sy - L[1]);
  const skala = avstand / (mellom(TRYKK, t) - senter);
  const isobarer = [980, 985, 990, 995, 1000, 1005].map((p) => ({ p, r: (p - senter) * skala }));

  const vinkelpunkt = (grader: number, r: number): Punkt => [
    L[0] + r * Math.cos((grader * Math.PI) / 180),
    L[1] + r * Math.sin((grader * Math.PI) / 180),
  ];

  const kaldEnde = xk - 45;
  const varmEnde = xv + 35;
  const kaldX = Math.max(46, kaldEnde - 55);
  const varmX = klem((kaldEnde + varmEnde) / 2, 135, 510);
  const foranX = Math.max(varmEnde + 60, varmX + 100);

  return (
    <svg viewBox="0 0 560 520" className="block h-auto w-full" role="img" aria-labelledby={`${id}-kart`}>
      <title id={`${id}-kart`}>Skjematisk bakkekart med lavtrykkssenter, isobarer, fronter, vindpiler og Bergen. Nord er opp.</title>
      <defs>
        <clipPath id={`${id}-utsnitt`}>
          <rect width={560} height={484} />
        </clipPath>
      </defs>
      <rect width={560} height={520} fill="#0f172a" />
      <g clipPath={`url(#${id}-utsnitt)`}>
        <rect width={560} height={484} fill="#10253f" />
        <path
          d="M505 0 L482 42 L494 52 L455 95 L464 112 L420 175 L430 188 L392 245 L400 262 L374 300 L384 318 L368 352 L386 372 L378 398 L412 436 L462 452 L505 428 L560 436 L560 0 Z"
          fill="#1f3b2d"
          stroke="#86a897"
          strokeWidth={2}
        />

        {isobarer.map(({ p, r }) => (
          <circle key={p} cx={L[0]} cy={L[1]} r={r} fill="none" stroke="#cbd5e1" strokeWidth={1.5} opacity={0.9} />
        ))}

        {VINDPILER.map((start) => {
          const bue = Array.from({ length: 9 }, (_, i) => vinkelpunkt(start + 18 - i * 4, 66));
          const [a, b] = [bue[7], bue[8]];
          return (
            <g key={start}>
              <path d={sti(bue.slice(0, 8))} fill="none" stroke="#34d399" strokeWidth={4} />
              <Pil x1={a[0]} y1={a[1]} x2={b[0] + (b[0] - a[0]) * 1.6} y2={b[1] + (b[1] - a[1]) * 1.6} farge="#34d399" />
            </g>
          );
        })}

        <Front punkter={varm} type="varm" />
        <Front punkter={kald} type="kald" />
        {okk > 0.05 && <Front punkter={okkludert} type="okklusjon" />}

        {(() => {
          /* Etikettene står sørvest for L, men flyttes litt langs eller på tvers av isobaren hvis en vindpil ellers ville dekket dem. */
          const pilpunkter: Punkt[] = [];
          for (const start of VINDPILER) {
            const bue = Array.from({ length: 9 }, (_, i) => vinkelpunkt(start + 18 - i * 4, 66));
            for (let i = 1; i < bue.length; i++) {
              for (let k = 0; k <= 6; k++) {
                pilpunkter.push([
                  bue[i - 1][0] + ((bue[i][0] - bue[i - 1][0]) * k) / 6,
                  bue[i - 1][1] + ((bue[i][1] - bue[i - 1][1]) * k) / 6,
                ]);
              }
            }
            const [a, b] = [bue[7], bue[8]];
            pilpunkter.push([b[0] + (b[0] - a[0]) * 1.6, b[1] + (b[1] - a[1]) * 1.6]);
          }
          const frontpunkter = [...varm, ...kald, ...(okk > 0.05 ? okkludert : [])];
          const klaring = (x: number, y: number) => {
            if (x - 22 < 4 || x + 22 > 556 || y - 10 < 3 || y + 10 > 482) return -1;
            const boks = (px: number, py: number, mx: number, my: number) =>
              Math.hypot(Math.max(x - mx - px, 0, px - (x + mx)), Math.max(y - my - py, 0, py - (y + my)));
            let d = 999;
            for (const [px, py] of pilpunkter) d = Math.min(d, boks(px, py, 23, 11));
            for (const [px, py] of frontpunkter) d = Math.min(d, boks(px, py, 22, 10) - 7);
            d = Math.min(d, boks(sx, sy, 22, 10) - 10);
            d = Math.min(d, Math.hypot(x - L[0], y - L[1]) - 33);
            return d;
          };
          const plasserte: Punkt[] = [];
          return isobarer.map(({ p, r }) => {
            const [x0, y0] = vinkelpunkt(142, r);
            const opptatt =
              r < 34 || x0 < 28 || y0 > 432 || kald.some(([kx, ky]) => Math.abs(kx - x0) < 34 && Math.abs(ky - y0) < 20);
            if (opptatt) return null;
            let valg: Punkt | null = null;
            let beste = Infinity;
            for (let da = 0; da <= 120 && valg === null; da += 2) {
              for (const vinkel of da === 0 ? [142] : [142 + da, 142 - da]) {
                for (const dr of [0, 7, -7, 14, -14, 21, -21]) {
                  const rr = r + dr;
                  if (rr < 28) continue;
                  const [x, y] = vinkelpunkt(vinkel, rr);
                  if (x < 28 || y > 432) continue;
                  if (plasserte.some(([px, py]) => Math.abs(px - x) < 48 && Math.abs(py - y) < 24)) continue;
                  const d = klaring(x, y);
                  const kostnad = da + 1.5 * Math.abs(dr);
                  if (d >= 2 && kostnad < beste) {
                    beste = kostnad;
                    valg = [x, y];
                  }
                }
              }
              if (valg !== null && beste <= da) break;
            }
            const [x, y] = valg ?? [x0, y0];
            plasserte.push([x, y]);
            return (
              <g key={p}>
                <rect x={x - 22} y={y - 10} width={44} height={20} rx={4} fill="#0f172a" />
              <text x={x} y={y + 5.5} fill="#cbd5e1" fontSize={15} textAnchor="middle">
                {p}
              </text>
              </g>
            );
          });
        })()}

        <circle cx={L[0]} cy={L[1]} r={19} fill="#0f172a" stroke="#f8fafc" strokeWidth={2} />
        <text x={L[0]} y={L[1] + 9} fill="#f8fafc" fontSize={26} fontWeight={700} textAnchor="middle">
          L
        </text>

        <g fill="#f8fafc" fontSize={16} fontWeight={700} textAnchor="middle" stroke="#0f172a" strokeWidth={5} paintOrder="stroke">
          {kaldEnde > 95 && (
            <text x={kaldX} y={468} fill="#7dd3fc">
              kald luft
            </text>
          )}
          <text x={varmX} y={468} fill="#fdba74">
            varm luft
          </text>
          {foranX <= 515 && (
            <text x={foranX} y={468} fill="#7dd3fc">
              kald luft
            </text>
          )}
        </g>

        <circle cx={sx} cy={sy} r={8} fill="#facc15" stroke="#0f172a" strokeWidth={3} />
        {(() => {
          const linjer = [varm, kald, ...(okk > 0.05 ? [okkludert] : [])];
          const kandidater = [
            { x: sx - 86, y: sy - 40 },
            { x: sx + 16, y: sy - 40 },
            { x: sx - 34, y: sy - 78 },
            { x: sx - 34, y: sy + 18 },
            { x: sx + 16, y: sy + 18 },
            { x: sx - 86, y: sy + 18 },
          ];
          const avstand = (bx: number, by: number) => {
            let best = 999;
            for (const linje of linjer) {
              for (const [x, y] of linje) {
                const dx = Math.max(bx - x, 0, x - (bx + 68));
                const dy = Math.max(by - y, 0, y - (by + 28));
                best = Math.min(best, Math.hypot(dx, dy));
              }
            }
            const ddx = Math.max(bx - sx, 0, sx - (bx + 68));
            const ddy = Math.max(by - sy, 0, sy - (by + 28));
            return Math.min(best, Math.hypot(ddx, ddy) + 8);
          };
          const valgt = kandidater.reduce((a, b) => (avstand(b.x, b.y) > avstand(a.x, a.y) ? b : a));
          return (
            <g>
              <rect x={valgt.x} y={valgt.y} width={68} height={28} rx={6} fill="#020617" stroke="#facc15" />
              <text x={valgt.x + 34} y={valgt.y + 20} fill="#f8fafc" fontSize={17} fontWeight={700} textAnchor="middle">
                Bergen
              </text>
            </g>
          );
        })()}

        <rect x={514} y={8} width={38} height={60} rx={8} fill="#020617" />
        <text x={533} y={27} fill="#f8fafc" fontSize={16} fontWeight={700} textAnchor="middle">
          N
        </text>
        <Pil x1={533} y1={62} x2={533} y2={33} farge="#f8fafc" bredde={3} />
      </g>
      <text x={16} y={508} fill="#cbd5e1" fontSize={16}>
        Atlanterhavet i vest
      </text>
      <text x={544} y={508} fill="#cbd5e1" fontSize={16} textAnchor="end">
        Vestlandet og norskekysten i øst
      </text>
    </svg>
  );
}

function Snitt({ t, id }: { t: number; id: string }) {
  const bx = mellom(SNITT_X, t);
  const kaldflate = "M165 400 C145 345 115 270 8 232";
  return (
    <svg viewBox="0 0 560 520" className="block h-auto w-full" role="img" aria-labelledby={`${id}-snitt`}>
      <title id={`${id}-snitt`}>Loddrett snitt fra vest til øst gjennom kaldfronten, varmsektoren og varmfronten, med Bergen markert.</title>
      <rect width={560} height={520} fill="#0f172a" />

      <path d={`${kaldflate} L8 400 Z`} fill="#0c4a6e" />
      <path d="M300 400 L552 249 L552 400 Z" fill="#0c4a6e" />

      <g fill="none" stroke="#e2e8f0" strokeWidth={2.5} strokeLinecap="round">
        <path d="M478 84 q22 -2 36 -16 q4 -4 10 -3" />
        <path d="M496 94 q22 -2 34 -14 q4 -4 10 -3" />
        <path d="M518 100 q14 -2 24 -12" />
      </g>
      <g fill="#cbd5e1">
        <ellipse cx={460} cy={147} rx={62} ry={7} opacity={0.6} />
        <ellipse cx={412} cy={217} rx={60} ry={14} opacity={0.8} />
      </g>
      {/* Nimbostratus er mørkere enn de andre skyene og når vestover til foten av varmfronten (x = 300). */}
      <Sky x={352} y={306} rx={66} ry={32} farge="#94a3b8" />

      {/* Cumulonimbus med ambolt */}
      <g fill="#cbd5e1">
        <ellipse cx={188} cy={94} rx={72} ry={16} />
        <ellipse cx={172} cy={130} rx={34} ry={34} />
        <ellipse cx={180} cy={180} rx={38} ry={42} />
        <ellipse cx={170} cy={232} rx={42} ry={40} />
        <ellipse cx={175} cy={272} rx={52} ry={24} />
      </g>
      <Sky x={48} y={186} rx={30} ry={15} />

      <g stroke="#60a5fa" strokeLinecap="round">
        {[284, 301, 318, 337, 356, 375, 394].map((x) => (
          <g key={x} strokeWidth={2.5}>
            <line x1={x} y1={342} x2={x - 4} y2={356} />
            <line x1={x - 2} y1={368} x2={x - 6} y2={382} />
          </g>
        ))}
        {[145, 165, 185, 205].map((x) => (
          <g key={x} strokeWidth={4.5}>
            <line x1={x + 8} y1={302} x2={x} y2={328} />
            <line x1={x + 4} y1={350} x2={x - 4} y2={376} />
          </g>
        ))}
      </g>

      <path d={kaldflate} fill="none" stroke="#93c5fd" strokeWidth={5} />
      <path d="M300 400 L552 249" fill="none" stroke="#fca5a5" strokeWidth={5} />

      <Pil x1={418} y1={310} x2={510} y2={255} farge="#fb923c" />
      <Pil x1={28} y1={318} x2={108} y2={318} farge="#38bdf8" />
      <Pil x1={266} y1={285} x2={302} y2={240} farge="#fb923c" />

      <g fill="#f8fafc" fontSize={16} textAnchor="middle">
        <text x={505} y={52}>cirrus</text>
        <text x={447} y={128}>cirrostratus</text>
        <text x={412} y={190}>altostratus</text>
        <text x={356} y={260}>nimbostratus</text>
        <text x={188} y={62}>cumulonimbus</text>
        <text x={48} y={160}>cumulus</text>
      </g>
      <g fontSize={16} fontWeight={700} textAnchor="middle">
        <text x={262} y={330} fill="#fdba74">varm luft</text>
        <text x={66} y={360} fill="#e0f2fe">kald luft</text>
        <text x={478} y={360} fill="#e0f2fe">kald luft</text>
      </g>

      <rect x={0} y={400} width={560} height={10} fill="#4d7c0f" />
      <line x1={bx} y1={376} x2={bx} y2={402} stroke="#facc15" strokeWidth={3} />
      <circle cx={bx} cy={376} r={7} fill="#facc15" stroke="#0f172a" strokeWidth={2} />
      <polygon points={`${bx},412 ${bx - 8},424 ${bx + 8},424`} fill="#facc15" />
      <text x={klem(bx, 34, 526)} y={442} fill="#facc15" fontSize={17} fontWeight={700} textAnchor="middle">
        Bergen
      </text>

      <g fontSize={16} fontWeight={700} textAnchor="middle">
        <text x={165} y={476} fill="#93c5fd">kaldfront</text>
        <text x={300} y={476} fill="#fca5a5">varmfront</text>
      </g>
      <g fill="#cbd5e1" fontSize={16}>
        <text x={16} y={508}>vest</text>
        <text x={544} y={508} textAnchor="end">øst</text>
      </g>
    </svg>
  );
}

const FORKLARINGER = [
  "Bergen ligger foran varmfronten, i kald luft. En front er grensen mellom to luftmasser, altså store luftmengder med ulik temperatur. På kartet nærmer den røde linjen seg fra vest. I snittet glir varm luft slakt opp over den kalde. Derfor kommer først de høye, tynne skyene cirrus og cirrostratus, og siden det tykkere laget altostratus.",
  "Varmfronten passerer Bergen. Den røde linjen på kartet når stasjonen, og i snittet står Bergen ved foten av fronten under nimbostratus, et tykt og mørkt skylag som gir jevnt regn. Temperaturen stiger, og vinden dreier med klokken mot sør.",
  "Bergen ligger i varmsektoren, området med varm luft mellom varmfronten og kaldfronten. På kartet ligger stasjonen sør for lavtrykket, mellom den røde og den blå linjen. I snittet er det ingen frontflate over Bergen. Det er mildt, trykket er nesten jevnt, og det kan komme yr, som er svært små regndråper.",
  "Kaldfronten passerer Bergen. Den blå linjen når stasjonen, og i snittet skyver den kalde lufta seg inn under den varme. Fronten er bratt, så lufta løftes raskt og danner cumulonimbus, høye bygeskyer. Vinden dreier mot vest og øker, temperaturen faller, og trykket begynner å stige.",
  "Kaldfronten har passert, og Bergen ligger i kald luft bak den. Vinden kommer fra nordvest, trykket stiger, og bygene avtar. Nær sentrum har kaldfronten tatt igjen varmfronten. Det kalles okklusjon, og den lilla linjen på kartet viser at den varme lufta der er løftet opp fra bakken. Snittet går sør for den okkluderte fronten.",
];

function Regnevalg({
  navn,
  visning,
  min,
  maks,
  steg,
  verdi,
  endre,
}: {
  navn: string;
  visning: string;
  min: number;
  maks: number;
  steg: number;
  verdi: number;
  endre: (v: number) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between gap-2">
        <span>{navn}</span>
        <span className="font-semibold tabular-nums">{visning}</span>
      </span>
      <input
        type="range"
        min={min}
        max={maks}
        step={steg}
        value={verdi}
        aria-valuetext={visning}
        onChange={(e) => endre(Number(e.target.value))}
        className={`w-full accent-sky-400 ${FOKUS}`}
      />
    </label>
  );
}

export function FollowCycloneModel() {
  const id = useId().replace(/:/g, "");
  const [tid, setTid] = useState(0);
  const [spiller, setSpiller] = useState(false);
  const tidRef = useRef(0);
  const [strekning, setStrekning] = useState(450);
  const [mellomtid, setMellomtid] = useState(6);
  const [tilBy, setTilBy] = useState(180);

  useEffect(() => {
    if (!spiller) return;
    let ramme = 0;
    let forrige: number | null = null;
    const steg = (na: number) => {
      const delta = forrige === null ? 0 : Math.min(na - forrige, 100);
      forrige = na;
      const neste = Math.min(SLUTT, tidRef.current + (delta / 1000) * TIMER_PER_SEKUND);
      tidRef.current = neste;
      setTid(neste);
      if (neste >= SLUTT) {
        setSpiller(false);
        return;
      }
      ramme = requestAnimationFrame(steg);
    };
    ramme = requestAnimationFrame(steg);
    return () => cancelAnimationFrame(ramme);
  }, [spiller]);

  const settTid = (verdi: number) => {
    setSpiller(false);
    tidRef.current = verdi;
    setTid(verdi);
  };

  const spillAv = () => {
    if (!spiller && tidRef.current >= SLUTT) settTid(0);
    setSpiller(!spiller);
  };

  const fase = faseFor(tid);
  const vistTid = Math.round(tid * 2) / 2;
  const tidTekst = `${formater(vistTid, vistTid % 1 === 0 ? 0 : 1)} t`;

  const trykkendring = mellom(TRYKK, Math.min(SLUTT, tid + 0.5)) - mellom(TRYKK, Math.max(0, tid - 0.5));
  const tendens = trykkendring < -0.2 ? "fallende" : trykkendring > 0.2 ? "stigende" : "jevnt";
  const retning = RETNINGER[Math.round(mellom(VINDRETNING, tid) / 45) % 8];

  const malinger = [
    ["Temperatur", `${formater(mellom(TEMPERATUR, tid))} °C`],
    ["Lufttrykk", `${formater(mellom(TRYKK, tid))} hPa, ${tendens}`],
    ["Vind fra", `${retning}, ${formater(mellom(VINDSTYRKE, tid))} m/s`],
    ["Nedbør", nedbor(tid)],
    ["Skydekke", skydekke(tid)],
  ];

  const fart = strekning / mellomtid;
  const fartTekst = formater(fart, fart % 1 === 0 ? 0 : 1);
  const ventetid = tilBy / fart;
  const minutter = Math.round(ventetid * 60);
  const heleTimer = Math.floor(minutter / 60);
  const restMinutter = minutter % 60;
  const timeord = `${heleTimer} ${heleTimer === 1 ? "time" : "timer"}`;
  const minuttord = `${restMinutter} ${restMinutter === 1 ? "minutt" : "minutter"}`;

  const panel = "fcm-panel rounded-xl border border-slate-700 bg-slate-950";
  const overskrift = { fontFamily: "Fraunces, ui-serif, Georgia, serif" };

  return (
    <section
      className="fcm-rot my-8 w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
      style={{ fontFamily: '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif' }}
      aria-labelledby={`${id}-overskrift`}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2 id={`${id}-overskrift`} className="text-2xl font-medium" style={overskrift}>
        Figur 5.6 – Følg lavtrykket
      </h2>
      <p className="mt-1">
        Et skjematisk frontlavtrykk beveger seg inn mot Vestlandet. Følg været på en stasjon i Bergen gjennom omtrent halvannet døgn.
        Dette er et undervisningseksempel, ikke et værvarsel.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className={knapp(false)} onClick={spillAv}>
          {spiller ? "Pause" : "Spill av"}
        </button>
        <button type="button" className={knapp(false)} onClick={() => settTid(0)}>
          Start på nytt
        </button>
        <label className="flex min-w-60 flex-1 items-center gap-3">
          <span className="font-medium">Tid</span>
          <input
            type="range"
            min={0}
            max={SLUTT}
            step={0.5}
            value={vistTid}
            aria-valuetext={tidTekst}
            onChange={(e) => settTid(Number(e.target.value))}
            className={`w-full accent-sky-400 ${FOKUS}`}
          />
          <span className="w-14 text-right font-semibold tabular-nums">{tidTekst}</span>
        </label>
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Velg fase">
        {FASER.map((f, i) => (
          <button key={f.navn} type="button" aria-pressed={fase === i} className={knapp(fase === i)} onClick={() => settTid(f.tid)}>
            {`${i + 1}. ${f.navn}`}
          </button>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <figure className={`${panel} overflow-hidden`}>
          <figcaption className="px-3 py-2 font-semibold">Bakkekart</figcaption>
          <div className="bg-[#0f172a]">
            <Kart t={tid} id={id} />
          </div>
          <div className="px-3 py-2 text-sm">
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {[
                ["#ef4444", "Varmfront (halvsirkler)", ""],
                ["#3b82f6", "Kaldfront (trekanter)", ""],
                ["#c084fc", "Okkludert front (begge)", "fcm-tegn-okklusjon"],
                ["#34d399", "Vind mot klokken", "fcm-tegn-vind"],
              ].map(([farge, tekst, klasse]) => (
                <li key={tekst} className="flex items-center gap-2">
                  <span aria-hidden="true" className={`inline-block w-6 border-t-4 ${klasse}`} style={{ borderColor: farge }} />
                  {tekst}
                </li>
              ))}
            </ul>
            <p className="mt-1">
              L er sentrum i lavtrykket. Isobarene går gjennom steder med samme lufttrykk, målt i hektopascal (hPa).
            </p>
          </div>
        </figure>
        <figure className={`${panel} overflow-hidden`}>
          <figcaption className="px-3 py-2 font-semibold">Loddrett snitt fra vest til øst</figcaption>
          <div className="bg-[#0f172a]">
            <Snitt t={tid} id={id} />
          </div>
          <p className="px-3 py-2 text-sm">
            Snittet viser lufta fra siden. Frontene står stille i figuren, og markøren viser hvor Bergen er i forhold til dem. Høyder og
            helninger er skjematiske.
          </p>
        </figure>
      </div>

      <h3 className="mt-3 font-semibold">Været i Bergen etter {tidTekst} (skjematiske verdier)</h3>
      <dl className="mt-1 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
        {malinger.map(([navn, verdi]) => (
          <div key={navn} className={`${panel} px-3 py-2`}>
            <dt className="text-sm">{navn}</dt>
            <dd className="text-lg font-semibold leading-snug tabular-nums">{verdi}</dd>
          </div>
        ))}
      </dl>

      <div className={`${panel} mt-3 p-3`} aria-live={spiller ? "off" : "polite"}>
        <p className="font-semibold">
          Fase {fase + 1}. {FASER[fase].navn}
        </p>
        <p className="mt-1">{FORKLARINGER[fase]}</p>
      </div>

      <div className={`${panel} mt-3 p-3`}>
        <h3 className="text-lg font-medium" style={overskrift}>
          Hvor fort flytter fronten seg?
        </h3>
        <div className="mt-2 grid gap-x-6 gap-y-2 md:grid-cols-3">
          <Regnevalg navn="Flytting mellom to kart" visning={`${strekning} km`} min={60} maks={900} steg={10} verdi={strekning} endre={setStrekning} />
          <Regnevalg
            navn="Tid mellom kartene"
            visning={`${mellomtid} ${mellomtid === 1 ? "time" : "timer"}`}
            min={1}
            maks={12}
            steg={1}
            verdi={mellomtid}
            endre={setMellomtid}
          />
          <Regnevalg navn="Avstand fra byen til fronten" visning={`${tilBy} km`} min={20} maks={600} steg={10} verdi={tilBy} endre={setTilBy} />
        </div>
        <p className="mt-2 tabular-nums">
          Fart = {strekning} km / {mellomtid} {mellomtid === 1 ? "time" : "timer"} = <strong>{fartTekst} km/t</strong>, som er{" "}
          <strong>{formater(fart / 3.6, 1)} m/s</strong> (del på 3,6).
        </p>
        <p className="tabular-nums">
          Tid til fronten når byen = {tilBy} km / {fartTekst} km/t = <strong>{formater(ventetid, 1)} timer</strong>, altså {timeord} og{" "}
          {minuttord}.
        </p>
        <p className="mt-1 text-sm">Dette er et anslag med valgte tall, og farten til en front er sjelden helt jevn.</p>
      </div>
    </section>
  );
}

export default FollowCycloneModel;
