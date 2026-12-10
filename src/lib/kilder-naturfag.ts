import type { Kilde } from "@/lib/kilder";

/** Kildelister per Naturfag-kapittel (CMS-slug nat-…). Kontrollert mot kildene 8. desember 2026. */
export const KILDER_NATURFAG: Record<string, readonly Kilde[]> = {
  "nat-radioaktivitet": [
    {
      prefix: "Borthne, A., & Kløw, N.-E. (2025, 22. oktober). ",
      italic: "PET-CT",
      suffix: ". I Store medisinske leksikon.",
      href: "https://sml.snl.no/positronemisjonstomografi",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (2020, 14. juli). ",
      italic: "Hva er radon?",
      href: "https://dsa.no/radon/hva-er-radon",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (2023a, 27. januar). ",
      italic: "Stråledoser",
      href: "https://dsa.no/om-straling-og-radioaktivitet/straledoser",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (2023b, 6. februar). ",
      italic: "Hva er radioaktive stoffer?",
      href: "https://dsa.no/om-straling-og-radioaktivitet/hva-er-radioaktive-stoffer",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (2024a, 19. januar). ",
      italic: "Skadelige effekter av ioniserende stråling",
      href: "https://dsa.no/om-straling-og-radioaktivitet/skadelige-effekter-av-ioniserende-straling",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (2024b, 7. november). ",
      italic: "Helserisiko ved røntgendiagnostikk",
      href: "https://www.dsa.no/medisinsk-stralebruk/helserisiko-ved-rontgendiagnostikk",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (2024c, 18. oktober). ",
      italic: "Røntgen på tannklinikk",
      href: "https://www.dsa.no/medisinsk-stralebruk/rontgen-hos-tannlegen",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (2026a). ",
      italic: "Radioaktivitet i norsk mat: Resultater fra overvåkningen av næringsmidler 2017–2025",
      suffix: " (DSA-rapport 2026:2).",
      href: "https://www.dsa.no/publikasjoner/radioaktivitet-i-norsk-mat/DSA-rapport%2002-2026%20Radioaktivitet%20i%20norsk%20mat.pdf",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (2026b, 23. januar). ",
      italic: "Nasjonal kartlegging av radon i boliger",
      href: "https://dsa.no/nyheter/nasjonal-radonkartlegging-av-radon-i-boliger",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (u.å.-a). ",
      italic: "Anbefalte grenser for radon",
      suffix: ". Hentet 8. desember 2026.",
      href: "https://dsa.no/radon/anbefalte-grenser-for-radon",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (u.å.-b). ",
      italic: "Radon og helserisiko",
      suffix: ". Hentet 8. desember 2026.",
      href: "https://dsa.no/radon/helserisiko",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (u.å.-c). ",
      italic: "Om stråling og radioaktivitet",
      suffix: ". Hentet 8. desember 2026.",
      href: "https://dsa.no/om-straling-og-radioaktivitet",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (u.å.-d). ",
      italic: "Risiko forbundet med eksponering for ioniserende stråling",
      suffix: " [Faktaark]. Hentet 8. desember 2026.",
      href: "https://www.dsa.no/medisinsk-stralebruk/fa-riktig-bilde-av-pasienten/_/attachment/inline/c86e7deb-4046-404d-91b3-5b6fdd7228a9:e9174bc16c3ad868000881125a4fb9db9b74762f/Sp%C3%B8rsm%C3%A5l%208.pdf",
    },
    {
      prefix: "Direktoratet for strålevern og atomsikkerhet. (u.å.-e). ",
      italic: "Slik måler du radon",
      suffix: ". Hentet 8. desember 2026.",
      href: "https://www.dsa.no/radon/slik-maler-du-radon",
    },
    {
      prefix: "Halse, J. (2025, 9. februar). ",
      italic: "Radiojodbehandling",
      suffix: ". I Store medisinske leksikon.",
      href: "https://sml.snl.no/radiojodbehandling",
    },
    {
      prefix: "Holck, P. (2026, 31. august). ",
      italic: "Wilhelm Röntgen",
      suffix: ". I Store norske leksikon.",
      href: "https://snl.no/Wilhelm_R%C3%B6ntgen",
    },
    {
      prefix: "Holtebekk, T., & Bjørnstad, T. (2026, 2. november). ",
      italic: "Radioaktivitet",
      suffix: ". I Store norske leksikon.",
      href: "https://snl.no/radioaktivitet",
    },
    {
      prefix: "IAEA Nuclear Data Section. (u.å.). ",
      italic: "LiveChart of Nuclides",
      suffix: " [Database]. Halveringstider og henfall hentet 8. desember 2026.",
      href: "https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html",
    },
    {
      prefix: "International Commission on Radiological Protection. (2007). ",
      italic: "The 2007 Recommendations of the International Commission on Radiological Protection",
      suffix: " (ICRP Publication 103). Annals of the ICRP, 37(2–4).",
      href: "https://www.icrp.org/publication.asp?id=ICRP%20Publication%20103",
    },
    {
      prefix: "Klepp, O., & Evensen, J. F. (2026, 25. november). ",
      italic: "Strålebehandling",
      suffix: ". I Store medisinske leksikon.",
      href: "https://sml.snl.no/str%C3%A5lebehandling",
    },
    {
      prefix: "Kofstad, P. K. (2025, 30. juni). ",
      italic: "Technetium",
      suffix: ". I Store norske leksikon.",
      href: "https://snl.no/technetium",
    },
    {
      prefix: "Komperød, M., Friberg, E. G., & Rudjord, A. L. (2015). ",
      italic: "Stråledoser til befolkningen: Oppsummering av stråledoser fra planlagt strålebruk og miljøet i Norge",
      suffix: " (StrålevernRapport 2015:12). Statens strålevern.",
      href: "https://www.dsa.no/publikasjoner/stralevernrapport-12-2015-straledoser-til-befolkningen/StralevernRapport_12-15_Str%C3%A5ledoser_til_befolkningen-.pdf",
    },
    {
      prefix: "Linder, J. (2025, 30. april). ",
      italic: "Henri Becquerel",
      suffix: ". I Store norske leksikon.",
      href: "https://snl.no/Henri_Becquerel",
    },
    {
      prefix: "Mangerud, J. (2024, 14. oktober). ",
      italic: "Marine isotoptrinn",
      suffix: ". I Store norske leksikon.",
      href: "https://snl.no/marine_isotoptrinn",
    },
    {
      prefix: "Mangerud, J. (2025, 12. mai). ",
      italic: "C-14-datering",
      suffix: ". I Store norske leksikon.",
      href: "https://snl.no/C-14-datering",
    },
    {
      prefix: "Nobel Prize Outreach. (u.å.). ",
      italic: "Marie and Pierre Curie and the discovery of polonium and radium",
      suffix: ". Hentet 8. desember 2026.",
      href: "https://www.nobelprize.org/prizes/themes/marie-and-pierre-curie-and-the-discovery-of-polonium-and-radium/",
    },
    {
      prefix: "NORSIRK. (u.å.). ",
      italic: "Røykvarslere og den store byttedagen",
      suffix: ". Hentet 8. desember 2026.",
      href: "https://aktuelt.norsirk.no/roykvarslere-store-byttedagen",
    },
    {
      prefix: "Statens strålevern. (2005). ",
      italic: "Radioaktiv forurensning i sauekjøtt, ku- og geitemelk, 1988–2004",
      suffix: " (StrålevernRapport 2005:10).",
      href: "https://www.dsa.no/publikasjoner/stralevernrapport-10-2005-radioaktiv-forurensning-i-sauekjott-ku-og-geitemelk-1988-2004/straalevernrapport-2005-10-radioaktiv-foruresning-sauekjoett-ku-og-geitemelk-1988-2004.pdf",
    },
    {
      prefix: "Statens strålevern. (2015). ",
      italic: "Stråledoser fra miljøet: Beregninger av befolkningens eksponering for stråling fra omgivelsene i Norge",
      suffix: " (StrålevernRapport 2015:11).",
      href: "https://www.dsa.no/publikasjoner/stralevernrapport-11-2015-straledoser-fra-miljoet/StralevernRapport_11-15_Str%C3%A5ledoser_fra_milj%C3%B8et---.pdf",
    },
    {
      prefix: "Strålevernforskriften. (2016). ",
      italic: "Forskrift om strålevern og bruk av stråling",
      suffix: " (FOR-2016-12-16-1659). Lovdata.",
      href: "https://lovdata.no/dokument/SF/forskrift/2016-12-16-1659",
    },
    {
      prefix: "Stuiver, M., & Polach, H. A. (1977). Discussion: Reporting of ¹⁴C data. ",
      italic: "Radiocarbon, 19",
      suffix: "(3), 355–363.",
      href: "https://doi.org/10.1017/S0033822200003672",
    },
    {
      prefix: "U.S. Nuclear Regulatory Commission. (2020, 20. mars). ",
      italic: "Radiation basics",
      href: "https://www.nrc.gov/about-nrc/radiation/health-effects/radiation-basics",
    },
    {
      prefix: "U.S. Nuclear Regulatory Commission. (2026, 14. september). ",
      italic: "Minimize your exposure",
      href: "https://www.nrc.gov/about-nrc/radiation/protects-you/protection-principles.html",
    },
    {
      prefix: "U.S. Nuclear Regulatory Commission. (u.å.). ",
      italic: "Backgrounder on smoke detectors",
      suffix: ". Hentet 8. desember 2026.",
      href: "https://www.nrc.gov/reading-rm/doc-collections/fact-sheets/smoke-detectors.html",
    },
    {
      prefix: "Utdanningsdirektoratet. (u.å.). ",
      italic: "Læreplan i naturfag (NAT01-05): Kompetansemål etter vg1 studieforberedende utdanningsprogram",
      suffix: ". Hentet 8. desember 2026.",
      href: "https://www.udir.no/lk20/nat01-05/kompetansemaal-og-vurdering/kv1079",
    },
  ],
};
