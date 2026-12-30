import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CHAPTER_SCAN_WIDGET_IDS,
  EARTH_LAYERS_PHOTO_SRC,
  injectEarthLayersPhoto,
  injectPosterWidgets,
  listedWidgetIds,
  parsePosterMarkdown,
  POSTER_WIDGET_IDS,
  stripCatalogImageCaptions,
  stripChapterEditorNotice,
} from "./poster-markdown.ts";
import { GEO_MARIA_VIDEOS, mariaWidgetFence } from "./youtube-geo-maria.ts";

const chapterMarkdown = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "platetektonikk-post.md"),
  "utf8",
);

describe("parsePosterMarkdown", () => {
  it("splits widget fences out of surrounding prose", () => {
    const parts = parsePosterMarkdown(
      "Hello\n\n```widget\nEarthLayers\n```\n\nWorld\n\n```widget\nQuizMelting\n```\n",
    );
    assert.deepEqual(
      parts.map((part) => part.type),
      ["markdown", "widget", "markdown", "widget"],
    );
    assert.equal(parts[1]?.type === "widget" ? parts[1].id : "", "EarthLayers");
    assert.equal(parts[3]?.type === "widget" ? parts[3].id : "", "QuizMelting");
  });

  it("returns a single markdown part when there are no widgets", () => {
    const parts = parsePosterMarkdown("Bare tekst");
    assert.deepEqual(parts, [{ type: "markdown", value: "Bare tekst" }]);
  });

  it("parses a dybdeforklaring fence with the title after the language key", () => {
    const parts = parsePosterMarkdown(
      "Før\n\n```dybdeforklaring Tetthet og trykkfall\nLufta er tettest nederst.\n\n- punkt\n```\n\nEtter",
    );
    assert.deepEqual(
      parts.map((part) => part.type),
      ["markdown", "dybde", "markdown"],
    );
    assert.equal(parts[1]?.type === "dybde" ? parts[1].tittel : "", "Tetthet og trykkfall");
    assert.equal(parts[1]?.type === "dybde" ? parts[1].value.includes("- punkt") : false, true);
  });

  it("takes the title from the first line when the fence has no title", () => {
    const parts = parsePosterMarkdown("```dybdeforklaring\nKretsløpet\nLufta synker i høytrykket.\n```");
    assert.equal(parts[0]?.type, "dybde");
    assert.equal(parts[0]?.type === "dybde" ? parts[0].tittel : "", "Kretsløpet");
    assert.equal(parts[0]?.type === "dybde" ? parts[0].value : "", "Lufta synker i høytrykket.");
  });

  it("shows an unclosed dybdeforklaring as ordinary text", () => {
    const parts = parsePosterMarkdown("```dybdeforklaring Uten slutt\nInnholdet blir stående.");
    assert.equal(parts.length, 1);
    assert.equal(parts[0]?.type, "markdown");
    assert.equal(parts[0]?.type === "markdown" ? parts[0].value.includes("```") : true, false);
    assert.equal(parts[0]?.type === "markdown" ? parts[0].value.includes("Innholdet blir stående.") : false, true);
  });
});

