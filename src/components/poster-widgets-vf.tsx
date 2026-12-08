import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Figurene i Geofag 1, kapitlet «Vann og flom» (kapittel 11, figur 11.1–11.8). Nummereres med
 * figurSerie("vann-og-flom"). Fire figurer er nye trinnfigurer (vf-*-figur.tsx). De andre er de eksisterende
 * figurene med nummerert overskrift. Forklaringsbokser og videoer har ikke nummer.
 */
const figur = figurSerie("vann-og-flom");

const VfNedbortyperFigur = lazy(() =>
  import("@/components/diagrams/vf-nedbortyper-figur").then((m) => ({
    default: m.VfNedbortyperFigur,
  })),
);
const VfNedborfeltFigur = lazy(() =>
  import("@/components/diagrams/vf-nedborfelt-figur").then((m) => ({
    default: m.VfNedborfeltFigur,
  })),
);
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
  VfNedbortyper: () => (
    <VfNedbortyperFigur
      heading={figur.overskrift(
        2,
        "Tre måter lufta løftes på: frontnedbør, orografisk nedbør og byger",
      )}
      caption="Nedbør dannes når fuktig luft løftes og kjøles ned. Lufta kan løftes i en front, av et fjell eller av oppvarming fra bakken (Sivle, 2026; MetLex, 2026a; Dannevig, Bjørndalen og Sivle, 2026). På lesiden av fjellet blir det regnskygge (SNL, 2026). Snittene er skjematiske."
    />
  ),
  VfNedborfelt: () => (
    <VfNedborfeltFigur
      heading={figur.overskrift(3, "Nedbørsfelt og vannskille")}
      caption="Vannskillet avgrenser nedbørsfeltet. Alt vannet innenfor renner til samme vassdrag, og nedbøren går ut igjen som avrenning eller fordampning eller lagres i feltet (Heggstad og Rosvold, 2026; MetLex, 2026b). Feltet er konstruert."
    />
  ),
  VfAkvifer: () => (
    <AkviferFigur heading={figur.overskrift(4, "Akvifer: grunnvann i porer og sprekker")} />
  ),
  VfHydrogram: () => (
    <HydrogramFigur
      heading={figur.overskrift(
        5,
        "To hydrogram ved siden av hverandre: regnflom og snøsmelteflom",
      )}
    />
  ),
  VfHans: () => (
    <HansNedborFigur heading={figur.overskrift(6, "Hans 2023: tre døgn med rekordnedbør")} />
  ),
  VfTetteFlater: () => (
    <VfTetteFlaterFigur
      heading={figur.overskrift(7, "Fra skog til by: mer avrenning og høyere flomtopp")}
      caption="Tette flater gir mer og raskere overflateavrenning, mindre infiltrasjon og høyere flomtopp. Infiltrasjon og trygge flomveier demper flommen (NVE, u.å.-e, u.å.-h). Landskapet og kurvene er konstruerte og viser ikke målte verdier."
    />
  ),
  VfMagasin: () => (
    <VfMagasinFigur
      heading={figur.overskrift(8, "Magasinet demper flommen")}
      caption="Et magasin med ledig plass holder tilbake en del av flommen, slik at toppen nedstrøms blir lavere. Effekten blir mindre jo større flommen er (NVE, 2023). Minstevannføring sikrer vann i elva nedenfor dammen (NVE, u.å.-d). Dalen og kurvene er konstruerte."
    />
  ),
};
