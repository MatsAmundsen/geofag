import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  HELNING,
  SOLKONSTANT,
  avstandsfaktor,
  breddeTekst,
  dagForPosisjon,
  dagligInnstraling,
  deklinasjon,
  deklinasjonTekst,
  innstralingFarge,
  itczBredde,
  monsunFase,
  relativtAreal,
  savanneStatus,
  sesongSteg,
  solhoydeMiddag,
  tall,
  timevinkelSolnedgang,
} from "../components/models/insolation-itcz-fysikk.ts";

describe("insolation-itcz-fysikk", () => {
  it("låser solkonstant, helning og norsk tallformat", () => {
    assert.equal(SOLKONSTANT, 1361);
    assert.equal(HELNING, 23.44);
    assert.equal(tall(12.5), "12,5");
    assert.equal(tall(-3, 0), "−3");
    assert.equal(breddeTekst(0), "0°");
    assert.equal(breddeTekst(60), "60° N");
    assert.equal(breddeTekst(-23.4), "23,4° S");
  });

  it("gir om lag 0 W/m² ved nordpolen i polarnatt", () => {
    const desember = dagligInnstraling(90, 355);
    const januar = dagligInnstraling(90, 15);
    assert.ok(desember < 1, `desember ${desember}`);
    assert.ok(januar < 1, `januar ${januar}`);
    assert.equal(timevinkelSolnedgang(90, deklinasjon(355)), 0);
  });

  it("gir om lag 525 W/m² ved nordpolen ved sommersolverv", () => {
    const q = dagligInnstraling(90, 172);
    assert.ok(q > 500 && q < 545, `pol juni ${q}`);
    assert.ok(Math.abs(q - 525) < 20, `pol juni ${q}`);
    assert.equal(timevinkelSolnedgang(90, deklinasjon(172)), Math.PI);
  });

  it("gir om lag 420 W/m² ved ekvator ved jevndøgn", () => {
    const mars = dagligInnstraling(0, 80);
    const september = dagligInnstraling(0, 266);
    assert.ok(Math.abs(mars - 420) < 25, `ekvator mars ${mars}`);
    assert.ok(Math.abs(september - 420) < 25, `ekvator september ${september}`);
    assert.ok(mars > 400 && mars < 450);
  });

  it("låser deklinasjon, avstand og solhøyde ved jevndøgn og solverv", () => {
    assert.equal(deklinasjonTekst(deklinasjon(80)), "0°");
    assert.equal(deklinasjonTekst(deklinasjon(172)), "23,4° N");
    assert.equal(deklinasjonTekst(deklinasjon(266)), "0°");
    assert.equal(deklinasjonTekst(deklinasjon(355)), "23,4° S");
    assert.ok(Math.abs(solhoydeMiddag(60, deklinasjon(80)) - 30) < 0.2);
    assert.ok(Math.abs(relativtAreal(solhoydeMiddag(60, deklinasjon(80))) - 2) < 0.02);
    assert.ok(avstandsfaktor(172) < 1);
    assert.ok(avstandsfaktor(3) > 1);
    assert.ok(Math.abs(solhoydeMiddag(0, 0) - 90) < 1e-9);
    assert.ok(Math.abs(solhoydeMiddag(60, 0) - 30) < 1e-9);
    assert.equal(relativtAreal(90), 1);
    assert.ok(Math.abs(relativtAreal(30) - 2) < 1e-9);
  });

  it("flytter ITCZ lenger fra ekvator over Sør-Asia og Afrika enn over hav", () => {
    const juli = 6;
    const januar = 0;
    const india = itczBredde(80, juli);
    const afrika = itczBredde(20, juli);
    const atlanter = itczBredde(-30, juli);
    assert.ok(india > atlanter + 6, `India ${india} hav ${atlanter}`);
    assert.ok(afrika > atlanter + 3, `Afrika ${afrika} hav ${atlanter}`);
    assert.ok(india > 19 && india < 23, `India juli ${india}`);
    const indiaJuni = itczBredde(80, 5);
    assert.ok(indiaJuni < india, `juni ${indiaJuni} juli ${india}`);
    const afrikaJan = itczBredde(25, januar);
    assert.ok(afrikaJan < -4, `Afrika januar ${afrikaJan}`);
    assert.equal(monsunFase(6), "sommer");
    assert.equal(monsunFase(8), "skifte");
    assert.equal(monsunFase(0), "vinter");
    assert.equal(savanneStatus(true, 6), "Regntid");
    assert.equal(savanneStatus(false, 6), "Tørketid");
    assert.equal(savanneStatus(true, 0), "Tørketid");
  });

  it("lar sesongsteg følge måneden og holder fargeskalaen lineær", () => {
    assert.equal(sesongSteg(2), 1);
    assert.equal(sesongSteg(5), 2);
    assert.equal(sesongSteg(3), 5);
    assert.equal(sesongSteg(7), 5);
    assert.equal(sesongSteg(9), 5);
    assert.equal(sesongSteg(8), 3);
    assert.equal(sesongSteg(11), 4);
    assert.equal(dagForPosisjon(2), 80);
    assert.ok(Math.abs(deklinasjon(dagForPosisjon(2))) < 1.2);
    assert.equal(innstralingFarge(0), "rgb(30, 64, 110)");
    assert.equal(innstralingFarge(560), "rgb(253, 224, 71)");
  });
});