describe("injectPosterWidgets", () => {
  it("places every Platetektonikk figure into the seed chapter", () => {
    const injected = injectPosterWidgets(chapterMarkdown);
    const ids = listedWidgetIds(injected);
    for (const id of POSTER_WIDGET_IDS) {
      assert.equal(ids.has(id), true, `missing widget ${id}`);
    }
    // Smeltefiguren etter «vi har dermed fått en divergerende plategrense» er nå en del av kapittelreglene.
    assert.equal(ids.has("PtSmelting"), true);
    assert.equal(ids.has("SmeltingUnderTynnPlate"), false);
    const maria = GEO_MARIA_VIDEOS.filter((video) =>
      chapterMarkdown.includes(mariaWidgetFence(video.widgetId)),
    ).length;
    assert.equal(ids.size, POSTER_WIDGET_IDS.length + maria);
  });

  it("does not duplicate widgets that are already fenced", () => {
    const once = injectPosterWidgets(chapterMarkdown);
    const twice = injectPosterWidgets(once);
    assert.deepEqual([...listedWidgetIds(twice)].sort(), [...listedWidgetIds(once)].sort());
    const maria = GEO_MARIA_VIDEOS.filter((video) =>
      chapterMarkdown.includes(mariaWidgetFence(video.widgetId)),
    ).length;
    assert.equal(listedWidgetIds(twice).size, POSTER_WIDGET_IDS.length + maria);
  });

  it("keeps an explicit widget where the author placed it", () => {
    const md = "## Intro\n\n```widget\nEarthLayers\n```\n\n## Oppdagelsen og bevisene\n\ntekst";
    const injected = injectPosterWidgets(md);
    const parts = parsePosterMarkdown(injected);
    const earth = parts.filter((part) => part.type === "widget" && part.id === "EarthLayers");
    assert.equal(earth.length, 1);
    assert.equal(parts[1]?.type, "widget");
  });

  it("skips missing anchors instead of inventing content", () => {
    const injected = injectPosterWidgets("Kort egendefinert post uten kapitteloverskrifter.");
    assert.equal(listedWidgetIds(injected).size, 0);
    assert.equal(injected.includes(EARTH_LAYERS_PHOTO_SRC), false);
  });

  it("inserts the earth-layer photo above Inndeling when a saved post lacks it", () => {
    const stored = [
      "## Platetektonikk",
      "",
      "For å forstå platetektonikk må vi først forstå hvordan jorden er bygd opp.",
      "",
      "### Inndeling av jorden indre",
      "Jorden er kan deles inn i flere lag.",
      "",
      "## Oppdagelsen og bevisene",
      "Wegener.",
    ].join("\n");
    const injected = injectEarthLayersPhoto(stored);
    const photoAt = injected.indexOf(EARTH_LAYERS_PHOTO_SRC);
    const headingAt = injected.indexOf("### Inndeling av jorden indre");
    assert.ok(photoAt > 0);
    assert.ok(photoAt < headingAt);
    assert.equal(injectEarthLayersPhoto(injected), injected);
    assert.equal((injected.match(/geo-jordens-indre-lagdeling-3d\.jpg/g) ?? []).length, 1);
  });

  it("does not duplicate the earth-layer photo already in the seed", () => {
    const injected = injectPosterWidgets(chapterMarkdown);
    assert.equal((injected.match(/geo-jordens-indre-lagdeling-3d\.jpg/g) ?? []).length, 1);
  });

  it("places the Høytrykk quiz once and keeps it off Vulkaner", () => {
    const lib = dirname(fileURLToPath(import.meta.url));
    const hoytrykk = readFileSync(join(lib, "posts/hoytrykk-lavtrykk.md"), "utf8");
    const injected = injectPosterWidgets(hoytrykk);
    const ids = listedWidgetIds(injected);
    assert.equal(ids.has("QuizHoytrykk"), true);
    assert.equal((injected.match(/QuizHoytrykk/g) ?? []).length, 1);
    for (const id of [
      "AtmosphericColumn",
      "RelativePressure",
      "AirParcelPressureModel",
    ]) {
      assert.equal(ids.has(id), true, `hoytrykk missing ${id}`);
      assert.equal((injected.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(ids.has("MettetForklaring"), false);
    assert.equal(ids.has("QuizVulkaner"), false);
    assert.equal(hoytrykk.includes("10 tonn"), false);
    assert.equal(hoytrykk.includes("fuktadiabatisk"), false);
    assert.equal(hoytrykk.includes("Det ser vi nærmere på nedenfor"), false);
    assert.equal(hoytrykk.includes("Hva betyr «mettet»?"), false);
    assert.equal(hoytrykk.includes("mettet"), true);
    assert.equal(hoytrykk.includes("duggpunkt"), true);
    assert.equal(hoytrykk.includes("```dybdeforklaring"), true);
    assert.equal(hoytrykk.includes("Prøv i modellen"), true);
    assert.equal(hoytrykk.includes("## Hva er høytrykk og lavtrykk?"), true);
    assert.equal(hoytrykk.includes("LowPressureCrossSection"), false);
    assert.equal(hoytrykk.includes("HighPressureCrossSection"), false);
    assert.equal(hoytrykk.includes("<"), false);
    assert.equal(hoytrykk.includes("!"), false);
  });

  it("keeps the vindsystemet poster on the template", () => {
    const lib = dirname(fileURLToPath(import.meta.url));
    const md = readFileSync(join(lib, "posts/vindsystemet.md"), "utf8");
    const injected = injectPosterWidgets(md);
    const ids = listedWidgetIds(injected);
    for (const id of [
      "InsolationItczModel",
      "TreCellerFigur",
      "HadleyCloseupDiagram",
      "SurfaceWindsDiagram",
      "GlobalClimateZonesDiagram",
      "VindBelterFoto",
      "PolarFrontNorwayDiagram",
      "GlobalWindInteractiveModel",
      "QuizVindsystemet",
    ]) {
      assert.equal(ids.has(id), true, `vindsystemet missing ${id}`);
      assert.equal((injected.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(ids.has("StralingsbalanseForklaring"), false);
    assert.equal(ids.has("TermiskDirekteForklaring"), false);
    assert.equal(ids.has("SubsidensForklaring"), false);
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("InsolationDiagram"), false);
    assert.equal(md.includes("WindSystemModel"), false);
    assert.equal(md.includes("#itcz-og-monsun"), true);
    assert.equal(md.includes("```dybdeforklaring"), true);
    assert.equal(md.includes("Prøv i modellen"), true);
    assert.equal(md.includes("Kompetansemål i Geofag 2 (LK20)"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("2,5 MJ"), false);
    assert.equal(md.includes("3500"), false);
  });

  it("keeps the værkart poster on the template", () => {
    const lib = dirname(fileURLToPath(import.meta.url));
    const md = readFileSync(join(lib, "posts/vaerkart.md"), "utf8");
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "SynoptiskForklaring",
      "IsobarForklaring",
      "SynopticChart",
      "FrontForklaring",
      "KaldfrontFigur",
      "VarmfrontFigur",
      "Weather24h",
      "FollowCycloneModel",
      "StationModel",
      "UpperAir500",
      "NoaaBakkeanalyseFoto",
      "Hans2023Foto",
      "SatellittVisIrFoto",
      "QuizVaerkart",
    ]) {
      assert.equal(ids.has(id), true, `vaerkart missing ${id}`);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2 (LK20)"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/hoytrykk-lavtrykk"), true);
    assert.equal(md.includes("Bjerknes-modellen"), true);
    assert.equal(md.includes("følger ofte et fast løp"), false);
  });

  it("does not put the Platetektonikk quiz into Vulkaner", () => {
    const vulkaner = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/vulkaner.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(vulkaner));
    assert.equal(ids.has("QuizTestDegSelv"), false);
    assert.equal(ids.has("QuizVulkaner"), true);
    assert.equal(ids.has("VolcanoTypes"), true);
    assert.equal(ids.has("VolcanoModel"), true);
  });

  it("places chapter-scan widgets into Vulkaner, Jordskjelv and Bergarter", () => {
    const lib = dirname(fileURLToPath(import.meta.url));
    const vulkanInjected = injectPosterWidgets(readFileSync(join(lib, "posts/vulkaner.md"), "utf8"));
    const vulkaner = listedWidgetIds(vulkanInjected);
    const jordInjected = injectPosterWidgets(readFileSync(join(lib, "posts/jordskjelv.md"), "utf8"));
    const jordskjelv = listedWidgetIds(jordInjected);
    const bergarter = listedWidgetIds(
      injectPosterWidgets(readFileSync(join(lib, "posts/bergarter.md"), "utf8")),
    );
    for (const id of [
      "VolcanoTypes",
      "MagmaViscosity",
      "CalderaFormation",
      "IcelandContrast",
      "VeiScale",
      "G1VulkanVarsling",
      "G1VulkanFarer",
      "VolcanicWinter",
      "JanMayen",
      "HotspotPlume",
      "VolcanoModel",
      "QuizVulkaner",
      "SjekkVulkaner1",
      "SjekkVulkaner2",
      "SjekkVulkaner3",
      "SjekkVulkaner4",
      "SjekkVulkaner5",
      "SammendragVulkaner",
    ]) {
      assert.equal(vulkaner.has(id), true, `vulkaner missing ${id}`);
      assert.equal((vulkanInjected.match(new RegExp(`\\b${id}\\b`, "g")) ?? []).length, 1, id);
    }
    assert.equal(jordskjelv.has("JanMayen"), false);
    for (const id of ["G1SkjelvSpenning", "BoundaryQuakes", "QuizJordskjelv"]) {
      assert.equal(jordskjelv.has(id), true, `jordskjelv missing ${id}`);
    }
    for (const id of [
      "ForvitringForklaring",
      "ForvitringFoto",
      "BgKretslop",
      "BgPlater",
      "BgSilikat",
      "BgSteinlab",
      "BgKrystall",
      "BgOsloriften",
      "BgSediment",
      "QuizBergarter",
      "SjekkBergarter1",
      "SjekkBergarter2",
      "SjekkBergarter3",
      "SjekkBergarter4",
      "SjekkBergarter5",
      "SjekkBergarter6",
      "SjekkBergarter7",
      "SjekkBergarter8",
      "BgDifferensiering",
      "BgDiagenesePore",
      "BgKontaktRegional",
      "BgIonBytte",
      "BgMetamorfose",
      "BgRekrystallisasjon",
      "SammendragBergarter",
    ]) {
      assert.equal(bergarter.has(id), true, `bergarter missing ${id}`);
    }
    for (const id of ["RockCycle", "Metamorfose", "AvkjolingKorn", "Silikatgrupper", "Steinlab"]) {
      assert.equal(bergarter.has(id), false, `bergarter skal ikke ha gammel ${id}`);
    }
    const ressurser = listedWidgetIds(
      injectPosterWidgets(readFileSync(join(lib, "posts/geologiske-ressurser.md"), "utf8")),
    );
    const felt = listedWidgetIds(
      injectPosterWidgets(readFileSync(join(lib, "posts/feltarbeid.md"), "utf8")),
    );
    for (const id of ["MalmForklaring", "QuizGeologiskeRessurser"]) {
      assert.equal(ressurser.has(id), true, `ressurser missing ${id}`);
    }
    for (const id of ["FeltarbeidForklaring", "QuizFeltarbeid"]) {
      assert.equal(felt.has(id), true, `feltarbeid missing ${id}`);
    }
    assert.equal(ressurser.has("QuizFeltarbeid"), false);
    assert.equal(felt.has("QuizGeologiskeRessurser"), false);
    const vann = listedWidgetIds(
      injectPosterWidgets(readFileSync(join(lib, "posts/vann-og-flom.md"), "utf8")),
    );
    for (const id of ["VfKretslop", "AkviferForklaring", "VfAkvifer", "VfHydrogram", "VfHans", "VfTetteFlater", "VfMagasin", "QuizVannOgFlom"]) {
      assert.equal(vann.has(id), true, `vann-og-flom missing ${id}`);
    }
    assert.equal(bergarter.has("QuizVannOgFlom"), false);
    assert.equal(vann.has("QuizBergarter"), false);
    assert.equal(bergarter.has("RockPetrologyModel"), false);
    assert.equal(bergarter.has("BowenReactionSeries"), false);
    assert.ok(CHAPTER_SCAN_WIDGET_IDS.includes("QuizVulkaner"));
    assert.ok(CHAPTER_SCAN_WIDGET_IDS.includes("QuizVannOgFlom"));
    assert.ok(CHAPTER_SCAN_WIDGET_IDS.includes("QuizGeologiskeRessurser"));
    assert.ok(CHAPTER_SCAN_WIDGET_IDS.includes("QuizFeltarbeid"));
  });

  it("places glacier widgets into Isbreer og landformer and keeps them off Vulkaner", () => {
    const lib = dirname(fileURLToPath(import.meta.url));
    const isbre = readFileSync(join(lib, "posts/isbreer-og-landformer.md"), "utf8");
    assert.equal(isbre.includes("## Kilder"), false);
    assert.equal(isbre.includes("Til DesignBOT"), false);
    assert.equal(isbre.includes("[FIGUR:"), false);
    assert.equal(isbre.includes("[FOTO:"), false);
    const injected = injectPosterWidgets(isbre);
    const ids = listedWidgetIds(injected);
    for (const id of [
      "FirnForklaring",
      "IbLengdesnitt",
      "IbErosjon",
      "IbUdal",
      "IbBotn",
      "IbAvsetning",
      "IbFrost",
      "IsostasiForklaring",
      "IbIsostasi",
      "IbTilbake",
      "QuizIsbre",
    ]) {
      assert.equal(ids.has(id), true, `isbre missing ${id}`);
      assert.equal(
        (injected.match(new RegExp("```widget\\n" + id + "\\n```", "g")) ?? []).length,
        1,
        id,
      );
    }
    const vulkaner = listedWidgetIds(
      injectPosterWidgets(readFileSync(join(lib, "posts/vulkaner.md"), "utf8")),
    );
    assert.equal(vulkaner.has("QuizIsbre"), false);
    assert.equal(vulkaner.has("IbLengdesnitt"), false);
  });
});

describe("jordskjelv poster", () => {
  it("keeps the chapter widgets and drops formulas and exclamation marks", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/jordskjelv.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "HyposenterForklaring",
      "G1SkjelvSpenning",
      "Partikkelbolger",
      "G1SkjelvBolger",
      "JordasBolger",
      "G1SkjelvEpisenter",
      "G1SkjelvIntensitet",
      "G1SkjelvGrunn",
      "G1SkjelvVarsling",
      "BoundaryQuakes",
      "IntraplateForklaring",
      "NorwayEarthquakes",
      "SjekkJordskjelv1",
      "SjekkJordskjelv6",
      "QuizJordskjelv",
    ]) {
      assert.equal(ids.has(id), true, `jordskjelv missing ${id}`);
    }
    assert.equal(ids.has("EarthquakeWavePhysics"), false);
    assert.equal(md.includes("geo-jordskjelv-bolger-3d.jpg"), false);
    assert.equal(md.includes("Kattegat"), false);
    assert.equal(md.includes("Wadati-Benioff-sonen"), true);
    assert.equal(md.replace(/!\[[^\]]*\]\([^)]*\)/g, "").includes("!"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Greens"), false);
    assert.equal(md.includes("Eurokode"), true);
    assert.equal(md.includes("SjekkJordskjelvSkade"), true);
    assert.equal(md.includes("YtMaria06"), true);
    assert.equal(md.includes("YtMaria07"), false);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("## Test deg selv"), true);
  });
});

