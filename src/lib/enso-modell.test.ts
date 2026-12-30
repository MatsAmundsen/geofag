import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ENSO_FORVALG,
  ENSO_START,
  bjerknesKjede,
  ensoFase,
  oppvellingStyrke,
  passatEtikett,
  stigendeLuft,
  termoklinHelling,
  termoklinTekst,
  vindSnuddIVest,
} from "./enso-modell.ts";
import {
  hentEnsoStyrke,
  nullstillEnsoLager,
  settEnsoStyrke,
  tilbakestillEnso,
} from "./enso-fase-tilstand.ts";

describe("enso-modell", () => {
  it("starter i nøytral fase", () => {
    assert.equal(ENSO_START, 50);
    assert.equal(ensoFase(ENSO_START), "noytral");
    assert.equal(passatEtikett(ENSO_START), "nær normalt");
  });

  it("faseknappene setter forventet fase, og skyveren oppdaterer fasen", () => {
    assert.equal(ensoFase(ENSO_FORVALG["el-nino"]), "el-nino");
    assert.equal(ensoFase(ENSO_FORVALG.noytral), "noytral");
    assert.equal(ensoFase(ENSO_FORVALG["la-nina"]), "la-nina");
    assert.equal(ensoFase(10), "el-nino");
    assert.equal(ensoFase(90), "la-nina");
    assert.equal(passatEtikett(4), "svak eller snudd");
    assert.equal(passatEtikett(20), "svakere enn normalt");
    assert.equal(passatEtikett(80), "sterkere enn normalt");
  });

  it("termoklinen heller mest ved La Niña, mindre ved nøytral og minst ved El Niño", () => {
    assert.ok(termoklinHelling(ENSO_FORVALG["la-nina"]) > termoklinHelling(ENSO_START));
    assert.ok(termoklinHelling(ENSO_START) > termoklinHelling(ENSO_FORVALG["el-nino"]));
  });

  it("oppvellingen er sterkest ved La Niña og svakest ved El Niño", () => {
    assert.ok(oppvellingStyrke(ENSO_FORVALG["la-nina"]) > oppvellingStyrke(ENSO_START));
    assert.ok(oppvellingStyrke(ENSO_START) > oppvellingStyrke(ENSO_FORVALG["el-nino"]));
  });

  it("stigende luft følger fasen, og vinden snur bare i ytterste El Niño-stilling", () => {
    assert.equal(stigendeLuft(ENSO_START), "vest");
    assert.equal(stigendeLuft(ENSO_FORVALG["el-nino"]), "sentrum-ost");
    assert.equal(stigendeLuft(ENSO_FORVALG["la-nina"]), "vest-forsterket");
    assert.equal(vindSnuddIVest(0), true);
    assert.equal(vindSnuddIVest(8), true);
    assert.equal(vindSnuddIVest(9), false);
    assert.equal(vindSnuddIVest(ENSO_FORVALG["el-nino"]), false);
  });

  it("figur 10.6 og 10.7 deler tilstand, og tilbakestilling virker", () => {
    nullstillEnsoLager();
    assert.equal(hentEnsoStyrke(), ENSO_START);
    settEnsoStyrke(ENSO_FORVALG["el-nino"]);
    assert.equal(ensoFase(hentEnsoStyrke()), "el-nino");
    settEnsoStyrke(ENSO_FORVALG["la-nina"]);
    assert.equal(ensoFase(hentEnsoStyrke()), "la-nina");
    tilbakestillEnso();
    assert.equal(hentEnsoStyrke(), ENSO_START);
    assert.equal(ensoFase(hentEnsoStyrke()), "noytral");
  });

  it("tilbakekoblingskjeden følger fasen", () => {
    assert.match(bjerknesKjede("el-nino").join(" "), /svakere passatvinder/);
    assert.match(bjerknesKjede("la-nina").join(" "), /sterkere passatvinder/);
    assert.match(bjerknesKjede("noytral")[0], /nær normalen/);
  });

  it("termoklinteksten følger tegningen i hver fase", () => {
    assert.match(termoklinTekst(ENSO_START), /dypt i vest og grunt i øst/);
    assert.match(termoklinTekst(ENSO_FORVALG["la-nina"]), /enda brattere/);
    assert.match(termoklinTekst(ENSO_FORVALG["el-nino"]), /flatere/);
    assert.equal(termoklinTekst(ENSO_START).includes("grunnere i vest"), false);
  });
});
