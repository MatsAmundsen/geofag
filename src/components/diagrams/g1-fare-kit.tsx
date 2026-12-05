/**
 * Felles farger og tegnedeler for trinnfigurene i Geofag 1-kapitlene om jordskjelv og vulkaner
 * (naturfarer). Bygger på indre-kit (geografi kap. 2) slik at fargene betyr det samme på tvers av fagene:
 * gult er jordskjelv, ravgult er P-bølger, lilla er S-bølger, rosa er overflatebølger, oransje er magma og
 * varme, blått er vann og kaldt. Alt er SVG og konstruert (ikke målestokk).
 */
import { r1 } from "./steg-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { IK } from "./indre-kit";

export const GK = {
  ...IK,
  overflate: "#fb7185",
  overflateLys: "#fecdd3",
  fjell: "#5d6670",
  fjellLys: "#8b96a1",
  blott: "#b08a5a",
  blottLys: "#d9b98a",
  sand: "#e3c98f",
  aske: "#9ca3af",
  askeMork: "#4b5563",
  pyro: "#f59e0b",
  lahar: "#8b5e34",
  gass: "#c4b5fd",
  co2: "#a78bfa",
  lava: "#ff5a1f",
  vei: "#e5e7eb",
  gnss: "#34d399",
  varsel: "#facc15",
  kodeGronn: "#22c55e",
  kodeGul: "#eab308",
  kodeOransje: "#f97316",
  kodeRod: "#ef4444",
} as const;

/** Etiketthjelper med felles stil (halo mot mørk bakgrunn). */
export type LabExtra = { at?: P; badge?: P; color?: string; size?: number; weight?: number; anchor?: "start" | "middle" | "end"; narrowHide?: boolean; halo?: string };

/** Liten seismograf (instrumenthus) med strek, f.eks. en målestasjon på et kart. */
export function Stasjon({ x, y, farge = "#e2e8f0", opacity = 1 }: { x: number; y: number; farge?: string; opacity?: number }) {
  if (opacity <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <polygon points={`${x},${y - 13} ${x + 11},${y + 7} ${x - 11},${y + 7}`} fill={farge} stroke="#0f172a" strokeWidth={1.6} />
      <circle cx={x} cy={y + 1} r={2.6} fill="#0f172a" data-nocheck="" />
    </g>
  );
}

/** GNSS-mottaker (trekant på stang) med pil som viser bevegelse. */
export function Gnss({ x, y, dx, dy, opacity = 1 }: { x: number; y: number; dx: number; dy: number; opacity?: number }) {
  if (opacity <= 0.01) return null;
  const l = Math.hypot(dx, dy);
  const ux = l > 0 ? dx / l : 0;
  const uy = l > 0 ? dy / l : 0;
  const ex = x + dx;
  const ey = y + dy;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <rect x={x - 6} y={y - 6} width={12} height={12} rx={2} fill={GK.gnss} stroke="#052e22" strokeWidth={1.4} />
      {l > 6 ? (
        <>
          <line x1={x} y1={y} x2={r1(ex - ux * 7)} y2={r1(ey - uy * 7)} stroke={GK.gnss} strokeWidth={3} strokeLinecap="round" />
          <polygon
            points={`${r1(ex)},${r1(ey)} ${r1(ex - ux * 11 - uy * 6)},${r1(ey - uy * 11 + ux * 6)} ${r1(ex - ux * 11 + uy * 6)},${r1(ey - uy * 11 - ux * 6)}`}
            fill={GK.gnss}
            stroke="#052e22"
            strokeWidth={1}
            data-nocheck=""
          />
        </>
      ) : null}
    </g>
  );
}

/** Seismogramspor i en boks. `amp(t)` gir utslag for t i 0–1; `slutt` kutter sporet (tegnes fram). */
export function Spor({ x, y, w, h, amp, slutt = 1, farge = "#111827", bak = "#f8fafc", opacity = 1, n = 260 }: { x: number; y: number; w: number; h: number; amp: (t: number) => number; slutt?: number; farge?: string; bak?: string; opacity?: number; n?: number }) {
  if (opacity <= 0.01) return null;
  const midt = y + h / 2;
  const pts: P[] = [];
  const m = Math.max(1, Math.round(n * Math.max(0, Math.min(1, slutt))));
  for (let i = 0; i <= m; i++) {
    const t = i / n;
    pts.push([x + 10 + t * (w - 20), midt + amp(t)]);
  }
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <rect x={x} y={y} width={w} height={h} rx={7} fill={bak} stroke="#334155" strokeWidth={1.4} />
      <line x1={x + 10} y1={midt} x2={x + w - 10} y2={midt} stroke="#cbd5e1" strokeWidth={1} data-nocheck="" />
      {pts.length > 1 ? <path d={linjeD(pts)} stroke={farge} strokeWidth={1.6} fill="none" data-nocheck="" /> : null}
    </g>
  );
}

/** Deterministisk «støy» uten Math.random (samme tegning hver gang). */
export const sus = (t: number, k = 1) => Math.sin(t * 91.7 * k) * 0.5 + Math.sin(t * 213.3 * k + 1.3) * 0.3 + Math.sin(t * 37.1 * k + 0.4) * 0.2;