describe("jordskjelv-naturfare poster", () => {
  it("has its own quizzes and no figure placeholders", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/jordskjelv-naturfare.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "SjekkTsunami1",
      "SjekkTsunami2",
      "SjekkTsunami5",
      "QuizTsunami",
      "YtMaria07",
    ]) {
      assert.equal(ids.has(id), true, `jordskjelv-naturfare missing ${id}`);
    }
    for (const id of ["SjekkSkjelvfare1", "SjekkSkjelvfare2", "SjekkSkjelvfare3", "QuizSkjelvfare", "YtMaria06"]) {
      assert.equal(ids.has(id), false, `jordskjelv-naturfare still has ${id}`);
    }
    assert.equal(ids.has("QuizJordskjelv"), false);
    assert.equal(md.includes("FIGUR"), false);
    assert.equal(md.includes("[KILDE]"), false);
    assert.equal(md.includes("](/geofag-1/jordskjelv#jordskjelv-som-naturfare)"), true);
  });
});

describe("jordsystemene poster", () => {
  it("keeps the chapter widgets and drops the editor notice", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/jordsystemene.md"),
      "utf8",
    );
    const injected = injectPosterWidgets(md);
    const ids = listedWidgetIds(injected);
    for (const id of [
      "VekselvirkningForklaring",
      "JsSfaerer",
      "JsLosmasser",
      "JsIsbre",
      "FjordFoto",
      "JsVulkan",
      "JsKarbonat",
      "JsJordsystemModell",
      "JsTidsskala",
      "QuizJordsystemene",
      "SjekkJordsystemene1",
      "SjekkJordsystemene2",
      "SjekkJordsystemene3",
      "SammendragJordsystemene",
    ]) {
      assert.equal(ids.has(id), true, `jordsystemene missing ${id}`);
      assert.equal((injected.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    for (const gone of ["AkviferForklaring", "ForvitringFoto", "IsostasiForklaring", "Hva er forvitring?"]) {
      assert.equal(md.includes(gone), false, gone);
    }
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("## Test deg selv"), true);
    assert.equal(md.includes("## Kilder"), false);
    const maria = GEO_MARIA_VIDEOS.filter((video) => md.includes(mariaWidgetFence(video.widgetId))).length;
    assert.equal(ids.size, 14 + maria);
    assert.equal(ids.has("QuizVulkaner"), false);
    assert.equal(ids.has("QuizHoytrykk"), false);
  });

  it("places the quick-clay widgets into Skred without borrowing them elsewhere", () => {
    const lib = dirname(fileURLToPath(import.meta.url));
    const skred = listedWidgetIds(
      injectPosterWidgets(readFileSync(join(lib, "posts/skred.md"), "utf8")),
    );
    for (const id of ["KvikkleireForklaring", "SrKvikkleire", "SrKvikkDannelse", "QuizSkred"]) {
      assert.equal(skred.has(id), true, `skred missing ${id}`);
    }
    const bergarter = readFileSync(join(lib, "posts/bergarter.md"), "utf8");
    const injected = injectPosterWidgets(bergarter);
    assert.equal(listedWidgetIds(injected).has("QuizSkred"), false);
    assert.equal(listedWidgetIds(injected).has("KvikkleireForklaring"), false);
  });
});

