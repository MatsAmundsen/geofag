import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";

/**
 * Naturfag (nat-*): gjenbrukte figurer fra Geofag 1 og 2 med naturfagnummer og egne bildetekster.
 * Figurene står som widget-blokker i src/lib/posts/nat-*.md. Spres inn i POSTER_WIDGETS i
 * poster-widget-renderer.tsx. Selve figurkomponentene er uendret.
 *
 * Kap. 7 Radioaktivitet:
 * - NatHalvering → GtHalveringFigur (Geofag 1, figur 7.6), her figur 7.4.
 * - NatHalveringstidLab → HalveringstidFigur (geotid-figurer.tsx), her figur 7.5.
 * - NatUranserie (figur 7.3) og NatStralevern (figur 7.10) er egne naturfagfigurer.
 * - NatOksygenIsotop → OxygenIsotopeDiagram (Geofag 2, paleo.tsx), uten nummer i Innblikk-boksen
 *   «Stabile isotoper som klimaarkiv» i 7.1, med naturfag-overskrift (A2).
 */
// Naturfag-mobilvariant (DesignBOT, M1/M2): smal utforming på mobil, den gamle figuren når den er bred.
const GtHalveringFigur = lazy(() =>
  import("@/components/diagrams/nat-mobil-gamle").then((m) => ({ default: m.NatHalveringMobil })),
);
const HalveringstidFigur = lazy(() =>
  import("@/components/diagrams/geotid-figurer").then((m) => ({ default: m.HalveringstidFigur })),
);

// Naturfag-mobilvariant (DesignBOT, M1/M2): smal utforming på mobil, det gamle diagrammet når det er bredt.
const OxygenIsotopeDiagram = lazy(() =>
  import("@/components/diagrams/nat-mobil-gamle").then((m) => ({ default: m.NatOksygenIsotopMobil })),
);

const NatIsotopFigur = lazy(() =>
  import("@/components/diagrams/nat-isotop-figur").then((m) => ({ default: m.NatIsotopFigur })),
);

const NatSkjermingFigur = lazy(() =>
  import("@/components/diagrams/nat-skjerming-figur").then((m) => ({
    default: m.NatSkjermingFigur,
  })),
);

const NatCs137Figur = lazy(() =>
  import("@/components/diagrams/nat-cs137-figur").then((m) => ({ default: m.NatCs137Figur })),
);

const NatStraledoseFigur = lazy(() =>
  import("@/components/diagrams/nat-straledose-figur").then((m) => ({
    default: m.NatStraledoseFigur,
  })),
);

const NatDosestigeFigur = lazy(() =>
  import("@/components/diagrams/nat-dosestige-figur").then((m) => ({
    default: m.NatDosestigeFigur,
  })),
);

const NatC14Figur = lazy(() =>
  import("@/components/diagrams/nat-c14-figur").then((m) => ({ default: m.NatC14Figur })),
);

const NatPetFigur = lazy(() =>
  import("@/components/diagrams/nat-pet-figur").then((m) => ({ default: m.NatPetFigur })),
);

const NatUranserieFigur = lazy(() =>
  import("@/components/diagrams/nat-uranserie-figur").then((m) => ({
    default: m.NatUranserieFigur,
  })),
);

const NatStralevernFigur = lazy(() =>
  import("@/components/diagrams/nat-stralevern-figur").then((m) => ({
    default: m.NatStralevernFigur,
  })),
);

export const POSTER_WIDGETS_NAT: Record<string, () => JSX.Element> = {
  NatHalvering: () => (
    <GtHalveringFigur
      heading="Figur 7.4 – Halveringstid: hvor mye er igjen?"
      aarEtikett="år"
      caption="For hver halveringstid blir halvparten av de radioaktive kjernene som er igjen, til datterkjerner: 64, 32, 16, 8 og 4. Andelen følger N = N₀ · (1/2)ⁿ. Hvilke kjerner som henfaller, er tilfeldig. Regneeksemplet bruker halveringstiden 5730 år for C-14 og gir en alder før kalibrering (Mangerud, 2025)."
    />
  ),
  NatHalveringstidLab: () => (
    <HalveringstidFigur
      heading="Figur 7.5 – Utforsk halveringstid for fire dateringsmetoder"
      tilfeldig
    />
  ),
  NatOksygenIsotop: () => (
    <OxygenIsotopeDiagram heading="δ¹⁸O: To oksygenisotoper, to motsatte arkiver" />
  ),
  NatIsotop: () => <NatIsotopFigur />,
  NatSkjerming: () => <NatSkjermingFigur />,
  NatC14: () => <NatC14Figur />,
  NatCs137: () => <NatCs137Figur />,
  NatPet: () => <NatPetFigur />,
  NatStraledoseKilder: () => <NatStraledoseFigur />,
  NatDosestige: () => <NatDosestigeFigur />,
  NatUranserie: () => <NatUranserieFigur />,
  NatStralevern: () => <NatStralevernFigur />,
};
