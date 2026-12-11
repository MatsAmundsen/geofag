import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";
import { BotnEggTindFigurLat } from "@/components/diagrams/prosess-figurer-lat";

/**
 * Figurene i Geofag 1, kapitlet «Isbreer og landformer» (kapittel 10, figur 10.1–10.8). Nummereres med
 * figurSerie("isbreer-og-landformer"). To figurer er nye trinnfigurer (is-*-figur.tsx). De andre er de
 * eksisterende figurene med nummerert overskrift. Fotografier, forklaringsbokser og videoer har ikke nummer.
 */
const figur = figurSerie("isbreer-og-landformer");

const IsErosjonFigur = lazy(() =>
  import("@/components/diagrams/is-erosjon-figur").then((m) => ({ default: m.IsErosjonFigur })),
);
const IsTilbakeFigur = lazy(() =>
  import("@/components/diagrams/is-tilbake-figur").then((m) => ({ default: m.IsTilbakeFigur })),
);
const BreLengdesnitt = lazy(() =>
  import("@/components/diagrams/isbreer").then((m) => ({ default: m.BreLengdesnitt })),
);
const VdalTilUdal = lazy(() =>
  import("@/components/diagrams/isbreer").then((m) => ({ default: m.VdalTilUdal })),
);
const Avsetningsformer = lazy(() =>
  import("@/components/diagrams/isbreer").then((m) => ({ default: m.Avsetningsformer })),
);
const Frostsprengning = lazy(() =>
  import("@/components/diagrams/isbreer").then((m) => ({ default: m.Frostsprengning })),
);
const IsostasiSnitt = lazy(() =>
  import("@/components/diagrams/isbreer").then((m) => ({ default: m.IsostasiSnitt })),
);

export const POSTER_WIDGETS_IB: Record<string, () => JSX.Element> = {
  IbLengdesnitt: () => (
    <BreLengdesnitt
      heading={figur.overskrift(1, "Breen i lengdesnitt")}
      caption="Isen hoper seg opp i næringsområdet, siger nedover og smelter i tæringsområdet. Der isfronten står, går isen over til smeltevann. Skyveren endrer massebalansen og flytter isfronten fram eller tilbake."
    />
  ),
  IbErosjon: () => (
    <IsErosjonFigur
      heading={figur.overskrift(2, "Skuring, plukking og rundsva")}
      caption="Skuring sliper berget glatt på siden isen kommer fra, og plukking river løs blokker på lesiden. Resultatet er et rundsva (NDLA, u.å.; SNL, u.å.-d; Benn og Evans, 2010). Snittet er skjematisk og ikke i målestokk."
    />
  ),
  IbUdal: () => <VdalTilUdal heading={figur.overskrift(3, "Fra V-dal til U-dal og fjord")} />,
  IbBotn: () => <BotnEggTindFigurLat heading={figur.overskrift(4, "Botn, egg og tind")} />,
  IbAvsetning: () => (
    <Avsetningsformer heading={figur.overskrift(5, "Hvor avsetningene legges igjen")} />
  ),
  IbFrost: () => <Frostsprengning heading={figur.overskrift(6, "Frostsprengning")} />,
  IbIsostasi: () => (
    <IsostasiSnitt heading={figur.overskrift(7, "Landet presses ned og hever seg")} />
  ),
  IbTilbake: () => (
    <IsTilbakeFigur
      heading={figur.overskrift(8, "Når breen trekker seg tilbake")}
      caption="Når en bre trekker seg tilbake, blir det liggende morener og breelvavsetninger, og det kan dannes bresjøer (NVE, u.å.; Hagen, 2026). En morenerygg som demmer opp en bresjø, kan briste, og da kan sjøen tømmes på kort tid (SNL, 2026). Dalen er konstruert og ikke et bestemt sted."
    />
  ),
};
