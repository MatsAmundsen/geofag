import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";

/**
 * Naturfag (nat-*): gjenbrukte figurer fra Geofag 1 og 2 med naturfagnummer og egne bildetekster.
 * Figurene står som widget-blokker i src/lib/posts/nat-*.md. Spres inn i POSTER_WIDGETS i
 * poster-widget-renderer.tsx. Selve figurkomponentene er uendret.
 *
 * Kap. 7 Radioaktivitet:
 * - NatHalvering → GtHalveringFigur (Geofag 1, figur 7.6), her figur 7.3.
 * - NatHalveringstidLab → HalveringstidFigur (geotid-figurer.tsx), her figur 7.4.
 * OxygenIsotope (Geofag 2, paleo.tsx) brukes direkte uten nummer i en Innblikk-boks.
 */
const GtHalveringFigur = lazy(() =>
  import("@/components/diagrams/gt-halvering-figur").then((m) => ({ default: m.GtHalveringFigur })),
);
const HalveringstidFigur = lazy(() =>
  import("@/components/diagrams/geotid-figurer").then((m) => ({ default: m.HalveringstidFigur })),
);

export const POSTER_WIDGETS_NAT: Record<string, () => JSX.Element> = {
  NatHalvering: () => (
    <GtHalveringFigur
      heading="Figur 7.3 – Halveringstid: hvor mye er igjen?"
      aarEtikett="år"
      caption="For hver halveringstid blir halvparten av de radioaktive kjernene som er igjen, til datterkjerner: 64, 32, 16, 8 og 4. Andelen følger N = N₀ · (1/2)ⁿ. Hvilke kjerner som henfaller, er tilfeldig. Regneeksemplet bruker halveringstiden 5730 år for C-14 og gir en alder før kalibrering (Mangerud, 2025)."
    />
  ),
  NatHalveringstidLab: () => (
    <HalveringstidFigur
      heading="Figur 7.4 – Utforsk halveringstid for fire dateringsmetoder"
      tilfeldig
    />
  ),
};
