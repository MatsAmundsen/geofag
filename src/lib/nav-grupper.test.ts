import assert from "node:assert/strict";
import { test } from "node:test";
import { GF2_DELER, GF2_THEMES, NAV_GF2, NAV_GF2_GROUPS, NAV_GF2_ROWS } from "./nav.ts";

test("mobilmenyen for Geofag 2 har hver lenke i nøyaktig én gruppe, med uendrede navn", () => {
  const alle = NAV_GF2_GROUPS.flatMap((g) => g.items);
  assert.equal(alle.length, NAV_GF2.length);
  for (const n of NAV_GF2) {
    const treff = alle.filter((i) => i.to === n.to);
    assert.equal(treff.length, 1, `${n.to} står ${treff.length} ganger`);
    assert.equal(treff[0].label, n.label);
  }
});

test("gruppene følger de fem delene i fagboka", () => {
  assert.deepEqual(
    NAV_GF2_GROUPS.map((g) => g.label),
    [
      "Start",
      "Del 1 · Fysikk og jordsystemet",
      "Del 2 · Vær, atmosfære og hav",
      "Del 3 · Klima, is og fortidsklima",
      "Del 4 · Modeller, naturfarer, tiltak og energi",
      "Del 5 · Feltarbeid og eksamen",
      "Annet",
    ],
  );
});

test("desktopmenyen deler NAV_GF2 i to rader etter den nye rekkefølgen", () => {
  assert.equal(NAV_GF2_ROWS.length, 2);
  assert.equal(NAV_GF2_ROWS[0].length, 11);
  assert.equal(NAV_GF2_ROWS[1].length, 15);
  assert.deepEqual(NAV_GF2_ROWS.flat(), [...NAV_GF2]);
});

test("GF2_THEMES og menyen følger samme faglige rekkefølge", () => {
  const temaStier = GF2_THEMES.map((t) => t.to);
  assert.deepEqual(temaStier, [
    "/tema/hoytrykk-lavtrykk",
    "/tema/vindsystemet",
    "/tema/coriolis",
    "/tema/vaerkart",
    "/tema/lokale-vaersystemer",
    "/tema/skyer-nedbor-klimasoner",
    "/tema/jetstrommer",
    "/tema/havstrommer",
    "/tema/klima",
    "/tema/kryosfaeren",
    "/tema/paleoklima",
    "/tema/milankovitch",
    "/tema/naturlige-klimapadriv",
    "/tema/klimaendring-menneskeskapt",
    "/tema/numeriske-modeller",
    "/tema/klimaforskning",
    "/tema/vaerkatastrofer",
    "/tema/klimatiltak",
    "/tema/tilpasning",
    "/tema/energi-hav-luft",
    "/tema/energi-regning",
    "/tema/felt-hav-luft-is",
  ]);
  assert.deepEqual(
    NAV_GF2.filter((n) => n.to.startsWith("/tema/")).map((n) => n.to),
    temaStier,
  );
  assert.deepEqual(
    GF2_DELER.flatMap((d) => [...d.temaer]).filter((to) => to !== "/tema/klima/oversikt"),
    temaStier,
  );
  assert.equal(GF2_DELER.find((d) => d.id === "del-3")?.temaer[0], "/tema/klima/oversikt");
  assert.equal(GF2_THEMES.length, 22);
});
