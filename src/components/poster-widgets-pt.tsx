import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Trinnfigurene i Geofag 1, kapitlet «Platetektonikk». Nummereres med figurSerie("platetektonikk") (figur 2.1–2.16). Spres inn i POSTER_WIDGETS i
 * poster-widget-renderer.tsx. Figurene plasseres i kapitteltekst ved hjelp av PLATE_INJECT_RULES i
 * src/lib/poster-markdown.ts, så lagret CMS-tekst trenger ikke widget-blokker.
 */
const PtLagFigur = lazy(() => import("@/components/diagrams/pt-lag-figur").then((m) => ({ default: m.PtLagFigur })));
const PtDrivkrefterFigur = lazy(() => import("@/components/diagrams/pt-drivkrefter-figur").then((m) => ({ default: m.PtDrivkrefterFigur })));
const PtRyggFigur = lazy(() => import("@/components/diagrams/pt-rygg-figur").then((m) => ({ default: m.PtRyggFigur })));
const PtRiftFigur = lazy(() => import("@/components/diagrams/pt-rift-figur").then((m) => ({ default: m.PtRiftFigur })));
const PtSubduksjonFigur = lazy(() => import("@/components/diagrams/pt-subduksjon-figur").then((m) => ({ default: m.PtSubduksjonFigur })));
const PtKollisjonFigur = lazy(() => import("@/components/diagrams/pt-kollisjon-figur").then((m) => ({ default: m.PtKollisjonFigur })));

const PtTransformFigur = lazy(() => import("@/components/diagrams/pt-transform-figur").then((m) => ({ default: m.PtTransformFigur })));
const PtHotspotFigur = lazy(() => import("@/components/diagrams/pt-hotspot-figur").then((m) => ({ default: m.PtHotspotFigur })));
const PtWilsonFigur = lazy(() => import("@/components/diagrams/pt-wilson-figur").then((m) => ({ default: m.PtWilsonFigur })));
const PtNorgeFigur = lazy(() => import("@/components/diagrams/pt-norge-figur").then((m) => ({ default: m.PtNorgeFigur })));

const PlatesMapDiagram = lazy(() => import("@/components/diagrams/plates").then((m) => ({ default: m.PlatesMapDiagram })));
const SolidusDiagram = lazy(() => import("@/components/diagrams/plates").then((m) => ({ default: m.SolidusDiagram })));
const DecompressionMeltingDiagram = lazy(() => import("@/components/diagrams/plates").then((m) => ({ default: m.DecompressionMeltingDiagram })));
const BoundaryOverviewDiagram = lazy(() => import("@/components/diagrams/plates").then((m) => ({ default: m.BoundaryOverviewDiagram })));
const SmeltingUnderTynnPlateDiagram = lazy(() => import("@/components/diagrams/mantle-melting").then((m) => ({ default: m.SmeltingUnderTynnPlateDiagram })));
const PlateTectonicsModel = lazy(() => import("@/components/models/plate-tectonics-model").then((m) => ({ default: m.PlateTectonicsModel })));

const figur = figurSerie("platetektonikk");

