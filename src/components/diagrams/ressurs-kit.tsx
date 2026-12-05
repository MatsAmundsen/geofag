/**
 * Felles tegnedeler for modellene i geografi kap. 6 (Naturressurser og arealbruk): tre, fisk, vindturbin,
 * boretårn, plattform og hytte. Alt er SVG og konstruert (ikke målestokk). Bygger på klima-modell-kit.
 */
import { r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";

/** Grantre med rot i (x, y). `vekst` 0–1: 0 er stubbe, små verdier er en ung plante. */
export function Tre({ x, y, h = 34, vekst = 1, farge = "#2f6b45", opacity = 1 }: { x: number; y: number; h?: number; vekst?: number; farge?: string; opacity?: number }) {
  if (opacity <= 0.01) return null;
  if (vekst <= 0.04) return <rect x={r1(x - 3)} y={r1(y - 5)} width={6} height={5} rx={1} fill="#8a6a4a" stroke="#3b2a1e" strokeWidth={0.8} opacity={op(opacity)} data-nocheck="" />;
  const hh = h * Math.max(0.18, vekst);
  const b = hh * 0.36;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <rect x={r1(x - 1.4)} y={r1(y - hh * 0.25)} width={2.8} height={r1(hh * 0.27)} fill="#3b2a1e" data-nocheck="" />
      <polygon points={`${r1(x)},${r1(y - hh)} ${r1(x - b)},${r1(y - hh * 0.2)} ${r1(x + b)},${r1(y - hh * 0.2)}`} fill={farge} data-nocheck="" />
      <polygon points={`${r1(x)},${r1(y - hh)} ${r1(x + b)},${r1(y - hh * 0.2)} ${r1(x + b * 0.15)},${r1(y - hh * 0.2)}`} fill="#000" opacity={0.18} data-nocheck="" />
    </g>
  );
}

/** Fisk sett fra siden, nese mot `retning` (1 = høyre). */
export function Fisk({ x, y, l = 22, farge = "#cbd5e1", retning = 1, opacity = 1 }: { x: number; y: number; l?: number; farge?: string; retning?: number; opacity?: number }) {
  if (opacity <= 0.01) return null;
  const h = l * 0.38;
  return (
    <g aria-hidden="true" opacity={op(opacity)} transform={`translate(${r1(x)} ${r1(y)}) scale(${retning} 1)`}>
      <path d={`M${r1(l / 2)} 0 Q ${r1(l * 0.1)} ${r1(-h)} ${r1(-l * 0.32)} 0 Q ${r1(l * 0.1)} ${r1(h)} ${r1(l / 2)} 0 Z`} fill={farge} stroke="#0b1520" strokeWidth={0.8} data-nocheck="" />
      <path d={`M${r1(-l * 0.3)} 0 L${r1(-l / 2)} ${r1(-h * 0.8)} L${r1(-l / 2)} ${r1(h * 0.8)} Z`} fill={farge} stroke="#0b1520" strokeWidth={0.8} data-nocheck="" />
      <circle cx={r1(l * 0.3)} cy={r1(-h * 0.15)} r={Math.max(1, l * 0.05)} fill="#0b1520" data-nocheck="" />
    </g>
  );
}