describe("coriolis poster", () => {
  it("keeps the coriolis poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/coriolis.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "CoriolisForklaring",
      "KarusellDiagram",
      "CoriolisModel",
      "AvboyningDiagram",
      "FoucaultPendelFoto",
      "SyklonDiagram",
      "LavtrykkIslandFoto",
      "GeostrofiskDiagram",
      "EkmanForklaring",
      "SkalaDiagram",
      "QuizCoriolis",
    ]) {
      assert.equal(ids.has(id), true, `coriolis missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Rossby-tallet"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/coriolis"), false);
  });
});

describe("stripCatalogImageCaptions", () => {
  it("drops the italic line under a known photo so PhotoFigure is not doubled", () => {
    const md =
      "![Divergerende grense](/images/fig-spredring.jpg)\n\n*Island er et av de få stedene.*\n\nNeste avsnitt.";
    const stripped = stripCatalogImageCaptions(md);
    assert.equal(stripped.includes("*Island"), false);
    assert.equal(stripped.includes("![Divergerende grense](/images/fig-spredring.jpg)"), true);
    assert.equal(stripped.includes("Neste avsnitt."), true);
  });

  it("drops an italic caption separated from the photo by a horizontal rule", () => {
    const md =
      "![Divergerende grense](/images/fig-spredring.jpg)\n\n--------\n\n*Island er et av de få stedene.*\n\n------\n\nNeste avsnitt.";
    const stripped = stripCatalogImageCaptions(md);
    assert.equal(stripped.includes("*Island"), false);
    assert.equal(stripped.includes("Neste avsnitt."), true);
  });
});

describe("lokale værsystemer poster", () => {
  it("keeps the lokale poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/lokale-vaersystemer.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "SolgangsbrisForklaring",
      "SeaBreezeLandBreeze",
      "ValleyWind",
      "FonForklaring",
      "InversjonForklaring",
      "PolarFrontCyclone",
      "SatellittNorgeSverigeFoto",
      "FonveggAlpeneFoto",
      "TaakeInversjonWalesFoto",
      "QuizLokale",
    ]) {
      assert.equal(ids.has(id), true, `lokale missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/lokale-vaersystemer"), false);
    assert.equal(md.includes("4184"), false);
    assert.equal(md.includes("Rossby"), false);
    assert.equal(md.includes("sørvest for Island"), false);
  });
});

