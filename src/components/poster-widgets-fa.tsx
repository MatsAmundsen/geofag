import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Figurene i Geofag 1, kapitlet «Feltarbeid» (kapittel 14, figur 14.1–14.5). Nummereres med
 * figurSerie("feltarbeid"). Tre figurer er nye trinnfigurer (fa-*-figur.tsx). De andre er de eksisterende
 * figurene med nummerert overskrift. Forklaringsbokser og videoer har ikke nummer.
 */
const figur = figurSerie("feltarbeid");

const FaJordprofilFigur = lazy(() =>
  import("@/components/diagrams/fa-jordprofil-figur").then((m) => ({
    default: m.FaJordprofilFigur,
  })),
);
const FaUsikkerhetFigur = lazy(() =>
  import("@/components/diagrams/fa-usikkerhet-figur").then((m) => ({
    default: m.FaUsikkerhetFigur,
  })),
);
const FaTolkningFigur = lazy(() =>
  import("@/components/diagrams/fa-tolkning-figur").then((m) => ({ default: m.FaTolkningFigur })),
);
const FeltmetodeFigur = lazy(() =>
  import("@/components/diagrams/felt-figurer").then((m) => ({ default: m.FeltmetodeFigur })),
);
const FeltbokDiagram = lazy(() =>
  import("@/components/diagrams/ressurser").then((m) => ({ default: m.FeltbokDiagram })),
);

export const POSTER_WIDGETS_FA: Record<string, () => JSX.Element> = {
  FaMetoder: () => (
    <FeltmetodeFigur
      heading={figur.overskrift(1, "Metoder i felt: strøk og fall, og vannføring med flottør")}
    />
  ),
  FaJordprofil: () => (
    <FaJordprofilFigur
      heading={figur.overskrift(2, "En podsolprofil lag for lag")}
      caption="Podsol er den vanligste typen jordsmonn i Norge. Under råhumusen ligger bleikjord, utfellingslag og upåvirket undergrunn (Bratberg og Svendgård-Stokke, 2026). Profilen er skjematisk, og lagtykkelsene er konstruerte."
    />
  ),
  FaFeltbok: () => <FeltbokDiagram heading={figur.overskrift(3, "Feltbok · eksempel")} />,
  FaUsikkerhet: () => (
    <FaUsikkerhetFigur
      heading={figur.overskrift(4, "Én måling er ikke nok")}
      caption="En mobil har under åpen himmel en nøyaktighet på ca. 5 m og blir dårligere nær bygninger, bruer og trær (GPS.gov, u.å.). Gjentatte målinger gir et gjennomsnitt og viser spredningen. Tidene for flottøren er et konstruert eksempel."
    />
  ),
  FaTolkning: () => (
    <FaTolkningFigur
      heading={figur.overskrift(5, "Fra hypotese til tolkning")}
      caption="Sortert sand og grus i lag støtter hypotesen om en breelvavsetning, mens usortert materiale med store blokker peker mot morene. Åsryggen er et konstruert eksempel."
    />
  ),
};
