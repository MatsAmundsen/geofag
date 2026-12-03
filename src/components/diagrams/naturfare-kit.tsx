/**
 * Felles tegnedeler for modellene i geografi kap. 5 (Naturfare og katastrofer): hus, varslingsmast og
 * nummerskilt. Alt er SVG og konstruert (ikke målestokk). Bygger på klima-modell-kit fra kapittel 4.
 */
import { op } from "./klima-modell-geo";

/** Enkelt hus med saltak. `y` er grunnlinjen. `svak` gir lettere bygg (tynnere vegger, ingen grunnmur). */
export function Hus({ x, y, w = 26, farge = "#c9a27a", tak = "#5b3a2e", svak = false, opacity = 1, ring }: { x: number; y: number; w?: number; farge?: string; tak?: string; svak?: boolean; opacity?: number; ring?: string }) {
  if (opacity <= 0.01) return null;
  const h = w * 0.62;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      {ring ? <ellipse cx={x + w / 2} cy={y - h / 2} rx={w * 0.95} ry={w * 0.85} fill="none" stroke={ring} strokeWidth={3} strokeDasharray="5 4" /> : null}
      {!svak ? <rect x={x - 1} y={y - 3} width={w + 2} height={4} fill="#6b6b6b" data-nocheck="" /> : null}
      <rect x={x} y={y - h} width={w} height={h - (svak ? 0 : 3)} fill={farge} stroke="#1c140f" strokeWidth={svak ? 0.8 : 1.4} data-nocheck="" />
      <polygon points={`${x - 3},${y - h} ${x + w / 2},${y - h - w * 0.45} ${x + w + 3},${y - h}`} fill={tak} stroke="#1c140f" strokeWidth={1} data-nocheck="" />
      <rect x={x + w * 0.18} y={y - h * 0.7} width={w * 0.22} height={h * 0.25} fill="#ffe8a3" opacity={0.85} data-nocheck="" />
      <rect x={x + w * 0.58} y={y - h * 0.55} width={w * 0.2} height={h * 0.5} fill="#3a2b25" data-nocheck="" />
    </g>
  );
}

/** Varslingsmast med lydbølger (varsling når fram). */
export function Varsel({ x, y, opacity = 1, farge = "#facc15" }: { x: number; y: number; opacity?: number; farge?: string }) {
  if (opacity <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <line x1={x} y1={y} x2={x} y2={y - 46} stroke="#cbd5e1" strokeWidth={3} />
      <rect x={x - 7} y={y - 56} width={14} height={12} rx={2} fill={farge} stroke="#1f2937" strokeWidth={1.2} />
      {[12, 22, 32].map((r, i) => (
        <path key={r} d={`M${x + 9} ${y - 50 - r * 0.6} A ${r} ${r} 0 0 1 ${x + 9} ${y - 50 + r * 0.6}`} fill="none" stroke={farge} strokeWidth={2.4} opacity={1 - i * 0.25} />
      ))}
    </g>
  );
}

/** Mørk sirkel med bokstav eller tall, f.eks. A og B for to samfunn. */
export function Skilt({ x, y, tekst, farge = "#e8eef2", bak = "#0f1c29", opacity = 1 }: { x: number; y: number; tekst: string; farge?: string; bak?: string; opacity?: number }) {
  if (opacity <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <circle cx={x} cy={y} r={15} fill={bak} stroke={farge} strokeWidth={2.4} />
      <text x={x} y={y + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill={farge} data-nocheck="">
        {tekst}
      </text>
    </g>
  );
}
