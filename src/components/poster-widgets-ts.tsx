import type { JSX } from "react";
import { lazyWithReload as lazy } from "@/lib/lazy-with-reload";
import { figurSerie } from "@/lib/figur-nummer";

/**
 * Figurene i Geofag 1, kapitlet «Tsunami» (kapittel 5, figur 5.1–5.9). Nummereres med
 * figurSerie("jordskjelv-naturfare"). To figurer er nye trinnfigurer (ts-*-figur.tsx). Modellene M1–M7 står i
 * poster-widget-renderer.tsx og får overskriften fra TSUNAMI_OVERSKRIFT. Fotografier og videoer har ikke nummer.
 */
const figur = figurSerie("jordskjelv-naturfare");

const TsBolgetyperFigur = lazy(() => import("@/components/diagrams/ts-bolgetyper-figur").then((m) => ({ default: m.TsBolgetyperFigur })));
const TsStoreggaFigur = lazy(() => import("@/components/diagrams/ts-storegga-figur").then((m) => ({ default: m.TsStoreggaFigur })));

/** Nummererte overskrifter for modellene M1–M7, som erstatter «Modell M1» og tittelen. */
export const TSUNAMI_OVERSKRIFT: Record<string, string> = {
  TsunamiM1: figur.overskrift(2, "Havbunnen flytter vannet"),
  TsunamiM2: figur.overskrift(3, "Fra dypt hav inn på sokkelen"),
  TsunamiM3: figur.overskrift(4, "Fire mål for samme bølge"),
  TsunamiM4: figur.overskrift(5, "Skred i en stilisert fjord"),
  TsunamiM5: figur.overskrift(7, "Gangtid i to havbasseng"),
  TsunamiM6: figur.overskrift(8, "Varslingskjeden og dens grenser"),
  TsunamiM7: figur.overskrift(9, "Fare, eksponering og sårbarhet"),
};

export const POSTER_WIDGETS_TS: Record<string, () => JSX.Element> = {
  TsBolgetyper: () => (
    <TsBolgetyperFigur
      heading={figur.overskrift(1, "Vindbølge og tsunami")}
      caption="En vindbølge beveger bare det øverste vannlaget. En tsunami flytter hele vannsøylen. Ute på havet er bølgelengden flere hundre kilometer, og bølgen er sjelden mer enn ca. én meter høy. Ikke i målestokk (NOAA, u.å.-a, u.å.-b, u.å.-c)."
    />
  ),
  TsStoregga: () => (
    <TsStoreggaFigur
      heading={figur.overskrift(6, "Storeggaskredet: fra skråning til spor på land")}
      caption="Skredet startet nederst i skråningen og grep bakover til skredkanten Storegga. Mellom 2400 og 3200 km³ gled ut for ca. 8150 år siden. Sand i innsjøer nær havet viser at tsunamien nådde 3–20 m over datidens havnivå. At et jordskjelv utløste skredet, er en teori. Snittet er konstruert, og høydene er overdrevet svært mye (Bondevik, 2026)."
    />
  ),
};
