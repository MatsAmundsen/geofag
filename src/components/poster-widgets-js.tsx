import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Figurene i Geofag 1, kapitlet «Jordsystemene» (kapittel 1, figur 1.1–1.7). Nummereres med
 * figurSerie("jordsystemene"). Spres inn i POSTER_WIDGETS i poster-widget-renderer.tsx. Fire figurer er nye
 * trinnfigurer (js-*-figur.tsx). De andre er de eksisterende figurene med nummerert overskrift. Fotografier og
 * videoer har ikke nummer.
 */
const figur = figurSerie("jordsystemene");

const JsLosmasserFigur = lazy(() => import("@/components/diagrams/js-losmasser-figur").then((m) => ({ default: m.JsLosmasserFigur })));
const JsIsbreFigur = lazy(() => import("@/components/diagrams/js-isbre-figur").then((m) => ({ default: m.JsIsbreFigur })));
const JsVulkanFigur = lazy(() => import("@/components/diagrams/js-vulkan-figur").then((m) => ({ default: m.JsVulkanFigur })));
const JsTidsskalaFigur = lazy(() => import("@/components/diagrams/js-tidsskala-figur").then((m) => ({ default: m.JsTidsskalaFigur })));
const SpheresDiagram = lazy(() => import("@/components/diagrams/spheres").then((m) => ({ default: m.SpheresDiagram })));
const KarbonatSilikatFigur = lazy(() => import("@/components/diagrams/jordsys-figurer").then((m) => ({ default: m.KarbonatSilikatFigur })));
const EarthSystemsModel = lazy(() => import("@/components/models/earth-systems-model").then((m) => ({ default: m.EarthSystemsModel })));

export const POSTER_WIDGETS_JS: Record<string, () => JSX.Element> = {
  JsSfaerer: () => <SpheresDiagram heading={figur.overskrift(1, "Vekselvirkninger mellom sfærene")} />,
  JsLosmasser: () => (
    <JsLosmasserFigur
      heading={figur.overskrift(2, "Fra berggrunn til jordsmonn")}
      caption="Eksempel fra et lavland på Østlandet. Berggrunnen er fast fjell. Isen, havet og elvene har lagt løsmassene oppå, og øverst har biosfæren laget et tynt jordsmonn. Marin grense ligger ca. 220 moh. rundt Oslo og ca. 175 moh. rundt Trondheim. Snittet er konstruert, og høydene er sterkt overdrevet (NGU, u.å.-a, u.å.-d; Mangerud, 2025; Vorren mfl., 2013; SNL, 2024)."
    />
  ),
  JsIsbre: () => (
    <JsIsbreFigur
      heading={figur.overskrift(3, "Isbreen kobler kryosfæren, geosfæren og hydrosfæren")}
      caption="Isen sliper berget og legger igjen morene. Breelva sorterer sand og grus, og innsjøen fanger slammet. Etter at breen har trukket seg tilbake, ligger skuringsstriper igjen, og en ny innsjø er demmet opp bak morenen. Profilet er konstruert og ikke i målestokk (NGU, u.å.-a, u.å.-d; Kjensmo og Hongve, 2025)."
    />
  ),
  JsVulkan: () => (
    <JsVulkanFigur
      heading={figur.overskrift(4, "Vulkanen på to klokker: aske, SO₂ og CO₂")}
      caption="Asken faller ut på dager til uker. SO₂ blir til sulfataerosoler som kjølte overflaten med ca. 0,5 °C i ca. tre år etter Pinatubo i 1991. Vulkanene slipper ut 0,13–0,44 gigatonn CO₂ per år, mens fossilt brensel ga 37,8 gigatonn i 2024. Høydeaksen er i målestokk, men vulkanen er tegnet større enn den er (Newhall mfl., 1997; USGS, u.å.; Friedlingstein mfl., 2026)."
    />
  ),
  JsKarbonat: () => <KarbonatSilikatFigur heading={figur.overskrift(5, "Karbonat–silikat-syklusen: den trege sløyfen")} />,
  JsJordsystemModell: () => <EarthSystemsModel heading={figur.overskrift(6, "Koblinger og tilbakekoblinger i jordsystemene")} />,
  JsTidsskala: () => (
    <JsTidsskalaFigur
      heading={figur.overskrift(7, "Fra minutter til millioner av år")}
      caption="Aksen er logaritmisk: Fra 100 år til 10 000 år er like langt som fra 10 000 år til 1 million år. Et skred varer minutter, mens karbonet bruker 100–200 millioner år gjennom den trege sløyfen. Spennene er omtrentlige (Newhall mfl., 1997; Kump mfl., 2000; NASA, 2011; Vestgarden og Aarnes, 2026)."
    />
  ),
};
