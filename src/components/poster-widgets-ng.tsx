import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Figurene i Geofag 1, kapitlet «Norges geologiske historie» (kapittel 8, figur 8.1–8.9). Nummereres med
 * figurSerie("norges-geologi"). To figurer er nye trinnfigurer (ng-*-figur.tsx). De andre er de eksisterende
 * figurene med nummerert overskrift. Fotografier og videoer har ikke nummer.
 */
const figur = figurSerie("norges-geologi");

const NgGrunnfjellFigur = lazy(() =>
  import("@/components/diagrams/ng-grunnfjell-figur").then((m) => ({
    default: m.NgGrunnfjellFigur,
  })),
);
const NgLokalFigur = lazy(() =>
  import("@/components/diagrams/ng-lokal-figur").then((m) => ({ default: m.NgLokalFigur })),
);
const OfiolittSnittDiagram = lazy(() =>
  import("@/components/diagrams/plates").then((m) => ({ default: m.OfiolittSnittDiagram })),
);
const NorwayTectonicsHistoryDiagram = lazy(() =>
  import("@/components/diagrams/plates").then((m) => ({
    default: m.NorwayTectonicsHistoryDiagram,
  })),
);
const KaledonideneFigur = lazy(() =>
  import("@/components/diagrams/norgesgeo-figurer").then((m) => ({ default: m.KaledonideneFigur })),
);
const OslograbenFigur = lazy(() =>
  import("@/components/diagrams/norgesgeo-figurer").then((m) => ({ default: m.OslograbenFigur })),
);
const NorskehavetFigur = lazy(() =>
  import("@/components/diagrams/norgesgeo-figurer").then((m) => ({ default: m.NorskehavetFigur })),
);
const IsostasiSnitt = lazy(() =>
  import("@/components/diagrams/isbreer").then((m) => ({ default: m.IsostasiSnitt })),
);
const NorgesGeodynamikkKart = lazy(() =>
  import("@/components/diagrams/norges-geodynamikk-kart").then((m) => ({
    default: m.NorgesGeodynamikkKart,
  })),
);

export const POSTER_WIDGETS_NG: Record<string, () => JSX.Element> = {
  NgGrunnfjell: () => (
    <NgGrunnfjellFigur
      heading={figur.overskrift(1, "Grunnfjellet: fjellkjede, slette og nye lag")}
      caption="Den svekonorvegiske fjellkjeden ble dannet for ca. 1140–900 millioner år siden og slitt ned i flere hundre millioner år. Mot slutten av prekambrium var store deler av landet en nesten flat slette, det subkambriske peneplanet. Fra kambrium la havet nye lag oppå. Snittet er konstruert og ikke i målestokk (Bingen mfl., 2008; Bryhni og Fossen, 2024)."
    />
  ),
  NgOfiolitt: () => (
    <OfiolittSnittDiagram
      heading={figur.overskrift(2, "Leka-ofiolitten: havbunn og øvre mantel på land")}
    />
  ),
  NgKaledonidene: () => (
    <KaledonideneFigur
      heading={figur.overskrift(
        3,
        "Kaledonidene: Iapetushavet lukkes, og skyvedekker legges over grunnfjellet",
      )}
    />
  ),
  NgOslorift: () => (
    <OslograbenFigur
      heading={figur.overskrift(4, "Oslo-riften: riftdal, rombeporfyr og larvikitt")}
    />
  ),
  NgNorskehavet: () => (
    <NorskehavetFigur
      heading={figur.overskrift(5, "Norskehavet åpner seg: Norge og Grønland skilles")}
    />
  ),
  NgIsostasi: () => (
    <IsostasiSnitt
      heading={figur.overskrift(6, "Glasial isostasi og marin grense")}
      caption="Under siste istid presset en opptil ca. 3 km tykk innlandsis landet ned. Astenosfæren under er fast, men gir etter plastisk over tusenvis av år. Da isen smeltet, flommet havet inn over det nedtrykte landet og avsatte marin leire. Havet sto opptil ca. 220 m høyere enn i dag i Oslo-området (marin grense). Snittet er skjematisk, og nedpressingen er sterkt overdrevet."
    />
  ),
  NgLokal: () => (
    <NgLokalFigur
      heading={figur.overskrift(7, "Fra kart og felt til områdets historie")}
      caption="Berggrunnen er eldst. En gang som skjærer gjennom gneisen, er yngre enn gneisen. Løsmassene er fra istiden og tiden etter, og myra er yngst. Sand og grus er byggeråstoff og grunnvannsmagasin, og marin leire gir god jord, men kan gi kvikkleirefare. Landskapet er konstruert (NGU, u.å.-a, u.å.-b)."
    />
  ),
  NgTidslinje: () => (
    <NorwayTectonicsHistoryDiagram
      heading={figur.overskrift(
        8,
        "Norges geologiske reise: grunnfjell, kaledonider, Oslofeltet og Norskehavet",
      )}
    />
  ),
  NgKart: () => (
    <NorgesGeodynamikkKart
      heading={figur.overskrift(9, "Nøkkelsteder i Norges geologiske historie")}
    />
  ),
};
