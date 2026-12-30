import { ENSO_START, klemEnso } from "./enso-modell.ts";

/** Felles tilstand for figur 10.6 og 10.7. Ingen ekstra avhengigheter. */

type Lytter = () => void;

let styrke = ENSO_START;
const lyttere = new Set<Lytter>();
const SERVER = ENSO_START;

function varsle() {
  for (const lytter of lyttere) lytter();
}

export function hentEnsoStyrke(): number {
  return styrke;
}

export function hentEnsoServerStyrke(): number {
  return SERVER;
}

export function settEnsoStyrke(neste: number) {
  const verdi = klemEnso(neste);
  if (verdi === styrke) return;
  styrke = verdi;
  varsle();
}

export function tilbakestillEnso() {
  settEnsoStyrke(ENSO_START);
}

export function abonnerEnso(lytter: Lytter): () => void {
  lyttere.add(lytter);
  return () => {
    lyttere.delete(lytter);
  };
}

/** Bare for tester. */
export function nullstillEnsoLager() {
  styrke = ENSO_START;
  lyttere.clear();
}
