import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Figurene i Geofag 1, kapitlet «Skred» (kapittel 12, figur 12.1–12.7). Nummereres med figurSerie("skred").
 * To figurer er nye trinnfigurer (sr-*-figur.tsx). De andre er de eksisterende figurene med nummerert
 * overskrift. Forklaringsbokser og videoer har ikke nummer.
 */
const figur = figurSerie("skred");

const SrKvikkleireDannelseFigur = lazy(() =>
  import("@/components/diagrams/sr-kvikkleire-dannelse-figur").then((m) => ({
    default: m.SrKvikkleireDannelseFigur,
  })),
);
const SrStabiliseringFigur = lazy(() =>
  import("@/components/diagrams/sr-stabilisering-figur").then((m) => ({
    default: m.SrStabiliseringFigur,
  })),
);
const SkredKrefterFigur = lazy(() =>
  import("@/components/diagrams/skred-figurer").then((m) => ({ default: m.SkredKrefterFigur })),
);
const SkredTyperFigur = lazy(() =>
  import("@/components/diagrams/skred-figurer").then((m) => ({ default: m.SkredTyperFigur })),
);
const KvikkleireBakoverFigur = lazy(() =>
  import("@/components/diagrams/skred-figurer").then((m) => ({
    default: m.KvikkleireBakoverFigur,
  })),
);
const FjellskredBolgeDiagram = lazy(() =>
  import("@/components/diagrams/skred").then((m) => ({ default: m.FjellskredBolgeDiagram })),
);
const SkredSonerDiagram = lazy(() =>
  import("@/components/diagrams/skred").then((m) => ({ default: m.SkredSonerDiagram })),
);

export const POSTER_WIDGETS_SR: Record<string, () => JSX.Element> = {
  SrKrefter: () => (
    <SkredKrefterFigur heading={figur.overskrift(1, "Krefter i en skråning: helning og vann")} />
  ),
  SrTyper: () => (
    <SkredTyperFigur heading={figur.overskrift(2, "Skredtyper: hvor i landskapet går de?")} />
  ),
  SrKvikkDannelse: () => (
    <SrKvikkleireDannelseFigur
      heading={figur.overskrift(3, "Fra marin leire til kvikkleire")}
      caption="Marin leire avsatt i saltvann får en åpen korthusstruktur. Når ferskt grunnvann har vasket ut saltet, kan leira bli kvikk, og overbelastes den, kollapser strukturen (NGU, u.å.-a; NVE, 2021b). Snittet og nærbildet er skjematiske og ikke i målestokk."
    />
  ),
  SrKvikkleire: () => (
    <KvikkleireBakoverFigur
      heading={figur.overskrift(4, "Kvikkleireskred som sprer seg bakover")}
    />
  ),
  SrFjellskred: () => (
    <FjellskredBolgeDiagram heading={figur.overskrift(5, "Fjellskred i fjord blir flodbølge")} />
  ),
  SrStabilisering: () => (
    <SrStabiliseringFigur
      heading={figur.overskrift(6, "Tre tiltak for en tryggere leirskråning")}
      caption="Senke terrenget på toppen, fylle masse i bunnen som motvekt og erosjonssikre bekken bedrer stabiliteten i en leirskråning (NGU, u.å.-c). Skråningen er konstruert og ikke i målestokk."
    />
  ),
  SrSoner: () => (
    <SkredSonerDiagram heading={figur.overskrift(7, "Der skredet løsner, går og stopper")} />
  ),
};