describe("stripChapterEditorNotice", () => {
  it("strips the leading editor blockquote notice from a chapter", () => {
    const raw =
      "> Interaktive modeller, quizer og 3D-diagrammer ligger i kapittelet [/geofag-1/platetektonikk](/geofag-1/platetektonikk). Her kan du redigere **hele fagteksten**.\n\n## Kapittelstart\nInnhold her.";
    assert.equal(stripChapterEditorNotice(raw), "## Kapittelstart\nInnhold her.");
  });

  it("leaves markdown without the editor notice untouched", () => {
    const raw = "## Egendefinert post\nIngen melding her.";
    assert.equal(stripChapterEditorNotice(raw), raw);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the jetstrømmer poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/jetstrommer.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "JetForklaring",
      "NaoForklaringJet",
      "JetstromSkybaandFoto",
      "Era5JetstromFoto",
      "SesongJetstromFoto",
      "AtmosfaeriskElvFoto",
      "Gyda2022Foto",
      "JetForms",
      "JetSeason",
      "QuizJet",
    ]) {
      assert.equal(ids.has(id), true, `jet missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Shinkansen"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/jetstrommer"), false);
    assert.equal(md.indexOf("JetForms"), md.lastIndexOf("JetForms"));
    assert.ok(md.indexOf("```widget\nJetForms\n```") < md.indexOf("```widget\nNao\n```"));
    assert.ok(md.indexOf("```widget\nJetSeason\n```") < md.indexOf("```widget\nNao\n```"));
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the climate-map poster on the template", () => {
    const md = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "posts/klima.md"), "utf8");
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["KlimaForklaring", "KlimaKart", "QuizKlima"]) {
      assert.equal(ids.has(id), true, `klima missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Utdanningsdirektoratet, 2020"), false);
    assert.equal(md.includes("dytter"), false);
    assert.equal(md.includes("Vinden skyver på havet, og havtemperaturen styrer hvor lufta stiger."), true);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/klima"), true);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the havstrømmer poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/havstrommer.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "HavstromForklaring",
      "DrivkrefterDiagram",
      "EkmanHavForklaring",
      "GyreDiagram",
      "OppvellingDiagram",
      "GolfDiagram",
      "TetthetDiagram",
      "DypvannModel",
      "QuizHavstrommer",
    ]) {
      assert.equal(ids.has(id), true, `havstrommer missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("32 Sv"), true);
    assert.equal(md.includes("middels sikkerhet"), true);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/havstrommer"), false);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the climate overview poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/oversikt.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "KlimaDefinisjon",
      "KlimasystemFoto",
      "DrivhusForklaring",
      "StralingDiagram",
      "StralingFotoPar",
      "PaadrivForklaring",
      "AlbedoFoto",
      "EnergibalanseModel",
      "HavMinneFoto",
      "NorgeKlimaFoto",
      "SjekkOversikt1",
      "SjekkOversikt2",
      "SjekkOversikt3",
      "SjekkOversikt4",
      "SjekkOversikt5",
      "SjekkOversikt6",
      "SammendragOversikt",
      "QuizOversikt",
    ]) {
      assert.equal(ids.has(id), true, `oversikt missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("1,09 °C"), true);
    assert.equal(md.includes("Utdanningsdirektoratet, 2020"), false);
    assert.equal(md.includes("Illustrasjon"), false);
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("tretti"), false);
    assert.equal(md.includes("dytet"), false);
    assert.equal(md.includes("dytt"), false);
    assert.equal(md.includes("skyvet"), false);
    assert.equal(md.includes("Den første endringen i energibalansen"), true);
    assert.equal(md.includes("ikke den første endringen"), true);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/klima/oversikt"), false);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the ENSO poster on the template", () => {
    const md = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "posts/enso.md"), "utf8");
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["EnsoForklaring", "FaseDiagram", "BjerknesLoop", "QuizEnso"]) {
      assert.equal(ids.has(id), true, `enso missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Niño 3.4"), true);
    assert.equal(md.includes("Noen ganger ser havet ut som El Niño eller La Niña"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/klima/enso"), false);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the IOD poster on the template", () => {
    const md = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "posts/iod.md"), "utf8");
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["IodForklaring", "IodModeExplorer", "IodFigurHavtemperatur", "IodFigurJetstrommer", "SammendragIod", "QuizIod"]) {
      assert.equal(ids.has(id), true, `iod missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("IodFigurPositiv"), false);
    assert.equal(md.includes("IodFigurNegativ"), false);
    assert.equal(md.includes("figur 10.21"), false);
    assert.equal(md.includes("Figur 10.21"), false);
    assert.equal(md.includes("figur 10.18"), true);
    assert.equal(md.includes("figur 10.19"), true);
    assert.equal(md.includes("Figur 10.20"), true);
    assert.equal(md.includes("**Hva tror du?**"), true);
    assert.equal(md.includes("## Sammendrag"), true);
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Black Summer"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/klima/iod"), false);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the NAO poster on the template", () => {
    const md = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "posts/nao.md"), "utf8");
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["NaoForklaring", "QuizNao"]) {
      assert.equal(ids.has(id), true, `nao missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("sprengkulde"), false);
    assert.equal(md.includes("Sør-Norge"), true);
    assert.equal(md.includes("ikke automatisk det samme utslaget i hver landsdel"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/klima/nao"), false);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the AMOC poster on the template", () => {
    const md = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "posts/amoc.md"), "utf8");
    const ids = listedWidgetIds(injectPosterWidgets(md));
    // hele widgetlista, også AmocTipping, nøyaktig én gang hver
    for (const id of [
      "AmocForklaring",
      "Amoc",
      "TetthetDiagram",
      "AmocTipping",
      "SjekkAmoc1",
      "SjekkAmoc2",
      "SjekkAmoc3",
      "SjekkAmoc4",
      "SjekkAmoc5",
      "SjekkAmoc6",
      "SammendragAmoc",
      "QuizAmoc",
    ]) {
      assert.equal(ids.has(id), true, `amoc missing ${id}`);
      assert.equal(md.match(new RegExp(`\\b${id}\\b`, "g"))?.length, 1, id);
    }
    // IPCC-forbeholdet og Stommel-modellen må stå, bastante påstander er forbudt
    assert.equal(md.includes("middels sikkerhet"), true);
    assert.equal(/Stommel/.test(md), true);
    assert.equal(/har krysset vippepunktet|vil kollapse/.test(md), false);
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("## Ferskvann kan bremse beltet"), false);
    assert.equal(md.includes("siden 2004"), true);
    assert.equal(md.includes("ca. 14 ganger"), true);
    assert.equal(md.includes("100 ganger"), false);
    assert.equal(md.includes("Utdanningsdirektoratet, 2020"), false);
    assert.equal(md.includes("32 Sv"), true);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/klima/amoc"), false);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the cryosphere poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/kryosfaeren.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["KryoForklaring", "QuizKryo"]) {
      assert.equal(ids.has(id), true, `kryosfaeren missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("ELA"), true);
    assert.equal(md.includes("Her er isen som måles i år."), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/kryosfaeren"), true);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the models poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/numeriske-modeller.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["ModellForklaring", "QuizModeller"]) {
      assert.equal(ids.has(id), true, `modeller missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("petaflops"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/numeriske-modeller"), true);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the paleoclimate poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/paleoklima.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of [
      "PaleoForklaring",
      "KvartarTimeSeriesPaleo",
      "DeglaciationFeedback",
      "IskjerneFoto",
      "IceCoreAnatomy",
      "OxygenIsotope",
      "PaleoClimateIsotope",
      "AbruptClimateChange",
      "SjekkPaleo1",
      "SjekkPaleo2",
      "SjekkPaleo3",
      "SjekkPaleo4",
      "SjekkPaleo5",
      "SjekkPaleo6",
      "SammendragPaleo",
      "QuizPaleo",
    ]) {
      assert.equal(ids.has(id), true, `paleoklima missing ${id}`);
      assert.equal((md.match(new RegExp(`\\b${id}\\b`, "g")) ?? []).length, 1, id);
    }
    // samme tall som AMOC og KM4, og ingen gammel påstand
    assert.equal(md.includes("117 000"), true);
    assert.equal(md.includes("12 800–11 700"), true);
    assert.equal(md.includes("0,2–1 °C"), true);
    assert.equal(/AMOC-kollaps|Golfstrøm|Rayleigh-fraksjonering|Tre arkiv, tre klokker/.test(md), false);
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("Satellittrekken starter altså"), false);
    assert.equal(md.includes("klimafølsomhet"), true);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/paleoklima"), true);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the ice-age poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/milankovitch.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["IstidForklaring", "QuizIstider"]) {
      assert.equal(ids.has(id), true, `milankovitch missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("65 °N"), false);
    assert.equal(md.includes("65°N"), true);
    assert.equal(md.includes("weichsel"), true);
    assert.equal(md.includes("Dagens breer er ikke kvartærtidens innlandsis."), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/milankovitch"), true);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the hazard poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/vaerkatastrofer.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["OrkanForklaring", "QuizFarer"]) {
      assert.equal(ids.has(id), true, `vaerkatastrofer missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.toLowerCase().includes("baroklin"), true);
    assert.equal(md.includes("Bare store orkaner er farlige, er feil."), false);
    assert.equal(md.includes("bombesyklon"), true);
    assert.equal(md.includes("Hans"), true);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/vaerkatastrofer"), true);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the adaptation poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/tilpasning.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["TilpasningForklaring", "QuizTilpasning"]) {
      assert.equal(ids.has(id), true, `tilpasning missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("bestilt"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/tilpasning"), true);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the energy poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/energi-hav-luft.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["VindkraftForklaring", "QuizEnergi"]) {
      assert.equal(ids.has(id), true, `energi missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.includes("kubikken"), false);
    assert.equal(md.includes("bølgekraftverk"), true);
    assert.equal(md.includes("OTEC"), true);
    assert.equal(md.includes("Bærekraft er denne avveiningen, ikke bare at vinden kommer tilbake."), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/energi-hav-luft"), true);
  });
});


describe("chapter posters from this pull request", () => {
  it("keeps the fieldwork poster on the template", () => {
    const md = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "posts/felt-hav-luft-is.md"),
      "utf8",
    );
    const ids = listedWidgetIds(injectPosterWidgets(md));
    for (const id of ["FeltHavForklaring", "QuizFeltHav"]) {
      assert.equal(ids.has(id), true, `felt missing ${id}`);
      assert.equal((md.match(new RegExp(id, "g")) ?? []).length, 1, id);
    }
    assert.equal(md.includes("!"), false);
    assert.equal(md.includes("<"), false);
    assert.equal(md.includes("Her kan du redigere"), false);
    assert.equal(md.toLowerCase().includes("sjøbris"), true);
    assert.equal(md.includes("CTD"), true);
    assert.equal(md.includes("## Tre felt, samme kjede"), false);
    assert.equal(md.includes("Kompetansemål i Geofag 2"), true);
    assert.equal(md.includes("## Viktige begreper"), true);
    assert.equal(md.includes("/tema/felt-hav-luft-is"), true);
  });
});

describe("smelting under tynn plate", () => {
  const liveSnippet = [
    "## Hvordan startet platedriften?",
    "",
    "Magmaen stiger opp gjennom sprekker og ganger. Platen sprekker opp, og **vi har dermed fått en divergerende plategrense.**",
    "",
    "---",
    "---",
    "",
    "Platene drives av et samspill mellom fire krefter:",
    "",
    "## Hvorfor mantelberg smelter: Dekompresjon",
    "",
    "Tekst.",
    "",
    "## Plategrensene: Tre relative bevegelser",
    "",
  ].join("\n");

  const count = (md: string, id: string) =>
    md.split(`\`\`\`widget\n${id}\n\`\`\``).length - 1;

  it("places the figure once, right after «vi har dermed fått en divergerende plategrense»", () => {
    const out = injectPosterWidgets(liveSnippet);
    assert.equal(count(out, "PtSmelting"), 1);
    const sentence = out.indexOf("divergerende plategrense");
    const fig = out.indexOf("```widget\nPtSmelting");
    const rule = out.indexOf("---", sentence);
    assert.ok(sentence > 0 && fig > sentence && fig < rule, "figure sits between the sentence and the rule");
    assert.ok(fig < out.indexOf("Hvorfor mantelberg smelter"), "not in the old melting section");
  });

  it("places the figure once in the chapter markdown", () => {
    assert.equal(count(injectPosterWidgets(chapterMarkdown), "PtSmelting"), 1);
  });

  it("does not place the figure when the sentence is missing", () => {
    const withoutSentence = chapterMarkdown.replace(/vi har dermed fått en divergerende plategrense/gi, "");
    assert.equal(count(injectPosterWidgets(withoutSentence), "PtSmelting"), 0);
  });
});
