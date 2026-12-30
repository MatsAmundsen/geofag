import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  AMOC_FORVALG,
  AMOC_GJENOPPSTART,
  AMOC_START_FERSK,
  AMOC_VIPPEPUNKT,
  amocStyrkeord,
  nesteAmocTilstand,
  visDypvannSorover,
} from "./amoc-modell.ts";

describe("amoc-modell", () => {
  it("vippepunktet er 0,20 Sv og gjenoppstarten er 0,08 Sv", () => {
    assert.equal(AMOC_VIPPEPUNKT, 0.2);
    assert.equal(AMOC_GJENOPPSTART, 0.08);
    assert.equal(nesteAmocTilstand(0.19, "sterk"), "sterk");
    assert.equal(nesteAmocTilstand(0.2, "sterk"), "svak");
    assert.equal(nesteAmocTilstand(0.09, "svak"), "svak");
    assert.equal(nesteAmocTilstand(0.08, "svak"), "sterk");
  });

  it("hysteresen holder svak tilstand til gjenoppstartsterskelen", () => {
    let tilstand = nesteAmocTilstand(0.02, "sterk");
    tilstand = nesteAmocTilstand(0.25, tilstand);
    assert.equal(tilstand, "svak");
    tilstand = nesteAmocTilstand(0.19, tilstand);
    assert.equal(tilstand, "svak");
    tilstand = nesteAmocTilstand(0.08, tilstand);
    assert.equal(tilstand, "sterk");
    tilstand = nesteAmocTilstand(0.12, tilstand);
    assert.equal(tilstand, "sterk");
  });

  it("alle forvalg setter riktig ferskvann og tilstand, også de to med 0,12 Sv", () => {
    assert.equal(AMOC_START_FERSK, 0.02);
    const sterk = AMOC_FORVALG.find((p) => p.id === "sterk");
    const svekket = AMOC_FORVALG.find((p) => p.id === "svekket");
    const over = AMOC_FORVALG.find((p) => p.id === "over");
    const fortsatt = AMOC_FORVALG.find((p) => p.id === "fortsatt-svak");
    assert.deepEqual(sterk && { fersk: sterk.fersk, tilstand: sterk.tilstand }, {
      fersk: 0.02,
      tilstand: "sterk",
    });
    assert.deepEqual(svekket && { fersk: svekket.fersk, tilstand: svekket.tilstand }, {
      fersk: 0.12,
      tilstand: "sterk",
    });
    assert.deepEqual(over && { fersk: over.fersk, tilstand: over.tilstand }, {
      fersk: 0.25,
      tilstand: "svak",
    });
    assert.deepEqual(fortsatt && { fersk: fortsatt.fersk, tilstand: fortsatt.tilstand }, {
      fersk: 0.12,
      tilstand: "svak",
    });
    assert.equal(amocStyrkeord(0.02, "sterk"), "sterk");
    assert.equal(amocStyrkeord(0.12, "sterk"), "svekket");
    assert.equal(amocStyrkeord(0.12, "svak"), "svak (av)");
  });

  it("dypvann sørover vises bare i sterk tilstand", () => {
    assert.equal(visDypvannSorover("sterk"), true);
    assert.equal(visDypvannSorover("svak"), false);
  });

  it("modellen har ingen temperaturverdi for Norge, og tetthet er masse per volum", () => {
    const kilde = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../components/models/amoc-tipping-model.tsx"),
      "utf8",
    );
    assert.equal(kilde.includes("−2,6"), false);
    assert.equal(kilde.includes("-2,6"), false);
    assert.equal(kilde.includes("-2.6"), false);
    assert.equal(kilde.includes("norwayTempAnomaly"), false);
    assert.match(kilde, /masse per volum/);
    assert.equal(kilde.includes("Dagens tilstand"), false);
    assert.equal(kilde.includes("F_crit"), false);
    assert.match(kilde, /Lite eller ingen dypvannsdannelse/);
    assert.match(kilde, /Kaldt nordatlantisk dypvann \(NADW\) sørover i dypet/);
  });
});
