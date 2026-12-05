import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";
import { OSLO_STATUS_BERGARTER } from "@/components/diagrams/bergarter-figurer";

/**
 * Figurene i Geofag 1, kapitlet «Bergarter og det geologiske kretsløpet» (kapittel 6, figur 6.1–6.13).
 * Nummereres med figurSerie("bergarter"). Spres inn i POSTER_WIDGETS i poster-widget-renderer.tsx.
 * Fem figurer er nye trinnfigurer (bg-*-figur.tsx). De andre er de eksisterende figurene med nummerert
 * overskrift. Fotografier og videoer har ikke nummer.
 */
const figur = figurSerie("bergarter");

const BgKrystallFigur = lazy(() => import("@/components/diagrams/bg-krystall-figur").then((m) => ({ default: m.BgKrystallFigur })));
const BgSedimentFigur = lazy(() => import("@/components/diagrams/bg-sediment-figur").then((m) => ({ default: m.BgSedimentFigur })));
const BgMetamorfoseFigur = lazy(() => import("@/components/diagrams/bg-metamorfose-figur").then((m) => ({ default: m.BgMetamorfoseFigur })));
const BgKretslopFigur = lazy(() => import("@/components/diagrams/bg-kretslop-figur").then((m) => ({ default: m.BgKretslopFigur })));
const BgPlaterFigur = lazy(() => import("@/components/diagrams/bg-plater-figur").then((m) => ({ default: m.BgPlaterFigur })));

const SilikatgrupperFigur = lazy(() => import("@/components/diagrams/bergarter-figurer").then((m) => ({ default: m.SilikatgrupperFigur })));
const SteinlabFigur = lazy(() => import("@/components/diagrams/bergarter-figurer").then((m) => ({ default: m.SteinlabFigur })));
const OslograbenFigur = lazy(() => import("@/components/diagrams/norgesgeo-figurer").then((m) => ({ default: m.OslograbenFigur })));
const RekrystallisasjonFigur = lazy(() => import("@/components/diagrams/rekrystallisasjon-figur").then((m) => ({ default: m.RekrystallisasjonFigur })));
const DiageneseFigur = lazy(() => import("@/components/diagrams/prosess-figurer-lat").then((m) => ({ default: m.DiageneseFigurLat })));
const DifferensieringFigur = lazy(() => import("@/components/diagrams/prosess-figurer-lat").then((m) => ({ default: m.DifferensieringV2FigurLat })));
const IonBytteFigur = lazy(() => import("@/components/diagrams/prosess-figurer-lat").then((m) => ({ default: m.IonBytteV2FigurLat })));
const KontaktRegionalFigur = lazy(() => import("@/components/diagrams/prosess-figurer-lat").then((m) => ({ default: m.KontaktRegionalV2FigurLat })));

