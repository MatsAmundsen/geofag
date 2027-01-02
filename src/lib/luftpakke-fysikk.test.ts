import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAKS,
  TRYKK_YTTERST,
  beregnLuftpakke,
  fuktighet,
  isobarAntall,
  metning,
  pakkeFart,
  pakkeStorrelse,
  skyVekst,
  styrkeFraTrykk,
  tall,
  temperaturfarge,
  trykkIMidten,
  vindFart,
  vinterprofil,
} from "../components/models/air-parcel-pressure-fysikk.ts";

const lavFuktig = {
  modus: "lav" as const,
  sesong: "sommer" as const,
  fuktig: true,
  starttemp: 15,
  vintertemp: -5,
  duggLav: 7,
  avstandTopp: 0,
};

describe("luftpakke-fysikk", () => {
  it("låser Magnus-formelen og relativ fuktighet", () => {
    assert.equal(metning(0), 6.112);
    const rf = fuktighet(15, 7);
    assert.ok(Math.abs(rf - 58.81230692263555) < 1e-12);
    assert.equal(Math.round(rf), 59);
    assert.equal(tall(15), "15,0");
    assert.equal(tall(-3, 0), "−3");
  });

  it("låser temperaturskalaen for pakken", () => {
    assert.equal(temperaturfarge(-25), "rgb(96, 165, 250)");
    assert.equal(temperaturfarge(0), "rgb(174, 156, 155)");
    assert.equal(temperaturfarge(25), "rgb(251, 146, 60)");
    assert.equal(temperaturfarge(-40), "rgb(96, 165, 250)");
    assert.equal(temperaturfarge(40), "rgb(251, 146, 60)");
  });

  it("låser lavtrykk med start 15 °C og duggpunkt 7 °C", () => {
    const bakke = beregnLuftpakke({ ...lavFuktig, h: 0 });
    assert.equal(bakke.skybase, 1000);
    assert.equal(bakke.temp, 15);
    assert.equal(bakke.dugg, 7);
    assert.equal(Math.round(bakke.rf), 59);
    assert.equal(bakke.tilstand, "Umettet, stiger");

    const sky = beregnLuftpakke({ ...lavFuktig, h: 1000 });
    assert.equal(sky.temp, 5);
    assert.equal(sky.dugg, 5);
    assert.equal(sky.rf, 100);
    assert.equal(sky.mettetLav, true);
    assert.equal(sky.tilstand, "Mettet, sky dannes");

    const over = beregnLuftpakke({ ...lavFuktig, h: 1500 });
    assert.equal(over.temp, 5 - 0.6 * 5);
    assert.equal(over.temp, 2);
    assert.equal(over.dugg, 2);
  });

  it("låser tørradiabatisk løft under skybasen", () => {
    const midt = beregnLuftpakke({ ...lavFuktig, h: 500 });
    assert.equal(midt.temp, 15 - 500 / 100);
    assert.equal(midt.dugg, 7 - (0.2 * 500) / 100);
    assert.equal(midt.mettetLav, false);
  });

  it("låser trykk, isobarer og fart", () => {
    assert.equal(TRYKK_YTTERST, 1012);
    assert.equal(trykkIMidten("lav", 12), 1000);
    assert.equal(trykkIMidten("hoy", 12), 1024);
    assert.equal(isobarAntall(12), 3);
    assert.equal(isobarAntall(4), 1);
    assert.equal(isobarAntall(24), 6);
    const styrke = styrkeFraTrykk(12);
    assert.equal(styrke, 0.4);
    assert.equal(pakkeFart(styrke), 250 * (0.8 + 0.4 * 0.4));
    assert.equal(vindFart(styrke), 0.12 + 0.4 * 0.4);
    assert.equal(pakkeFart(styrkeFraTrykk(4)), 250 * 0.8);
    assert.equal(vindFart(styrkeFraTrykk(24)), 0.12 + 0.4);
  });

  it("låser vinterprofilen ved bakketemperatur −5 °C", () => {
    const profil = vinterprofil(-5);
    assert.deepEqual(profil, [
      [0, -5],
      [400, 3],
      [1000, -3],
    ]);
    const kald = beregnLuftpakke({
      modus: "hoy",
      sesong: "vinter",
      fuktig: true,
      starttemp: 15,
      vintertemp: -5,
      duggLav: 7,
      avstandTopp: 0,
      h: 0,
    });
    assert.equal(kald.temp, -5);
    assert.equal(kald.tilstand, "Kaldt bakkelag");

    const lokk = beregnLuftpakke({
      modus: "hoy",
      sesong: "vinter",
      fuktig: true,
      starttemp: 15,
      vintertemp: -5,
      duggLav: 7,
      avstandTopp: 0,
      h: 400,
    });
    assert.equal(lokk.temp, 3);

    const over = beregnLuftpakke({
      modus: "hoy",
      sesong: "vinter",
      fuktig: true,
      starttemp: 15,
      vintertemp: -5,
      duggLav: 7,
      avstandTopp: 0,
      h: 1000,
    });
    assert.equal(over.temp, -3);
  });

  it("låser sommerhøytrykk og skyrest", () => {
    const topp = beregnLuftpakke({
      modus: "hoy",
      sesong: "sommer",
      fuktig: true,
      starttemp: 15,
      vintertemp: -5,
      duggLav: 7,
      avstandTopp: 0,
      h: 3000,
    });
    assert.equal(topp.temp, 15 - 3000 / 100);
    assert.equal(topp.skyrest, 1);
    assert.equal(topp.tilstand, "Skyresten løses opp");

    const bakke = beregnLuftpakke({
      modus: "hoy",
      sesong: "sommer",
      fuktig: true,
      starttemp: 15,
      vintertemp: -5,
      duggLav: 7,
      avstandTopp: 0,
      h: 0,
    });
    assert.equal(bakke.temp, 15);
    assert.equal(bakke.skyrest, 0);
  });

  it("låser pakkestørrelse og skyvekst", () => {
    assert.deepEqual(pakkeStorrelse(0), { andel: 0, rx: 46, ry: 28 });
    assert.deepEqual(pakkeStorrelse(MAKS), { andel: 1, rx: 84, ry: 56 });
    assert.equal(skyVekst(1000, 1000), 0);
    assert.equal(skyVekst(3000, 1000), 1);
    assert.equal(skyVekst(2000, 1000), 0.5);
  });

  it("holder duggpunktet på eller under temperaturen", () => {
    const tørr = beregnLuftpakke({
      modus: "lav",
      sesong: "sommer",
      fuktig: false,
      starttemp: 15,
      vintertemp: -5,
      duggLav: -20,
      avstandTopp: 12,
      h: 0,
    });
    assert.ok(tørr.dugg <= tørr.temp);
    assert.equal(tørr.dugg0, -20);
  });
});
