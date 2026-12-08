import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Figurene i Geofag 1, kapitlet «Vann og flom» (kapittel 11, figur 11.1–11.6). Nummereres med
 * figurSerie("vann-og-flom"). To figurer er nye trinnfigurer (vf-*-figur.tsx). De andre er de eksisterende
 * figurene med nummerert overskrift. Forklaringsbokser og videoer har ikke nummer.
 */
const figur = figurSerie("vann-og-flom");

const VfTetteFlaterFigur = lazy(() =>
  import("@/components/diagrams/vf-tette-flater-figur").then((m) => ({
    default: m.VfTetteFlaterFigur,
  })),
);
const VfMagasinFigur = lazy(() =>
  import("@/components/diagrams/vf-magasin-figur").then((m) => ({ default: m.VfMagasinFigur })),
);
const KretslopFigur = lazy(() =>
  import("@/components/diagrams/vannflom-figurer").then((m) => ({ default: m.KretslopFigur })),
);
const AkviferFigur = lazy(() =>
  import("@/components/diagrams/vannflom-figurer").then((m) => ({ default: m.AkviferFigur })),
);
const HydrogramFigur = lazy(() =>
  import("@/components/diagrams/vannflom-figurer").then((m) => ({ default: m.HydrogramFigur })),
);
const HansNedborFigur = lazy(() =>
  import("@/components/diagrams/vannflom-figurer").then((m) => ({ default: m.HansNedborFigur })),
);

export const POSTER_WIDGETS_VF: Record<string, () => JSX.Element> = {
  VfKretslop: () => (
    <KretslopFigur
      heading={figur.overskrift(1, "Det hydrologiske kretsløpet: fra hav til fjell og tilbake")}
    />
  ),
  VfAkvifer: () => (
    <AkviferFigur heading={figur.overskrift(2, "Akvifer: grunnvann i porer og sprekker")} />
  ),
  VfHydrogram: () => (
    <HydrogramFigur
      heading={figur.overskrift(
        3,
        "To hydrogram ved siden av hverandre: regnflom og snøsmelteflom",
      )}
    />
  ),
  VfHans: () => (
    <HansNedborFigur heading={figur.overskrift(4, "Hans 2023: tre døgn med rekordnedbør")} />
  ),
  VfTetteFlater: () => (
    <VfTetteFlaterFigur
      heading={figur.overskrift(5, "Fra skog til by: mer avrenning og høyere flomtopp")}
      caption="Tette flater gir mer og raskere overflateavrenning, mindre infiltrasjon og høyere flomtopp. Infiltrasjon og trygge flomveier demper flommen (NVE, u.å.-e, u.å.-h). Landskapet og kurvene er konstruerte og viser ikke målte verdier."
    />
  ),
  VfMagasin: () => (
    <VfMagasinFigur
      heading={figur.overskrift(6, "Magasinet demper flommen")}
      caption="Et magasin med ledig plass holder tilbake en del av flommen, slik at toppen nedstrøms blir lavere. Effekten blir mindre jo større flommen er (NVE, 2023). Minstevannføring sikrer vann i elva nedenfor dammen (NVE, u.å.-d). Dalen og kurvene er konstruerte."
    />
  ),
};
