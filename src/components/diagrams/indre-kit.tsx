/**
 * Felles tegnedeler for trinnfigurene i geografi kap. 2 (Indre krefter): farger for lagene i jorda,
 * gradienter, vulkankjegle, jordskjelvstjerne og stigende dråper (magma eller vann). Alt er SVG og
 * konstruert (ikke målestokk). Bygger på klima-modell-kit fra kapittel 4.
 */
import type { ReactNode } from "react";
import { r1 } from "./steg-kit";
import { op, type P } from "./klima-modell-geo";
import { KlimaDefs } from "./klima-modell-kit";

/** Fargene er like i alle figurene i kapitlet: rødt og oransje er varmt og stigende, blått er kaldt og synkende. */
export const IK = {
  tekst: "#e8eef2",
  dempet: "#a9b8c4",
  kontinent: "#c8a97e",
  kontinentMork: "#8a6d4a",
  havbunn: "#56636f",
  havbunnLys: "#7b8a97",
  litMantel: "#6e5a52",
  asteno: "#b4532a",
  mantel: "#9a4a2c",
  magma: "#ff7a45",
  magmaLys: "#ffb347",
  varm: "#ff5a3c",
  varmLys: "#fca5a5",
  kald: "#60a5fa",
  kaldLys: "#bfdbfe",
  vann: "#7dd3fc",
  sediment: "#d9c48f",
  is: "#eef6fb",
  skjelv: "#fde047",
  pbolge: "#fbbf24",
  sbolge: "#c084fc",
  bevegelse: "#f1f5f9",
} as const;

/** Gradienter for hav, himmel, astenosfære og mantel. `id` er prefikset (unikt per figur). */
export function IndreDefs({ id, children }: { id: string; children?: ReactNode }) {
  return (
    <KlimaDefs id={id}>
      <linearGradient id={`${id}-him`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1d3550" />
        <stop offset="100%" stopColor="#4d7697" />
      </linearGradient>
      <linearGradient id={`${id}-hav`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2f78ab" />
        <stop offset="100%" stopColor="#123a59" />
      </linearGradient>
      <linearGradient id={`${id}-asteno`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#a8492a" />
        <stop offset="100%" stopColor="#7a2f1d" />
      </linearGradient>
      <linearGradient id={`${id}-kont`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d4b68a" />
        <stop offset="100%" stopColor="#9c7c55" />
      </linearGradient>
      <linearGradient id={`${id}-litm`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#6e5a52" />
        <stop offset="100%" stopColor="#5a463f" />
      </linearGradient>
      <radialGradient id={`${id}-glod`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffd27a" stopOpacity="0.95" />
        <stop offset="60%" stopColor="#ff7a45" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#ff7a45" stopOpacity="0" />
      </radialGradient>
      {children}
    </KlimaDefs>
  );
}

/** Jordskjelvstjerne med valgfrie ringer som pulserer utover (`fase` 0–1). */
export function Stjerne({ x, y, r = 11, opacity = 1, fase, farge = IK.skjelv }: { x: number; y: number; r?: number; opacity?: number; fase?: number; farge?: string }) {
  if (opacity <= 0.01) return null;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${r1(x + Math.cos(a) * rr)},${r1(y + Math.sin(a) * rr)}`);
  }
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      {fase !== undefined
        ? [0, 0.5].map((o) => {
            const t = (fase + o) % 1;
            return <circle key={o} cx={x} cy={y} r={r1(r + t * r * 2.6)} fill="none" stroke={farge} strokeWidth={2} opacity={op(1 - t)} data-nocheck="" />;
          })
        : null}
      <polygon points={pts.join(" ")} fill={farge} stroke="#3b2a05" strokeWidth={1.2} />
    </g>
  );
}

/**
 * Vulkankjegle med grunnlinje y, topp i (x, y − h) og bredde w. `bratt` gir stratovulkan (rett og bratt),
 * ellers skjoldvulkan (slak, hvelvet). `aktiv` tegner glød i krateret.
 */
export function Vulkan({ x, y, h, w, bratt = true, aktiv = 0, farge = "#6b5b53", opacity = 1 }: { x: number; y: number; h: number; w: number; bratt?: boolean; aktiv?: number; farge?: string; opacity?: number }) {
  if (opacity <= 0.01 || h < 1) return null;
  const k = w * (bratt ? 0.07 : 0.12);
  const d = bratt
    ? `M${r1(x - w / 2)} ${y} Q ${r1(x - w * 0.18)} ${r1(y - h * 0.35)} ${r1(x - k)} ${r1(y - h)} L${r1(x + k)} ${r1(y - h)} Q ${r1(x + w * 0.18)} ${r1(y - h * 0.35)} ${r1(x + w / 2)} ${y} Z`
    : `M${r1(x - w / 2)} ${y} Q ${r1(x - w * 0.3)} ${r1(y - h * 1.02)} ${r1(x - k)} ${r1(y - h)} L${r1(x + k)} ${r1(y - h)} Q ${r1(x + w * 0.3)} ${r1(y - h * 1.02)} ${r1(x + w / 2)} ${y} Z`;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <path d={d} fill={farge} stroke="#2a211d" strokeWidth={1.4} />
      <path d={`M${r1(x - k)} ${r1(y - h)} Q ${x} ${r1(y - h + Math.max(3, h * 0.06))} ${r1(x + k)} ${r1(y - h)}`} fill="none" stroke="#1c1512" strokeWidth={2} data-nocheck="" />
      {aktiv > 0.01 ? <ellipse cx={x} cy={r1(y - h + 2)} rx={r1(k * 1.2)} ry={4} fill={IK.magmaLys} opacity={op(aktiv)} data-nocheck="" /> : null}
    </g>
  );
}

/** Dråper som stiger langs en bane (magma eller vann). `fase` 0–1 går rundt; reduced motion gir faste dråper. */
export function Draper({ pts, farge, antall = 4, fase, r = 5, opacity = 1, kant = "#3b0f05" }: { pts: P[]; farge: string; antall?: number; fase: number; r?: number; opacity?: number; kant?: string }) {
  if (opacity <= 0.01 || pts.length < 2) return null;
  const tot = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) || 1;
  const ved = (t: number): P => {
    let m = t * tot;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (m <= l) return [pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * m) / (l || 1), pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * m) / (l || 1)];
      m -= l;
    }
    return pts[pts.length - 1];
  };
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      {Array.from({ length: antall }, (_, i) => {
        const t = (fase + i / antall) % 1;
        const p = ved(t);
        const kantT = Math.min(1, t * 5, (1 - t) * 5);
        return <ellipse key={i} cx={r1(p[0])} cy={r1(p[1])} rx={r} ry={r1(r * 1.25)} fill={farge} stroke={kant} strokeOpacity={0.5} strokeWidth={1} opacity={op(0.3 + 0.7 * kantT)} data-nocheck="" />;
      })}
    </g>
  );
}
