/**
 * Felles hjelpere for figurene i Naturfag kapittel 6 «Bølger og trådløs kommunikasjon» (nat-*-figur.tsx).
 * Bygger på nat-kit.tsx (NatFigur, NatStegFigur, T, Pil, NAT). Alle figurene har bred (960 enheter) og smal
 * (360 enheter) utforming. Tekst er minst 18 enheter i bred og 15 enheter i smal utforming, så figureFont
 * ikke trenger å forstørre den mye ved de minste bredden for hver utforming.
 */
import type { ReactNode } from "react";
import { T } from "./nat-kit";
import { BK } from "./nat-bolge-util";

/** Bakgrunnspanel med avrundede hjørner. */
export function Panel({ x, y, w, h, fill = BK.flate }: { x: number; y: number; w: number; h: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={12} fill={fill} stroke={BK.kant} strokeWidth={1.5} />;
}

/** Målepil med tekst (for amplitude, bølgelengde osv.). Loddrett eller vannrett. */
export function Maal({
  x1,
  y1,
  x2,
  y2,
  farge,
  tekst,
  scale,
  size,
  tx,
  ty,
  anchor = "middle",
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  farge: string;
  tekst: ReactNode;
  scale: number;
  size: number;
  tx: number;
  ty: number;
  anchor?: "start" | "middle" | "end";
}) {
  const vannrett = Math.abs(y2 - y1) < Math.abs(x2 - x1);
  const e = 7;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={farge} strokeWidth={2.5} />
      {vannrett ? (
        <>
          <line x1={x1} y1={y1 - e} x2={x1} y2={y1 + e} stroke={farge} strokeWidth={2.5} />
          <line x1={x2} y1={y2 - e} x2={x2} y2={y2 + e} stroke={farge} strokeWidth={2.5} />
        </>
      ) : (
        <>
          <line x1={x1 - e} y1={y1} x2={x1 + e} y2={y1} stroke={farge} strokeWidth={2.5} />
          <line x1={x2 - e} y1={y2} x2={x2 + e} y2={y2} stroke={farge} strokeWidth={2.5} />
        </>
      )}
      <T x={tx} y={ty} size={size} scale={scale} fill={farge} anchor={anchor} weight={700}>
        {tekst}
      </T>
    </g>
  );
}
