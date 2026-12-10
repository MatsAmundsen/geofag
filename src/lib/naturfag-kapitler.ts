/**
 * Kapittelmetadata for Naturfag Vg1 studieforberedende (LK20).
 *
 * Læreplan: NAT01-05, gjeldende fra 1.8.2026 (NAT01-04 gjaldt 1.8.2020–31.7.2026 og er utgått).
 * Fagkode for Naturfag vg1 studieforberedende: NAT1007 (udir.no/lk20/fagkoder/nat1007).
 * Kompetansemålkodene er fra NAT01-05. Ordlyden i målene for Vg1 studieforberedende er den samme
 * som i NAT01-04 (KM13882 i NAT01-05 = KM817 i NAT01-04).
 * Planen for alle kapitlene står i /workspace/naturfag/PLAN-naturfag.md.
 */

/**
 * Bildestier for Naturfag. Filene i public/images/naturfag/ er ferdige SVG-bilder.
 * - naturfag-kort.svg: forsidekortet på / (stående 9:16, 1008×1792)
 * - naturfag-banner.svg: banner på /naturfag og kapittelsidene (16:9, 1792×1008)
 * - kap06-bolger-kort.svg: kortbilde for kap. 6 (plassholder til DesignBOT leverer, samme format som kap. 7)
 * - kap07-radioaktivitet-kort.svg: kortbilde for kap. 7 på /naturfag og CMS-thumbnail (16:9, 1600×900,
 *   vises i 4:3 med object-cover, så motivet må ligge i den midtre 4:3-sonen)
 */
export const NATURFAG_BILDER = {
  forsidekort: "/images/naturfag/naturfag-kort.svg",
  banner: "/images/naturfag/naturfag-banner.svg",
} as const;

import type { CSSProperties } from "react";
import { slugifyHeading } from "./chapter-scan.ts";

export type NaturfagUnderkapittel = {
  readonly id: string;
  readonly title: string;
};

export type NaturfagKapittel = {
  /** URL-segment under /naturfag/ */
  readonly path: string;
  /** CMS-/poster-slug (nat-…) */
  readonly slug: string;
  /** Kapittelnummer i Naturfag-planen (6–9 kommer først). */
  readonly nr: number;
  readonly title: string;
  readonly navLabel: string;
  readonly kicker: string;
  readonly blurb: string;
  readonly maal: readonly string[];
  readonly maalHoved: string;
  readonly laeringsmaal: readonly string[];
  readonly underkapitler: readonly NaturfagUnderkapittel[];
  readonly ingress: string;
  /** Aksentfarge: mørk tone for lyst tema, lys tone for mørkt tema (minst 4,5:1). */
  readonly aksent: { readonly lys: string; readonly mork: string };
  /** Kortbilde øverst på kapittelkortet på /naturfag. */
  readonly kortbilde: string;
  readonly kortbildeAlt: string;
  readonly status: "utkast" | "ferdig";
  /** Har fagtekst på branchen. */
  readonly tekstKlar?: boolean;
};