export const POSTER_WIDGETS_BG: Record<string, () => JSX.Element> = {
  BgSilikat: () => <SilikatgrupperFigur heading={figur.overskrift(1, "Silikatgruppene: hvordan tetraedrene deler oksygen")} />,
  BgSteinlab: () => <SteinlabFigur heading={figur.overskrift(2, "Steinlab: test en håndprøve")} />,
  BgKrystall: () => (
    <BgKrystallFigur
      heading={figur.overskrift(3, "Krystallisering: langsom og rask avkjøling")}
      caption="Langsom avkjøling på dypet gir få kim som vokser lenge, og bergarten blir grovkornet. Rask avkjøling på overflaten gir mange små krystaller, og svært rask avkjøling gir glass. Store krystaller fra dypet i en finkornet grunnmasse kalles porfyrisk tekstur, som i rombeporfyr. Snittet er skjematisk, og linsen viser kornene sterkt forstørret (USGS, u.å.; Årtun og Nesse, 2025; Selbekk, 2025b; NGU, u.å.-l)."
    />
  ),
  BgOsloriften: () => (
    <OslograbenFigur
      heading={figur.overskrift(4, "Osloriften: rombeporfyr og larvikitt fra samme smeltefamilie")}
      caption="Samme smeltefamilie, to steder: dypet og overflaten. Rombeporfyr størknet på overflaten og har store rombeformede feltspatkrystaller i en finkornet grunnmasse. Larvikitt størknet ferdig under overflaten og er grovkornet. Forenklet: snittet er skjematisk uten målestokk, og vulkanismen og magmakamrene vises i ett steg. Samme figur som i Norges geologiske historie."
      statusTexts={OSLO_STATUS_BERGARTER}
    />
  ),
  BgDifferensiering: () => <DifferensieringFigur heading={figur.overskrift(5, "Magmatisk differensiering")} />,
  BgSediment: () => (
    <BgSedimentFigur
      heading={figur.overskrift(6, "Fra fjell til sedimentær bergart")}
      caption="Forvitring løsner kantete biter, og under transporten blir kornene rundere og sortert etter størrelse. Grus faller først, sand nær kysten og silt og leire i stille vann. Når lagene begraves, blir de til konglomerat, sandstein og leirstein. Kornstørrelsene følger Store norske leksikon: leire under 0,002 mm, silt 0,002–0,06 mm, sand 0,06–2 mm og grus 2–60 mm. Landskapet er konstruert og ikke i målestokk (Spjeldnæs, 2024a, 2024b; SNL, 2024b, 2024e; Johansen og Henriksen, 2025; Askheim, 2025)."
    />
  ),
  BgDiagenesePore: () => <DiageneseFigur heading={figur.overskrift(7, "Diagenese: fra løs sand til sandstein")} />,
  BgKontaktRegional: () => <KontaktRegionalFigur heading={figur.overskrift(8, "Kontakt- og regional metamorfose")} />,
  BgRekrystallisasjon: () => <RekrystallisasjonFigur heading={figur.overskrift(9, "Rekrystallisasjon i fast fase")} />,
  BgIonBytte: () => <IonBytteFigur heading={figur.overskrift(10, "Ioner byttes i fast berg")} />,
  BgMetamorfose: () => (
    <BgMetamorfoseFigur
      heading={figur.overskrift(11, "Metamorfose: trykk, temperatur og metamorf grad")}
      caption="Regional metamorfose følger en vanlig geotermisk gradient og gir rekka leirskifer, fyllitt, glimmerskifer og gneis. Kontaktmetamorfose skjer på grunt dyp ved høy temperatur og gir hornfels. I subduksjonssoner synker kald bergart raskt til høyt trykk og blir eklogitt. Ved enda høyere temperatur dannes migmatitt. Tallene er fra teksten. Grensen for smelting er skjematisk, og plasseringen langs pilene er omtrentlig (Askheim, 2025; Bryhni, 2025a; Raade, 2024; Raade og Fossen, 2024; Raade, Bryhni mfl., 2025; SNL, 2024c; Fossen, 2025)."
    />
  ),
  BgKretslop: () => (
    <BgKretslopFigur
      heading={figur.overskrift(12, "Bergartenes kretsløp: stasjoner og prosesser")}
      caption="Forvitring og erosjon, diagenese, metamorfose, smelting, størkning og heving binder sammen magma, sediment og de tre bergartsgruppene. Ingen bergart må innom alle stasjonene: Gabbro kan bli grønnstein direkte, og gneis kan forvitre uten å ha vært sediment. Skjematisk snitt, ikke i målestokk (NGU, u.å.-d, u.å.-e, u.å.-k; Corner, u.å.; Fossen, 2024)."
    />
  ),
  BgPlater: () => (
    <BgPlaterFigur
      heading={figur.overskrift(13, "Bergartene og platetektonikken")}
      caption="Ved midthavsrygger og rifter dannes magmatiske bergarter når mantelen smelter. På havbunnen og foran fjellkjeder samles sedimenter. I subduksjonssoner og fjellkjeder omdannes bergartene ved høyt trykk og høy temperatur. Osloriften er et norsk eksempel på en rift med larvikitt, rombeporfyr og hornfels. Skjematisk snitt, høydene er overdrevet (Bryhni og Fossen, 2025; Fossen, 2024; Raade, Bryhni mfl., 2025; Raade og Fossen, 2024)."
    />
  ),
};
