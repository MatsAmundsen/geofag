import type { ReactNode } from "react";
import { figureFont } from "./isbre-kit";

/**
 * Nuklidesymbol med nukleontall oppe og atomnummer nede til venstre, stablet (¹⁴₆C). Egen fil uten komponenter,
 * så react-refresh ikke gir advarsel (M7).
 */
export function nuklide(
  a: string,
  z: string,
  sym: string,
  size: number,
  scale: number,
  key = `${a}-${z}-${sym}`,
): ReactNode {
  const fp = figureFont(size, scale);
  const fs = Math.min(fp, figureFont(size * 0.72, scale));
  const w = (t: string) => t.replace(/m/g, "mm").replace(/−/g, "--").length * 0.52 * fs;
  const wa = w(a);
  const wz = w(z);
  const bred = Math.max(wa, wz);
  const r = (v: number) => Math.round(v * 10) / 10;
  return (
    <tspan key={key}>
      <tspan fontSize={fs} dy={r(-0.42 * fp)} dx={r(bred - wa)}>
        {a}
      </tspan>
      <tspan fontSize={fs} dx={r(-wz)} dy={r(0.42 * fp + 0.3 * fp)}>
        {z}
      </tspan>
      <tspan dy={r(-0.3 * fp)} dx={r(0.04 * fp)}>
        {sym}
      </tspan>
    </tspan>
  );
}
