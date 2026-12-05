import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  figurOverskrift,
  figurSerie,
  gf1KapittelNr,
  lesFigurhenvisninger,
} from "./figur-nummer.ts";
import { GF1_THEMES } from "./nav.ts";

const POST = readFileSync(new URL("./platetektonikk-post.md", import.meta.url), "utf8");
const WIDGETS = readFileSync(new URL("../components/poster-widgets-pt.tsx", import.meta.url), "utf8");

describe("figur-nummer", () => {
  it("gir kapittelnummer etter rekkefølgen i GF1_THEMES", () => {
    assert.equal(gf1KapittelNr(GF1_THEMES[0]!.slug), 1);
    assert.equal(gf1KapittelNr("jordsystemene"), 1);
    assert.equal(gf1KapittelNr("platetektonikk"), 2);
    assert.equal(gf1KapittelNr("vulkaner"), 3);
    assert.equal(gf1KapittelNr(GF1_THEMES[GF1_THEMES.length - 1]!.slug), GF1_THEMES.length);
  });

  it("bygger overskrift og henvisning i husstil", () => {
    assert.equal(figurOverskrift(2, 4, "Hva driver platene?"), "Figur 2.4 – Hva driver platene?");
    const figur = figurSerie("platetektonikk");
    assert.equal(figur.kapittel, 2);
    assert.equal(figur.overskrift(4, "Hva driver platene?"), "Figur 2.4 – Hva driver platene?");
    assert.equal(figur.henvisning(4), "figur 2.4");
  });

  it("avviser ukjent slug", () => {
    assert.throws(() => gf1KapittelNr("finnes-ikke"), /Ukjent Geofag 1-kapittel/);
  });
});

describe("platetektonikk-figurhenvisninger", () => {
  const figur = figurSerie("platetektonikk");
  const numre = [...WIDGETS.matchAll(/figur\.overskrift\((\d+),/g)].map((m) => Number(m[1]));

  it("nummererer 16 figurer i rekkefølge med kapittel 2", () => {
    assert.deepEqual([...new Set(numre)].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
    assert.equal(numre.length, 16);
    assert.match(WIDGETS, /figurSerie\("platetektonikk"\)/);
    assert.equal(figur.kapittel, 2);
  });

  it("omtaler hver figur i brødteksten, og ingen figurer som ikke finnes", () => {
    const iTekst = lesFigurhenvisninger(POST);
    assert.ok(iTekst.length >= 16, "teksten skal henvise til figurene");
    for (const h of iTekst) {
      assert.equal(h.kapittel, 2, `henvisning til feil kapittel: figur ${h.kapittel}.${h.nr}`);
      assert.ok(h.nr >= 1 && h.nr <= 16, `henvisning til figur som ikke finnes: figur 2.${h.nr}`);
    }
    const omtalte = new Set(iTekst.map((h) => h.nr));
    for (const nr of numre) {
      assert.ok(omtalte.has(nr), `figur 2.${nr} er ikke omtalt i teksten`);
    }
  });
});