/** Vindturbin med fot i (x, y). `vinkel` i grader dreier rotoren. */
export function Vindturbin({ x, y, h = 120, vinkel = 0, opacity = 1 }: { x: number; y: number; h?: number; vinkel?: number; opacity?: number }) {
  if (opacity <= 0.01) return null;
  const nav: [number, number] = [x, y - h];
  const l = h * 0.48;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <path d={`M${r1(x - h * 0.03)} ${y} L${r1(x - h * 0.012)} ${r1(y - h)} L${r1(x + h * 0.012)} ${r1(y - h)} L${r1(x + h * 0.03)} ${y} Z`} fill="#e2e8f0" stroke="#475569" strokeWidth={0.8} data-nocheck="" />
      {[0, 120, 240].map((a) => {
        const r = ((a + vinkel) * Math.PI) / 180;
        const ex = nav[0] + Math.cos(r) * l;
        const ey = nav[1] + Math.sin(r) * l;
        const nx = -Math.sin(r) * h * 0.035;
        const ny = Math.cos(r) * h * 0.035;
        return <path key={a} d={`M${r1(nav[0])} ${r1(nav[1])} L${r1(nav[0] + (ex - nav[0]) * 0.25 + nx)} ${r1(nav[1] + (ey - nav[1]) * 0.25 + ny)} L${r1(ex)} ${r1(ey)} Z`} fill="#f8fafc" stroke="#64748b" strokeWidth={0.8} data-nocheck="" />;
      })}
      <circle cx={nav[0]} cy={nav[1]} r={h * 0.035} fill="#cbd5e1" stroke="#475569" data-nocheck="" />
    </g>
  );
}

/** Boretårn på land med fot i (x, y) og et rør ned til `dyp`. */
export function Boretaarn({ x, y, h = 70, dyp, opacity = 1, farge = "#cbd5e1" }: { x: number; y: number; h?: number; dyp?: number; opacity?: number; farge?: string }) {
  if (opacity <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      {dyp ? <line x1={x} y1={y} x2={x} y2={dyp} stroke="#94a3b8" strokeWidth={3} /> : null}
      <path d={`M${x - h * 0.28} ${y} L${x} ${y - h} L${x + h * 0.28} ${y} M${x - h * 0.19} ${y - h * 0.33} L${x + h * 0.19} ${y - h * 0.33} M${x - h * 0.1} ${y - h * 0.66} L${x + h * 0.1} ${y - h * 0.66} M${x - h * 0.19} ${y - h * 0.33} L${x + h * 0.1} ${y - h * 0.66} M${x + h * 0.19} ${y - h * 0.33} L${x - h * 0.1} ${y - h * 0.66}`} stroke={farge} strokeWidth={2.2} fill="none" />
      <rect x={x - h * 0.34} y={y - 4} width={h * 0.68} height={6} fill="#64748b" data-nocheck="" />
    </g>
  );
}

/** Plattform til havs: dekk i høyde `y - 26` over havflaten `y`, bein ned til `bunn`. */
export function Plattform({ x, y, bunn, opacity = 1, k = 1 }: { x: number; y: number; bunn: number; opacity?: number; k?: number }) {
  if (opacity <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      {[-30, -10, 10, 30].map((d) => <line key={d} x1={x + d * k} y1={y - 26 * k} x2={x + d * 1.25} y2={bunn} stroke="#94a3b8" strokeWidth={3} />)}
      <rect x={x - 46 * k} y={y - 40 * k} width={92 * k} height={14 * k} fill="#e2e8f0" stroke="#334155" data-nocheck="" />
      <rect x={x - 30 * k} y={y - 58 * k} width={30 * k} height={18 * k} fill="#f97316" stroke="#334155" data-nocheck="" />
      <path d={`M${x + 14 * k} ${y - 40 * k} L${x + 22 * k} ${y - 92 * k} L${x + 30 * k} ${y - 40 * k}`} stroke="#e2e8f0" strokeWidth={2} fill="none" />
    </g>
  );
}

/** Lite hus sett ovenfra på et kart. */
export function HusOppe({ x, y, s = 10, farge = "#e7c9a5", opacity = 1 }: { x: number; y: number; s?: number; farge?: string; opacity?: number }) {
  if (opacity <= 0.01) return null;
  return (
    <g aria-hidden="true" opacity={op(opacity)}>
      <rect x={r1(x - s / 2)} y={r1(y - s / 2)} width={s} height={s} fill={farge} stroke="#3f2f22" strokeWidth={1} data-nocheck="" />
      <line x1={r1(x - s / 2)} y1={y} x2={r1(x + s / 2)} y2={y} stroke="#7c4a32" strokeWidth={1.4} data-nocheck="" />
    </g>
  );
}
