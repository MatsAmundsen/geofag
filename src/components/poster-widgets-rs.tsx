import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Figurene i Geofag 1, kapitlet «Geologiske ressurser» (kapittel 13, figur 13.1–13.6). Nummereres med
 * figurSerie("geologiske-ressurser"). Tre figurer er nye trinnfigurer (rs-*-figur.tsx). De andre er de
 * eksisterende figurene med nummerert overskrift. Forklaringsbokser og videoer har ikke nummer.
 */
const figur = figurSerie("geologiske-ressurser");

const RsMalmFigur = lazy(() =>
  import("@/components/diagrams/rs-malm-figur").then((m) => ({ default: m.RsMalmFigur })),
);
const RsLetingFigur = lazy(() =>
  import("@/components/diagrams/rs-leting-figur").then((m) => ({ default: m.RsLetingFigur })),
);
const RsUtvinningFigur = lazy(() =>
  import("@/components/diagrams/rs-utvinning-figur").then((m) => ({ default: m.RsUtvinningFigur })),
);
const FraBergartTilBruddDiagram = lazy(() =>
  import("@/components/diagrams/ressurser").then((m) => ({ default: m.FraBergartTilBruddDiagram })),
);
const PetroleumSnittFigur = lazy(() =>
  import("@/components/diagrams/ressurs-figurer").then((m) => ({ default: m.PetroleumSnittFigur })),
);
const RessurskartFigur = lazy(() =>
  import("@/components/diagrams/ressurs-figurer").then((m) => ({ default: m.RessurskartFigur })),
);

export const POSTER_WIDGETS_RS: Record<string, () => JSX.Element> = {
  RsMalm: () => (
    <RsMalmFigur
      heading={figur.overskrift(1, "Tre hovedtyper av malm")}
      caption="Magmatiske malmer dannes i en smelte på dypet, hydrotermale malmer avsettes fra varme, metallrike løsninger fra magma eller på havbunnen, og sedimentære malmer dannes ved forvitring på overflaten (Rui, 2024). Snittet er konstruert og ikke i målestokk."
    />
  ),
  RsBrudd: () => (
    <FraBergartTilBruddDiagram heading={figur.overskrift(2, "Fra bergart til brudd")} />
  ),
  RsPetroleum: () => (
    <PetroleumSnittFigur
      heading={figur.overskrift(3, "Petroleumssystemet: fra kildebergart til felle")}
    />
  ),
  RsLeting: () => (
    <RsLetingFigur
      heading={figur.overskrift(4, "Fra kartlegging til borekjerne")}
      caption="Letingen begynner med store områder og grove metoder og ender med detaljerte undersøkelser av én forekomst (Bryhni, 2024b; SNL, 2024b; SNL, 2025). Landskapet, forekomsten og målekurven er konstruerte og ikke i målestokk."
    />
  ),
  RsUtvinning: () => (
    <RsUtvinningFigur
      heading={figur.overskrift(5, "Fra malm til konsentrat og avgang")}
      caption="Malmen brytes i dagbrudd eller under jorda, knuses og males og skilles til et konsentrat og avgang, for eksempel ved flotasjon (Bjørlykke, 2026; Hofstad, 2026; Kleiv, 2026). Anlegget er skjematisk."
    />
  ),
  RsKart: () => (
    <RessurskartFigur heading={figur.overskrift(6, "Hvor i Norge? Forekomstene i kapitlet")} />
  ),
};
