import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";
import { LandskapBlokkFigurLat } from "@/components/diagrams/prosess-figurer-lat";

/**
 * Figurene i Geofag 1, kapitlet «Landformer» (kapittel 9, figur 9.1–9.10). Nummereres med
 * figurSerie("landformer"). To figurer er nye trinnfigurer (lf-*-figur.tsx). De andre er de eksisterende
 * figurene med nummerert overskrift. Fotografier og videoer har ikke nummer.
 */
const figur = figurSerie("landformer");

const LfKarstFigur = lazy(() =>
  import("@/components/diagrams/lf-karst-figur").then((m) => ({ default: m.LfKarstFigur })),
);
const LfElveforbygningFigur = lazy(() =>
  import("@/components/diagrams/lf-elveforbygning-figur").then((m) => ({
    default: m.LfElveforbygningFigur,
  })),
);
const Forvitringsformer = lazy(() =>
  import("@/components/diagrams/landformer-figurer").then((m) => ({
    default: m.Forvitringsformer,
  })),
);
const HjulstromInteraktiv = lazy(() =>
  import("@/components/diagrams/landformer-figurer").then((m) => ({
    default: m.HjulstromInteraktiv,
  })),
);
const ElvaFraKildeTilMunning = lazy(() =>
  import("@/components/diagrams/landformer-figurer").then((m) => ({
    default: m.ElvaFraKildeTilMunning,
  })),
);
const MeanderOgKroksjo = lazy(() =>
  import("@/components/diagrams/landformer-figurer").then((m) => ({ default: m.MeanderOgKroksjo })),
);
const GilbertDelta = lazy(() =>
  import("@/components/diagrams/landformer-figurer").then((m) => ({ default: m.GilbertDelta })),
);
const Frostsprengning = lazy(() =>
  import("@/components/diagrams/isbreer").then((m) => ({ default: m.Frostsprengning })),
);
const GrainSizeDistributionDiagram = lazy(() =>
  import("@/components/diagrams/geology-extra").then((m) => ({
    default: m.GrainSizeDistributionDiagram,
  })),
);

export const POSTER_WIDGETS_LF: Record<string, () => JSX.Element> = {
  LfForvitring: () => (
    <Forvitringsformer
      heading={figur.overskrift(1, "Forvitring: fire måter berget brytes ned på stedet")}
    />
  ),
  LfFrost: () => <Frostsprengning heading={figur.overskrift(2, "Frostsprengning")} />,
  LfKarst: () => (
    <LfKarstFigur
      heading={figur.overskrift(3, "Karst: kalkstein løses opp")}
      caption="Karbonsyre i regnvannet løser kalkstein langs sprekkene. Over svært lang tid kan det bli grotter og underjordiske elveløp, som i Grønligrotta og Setergrotta i Rana (Gjessing, 1978). Snittet er skjematisk og ikke i målestokk."
    />
  ),
  LfKorn: () => (
    <GrainSizeDistributionDiagram heading={figur.overskrift(4, "Kornfordeling og sortering")} />
  ),
  LfHjulstrom: () => (
    <HjulstromInteraktiv
      heading={figur.overskrift(5, "Hjulströms diagram: erodere, transportere eller avsette?")}
    />
  ),
  LfElva: () => (
    <ElvaFraKildeTilMunning heading={figur.overskrift(6, "Elva fra kilde til munning")} />
  ),
  LfMeander: () => <MeanderOgKroksjo heading={figur.overskrift(7, "Meander og kroksjø")} />,
  LfDelta: () => (
    <GilbertDelta heading={figur.overskrift(8, "Gilbert-delta: topplag, forlag og bunnlag")} />
  ),
  LfLandskap: () => (
    <LandskapBlokkFigurLat
      heading={figur.overskrift(9, "Gamle vidder, unge fjorder og strandflaten")}
    />
  ),
  LfElveforbygning: () => (
    <LfElveforbygningFigur
      heading={figur.overskrift(10, "Når en elv rettes ut")}
      caption="En rett elv renner fortere enn en buktende elv og kan erodere mer lenger ned i vassdraget. NVE anbefaler at mest mulig av elvas naturlige form beholdes når elva sikres mot erosjon (NVE, u.å.-a, u.å.-b). Elva er konstruert og ikke et bestemt vassdrag."
    />
  ),
};
