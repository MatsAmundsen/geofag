import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  collapseWhitespace,
  omitRelocatedPlatetektonikkSections,
  prepareChapterScan,
  reconstructChapterMarkdown,
  slugifyHeading,
  splitChapterByH2,
} from "./chapter-scan.ts";
import {
  injectPosterWidgets,
  listedWidgetIds,
  POSTER_WIDGET_IDS,
  stripChapterEditorNotice,
} from "./poster-markdown.ts";

const libDir = dirname(fileURLToPath(import.meta.url));
const readChapter = (name: string) =>
  readFileSync(join(libDir, name === "platetektonikk" ? "platetektonikk-post.md" : `posts/${name}.md`), "utf8");

const chapterMarkdown = readChapter("platetektonikk");

describe("splitChapterByH2", () => {
  it("keeps preamble and does not treat ### as a new section", () => {
    const doc = splitChapterByH2(
      "Ingress her.\n\n## Første\n\nAvsitt.\n\n### Under\n\nDetalj.\n\n## Andre\n\nSlutt.\n",
    );
    assert.equal(doc.preamble, "Ingress her.");
    assert.equal(doc.sections.length, 2);
    assert.equal(doc.sections[0]?.title, "Første");
    assert.match(doc.sections[0]?.markdown ?? "", /### Under/);
    assert.match(doc.sections[0]?.markdown ?? "", /Detalj/);
    assert.equal(doc.sections[1]?.title, "Andre");
  });

  it("reconstructs the same prose after a round-trip", () => {
    const cleaned = stripChapterEditorNotice(chapterMarkdown);
    const doc = splitChapterByH2(cleaned);
    assert.equal(
      collapseWhitespace(reconstructChapterMarkdown(doc)),
      collapseWhitespace(cleaned),
    );
  });

  it("splits the live Platetektonikk chapter into the known H2 sections", () => {
    const doc = splitChapterByH2(stripChapterEditorNotice(chapterMarkdown));
    assert.match(doc.preamble, /I kapitlet lærer du om/);
    assert.deepEqual(
      doc.sections.map((section) => section.title),
      [
        "Jordas oppbygning",
        "Oppdagelsen og bevisene for platedrift: Fra Wegeners puslespill til den magnetiske «båndopptakeren»",
        "Hvordan startet platedriften?",
        "Hva holder platedriften i gang?",
        "Hvorfor mantelberg smelter: Dekompresjon, flukssmelting og mantelplymer",
        "Plategrensene: Tre relative bevegelser, seks geologiske miljøer",
        "Seismisitet og Wadati-Benioff-sonen: Jordskjelvenes geologiske røntgenbilde",
        "Ofiolittkomplekset: Havbunnens anatomi og Leka i Trøndelag",
        "Interaktiv geodynamisk modell: Utforsk plategrensene",
        "Hotspots og Wilsonsyklusen: Superkontinentenes evige kretsløp",
        "Norge i et platetektonisk lys: Kaledonidene, Oslofeltet og isostasi",
        "Sentralt fagvokabular",
        "Sammendrag",
        "Test deg selv",
      ],
    );
    assert.equal(doc.sections[0]?.label, "Jordens indre");
    assert.equal(doc.sections[5]?.label, "Plategrenser");
    assert.equal(doc.sections[8]?.label, "Modell");
    assert.deepEqual(
      doc.sections.map((section) => section.label),
      [
        "Jordens indre",
        "Bevisene",
        "Starten",
        "Drivkrefter",
        "Smelting",
        "Plategrenser",
        "Wadati-Benioff",
        "Ofiolittkomplekset",
        "Modell",
        "Wilsonsyklus",
        "Norge i et platetektonisk lys",
        "Begreper",
        "Sammendrag",
        "Quiz",
      ],
    );
    assert.match(doc.sections[0]?.markdown ?? "", /Indre fast kjerne/);
    assert.match(doc.sections[3]?.markdown ?? "", /trench suction/i);
    assert.ok(doc.sections[0]?.subsections.length >= 2);
    assert.equal(doc.sections[0]?.subsections[0]?.title, "Inndeling av jordas indre");
    assert.match(doc.sections[0]?.subsections[0]?.markdown ?? "", /Indre fast kjerne/);
  });
});

describe("prepareChapterScan", () => {
  it("keeps every injected widget with the surrounding section text", () => {
    const doc = prepareChapterScan(chapterMarkdown);
    const joined = doc.sections.map((section) => section.markdown).join("\n");
    const ids = listedWidgetIds(joined);
    for (const id of POSTER_WIDGET_IDS) {
      assert.equal(ids.has(id), true, `missing widget ${id}`);
    }
    assert.match(doc.sections[0]?.markdown ?? "", /PtLag/);
    assert.match(doc.sections[0]?.markdown ?? "", /geo-jordens-indre-lagdeling-3d\.jpg/);
    const model = doc.sections.find((section) => section.markdown.includes("PtModell"));
    assert.ok(model, "PtModell is injected with the plate chapter");
    const shown = omitRelocatedPlatetektonikkSections(stripChapterEditorNotice(chapterMarkdown));
    assert.equal(
      collapseWhitespace(reconstructChapterMarkdown(doc)),
      collapseWhitespace(injectPosterWidgets(shown)),
    );
  });

  it("drops Wadati-Benioff and ofiolitt from a saved Platetektonikk post", () => {
    const stored = [
      "Ingress.",
      "",
      "## Platetektonikk",
      "",
      "Lagdeling.",
      "",
      "## Plategrensene: Tre relative bevegelser, seks geologiske miljøer",
      "",
      "Grenser.",
      "",
      "## Seismisitet og Wadati-Benioff-sonen: Jordskjelvenes geologiske røntgenbilde",
      "",
      "Dype skjelv ned til 700 km.",
      "",
      "## Ofiolittkomplekset: Havbunnens anatomi og Leka i Trøndelag",
      "",
      "Leka ofiolitt på land.",
      "",
      "## Wilsonsyklusen: Havbassengenes liv og død",
      "",
      "Syklusen fortsetter.",
    ].join("\n");
    const doc = prepareChapterScan(stored);
    assert.deepEqual(
      doc.sections.map((section) => section.label),
      ["Jordens indre", "Plategrenser", "Wilsonsyklus"],
    );
    const body = doc.sections.map((section) => section.markdown).join("\n");
    assert.equal(body.includes("700 km"), false);
    assert.equal(body.includes("Leka ofiolitt"), false);
    assert.match(body, /Syklusen fortsetter/);
    assert.match(body, /Grenser/);
  });

  it("shows the earth-layer photo under Jordens indre when the saved body omits it", () => {
    const stored = [
      "Ingress.",
      "",
      "## Platetektonikk",
      "",
      "For å forstå platetektonikk må vi først forstå hvordan jorden er bygd opp.",
      "",
      "### Inndeling av jorden indre",
      "Skorpe, mantel og kjerne.",
      "",
      "## Oppdagelsen og bevisene: Fra Wegeners puslespill til den magnetiske «båndopptakeren»",
      "Wegener.",
    ].join("\n");
    const doc = prepareChapterScan(stored);
    assert.equal(doc.sections[0]?.label, "Jordens indre");
    assert.match(doc.sections[0]?.markdown ?? "", /geo-jordens-indre-lagdeling-3d\.jpg/);
    assert.equal(doc.sections[1]?.markdown.includes("geo-jordens-indre-lagdeling-3d.jpg"), false);
  });
});

describe("slugifyHeading", () => {
  it("makes stable Norwegian anchors", () => {
    assert.equal(slugifyHeading("Sentralt fagvokabular"), "sentralt-fagvokabular");
    assert.equal(slugifyHeading("Wilsonsyklusen: Havbassengenes liv og død").startsWith("wilsonsyklusen"), true);
  });
});

describe("scan chips for the other geosfære chapters", () => {
  it("labels Vulkaner with short topic chips", () => {
    const doc = prepareChapterScan(readChapter("vulkaner"));
    assert.deepEqual(
      doc.sections.map((section) => section.label),
      [
        "Magma",
        "Vulkantyper",
        "Pliniansk",
        "Island",
        "VEI",
        "Farer",
        "Overvåking",
        "Forebygging",
        "Jan Mayen",
        "Begreper",
        "Sammendrag",
        "Quiz",
      ],
    );
  });

  it("labels Jordskjelv with short topic chips", () => {
    const doc = prepareChapterScan(readChapter("jordskjelv"));
    assert.deepEqual(
      doc.sections.map((section) => section.label),
      [
        "Jordskjelv",
        "Plategrenser",
        "Bølger",
        "Måling",
        "Skader",
        "Varsling",
        "Frekvens",
        "Jordas indre",
        "Norge",
        "Risiko",
        "Begreper",
        "Sammendrag",
        "Quiz",
      ],
    );
    const fare = prepareChapterScan(readChapter("jordskjelv-naturfare"));
    assert.deepEqual(
      fare.sections.map((section) => section.label),
      [
        "Tsunami",
        "Utløsere",
        "Fart",
        "Land",
        "Norge",
        "Storegga",
        "Verden",
        "Varsling",
        "Åknes",
        "Vern",
        "Fordypning",
        "Begreper",
        "Sammendrag",
        "Quiz",
      ],
    );
  });

  it("labels Geologiske ressurser and Feltarbeid with short topic chips", () => {
    const ressurser = prepareChapterScan(readChapter("geologiske-ressurser"));
    assert.deepEqual(
      ressurser.sections.map((section) => section.label),
      ["Ressurs", "Malm", "Stein", "Petroleum", "Kartlegging", "Utvinning", "Norge og verden", "Konsekvenser", "Begreper", "Sammendrag", "Quiz"],
    );
    const felt = prepareChapterScan(readChapter("feltarbeid"));
    assert.deepEqual(
      felt.sections.map((section) => section.label),
      ["Feltarbeid", "Planlegging", "Metoder", "Feltbok", "Resultater", "Begreper", "Sammendrag", "Quiz"],
    );
  });

  it("labels Vann og flom with short topic chips", () => {
    const doc = prepareChapterScan(readChapter("vann-og-flom"));
    assert.deepEqual(
      doc.sections.map((section) => section.label),
      ["Kretsløp", "Nedbør", "Nedbørsfelt", "Akvifer", "Hydrogram", "Flom", "Hans", "Mennesket", "Bærekraft", "Begreper", "Sammendrag", "Quiz"],
    );
  });

  it("labels Bergarter with short topic chips", () => {
    const doc = prepareChapterScan(readChapter("bergarter"));
    assert.deepEqual(
      doc.sections.map((section) => section.label),
      [
        "Mineraler",
        "Bergart",
        "Felt",
        "Forvitring",
        "Magmatiske",
        "Smelting",
        "Sedimentære",
        "Diagenese",
        "Metamorfe",
        "Omdanning",
        "Kretsløpet",
        "Begreper",
        "Sammendrag",
        "Quiz",
      ],
    );
  });

  it("labels Skred with short topic chips", () => {
    const doc = prepareChapterScan(readChapter("skred"));
    assert.deepEqual(
      doc.sections.map((section) => section.label),
      ["Skred", "Kvikkleire", "Fjellskred", "Forebygging", "Begreper", "Sammendrag", "Quiz"],
    );
  });

  it("labels Numeriske modeller with short topic chips", () => {
    const doc = prepareChapterScan(readChapter("numeriske-modeller"));
    assert.deepEqual(
      doc.sections.map((section) => section.label),
      ["Oppbygging", "Parameterisering", "Start", "Vær", "Hav", "Klima", "Utvikling", "Begreper", "Sammendrag", "Quiz"],
    );
  });
});
