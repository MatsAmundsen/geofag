import type { CopyReseed } from "@/lib/copy-reseed";

/**
 * Pakke B: engangsoverskriving av kapitler som er utvidet.
 * Flaggene overskriver CMS-redigeringer i disse kapitlene (se copy-reseed.ts).
 */
export const COPY_RESEEDS_B: CopyReseed[] = [
  // Geofag 1 kapittel 7 Geologisk tid: nye trinnfigurer 7.1–7.7 (tidsskala, døgn, korrelasjon, diskordans, snitt, halveringstid, relativ og absolutt), figurnumre i teksten, masseutryddelser, lateral kontinuitet, bakt kant, faunasuksesjon og korrelasjon.
  { flag: "g1-geologisk-tid-trinnfigurer-kap7-2026-12-05", slug: "geologisk-tid", stale: ["prinsippene brukes sammen (figur 1)"] },
  // Geofag 1 kapittel 1 Jordsystemene: nye trinnfigurer (løsmasser og jordsmonn, isbreen som kobling, vulkanen på to klokker, tidsskalaer), figurnumre 1.1–1.7 og tekst om energikildene og jordsmonn.
  { flag: "g1-jordsystemene-trinnfigurer-kap1-2026-12-08", slug: "jordsystemene", stale: ["\nSpheresDiagram\n"] },
  // Geofag 1 kapittel 1 Jordsystemene: rettelser etter faglig gjennomgang (drivere og mottakere, definisjoner og kildehenvisninger).
  { flag: "g1-jordsystemene-fagrettelser-2027-01-02", slug: "jordsystemene", stale: ["I geofag 1 er geosfæren og hydrosfæren mottakerne."] },
  // Geofag 1 Jordskjelv: nye trinnfigurer (spenning og tilbakefjæring, seismiske bølger, episenter, magnitude og intensitet, grunnforhold, tidlig varsling) og tekst om grunnforhold og varsling.
  { flag: "g1-jordskjelv-trinnfigurer-2026-12-05", slug: "jordskjelv", stale: ["\nElasticRebound\n"] },
  // Geofag 1 kapittel 5 Tsunami: to nye trinnfigurer (vindbølge og tsunami, Storeggaskredet), figurnumre 5.1–5.9 for modellene M1–M7 og tekst om konturitt, skredmekanisme og datering av Storegga.
  { flag: "g1-tsunami-trinnfigurer-kap5-2026-12-08", slug: "jordskjelv-naturfare", stale: ["I modell M1 kan du følge"] },
  // Geofag 1 Vulkaner: nye trinnfigurer (vulkanske farer og overvåking med fargekoder) og tekst om askefall, gass og varslingsnivåer.
  { flag: "g1-vulkaner-trinnfigurer-2026-12-05", slug: "vulkaner", stale: ["\nVolcanicHazards\n"] },
  { flag: "g1-norges-geologi-trinnfigurer-kap8-2026-12-08", slug: "norges-geologi", stale: ["\nOfiolittSnitt\n"] },
  // Geografi kapittel 2: nye trinnfigurer (jordas indre og konveksjon, rygg, subduksjon, kollisjon, transform, jordskjelv, vulkan, varmeflekk og Norge), figurnumre 2.1–2.17 og tekst om P- og S-bølger, silika, landhevning og jordskjelv i Norge.
  { flag: "geo-indre-krefter-trinnfigurer-kap2-2026-12-05", slug: "geo-indre-krefter", stale: ["Fartskontrollen regner om"] },
  { flag: "g1-landformer-trinnfigurer-kap9-2026-12-08", slug: "landformer", stale: ["\nForvitringsformer\n"] },
  // Geografi kapittel 6: nye trinnfigurer (strøm, bestand og lager, fiskeforvaltning, mineraler, petroleum, vannkraft, jordvern), figurnumre 6.1–6.12 og tekst om jordvern og vannkraft.
  { flag: "geo-ressurser-trinnfigurer-kap6-2026-12-05", slug: "geo-ressurser", stale: ["deler forklaringen i fem trinn"] },
  { flag: "g1-isbreer-trinnfigurer-kap10-2026-12-08", slug: "isbreer-og-landformer", stale: ["i Geofag 2.\n\n### Hvordan beveger isen seg?"] },
  // Geografi kapittel 5: nye trinnfigurer (risiko, skredtyper, fjellskred, snøskred, kvikkleire, flom og overvann), figurnumre 5.2–5.12 og tekst om overvåking og klimaendringer i Norge.
  { flag: "geo-naturfare-trinnfigurer-kap5-2026-12-03", slug: "geo-naturfare", stale: ["lokatorkart i fire trinn"] },
  { flag: "g1-vann-og-flom-trinnfigurer-kap11-2026-12-08", slug: "vann-og-flom", stale: ["\nKretslop\n"] },
  // Geografi kapittel 4: trykk og lokale vinder, nytt vindsystem, tre nedbørtyper og klimadiagram for kyst og innland.
  { flag: "geo-klima-nedbortyper-vindsystem-kap4-2026-12-03", slug: "geo-klima", stale: ["en virkelig målestasjon med stasjonsnummer"] },
  { flag: "geo-klima-coriolis-kyst-kap4-2026-12-10", slug: "geo-klima", stale: ["Figur 4.6 viser prinsippet med overflatestrøm"] },
  { flag: "geo-klima-hoytrykk-land-hav-kap4-2026-12-10", slug: "geo-klima", stale: ["Figur 4.6 følger vinden fra trykkforskjell til kyst"] },
  { flag: "g1-skred-trinnfigurer-kap12-2026-12-08", slug: "skred", stale: ["\nSkredKrefter\n"] },
  // Geografi: feltarbeid flyttet sist (kapittel 11); figurnumrene i kapittel 2–10 er forskjøvet.
  { flag: "geo-baerekraft-feltarbeid-sist-2026-12-03", slug: "geo-baerekraft", stale: ["Figur 8.3 viser d"] },
  { flag: "g1-ressurser-trinnfigurer-kap13-2026-12-08", slug: "geologiske-ressurser", stale: ["\nPetroleumSystem\n"] },
  { flag: "geo-befolkning-feltarbeid-sist-2026-12-03", slug: "geo-befolkning", stale: [" år i figur 10.8"] },
  { flag: "geo-indre-krefter-feltarbeid-sist-2026-12-03", slug: "geo-indre-krefter", stale: ["len i figur 3.5"] },
  { flag: "g1-feltarbeid-trinnfigurer-kap14-2026-12-08", slug: "feltarbeid", stale: ["\nFieldworkIllustration\n"] },
  { flag: "geo-landskap-feltarbeid-sist-2026-12-03", slug: "geo-landskap", stale: ["024). Figur 4.1"] },
  { flag: "geo-migrasjon-feltarbeid-sist-2026-12-03", slug: "geo-migrasjon", stale: ["under figur 11.3"] },
  { flag: "geo-naering-feltarbeid-sist-2026-12-03", slug: "geo-naering", stale: ["Figur 9.2 viser e"] },
  { flag: "geo-naturfare-feltarbeid-sist-2026-12-03", slug: "geo-naturfare", stale: ["Figur 6.3 gir en "] },
  { flag: "geo-ressurser-feltarbeid-sist-2026-12-03", slug: "geo-ressurser", stale: ["nnet. Figur 7.1"] },
  { flag: "geo-klima-lavtrykk-hoytrykk-setning-kap5-2026-11-11", slug: "geo-klima", stale: ["lenger unna. Denne delen"] },
  { flag: "geo-landskap-bre-arbeid-setning-kap4-2026-11-10", slug: "geo-landskap", stale: ["ser likt ut.\n\nSmeltevann", "ser likt ut.\n\n```widget"] },
  { flag: "geo-migrasjon-figurnummer-kap11-2026-11-09", slug: "geo-migrasjon", stale: ["er i figur 11.7 for 2015"] },
  { flag: "geo-befolkning-figurnummer-kap10-2026-11-09", slug: "geo-befolkning", stale: ["Bruk figur 10.6 og tabel"] },
  { flag: "geo-naering-figurnummer-kap9-2026-11-09", slug: "geo-naering", stale: ["Figur 9.4 skiller "] },
  { flag: "geo-ressurser-et-al-kap7-2026-11-09", slug: "geo-ressurser", stale: ["026b; Hofstad mfl., 2026"] },
  { flag: "geo-ressurser-figurnummer-kap7-2026-11-09", slug: "geo-ressurser", stale: ["nnet. Figur 7.2 skiller "] },
  { flag: "geo-klima-et-al-kap5-2026-11-09", slug: "geo-klima", stale: [".-a; Dannevig mfl., u.å."] },
  { flag: "geo-landskap-figurnummer-kap4-2026-11-09", slug: "geo-landskap", stale: ["4). I figur 4.4 bruker v"] },
  { flag: "geo-indre-krefter-figurnummer-kap3-2026-11-09", slug: "geo-indre-krefter", stale: ["len i figur 3.6 lar oss "] },
  { flag: "geo-baerekraft-figurnummer-kap8-2026-11-09", slug: "geo-baerekraft", stale: ["[figur-8-6]: # (FIG"] },
  { flag: "geo-naturfare-figurnummer-kap6-2026-11-09", slug: "geo-naturfare", stale: ["Figur 6.10 gir en "] },
  { flag: "geo-migrasjon-skjulte-kap11-2026-11-07", slug: "geo-migrasjon", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-naering-skjulte-kap9-2026-11-07", slug: "geo-naering", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-ressurser-skjulte-kap7-2026-11-07", slug: "geo-ressurser", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-klima-skjulte-kap5-2026-11-07", slug: "geo-klima", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-landskap-skjulte-kap4-2026-11-07", slug: "geo-landskap", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-indre-krefter-skjulte-kap3-2026-11-07", slug: "geo-indre-krefter", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-baerekraft-skjulte-kap8-2026-11-07", slug: "geo-baerekraft", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-naturfare-skjulte-kap6-2026-11-07", slug: "geo-naturfare", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-feltarbeid-skjulte-kap2-2026-11-07", slug: "geo-feltarbeid", stale: ["FIGURPLASSHOLDER"] },
  { flag: "geo-verktoy-skjulte-kap1-2026-11-07", slug: "geo-verktoy", stale: ["FIGURPLASSHOLDER"] },
  {
    flag: "geo-migrasjon-mats-valg-kap11-2026-11-06",
    slug: "geo-migrasjon",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-befolkning-mats-valg-kap10-2026-11-06",
    slug: "geo-befolkning",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-naering-mats-valg-kap9-2026-11-06",
    slug: "geo-naering",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-ressurser-mats-valg-kap7-2026-11-06",
    slug: "geo-ressurser",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-landskap-mats-valg-kap4-2026-11-06",
    slug: "geo-landskap",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-indre-krefter-mats-valg-kap3-2026-11-06",
    slug: "geo-indre-krefter",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-baerekraft-mats-valg-kap8-2026-11-06",
    slug: "geo-baerekraft",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-naturfare-mats-valg-kap6-2026-11-06",
    slug: "geo-naturfare",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-feltarbeid-mats-valg-kap2-2026-11-06",
    slug: "geo-feltarbeid",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    flag: "geo-verktoy-mats-valg-kap1-2026-11-06",
    slug: "geo-verktoy",
    stale: ["FIGURPLASSHOLDER"],
  },
  {
    // Geografi: kapittel 11 alene; ingen produksjonsinnlasting før godkjent merge.
    flag: "geo-migrasjon-kap11-2026-11-06",
    slug: "geo-migrasjon",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi: kapittel 10 alene; ingen produksjonsinnlasting før godkjent merge.
    flag: "geo-befolkning-kap10-2026-11-06",
    slug: "geo-befolkning",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi: kapittel 9 alene; ingen produksjonsinnlasting før godkjent merge.
    flag: "geo-naering-kap9-2026-11-06",
    slug: "geo-naering",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi: kapittel 7 alene; aktiveres først etter godkjent merge.
    flag: "geo-ressurser-kap7-2026-11-06",
    slug: "geo-ressurser",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Nytt reseed: stasjonsnormaler erstatter øvingsdata, uten å endre tidligere flagg.
    flag: "geo-klima-normaler-blindern-1991-2020-2026-11-06",
    slug: "geo-klima",
    stale: ["konstruert øvingsdatasett", "gjennom øvingsåret"],
  },
  {
    // Geografi: kapittel 5 alene; aktiveres først etter godkjent merge.
    flag: "geo-klima-kap5-2026-11-06",
    slug: "geo-klima",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi: kapittel 4 alene; aktiveres først etter godkjent merge.
    flag: "geo-landskap-kap4-2026-11-06",
    slug: "geo-landskap",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi PR F: kapittel 3 alene; aktiveres først etter godkjent merge.
    flag: "geo-indre-krefter-kap3-2026-11-06",
    slug: "geo-indre-krefter",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi PR E: kapittel 8; ingen produksjonsendring før godkjent merge.
    flag: "geo-baerekraft-kap8-2026-11-06",
    slug: "geo-baerekraft",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi PR D: kapittel 6; ingen produksjonsendring før godkjent merge.
    flag: "geo-naturfare-kap6-2026-11-06",
    slug: "geo-naturfare",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi PR C: erstatt kapittel 2-stubben med fagtekst; aktiveres først ved godkjent merge.
    flag: "geo-feltarbeid-kap2-2026-11-06",
    slug: "geo-feltarbeid",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Geografi PR B: erstatt kapittel 1-stubben med fagtekst; aktiveres først ved godkjent merge.
    flag: "geo-verktoy-kap1-2026-11-06",
    slug: "geo-verktoy",
    stale: ["## Planlagte underkapitler", "Tekst, figurer og oppgaver kommer i senere leveranser."],
  },
  {
    // Værkart (T3): værradar, satellitt (VIS/IR), egne observasjoner, regneeksempel for frontfart.
    // NWS-kilden for tråg-raden har fått bokstav (u.å.-a), og SjekkVaerkart4 står nå etter 500 hPa-kartet.
    flag: "vaerkart-pakke-b-2026-10-29",
    slug: "vaerkart",
    stale: ["iblant vindkast (National Weather Service [NWS], u.å.) |"],
  },
  {
    // Kryosfæren (T4): bretyper, kalving, jøkullaup, måling, alder, permafrostsoner, havisdannelse, havisdrift, snø.
    // Setningen om snødekket er flyttet og omskrevet, og SjekkKryo2 står nå før de nye delene.
    flag: "kryosfaeren-pakke-b-2026-10-29",
    slug: "kryosfaeren",
    stale: ["Snø kan i løpet av et år dekke så mye som 46 millioner kvadratkilometer"],
  },
  {
    // Havstrømmer (T5): havbunn og verdenshav, sjøvann, termoklin/halokline, vannmasser i Atlanterhavet, AMV, plast i havvirvlene.
    // Innledningen er omskrevet, og nye Sjekk-bokser (7–10) og begreper er lagt inn.
    flag: "havstrommer-pakke-b-2026-10-29",
    slug: "havstrommer",
    stale: ["er forenklede modeller av dem."],
  },
  {
    // Værkatastrofer (T6): Saffir–Simpson i km/t, styrtregn og regn, hetebølger, kuldebølger og blokkering, tørketyper, IPCC-tabeller.
    // Referansene IPCC 2021 og MET u.å. har fått bokstavsuffiks, og nye Sjekk-bokser (4–8) og begreper er lagt inn.
    flag: "vaerkatastrofer-pakke-b-2026-10-29",
    slug: "vaerkatastrofer",
    stale: ["naturlig variasjon (IPCC, 2021)."],
  },
  {
    // Klimasystemet (T7): havforsuring og avoksygenering, Svalbard og polarområdene, Norge mot 2100.
    // Innledningen er omskrevet, og nye Sjekk-bokser (7–9) og begreper er lagt inn.
    flag: "oversikt-pakke-b-2026-10-29",
    slug: "oversikt",
    stale: ["hvor mye det har blitt varmere, og hva det betyr for Norge."],
  },
  {
    // Tilpasning (T7): sårbarhet, tilpasningsevne og harde og myke tilpasningsgrenser.
    // Innledningen er omskrevet, og nye Sjekk-bokser (5–6) og begreper er lagt inn.
    flag: "tilpasning-pakke-b-2026-10-29",
    slug: "tilpasning",
    stale: ["og hvordan lover og arealplanlegging brukes i klimatilpasning."],
  },
  // Geofag 1 Bergartenes kretsløp: nye trinnfigurer (krystallisasjon, sediment og diagenese, metamorfose med trykk og temperatur, kretsløpet, platetektonikk), figurnumre 6.1–6.13 og tekst om kornstørrelse, sortering, metamorfe facies, eklogitt og migmatitt.
  { flag: "g1-bergarter-trinnfigurer-2026-12-05", slug: "bergarter", stale: ["\nRockCycle\n"] },
  // Mineraler: egenskaper, gjenkjenning og hva som skjer med dem i syklusen. (SNL, 2026) for kalsitt er blitt 2026a.
  { flag: "g1-bergarter-mineraler-2026-12-08", slug: "bergarter", stale: ["delen om håndstykker. En krystall"] },
  // Naturfag kapittel 7 Radioaktivitet: ny figur 7.3 (uran-238-serien) og 7.10 (tid, avstand og skjerming), omnummerering 7.3–7.11, tekst om nedbrytningsserier og husstil.
  { flag: "nat-radioaktivitet-kvalitet-2026-12-10", slug: "nat-radioaktivitet", stale: ["Figur 7.3 viser hvordan 64"] },
  // Geofag 2 kap. 2: husstil (lufta), corioliseffekten forklart første gang, og rettet overskrift.
  { flag: "g2-hoytrykk-lavtrykk-smafiks-2026-12-27", slug: "hoytrykk-lavtrykk", stale: ["Hva skjer når luften stiger?"] },
  // Geofag 2 kap. 3: tverrsnitt av den nordlige halvkulen, forklarte forkortelser og coriolis-avgrensning.
  { flag: "g2-vindsystemet-smafiks-2026-12-27", slug: "vindsystemet", stale: ["nordlig halvkuletverrsnitt"] },
  // Geofag 2 kap. 2: samlet interaktiv modell for lavtrykk, høytrykk, luftpakker og bakkeinversjon.
  { flag: "g2-hoytrykk-lavtrykk-luftpakke-2026-12-27", slug: "hoytrykk-lavtrykk", stale: ["\nLowPressureCrossSection\n"] },
  // Geofag 2 kap. 3: interaktiv innstråling/ITCZ og ny global vindmodell.
  { flag: "g2-vindsystemet-interaktiv-2026-12-27", slug: "vindsystemet", stale: ["\nInsolationDiagram\n", "\nWindSystemModel\n"] },
  // Geofag 2 kap. 2: tolags tekstmal med dybdeforklaring, prøv i modellen, 0,6 °C og figurnummer.
  { flag: "g2-hoytrykk-lavtrykk-dybde-2026-12-27", slug: "hoytrykk-lavtrykk", stale: ["USAs hav- og atmosfæremyndighet", "ca. 0,5 °C per 100 meter"] },
  // Geofag 2 kap. 3: tolags tekstmal, ITCZ forklart først, Ferrel-cellen og APA 7-kilder.
  { flag: "g2-vindsystemet-dybde-2026-12-27", slug: "vindsystemet", stale: ["Den sterkeste motoren sitter i tropene", "Tre-celle-modellen"] },
  // Geofag 2 kap. 4: ekte bilder, figurnummer og samordnet ekmandyp.
  { flag: "g2-coriolis-steg1-figurer-2026-12-27", slug: "coriolis", stale: ["45–300 m"] },
  // Geofag 2 kap. 5: ekte bilder, figurnummer og «mot klokken».
  { flag: "g2-vaerkart-steg1-figurer-2026-12-27", slug: "vaerkart", stale: ["mot klokka"] },
  // Geofag 2 kap. 5: interaktiv modell «Følg lavtrykket» etter syklonmodellen, og forskjøvet figurnummer 5.6–5.10.
  { flag: "g2-vaerkart-steg2-modell-2026-12-27", slug: "vaerkart", stale: ["(figur 5.6)"] },
  // Geofag 2 kap. 4: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder.
  { flag: "g2-coriolis-steg3-tekst-2026-12-27", slug: "coriolis", stale: ["[Corioliseffekten](/tema/coriolis)", "mer enn 400 meter per sekund"] },
  // Geofag 2 kap. 5: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder.
  { flag: "g2-vaerkart-steg3-tekst-2026-12-27", slug: "vaerkart", stale: ["Ahrens og Henson, 2022", "Sivle, 2009"] },
  // Geofag 2 kap. 6: ekte bilder, figurrettelser og figurnummer.
  { flag: "g2-lokale-vaersystemer-steg1-figurer-2026-12-27", slug: "lokale-vaersystemer", stale: ["u.å.-d).\n\nFøn er"] },
  // Geofag 2 kap. 7: ekte bilder og kart, figurrettelser, flyttet JetForms og JetSeason, og figurnummer.
  { flag: "g2-jetstrommer-steg1-figurer-2026-12-27", slug: "jetstrommer", stale: ["```widget\nNao\n```\n\n```widget\nJetForms"] },
  // Geofag 2 kap. 6: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder.
  { flag: "g2-lokale-vaersystemer-steg3-tekst-2026-12-27", slug: "lokale-vaersystemer", stale: ["[Lokale og regionale værsystemer](/tema/lokale-vaersystemer)", "Store norske leksikon, u.å.-e"] },
  // Geofag 2 kap. 7: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder.
  { flag: "g2-jetstrommer-steg3-tekst-2026-12-27", slug: "jetstrommer", stale: ["[Jetstrømmer og stormbaner](/tema/jetstrommer)", "442 kilometer i timen"] },
  // Geofag 2 kap. 8: ekte bilder og kart, figurrettelser og figurnummer.
  { flag: "g2-havstrommer-steg1-figurer-2026-12-28", slug: "havstrommer", stale: ["fornye det oksygenfattige dypvannet der (Barthel, 2021b).\n\n```widget\nSjekkHavstrommer3"] },
  // Geofag 2 kap. 9: ekte bilder og grafer, figurrettelser, fjernet dobbel framskrivningstabell og figurnummer.
  { flag: "g2-oversikt-steg1-figurer-2026-12-28", slug: "oversikt", stale: ["Vi trenger mønsteret.\n\n### Fem deler, ett system", "| Størrelse | Observert |"] },
  // Geofag 2 kap. 8: godkjent modell for dypvannsdannelse i Nord-Atlanteren.
  { flag: "g2-havstrommer-steg2-modell-2026-12-28", slug: "havstrommer", stale: ["\nOceanCurrentModel\n"] },
  // Geofag 2 kap. 9: godkjent modell for jordas energibalanse, og forskjøvet figurnummer 9.6–9.10.
  { flag: "g2-oversikt-steg2-modell-2026-12-28", slug: "oversikt", stale: ["Figur 9.7 viser hvordan CO₂ i lufta og den globale temperaturen har steget."] },
  // Geofag 2 kap. 8: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder.
  { flag: "g2-havstrommer-steg3-tekst-2026-12-28", slug: "havstrommer", stale: ["[Havstrømmer](/tema/havstrommer)", "Stewart, 2008"] },
  // Geofag 2 kap. 9: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder.
  { flag: "g2-oversikt-steg3-tekst-2026-12-28", slug: "oversikt", stale: ["[Klimasystemet (oversikt)](/tema/klima/oversikt)", "Lacis mfl., 2010"] },
  // Geofag 2 kap. 10: ekte bilder og kart, figurrettelser og figurnummer på inngangssiden.
  { flag: "g2-klima-steg1-figurer-2026-12-30", slug: "klima", stale: ["men de er ikke årsaken til den.\n\n> **Hva tror du?**"] },
  // Geofag 2 kap. 10: ekte bilder og kart, figurrettelser og figurnummer på ENSO-siden.
  { flag: "g2-enso-steg1-figurer-2026-12-30", slug: "enso", stale: ["(USAs hav- og atmosfæremyndighet [NOAA], u.å.-a).\n\nENSO er ikke det samme som den langsiktige oppvarmingstrenden."] },
  // Geofag 2 kap. 10: ekte bilder og kart, figurrettelser og figurnummer på NAO-siden.
  { flag: "g2-nao-steg1-figurer-2026-12-30", slug: "nao", stale: ["Se figur 1."] },
  // Geofag 2 kap. 10: figurrettelser og figurnummer på IOD-siden.
  { flag: "g2-iod-steg1-figurer-2026-12-30", slug: "iod", stale: ["se figur 2"] },
  // Geofag 2 kap. 11: ekte bilder og kart, figurrettelser og figurnummer på AMOC-siden.
  { flag: "g2-amoc-steg1-figurer-2026-12-30", slug: "amoc", stale: [" langs Norge er altså ikke Golfstrømmen.\n\n### AMOC i tall"] },
  // Geofag 2 kap. 9: NAO-lenken står foran IOD-lenken i oversikten.
  { flag: "g2-oversikt-steg1-figurer-2026-12-30", slug: "oversikt", stale: ["- [Dipolen i Det indiske hav (IOD)](/tema/klima/iod) er forskjeller i havtemperatur mellom vest og øst i dette havet.\n- [Den nordatlantiske oscillasjonen (NAO)](/tema/klima/nao) er svingninger i trykkforskjellen mellom Island og Asorene og påvirker norske vintre."] },
  // Geofag 2 kap. 10: interaktiv ENSO-modell i figur 10.6 og koblet Bjerknes-figur 10.7.
  { flag: "g2-enso-steg2-modell-2026-12-30", slug: "enso", stale: ["\nFaseDiagram\n"] },
  // Geofag 2 kap. 10: én IOD-modell i figur 10.18, og forskjøvet figurnummer 10.19–10.20.
  { flag: "g2-iod-steg2-modell-2026-12-30", slug: "iod", stale: ["IodFigurNegativ", "se figur 10.19"] },
  // Geofag 2 kap. 11: rettet AMOC-modell med felles terskel og ekte hysterese i figur 11.7.
  { flag: "g2-amoc-steg2-modell-2026-12-30", slug: "amoc", stale: ["\nAmocTipping\n"] },
  // Geofag 2 kap. 10: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder på inngangssiden.
  { flag: "g2-klima-steg3-tekst-2026-12-30", slug: "klima", stale: ["Figur 10.1 viser hvor forskerne måler ENSO, NAO og IOD."] },
  // Geofag 2 kap. 10: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder på ENSO-siden.
  { flag: "g2-enso-steg3-tekst-2026-12-30", slug: "enso", stale: ["fem overlappende sesonger"] },
  // Geofag 2 kap. 10: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder på NAO-siden.
  { flag: "g2-nao-steg3-tekst-2026-12-30", slug: "nao", stale: ["Figur 10.16 viser at havtemperaturen har endret seg."] },
  // Geofag 2 kap. 10: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder på IOD-siden.
  { flag: "g2-iod-steg3-tekst-2026-12-30", slug: "iod", stale: ["## To hovedfaser"] },
  // Geofag 2 kap. 11: tolags tekstmal med dybdeforklaring, «Prøv i modellen» og APA 7-kilder på AMOC-siden.
  { flag: "g2-amoc-steg3-tekst-2026-12-30", slug: "amoc", stale: ["ca. 15 ganger"] },
];
