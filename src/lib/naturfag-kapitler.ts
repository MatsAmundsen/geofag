/**
 * Kapittelmetadata for Naturfag Vg1 studieforberedende (LK20).
 *
 * Kompetansemålkodene er fra NAT01-05, som erstattet NAT01-04. Ordlyden i målene for
 * Vg1 studieforberedende er den samme i begge versjonene (KM13882 i NAT01-05 = KM817 i NAT01-04).
 * Planen for alle kapitlene står i /workspace/naturfag/PLAN-naturfag.md.
 */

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
  readonly status: "utkast" | "ferdig";
  /** Har fagtekst på branchen. */
  readonly tekstKlar?: boolean;
};

export const NATURFAG_KAPITLER: readonly NaturfagKapittel[] = [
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
  { nr: 6, title: "Bølger og trådløs kommunikasjon", maal: ["KM13883", "KM13890", "KM13882"] },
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