export const POSTER_WIDGETS_PT: Record<string, () => JSX.Element> = {
  PtLag: () => (
    <PtLagFigur
      heading={figur.overskrift(1, "Jordas indre: lag, temperatur og seismiske bølger")}
      caption="Mantelen er fast bergart, ytre kjerne er flytende metall og indre kjerne er fast metall. Litosfæren er stiv, mens astenosfæren under er så varm at den kan flyte svært langsomt. S-bølger stopper i den flytende ytre kjernen, og P-bølgene brytes slik at det blir en skyggesone 104–140° fra skjelvet. Kjerne og mantel er i riktig forhold, skorpen er tegnet for tykk, og strålene er en prinsippskisse (Fowler, 2005; Lowrie og Fichtner, 2020; USGS, u.å.-d)."
    />
  ),
  PtRygg: () => (
    <PtRyggFigur
      heading={figur.overskrift(2, "Midthavsryggen: ny havbunn og magnetiske striper")}
      caption="Ny havbunnsskorpe dannes ved ryggen og fryser inn retningen til magnetfeltet når den kjøles under ca. 580 °C. Fordi feltet har snudd mange ganger, sist for om lag 780 000 år siden, får havbunnen et speilvendt mønster av striper på hver side av ryggen. Polaritetsskalaen går 6 millioner år tilbake. Avstanden fra ryggen er tegnet proporsjonal med alderen, ellers er snittet ikke i målestokk (Vine og Matthews, 1963; USGS, u.å.-b)."
    />
  ),
  PtDrivkrefter: () => (
    <PtDrivkrefterFigur
      heading={figur.overskrift(4, "Hva driver platene? Konveksjon og fire krefter")}
      caption="Varm mantel stiger under ryggen, og kald havbunnsplate synker ved dyphavsgropen. Platen avkjøles og blir tykkere på vei mot gropen. Ryggskyv, platetrekk, manteldrag og grøftesug virker samtidig, men platetrekk fra den tunge eklogitten i den synkende platen er størst. Konstruert snitt, ikke i målestokk (Forsyth og Uyeda, 1975; NOAA, u.å.-a)."
    />
  ),
  PtRift: () => (
    <PtRiftFigur
      heading={figur.overskrift(9, "Fra riftdal til nytt hav")}
      caption="Et kontinent som strekkes, buler først opp og revner langs normalforkastninger, slik at det dannes en riftdal. Tynnere litosfære gir dekompresjonssmelting og vulkaner. Fortsetter strekket, kommer havet inn og ny havbunnsskorpe dannes, som i Rødehavet. I Afar møtes Rødehavet, Adenbukta og Den østafrikanske riftdalen i et trippelpunkt mellom Den arabiske, Den nubiske og Den somaliske platen. Konstruert snitt og forenklet kart (Kious og Tilling, 1996)."
    />
  ),
  PtSubduksjon: () => (
    <PtSubduksjonFigur
      heading={figur.overskrift(10, "Subduksjon: dyphavsgrop, vulkanbue og øybue")}
      caption="Den tunge havbunnsplaten synker under en lettere plate. Sedimenter skrapes av i en akkresjonskile, vann fra platen gir flukssmelting i mantelkilen, og magmaen bygger en vulkanbue. Jordskjelvene følger den kalde platen ned i mantelen. Når to havbunnsplater møtes, dannes en øybue og ofte et bakbuebasseng. Dybden er omtrent i målestokk, høydene er overdrevet (Kious og Tilling, 1996; NOAA, u.å.-b)."
    />
  ),
  PtKollisjon: () => (
    <PtKollisjonFigur
      heading={figur.overskrift(11, "Kontinentkollisjon: fjellkjede og fjellrot")}
      caption="Når havet mellom to kontinenter er borte, kolliderer kontinentene. Skorpen foldes og stables i skyvedekker og blir om lag dobbelt så tykk, med en rot ned til 70–80 km. Når fjellkjeden eroderes, hever landet seg, og gneis fra dypet kommer fram. Himalaya er en ung kollisjon, Kaledonidene i Norge er en gammel og nedslitt kollisjon. Dybden er 2 piksler per km, høydene er overdrevet (Kious og Tilling, 1996; NGU, u.å.-a)."
    />
  ),
  PtTransform: () => (
    <PtTransformFigur
      heading={figur.overskrift(12, "Transformforkastning og bruddsone sett ovenfra")}
      caption="En midthavsrygg er delt i forskjøvne segmenter. Bare mellom segmentene glir platene motsatt vei, og der kommer jordskjelvene: Det er transformforkastningen. Utenfor segmentene glir havbunnen samme vei på begge sider, og bruddsonen er et arr uten jordskjelv. Fargen viser alderen på havbunnen. Konstruert kart (Wilson, 1965)."
    />
  ),
  PtHotspot: () => (
    <PtHotspotFigur
      heading={figur.overskrift(14, "Hotspot: Hawaii-øyene viser at platen flytter seg")}
      caption="Stillehavsplaten glir mot nordvest over en mantelplym som står nesten stille. Derfor blir øyene eldre jo lenger mot nordvest de ligger, fra de aktive vulkanene på Hawaii til Kauai (ca. 5,5 millioner år) og Midway (ca. 28 millioner år). Knekken i kjeden er om lag 47 millioner år gammel. Avstanden er tegnet proporsjonal med alderen, høydene er overdrevet (Clague og Dalrymple, 1987; Kious og Tilling, 1996; O'Connor mfl., 2013)."
    />
  ),
  PtWilson: () => (
    <PtWilsonFigur
      heading={figur.overskrift(15, "Wilsonsyklusen: et hav åpnes og lukkes")}
      caption="Et hav går gjennom seks stadier: riftdal, ungt hav, modent hav, avtagende hav, sluttstadium og sutur. Til slutt kolliderer kontinentene i et nytt superkontinent, og syklusen kan begynne på nytt. Rodinia fantes for 1300–700 millioner år siden og Pangea for 300–200 millioner år siden. Konstruert snitt (Wilson, 1966; Fossen, 2025; Askheim, 2025, 2026)."
    />
  ),
  PtNorge: () => (
    <PtNorgeFigur
      heading={figur.overskrift(16, "Norge i et platetektonisk lys: fem hendelser")}
      caption="Iapetushavet, den kaledonske kollisjonen, Oslofeltet, åpningen av Norskehavet og landhevingen etter istiden har formet Norge. Skjematiske snitt over en tidslinje i millioner år (Dunning og Pedersen, 1988; NGU, u.å.-a, u.å.-b; Ramberg mfl., 2008)."
    />
  ),
  PtSmelting: () => <SmeltingUnderTynnPlateDiagram heading={figur.overskrift(3, "Hvorfor mantelen smelter under en tynn plate")} />,
  PtPlatekart: () => <PlatesMapDiagram heading={figur.overskrift(5, "De store litosfæreplatene og Ildringen")} />,
  PtSolidus: () => <SolidusDiagram heading={figur.overskrift(6, "Tre måter mantelen kan smelte på")} />,
  PtDekompresjon: () => <DecompressionMeltingDiagram heading={figur.overskrift(7, "Dekompresjonssmelting når litosfæren tynnes")} />,
  PtGrenser: () => <BoundaryOverviewDiagram heading={figur.overskrift(8, "Tre relative bevegelser, seks geologiske miljøer")} />,
  PtModell: () => <PlateTectonicsModel title={figur.overskrift(13, "Platetektonisk bevegelses- og grensemodell")} />,
};
