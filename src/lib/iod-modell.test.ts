import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  IOD_BOKS_OST,
  IOD_BOKS_VEST,
  IOD_FORVALG,
  dmi,
  formaterAvvik,
  formaterDmiRegnestykke,
  klassifiserDmi,
  nedborTekst,
  oppvellingVedIndonesia,
  sammeFortegn,
  vindretning,
} from "./iod-modell.ts";

describe("iod-modell", () => {
  it("DMI for bokas eksempel er +0,5 °C og klassifiseres som positiv", () => {
    assert.equal(dmi(0.3, -0.2), 0.5);
    assert.equal(klassifiserDmi(0.5), "positiv");
    assert.equal(formaterDmiRegnestykke(0.3, -0.2), "DMI = +0,3 − (−0,2) = +0,5 °C");
  });

  it("grensene +0,4 og −0,4 er nøytrale, +0,5 er positiv og −0,5 er negativ", () => {
    assert.equal(klassifiserDmi(0.4), "noytral");
    assert.equal(klassifiserDmi(-0.4), "noytral");
    assert.equal(klassifiserDmi(0.5), "positiv");
    assert.equal(klassifiserDmi(-0.5), "negativ");
  });

  it("visningen bruker desimalkomma og aldri −0,0", () => {
    assert.equal(formaterAvvik(0), "0,0");
    assert.equal(formaterAvvik(-0), "0,0");
    assert.equal(formaterAvvik(0.3), "+0,3");
    assert.equal(formaterAvvik(-0.2), "−0,2");
    assert.equal(formaterDmiRegnestykke(-0.3, 0.3), "DMI = −0,3 − (+0,3) = −0,6 °C");
    assert.equal(dmi(-0.3, 0.3), -0.6);
    assert.equal(klassifiserDmi(-0.6), "negativ");
  });

  it("koordinatene til begge boksene er riktige", () => {
    assert.equal(IOD_BOKS_VEST.latNord, 10);
    assert.equal(IOD_BOKS_VEST.latSor, -10);
    assert.equal(IOD_BOKS_VEST.lonVest, 50);
    assert.equal(IOD_BOKS_VEST.lonOst, 70);
    assert.equal(IOD_BOKS_OST.latNord, 0);
    assert.equal(IOD_BOKS_OST.latSor, -10);
    assert.equal(IOD_BOKS_OST.lonVest, 90);
    assert.equal(IOD_BOKS_OST.lonOst, 110);
    assert.ok(IOD_BOKS_VEST.lonOst < IOD_BOKS_OST.lonVest);
  });

  it("faseknappene setter forvalg, og nedbør, vind og oppvelling følger fasen", () => {
    assert.deepEqual(IOD_FORVALG.noytral, { vest: 0, ost: 0 });
    assert.deepEqual(IOD_FORVALG.positiv, { vest: 0.3, ost: -0.2 });
    assert.deepEqual(IOD_FORVALG.negativ, { vest: -0.3, ost: 0.3 });
    assert.equal(klassifiserDmi(dmi(IOD_FORVALG.positiv.vest, IOD_FORVALG.positiv.ost)), "positiv");
    assert.equal(vindretning("positiv"), "ostavind");
    assert.equal(vindretning("noytral"), "vestavind");
    assert.equal(vindretning("negativ"), "sterk-vestavind");
    assert.equal(oppvellingVedIndonesia("positiv"), "sterk");
    assert.equal(oppvellingVedIndonesia("negativ"), "svak");
    assert.match(nedborTekst("positiv", 0.3, -0.2).ostAfrika, /Mer regn/);
    assert.match(nedborTekst("negativ", -0.3, 0.3).indonesia, /mer skyer og regn/);
  });

  it("samme fortegn i begge boksene merkes særskilt", () => {
    assert.equal(sammeFortegn(1.0, 0.5), true);
    assert.equal(dmi(1.0, 0.5), 0.5);
    assert.match(nedborTekst("positiv", 1.0, 0.5).ostAfrika, /samme fortegn/);
  });
});
