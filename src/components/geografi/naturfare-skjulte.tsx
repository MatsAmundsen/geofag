import { SkjelvVerdenskart } from "./skjelv-verdenskart";

export function GeografiSkjelvPlater() {
  return (
    <SkjelvVerdenskart
      heading="Figur 5.1 – Jordskjelv i 2023 og plategrensene"
      caption="Jordskjelv: USGS ANSS Comprehensive Catalog (ComCat), alle 147 hendelser med magnitude 6 eller mer fra 1. januar til 31. desember 2023 (UTC), hentet 6. november 2026. Plategrenser: USGS-karttjenesten Tectonic Plate Boundaries, bygd på Bird (2003). Land: Natural Earth 5.1.1. Alle er offentlige data uten bruksbegrensning (Public Domain). Egen tegning og egen symbolisering. Magnitude sier noe om energien i skjelvet, ikke om skadene (USGS, u.å.-d, u.å.-e; Bird, 2003)."
    />
  );
}
