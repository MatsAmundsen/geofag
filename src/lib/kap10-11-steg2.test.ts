import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { COPY_RESEEDS_B } from "./copy-reseeds-b.ts";

const rot = dirname(fileURLToPath(import.meta.url));
const les = (sti: string) => readFileSync(join(rot, sti), "utf8");

describe("kapittel 10–11 steg 2", () => {
  it("IOD-siden viser modellen én gang og har sammenhengende figurnummer", () => {
    const md = les("posts/iod.md");
    assert.equal((md.match(/IodModeExplorer/g) ?? []).length, 1);
    assert.equal(md.includes("IodFigurNegativ"), false);
    assert.equal(md.includes("IodFigurPositiv"), false);
    assert.equal(md.includes("figur 10.21"), false);
    assert.equal(md.includes("Figur 10.21"), false);
    assert.equal(md.includes("figur 10.18"), true);
    assert.equal(md.includes("figur 10.19"), true);
    assert.equal(md.includes("Figur 10.20"), true);
    const figurer = les("../components/diagrams/iod-figurer.tsx");
    assert.equal(figurer.includes("figur 10.21"), false);
    assert.equal(figurer.includes("figur 10.20"), true);
    assert.equal(figurer.includes("figur 10.19"), true);
  });

  it("reseed-flaggene matcher lagret Steg 1-innhold og ny tekst", () => {
    const enso = COPY_RESEEDS_B.find((x) => x.flag === "g2-enso-steg2-modell-2026-12-30");
    const iod = COPY_RESEEDS_B.find((x) => x.flag === "g2-iod-steg2-modell-2026-12-30");
    const amoc = COPY_RESEEDS_B.find((x) => x.flag === "g2-amoc-steg2-modell-2026-12-30");
    assert.ok(enso && iod && amoc);
    assert.equal(enso.slug, "enso");
    assert.equal(iod.slug, "iod");
    assert.equal(amoc.slug, "amoc");
    const ensoMd = les("posts/enso.md");
    const iodMd = les("posts/iod.md");
    const amocMd = les("posts/amoc.md");
    for (const m of enso.stale) assert.ok(ensoMd.includes(m), `enso stale mangler: ${m}`);
    for (const m of amoc.stale) assert.ok(amocMd.includes(m), `amoc stale mangler: ${m}`);
    assert.ok(
      iod.stale.some((m) => !iodMd.includes(m)),
      "iod stale-markør må forsvinne fra ny tekst",
    );
    assert.ok(iodMd.includes("IodModeExplorer"));
  });

  it("widgetene peker på de nye overskriftene", () => {
    const renderer = les("../components/poster-widget-renderer.tsx");
    assert.match(renderer, /Figur 10\.6 – Passatvind, oppvelling og Walker-sirkulasjon i ENSO/);
    assert.match(renderer, /Figur 10\.7 – Bjerknes-tilbakekoblingen under El Niño og La Niña/);
    assert.match(renderer, /Figur 10\.18 – Positiv, nøytral og negativ indisk hav-dipol/);
    assert.match(renderer, /Figur 10\.19 – Havtemperaturen i Det indiske hav/);
    assert.match(renderer, /Figur 10\.20 – Jetstrømmer over Det indiske hav/);
    assert.match(
      renderer,
      /Figur 11\.7 – Slik kan ferskvann svekke AMOC og føre den over et vippepunkt/,
    );
    assert.match(renderer, /BarePaAmoc/);
  });
});