export const NATURFAG_KAPITLER: readonly NaturfagKapittel[] = [
  {
    path: "bolger",
    slug: "nat-bolger",
    nr: 6,
    tekstKlar: true,
    title: "Bølger og trådløs kommunikasjon",
    navLabel: "Bølger og trådløs kommunikasjon",
    kicker: "Bølger",
    blurb:
      "Svingninger og bølger, energi og intensitet, refleksjon, brytning og interferens, det elektromagnetiske spekteret og hvordan trådløs kommunikasjon virker.",
    maal: ["KM13883", "KM13890", "KM13882", "KM13879"],
    maalHoved: "KM13883",
    laeringsmaal: [
      "forklare svingninger og bølger og regne med v = f · λ og f = 1/T",
      "skille mellom tversbølger og langsbølger, mekaniske og elektromagnetiske bølger, og forklare resonans",
      "forklare at bølger frakter energi, og regne med den inverse kvadratloven",
      "beskrive refleksjon, brytning, bøyning, absorpsjon og interferens med eksempler",
      "plassere strålingstypene i det elektromagnetiske spekteret og skille mellom ikke-ioniserende og ioniserende stråling",
      "forklare sender, bærebølge, modulasjon, bits, sampling, pakker og kryptering i trådløs kommunikasjon",
    ],
    underkapitler: [
      { id: "svingninger-og-boelger", title: "Svingninger og bølger" },
      { id: "boelger-frakter-energi", title: "Bølger frakter energi" },
      {
        id: "refleksjon-brytning-boeyning-og-interferens",
        title: "Refleksjon, brytning, bøyning og interferens",
      },
      { id: "det-elektromagnetiske-spekteret", title: "Det elektromagnetiske spekteret" },
      { id: "tradloes-kommunikasjon", title: "Trådløs kommunikasjon" },
    ],
    ingress:
      "Lyd, lys, wifi og mobilsignaler er bølger. I dette kapitlet skal vi forstå hvordan bølger oppfører seg, hva som skiller strålingstypene i det elektromagnetiske spekteret, og hvordan en bølge kan bære informasjon gjennom lufta.",
    aksent: { lys: "#0b5e7a", mork: "#7dd3fc" },
    kortbilde: "/images/naturfag/kap06-bolger-kort.svg",
    kortbildeAlt: "",
    status: "utkast",
  },
  {
    path: "radioaktivitet",
    slug: "nat-radioaktivitet",
    nr: 7,
    tekstKlar: true,
    title: "Radioaktivitet",
    navLabel: "Radioaktivitet",
    kicker: "Stråling",
    blurb:
      "Isotoper, alfa-, beta- og gammastråling, halveringstid og C-14-datering, stråledoser og radon i Norge, og stråling i medisinen.",
    maal: ["KM13882", "KM13879", "KM13889"],
    maalHoved: "KM13882",
    laeringsmaal: [
      "forklare hva ioniserende stråling er, og beskrive isotoper med nukleontall og atomnummer",
      "beskrive alfa-, beta- og gammastråling, skrive enkle kjernereaksjoner og forklare skjerming",
      "regne med halveringstid og forklare C-14-datering",
      "skille mellom becquerel, gray og sievert og bruke DSAs tall for stråledoser i Norge",
      "forklare bruk av stråling i medisinen og vurdere nytte mot risiko",
    ],
    underkapitler: [
      { id: "ioniserende-straling-og-isotoper", title: "Ioniserende stråling og isotoper" },
      { id: "alfa-beta-og-gamma", title: "Alfa, beta og gamma" },
      { id: "halveringstid-og-c-14-datering", title: "Halveringstid og C-14-datering" },
      { id: "aktivitet-og-straledoser", title: "Aktivitet og stråledoser" },
      { id: "straling-i-medisinen", title: "Stråling i medisinen" },
    ],
    ingress:
      "Radioaktive stoffer finnes i berggrunnen, i maten og i lufta vi puster inn. I dette kapitlet skal vi forstå hva som skjer i atomkjernen, hvordan vi måler stråling, og hvordan strålingen brukes og vernes mot.",
    aksent: { lys: "#7a5a00", mork: "#f2c94c" },
    kortbilde: "/images/naturfag/kap07-radioaktivitet-kort.svg",
    kortbildeAlt: "",
    status: "utkast",
  },
] as const;

/** Kapitler i planen som ennå ikke har side. Vises som «kommer» på /naturfag. */
export const NATURFAG_PLANLAGT: readonly { nr: number; title: string; maal: readonly string[] }[] = [
  { nr: 1, title: "Naturvitenskapelige arbeidsmåter", maal: ["KM13876", "KM13877", "KM13878"] },
  { nr: 2, title: "Kjemiske bindinger og stoffers egenskaper", maal: ["KM13880"] },
  { nr: 3, title: "Karbonforbindelser", maal: ["KM13881"] },
  { nr: 4, title: "Miljøgifter", maal: ["KM13886"] },
  { nr: 5, title: "Ernæring og helse", maal: ["KM13888", "KM13889"] },
  { nr: 8, title: "Arv og evolusjon", maal: ["KM13884"] },
  { nr: 9, title: "Bioteknologi og genteknologi", maal: ["KM13885"] },
  { nr: 10, title: "Universets historie", maal: ["KM13887"] },
  { nr: 11, title: "Klima, evolusjon og biologisk mangfold", maal: ["KM13891"] },
];

export function naturfagKapittel(path: string): NaturfagKapittel | undefined {
  return NATURFAG_KAPITLER.find((k) => k.path === path);
}

export function naturfagUnderkapittel(
  kap: NaturfagKapittel,
  id: string,
): NaturfagUnderkapittel | undefined {
  return kap.underkapitler.find((u) => u.id === id);
}

/** Inline-stil med aksentfargene, for elementer med klassen `geo-aksent`. */
export function naturfagAksentStil(kap: NaturfagKapittel): CSSProperties {
  return { "--kap-lys": kap.aksent.lys, "--kap-mork": kap.aksent.mork } as CSSProperties;
}

/** Overskrifts-slug → underkapittel-id, som geografiHeadingAliases. */
export function naturfagHeadingAliases(kap: NaturfagKapittel): Record<string, string> {
  return Object.fromEntries(kap.underkapitler.map((u) => [slugifyHeading(u.title), u.id]));
}
