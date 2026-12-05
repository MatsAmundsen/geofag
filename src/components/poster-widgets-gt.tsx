import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Trinnfigurene i Geofag 1, kapitlet «Geologisk tid og datering» (figur 7.1–7.7). Spres inn i POSTER_WIDGETS i
 * poster-widget-renderer.tsx. Figurene står som widget-blokker i src/lib/posts/geologisk-tid.md, og teksten viser
 * til dem med samme nummer.
 */
const GtTidsskalaFigur = lazy(() => import("@/components/diagrams/gt-tidsskala-figur").then((m) => ({ default: m.GtTidsskalaFigur })));
const GtDognFigur = lazy(() => import("@/components/diagrams/gt-dogn-figur").then((m) => ({ default: m.GtDognFigur })));
const GtKorrelasjonFigur = lazy(() => import("@/components/diagrams/gt-korrelasjon-figur").then((m) => ({ default: m.GtKorrelasjonFigur })));
const GtDiskordansFigur = lazy(() => import("@/components/diagrams/gt-diskordans-figur").then((m) => ({ default: m.GtDiskordansFigur })));
const GtRelativFigur = lazy(() => import("@/components/diagrams/gt-relativ-figur").then((m) => ({ default: m.GtRelativFigur })));
const GtHalveringFigur = lazy(() => import("@/components/diagrams/gt-halvering-figur").then((m) => ({ default: m.GtHalveringFigur })));
const GtKombinertFigur = lazy(() => import("@/components/diagrams/gt-kombinert-figur").then((m) => ({ default: m.GtKombinertFigur })));

const figur = figurSerie("geologisk-tid");

export const POSTER_WIDGETS_GT: Record<string, () => JSX.Element> = {
  GtTidsskala: () => (
    <GtTidsskalaFigur
      heading={figur.overskrift(1, "Den geologiske tidsskalaen: zoom inn på jordas historie")}
      caption="Fanerozoikum, tiden med mange fossiler, er bare ca. 12 prosent av jordas historie. Grensene mellom de tre æraene faller sammen med de to største masseutryddelsene, ved perm–trias og kritt–paleogen. Lengdene er i riktig forhold innenfor hver stolpe, og fargene er de internasjonale fargene for tidsskalaen (Cohen mfl., 2026; Earle, 2019b; Delsett mfl., 2022)."
    />
  ),
  GtDogn: () => (
    <GtDognFigur
      heading={figur.overskrift(2, "Jordas historie på et døgn")}
      caption="Når 4567 millioner år blir 24 timer, er ett sekund ca. 52 900 år. Kambrium begynner klokka 21.10, dinosaurene dør ut klokka 23.39, og holocen er de siste 0,2 sekundene. Klokkeslettene er regnet om fra årstallene i kapitlet (Cohen mfl., 2026; Newman, 1997; Earle, 2019b)."
    />
  ),
  GtKorrelasjon: () => (
    <GtKorrelasjonFigur
      heading={figur.overskrift(3, "Korrelasjon med ledefossiler")}
      caption="Lag med de samme ledefossilene er like gamle, selv om bergarten og tykkelsen er ulik. Mangler en fossilsone, er det en diskordans. Finner vi to arter i samme lag, må laget være fra tiden da begge levde. Konstruert eksempel med fire tenkte arter (Earle, 2019b)."
    />
  ),
  GtDiskordans: () => (
    <GtDiskordansFigur
      heading={figur.overskrift(4, "Slik blir en vinkeldiskordans til")}
      caption="Lagene avsettes vannrett, skråstilles i en fjellkjede, heves og eroderes før nye lag avsettes oppå. Grenseflaten tilsvarer en lang tid som ikke er representert med lag. På norsk sokkel ligger lag fra kritt over skråstilte lag fra jura. Konstruert snitt (Earle, 2019a; Fossen, 2026)."
    />
  ),
  GtRelativ: () => (
    <GtRelativFigur
      heading={figur.overskrift(5, "Slik leser du et snitt: relativ datering steg for steg")}
      caption="Overlagring gir rekkefølgen av lagene, gjennomskjæring viser at forkastningen og gangen er yngre enn det de bryter, og inneslutningene og den bakte kanten bekrefter at gangen er yngst. Konstruert snitt (Earle, 2019a; Panchuk, u.å.)."
    />
  ),
  GtHalvering: () => (
    <GtHalveringFigur
      heading={figur.overskrift(6, "Halveringstid: hvor mye er igjen?")}
      caption="For hver halveringstid blir halvparten av morisotopene som er igjen, til datterisotoper. Regneeksemplet er konstruert: 25 prosent C-14 igjen gir to halveringstider, altså 2 × 5730 = 11 460 C-14-år før kalibrering (Hofstad, 2026; Mangerud, 2025a)."
    />
  ),
  GtKombinert: () => (
    <GtKombinertFigur
      heading={figur.overskrift(7, "Relativ og absolutt datering sammen")}
      caption="Noen få daterte lavalag og ganger gir aldersgrenser for lagene imellom. Aldrene 300, 290 og 280 millioner år er et konstruert regneeksempel (Mangerud og Spjeldnæs, 2025)."
    />
  ),
};
