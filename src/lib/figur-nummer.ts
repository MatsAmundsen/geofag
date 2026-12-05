/**
 * Felles figurnummer for kapitlene i Geofag 1, slik at alle kapitlene kan nummerere likt.
 *
 * Formatet er «Figur <kapittel>.<løpenummer> – <tittel>». Kapittelnummeret er 1-basert plass i
 * `GF1_THEMES`, som er innholdsfortegnelsen på /geofag-1 (Jordsystemene er 1, Platetektonikk er 2,
 * og så videre). Løpenummeret følger den rekkefølgen diagrammer og modeller står i kapitlet.
 * Fotografier og videoklipp nummereres ikke.
 *
 * Bruk i et kapittel:
 *
 *     const figur = figurSerie("platetektonikk");
 *     <MinFigur heading={figur.overskrift(4, "Hva driver platene?")} />
 *
 * I brødteksten henviser du med liten forbokstav: «figur 2.4 viser …» eller «(figur 2.4)».
 * `figur.henvisning(4)` gir strengen «figur 2.4».
 */
import { GF1_THEMES } from "./nav.ts";

export const GF1_KAPITTEL_NR: Readonly<Record<string, number>> = Object.fromEntries(
  GF1_THEMES.map((tema, i) => [tema.slug, i + 1]),
);

/** 1-basert kapittelnummer for en slug i GF1_THEMES. */
export function gf1KapittelNr(slug: string): number {
  const nr = GF1_KAPITTEL_NR[slug];
  if (nr === undefined) {
    throw new Error(`Ukjent Geofag 1-kapittel: ${slug}`);
  }
  return nr;
}

/** Overskrift på formen «Figur 2.4 – Hva driver platene?». */
export function figurOverskrift(kapittel: number, nr: number, tittel: string): string {
  return `Figur ${kapittel}.${nr} – ${tittel}`;
}

/** Henvisning i brødtekst, med liten forbokstav: «figur 2.4». */
export function figurHenvisning(kapittel: number, nr: number): string {
  return `figur ${kapittel}.${nr}`;
}

/** Binder kapittelnummeret, så hvert kapittel bare oppgir løpenummer og tittel. */
export function figurSerie(slug: string) {
  const kapittel = gf1KapittelNr(slug);
  return {
    slug,
    kapittel,
    overskrift: (nr: number, tittel: string) => figurOverskrift(kapittel, nr, tittel),
    henvisning: (nr: number) => figurHenvisning(kapittel, nr),
  };
}

/** Alle «figur X.N» og «Figur X.N» i en tekst, til sjekk av at henvisningene stemmer. */
export function lesFigurhenvisninger(tekst: string): { kapittel: number; nr: number }[] {
  const funn: { kapittel: number; nr: number }[] = [];
  const re = /\b[Ff]igur (\d+)\.(\d+)\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(tekst))) {
    funn.push({ kapittel: Number(m[1]), nr: Number(m[2]) });
  }
  return funn;
}
