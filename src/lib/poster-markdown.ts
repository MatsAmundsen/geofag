/**
 * Poster markdown can include fenced widgets:
 *
 *     ```widget
 *     EarthLayers
 *     ```
 *
 * Existing Platetektonikk posts were saved as prose-only markdown (images, no
 * SVG diagrams / quizzes / model). `injectPosterWidgets` places those widgets
 * at render time from heading and image anchors so the live preview and the
 * published post match the coded chapter — without rewriting stored text.
 *
 * The live CMS row can also predate `geo-jordens-indre-lagdeling-3d.jpg`.
 * That photo is inserted above «Inndeling av jorden indre» when the stored
 * body does not already point at the file.
 */

import { GEO_MARIA_VIDEOS } from "./youtube-geo-maria.ts";

export type PosterPart =
  | { type: "markdown"; value: string }
  | { type: "widget"; id: string }
  | { type: "dybde"; tittel: string; value: string };

export const EARTH_LAYERS_PHOTO_SRC = "/images/geo-jordens-indre-lagdeling-3d.jpg";

const EARTH_LAYERS_PHOTO_MD = `![Jordas skall: Fra fast indre kjerne til bevegelige litosfæreplater](${EARTH_LAYERS_PHOTO_SRC})`;

const EARTH_LAYERS_SECTION_HEADING = /^#{3,6}[^\n]*Inndeling av jord(?:en|as) indre[^\n]*$/m;

export const POSTER_PHOTO_SRCS = [
  EARTH_LAYERS_PHOTO_SRC,
  "/images/fig-spredring.jpg",
  "/images/geo-midthavsrygg-hydrotermal.jpg",
  "/images/geo-subduksjon-3d.jpg",
  "/images/geo-ofiolitt-leka.jpg",
  "/images/geo-wilsonsyklus-3d.jpg",
  "/images/isbre-naeroyfjorden.jpg",
  "/images/isbre-romsdalseggen.jpg",
  "/images/isbre-raet.jpg",
  "/images/isbre-ur.jpg",
  "/images/isbre-nigardsbreen.jpg",
] as const;

type InjectRule = {
  widgets: string[];
  /** Skip the rule unless this snippet exists in the chapter markdown. */
  require?: string;
} & (
  | { beforeHeading: string }
  | { afterHeading: string }
  | { beforeImage: string }
  | { beforeLine: string }
  /** Insert after the whole paragraph that contains the match (up to the next blank line). */
  | { afterParagraph: string | RegExp }
  /** Prepend, used for the Geofag 1 course intro video. */
  | { atStart: true }
);

const PLATE_INJECT_RULES: InjectRule[] = [
  { widgets: ["PtLag"], beforeHeading: "Oppdagelsen og bevisene" },
  { widgets: ["PtRygg"], beforeImage: "/images/fig-spredring.jpg" },
  // Etter «… vi har dermed fått en divergerende plategrense» i «Hvordan startet platedriften?».
  { widgets: ["PtSmelting"], afterParagraph: /vi har dermed fått en divergerende plategrense/i },
  {
    widgets: ["PtDrivkrefter"],
    beforeLine: "I dag kan vi måle disse bevegelsene direkte",
  },
  { widgets: ["PtPlatekart"], beforeHeading: "Hvorfor mantelberg smelter" },
  {
    widgets: ["PtSolidus", "PtDekompresjon", "SjekkPlatetektonikk1"],
    beforeHeading: "Plategrensene: Tre relative bevegelser",
  },
  { widgets: ["PtGrenser"], beforeHeading: "1. Divergerende" },
  {
    widgets: ["PtRift"],
    beforeImage: "/images/geo-midthavsrygg-hydrotermal.jpg",
  },
  { widgets: ["PtSubduksjon"], beforeHeading: "Kontinent mot kontinent" },
  {
    widgets: ["PtKollisjon"],
    beforeImage: "/images/geo-subduksjon-3d.jpg",
  },
  { widgets: ["PtTransform"], beforeHeading: "Geometrisk finesse" },
  {
    widgets: ["SjekkPlatetektonikk2"],
    beforeHeading: "Interaktiv geodynamisk modell",
  },
  {
    widgets: ["PtModell"],
    beforeHeading: "Hotspots og Wilsonsyklusen",
  },
  { widgets: ["PtHotspot"], beforeHeading: "Wilsonsyklusen: Havbassengenes" },
  { widgets: ["PtWilson"], beforeImage: "/images/geo-wilsonsyklus-3d.jpg" },
  { widgets: ["PtNorge"], beforeHeading: "Sentralt fagvokabular" },
  {
    widgets: ["SjekkPlatetektonikk3"],
    beforeHeading: "Sentralt fagvokabular",
  },
  {
    widgets: ["QuizTestDegSelv"],
    afterHeading: "Test deg selv",
    require: "Wilsonsyklusen",
  },
];

const CHAPTER_INJECT_RULES: InjectRule[] = [
  {
    widgets: ["MagmaViscosity"],
    beforeLine: "**Magmatyper**",
    require: "Eyjafjallajökull",
  },
  { widgets: ["VolcanoTypes"], beforeImage: "/images/geo-vulkantyper-3d.jpg" },
  {
    widgets: ["CalderaFormation"],
    beforeHeading: "Kalderaer",
    require: "Eyjafjallajökull",
  },
  {
    widgets: ["HotspotPlume"],
    beforeHeading: "Hotspots",
    require: "Eyjafjallajökull",
  },
  {
    widgets: ["IcelandContrast"],
    beforeHeading: "VEI: vulkansk eksplosivitetsindeks",
    require: "Eyjafjallajökull",
  },
  {
    widgets: ["VeiScale"],
    beforeLine: "| VEI | Tefravolum",
    require: "Eyjafjallajökull",
  },
  {
    widgets: ["G1VulkanVarsling"],
    beforeHeading: "Vulkanske farer og klima",
    require: "Eyjafjallajökull",
  },
  {
    widgets: ["VolcanoEruptionAnatomy"],
    beforeImage: "/images/geo-pliniansk-anatomi.jpg",
  },
  {
    widgets: ["G1VulkanFarer"],
    beforeHeading: "1. Pyroklastiske strømmer",
    require: "Eyjafjallajökull",
  },
  {
    widgets: ["VolcanicWinter", "VolcanoModel"],
    beforeHeading: "Norsk vulkanisme",
  },
  {
    widgets: ["JanMayen"],
    beforeHeading: "Viktige faglige begreper",
    require: "Beerenberg",
  },
  {
    widgets: ["QuizVulkaner"],
    afterHeading: "Test deg selv",
    require: "Eyjafjallajökull",
  },
  {
    widgets: ["QuizHoytrykk"],
    afterHeading: "Test deg selv",
    require: "skybasen",
  },
  {
    widgets: ["AtmosphericColumn"],
    beforeHeading: "Hva er høytrykk og lavtrykk?",
    require: "1 hPa for hver 8. meter",
  },
  {
    widgets: ["RelativePressure"],
    beforeHeading: "Isobarer og trykkgradient",
    require: "995 hPa",
  },
  {
    widgets: ["AirParcelPressureModel"],
    beforeHeading: "Høytrykk, nedsynking",
    require: "skybasen",
  },
  { widgets: ["G1SkjelvSpenning"], beforeHeading: "Den seismiske syklusen" },
  {
    widgets: ["JordasBolger"],
    beforeHeading: "Hvor skjer de store skjelvene",
    require: "om lag 103",
  },
  { widgets: ["G1SkjelvEpisenter"], beforeHeading: "Lokalisering via sirkeltriangulering" },
  {
    widgets: ["BoundaryQuakes"],
    beforeHeading: "Spredningsrygger og transformforkastninger",
  },
  {
    widgets: ["NorwayEarthquakes"],
    beforeHeading: "To dominerende spenningskilder",
  },
  {
    widgets: ["QuizJordskjelv"],
    afterHeading: "Test deg selv",
    require: "elastisk tilbakefjæring",
  },
  {
    widgets: ["TsunamiM1"],
    // Rett etter kildeforklaringen og innledningen til M1, før «Magnituden alene er ikke nok».
    afterParagraph: "Modellen viser en idealisert kilde, ikke en rekonstruksjon",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    // Reserve for en eldre tekst uten innledningen til M1.
    widgets: ["TsunamiM1"],
    afterParagraph: "har alle noe å si for hvor stor tsunamien kan bli",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["TsunamiM1"],
    beforeHeading: "Fra dypt hav til grunn kyst",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["TsunamiM2"],
    beforeHeading: "Når bølgen treffer land",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["TsunamiM3"],
    // Rett etter de fire måledefinisjonene og innledningen til M3, før tallene og eksemplene.
    afterParagraph: "Modellen er en begrepsmodell og gir ikke lokale flomnivåer.",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    // Reserve for en eldre tekst uten innledningen til M3.
    widgets: ["TsunamiM3"],
    afterParagraph: "er hvor langt inn over land vannet går, målt vannrett.",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["TsunamiM3"],
    beforeHeading: "Norske tsunamier",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["TsunamiM4"],
    beforeHeading: "Storegga",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["TsunamiM5"],
    beforeHeading: "Hvordan varsles en tsunami",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["TsunamiM6"],
    beforeHeading: "Åknes",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["TsunamiM7"],
    beforeHeading: "Fordypning",
    require: "nesten usynlig bølge ute på havet",
  },
  {
    widgets: ["BgSilikat"],
    beforeHeading: "Hva er en bergart?",
    require: "Silikatmineraler bygges av silisium",
  },
  {
    widgets: ["BgKrystall", "BgOsloriften"],
    beforeHeading: "Hva er sedimentære bergarter?",
    require: "Avkjølingen styrer kornstørrelsen",
  },
  {
    widgets: ["BgSteinlab"],
    beforeHeading: "Hva er forvitring?",
    require: "Fortynnet saltsyre brukes",
  },
  {
    widgets: ["ForvitringForklaring"],
    afterHeading: "Hva er forvitring?",
  },
  {
    widgets: ["ForvitringFoto"],
    beforeHeading: "Hva er magmatiske bergarter?",
    require: "Hva er forvitring?",
  },
  {
    widgets: ["BgKretslop"],
    afterHeading: "Hva er bergartssyklusen?",
  },
  {
    widgets: ["QuizBergarter"],
    afterHeading: "Test deg selv",
    require: "Hva er forvitring?",
  },
  {
    widgets: ["VfKretslop"],
    afterHeading: "Hva er det hydrologiske kretsløpet?",
    require: "Hva er en akvifer?",
  },
  {
    widgets: ["AkviferForklaring"],
    afterHeading: "Hva er en akvifer?",
    require: "Hva er en akvifer?",
  },
  {
    // Etter avsnittet om porøsitet og permeabilitet i «Hva er en akvifer?» (Vann og flom).
    widgets: ["VfAkvifer"],
    afterParagraph: /I fjell styres permeabiliteten av sprekker/i,
    require: "Hva er en akvifer?",
  },
  {
    widgets: ["VfHans"],
    // Etter avsnittet som slutter med «MET skriver at klimaendringer kan forsterke …» (Hans).
    afterParagraph: /MET skriver at klimaendringer kan forsterke/i,
    require: "Hva er en akvifer?",
  },
  {
    widgets: ["VfHydrogram"],
    afterHeading: "Hva er et hydrogram?",
    require: "Hva er en akvifer?",
  },
  {
    widgets: ["QuizVannOgFlom"],
    afterHeading: "Test deg selv",
    require: "Hva er en akvifer?",
  },
  {
    widgets: ["KvikkleireForklaring"],
    afterHeading: "Hva er kvikkleire?",
    require: "Hva er kvikkleire?",
  },
  {
    widgets: ["SrKvikkleire"],
    beforeLine: "Figur 12.4 er en modell av de stegene",
    require: "Hva er kvikkleire?",
  },
  {
    widgets: ["QuizSkred"],
    afterHeading: "Test deg selv",
    require: "Hva er kvikkleire?",
  },
  {
    widgets: ["MalmForklaring"],
    beforeHeading: "Hvordan dannes malm?",
    require: "Hva er en geologisk ressurs?",
  },
  {
    widgets: ["RsKart"],
    afterParagraph: "I Fensfeltet i Telemark ligger",
    require: "Hva er en geologisk ressurs?",
  },
  {
    widgets: ["QuizGeologiskeRessurser"],
    afterHeading: "Test deg selv",
    require: "Hva er en geologisk ressurs?",
  },
  {
    widgets: ["FeltarbeidForklaring"],
    beforeHeading: "Hva kan observasjonene svare på?",
    require: "Hva er geofaglig feltarbeid?",
  },
  {
    widgets: ["QuizFeltarbeid"],
    afterHeading: "Test deg selv",
    require: "Hva er geofaglig feltarbeid?",
  },
  {
    widgets: ["FirnForklaring"],
    beforeHeading: "Næringsområde og tæringsområde",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
  {
    widgets: ["IbLengdesnitt"],
    beforeHeading: "Hvordan beveger isen seg?",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
  {
    widgets: ["IbUdal"],
    beforeHeading: "Fjord",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
  {
    widgets: ["IbBotn"],
    beforeImage: "/images/isbre-romsdalseggen.jpg",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
  {
    widgets: ["IbAvsetning"],
    beforeHeading: "Erosjonsformer og avsetningsformer side om side",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
  {
    widgets: ["IbFrost"],
    beforeHeading: "Ur",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
  {
    widgets: ["IsostasiForklaring"],
    afterHeading: "Isostasi: landet som hever seg etter isen",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
  {
    widgets: ["IbIsostasi"],
    beforeHeading: "Marin grense",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
  {
    // Geologisk tid: etter avsnittet om grensene i tidsskalaen, før tabellen over hendelser i Norge.
    widgets: ["GeotidTidslinje"],
    afterParagraph: /Grensene er justert etter hvert som dateringene er blitt bedre\./,
    require: "Ellen Gleditsch",
  },
  {
    widgets: ["Ledefossiler"],
    beforeHeading: "Diskordans",
    require: "Ellen Gleditsch",
  },
  {
    widgets: ["Vinkeldiskordans"],
    beforeHeading: "Slik leser du et snitt",
    require: "Ellen Gleditsch",
  },
  {
    widgets: ["Halveringstid"],
    beforeHeading: "Metoder for bergarter",
    require: "Ellen Gleditsch",
  },
  {
    widgets: ["QuizIsbre"],
    afterHeading: "Test deg selv",
    require: "Nigardsbreen, en arm av Jostedalsbreen",
  },
];

/** Geo med Maria. Same anchors as the fences in the chapter seeds. */
const YOUTUBE_INJECT_RULES: InjectRule[] = GEO_MARIA_VIDEOS.flatMap((video) =>
  video.placements.map((placement): InjectRule => {
    const base = { widgets: [video.widgetId], require: placement.require };
    if ("atStart" in placement) return { ...base, atStart: true };
    if ("beforeHeading" in placement) return { ...base, beforeHeading: placement.beforeHeading };
    return { ...base, afterParagraph: placement.afterParagraph };
  }),
);

const INJECT_RULES: InjectRule[] = [
  ...PLATE_INJECT_RULES,
  ...CHAPTER_INJECT_RULES,
  ...YOUTUBE_INJECT_RULES,
];

export const POSTER_WIDGET_IDS: string[] = PLATE_INJECT_RULES.flatMap((rule) => rule.widgets);
export const CHAPTER_SCAN_WIDGET_IDS: string[] = CHAPTER_INJECT_RULES.flatMap(
  (rule) => rule.widgets,
);

const WIDGET_FENCE = /```widget[ \t]*\r?\n([A-Za-z][A-Za-z0-9_-]*)[ \t]*\r?\n```/g;

/** Lukket dybdeforklaring. Åpner på ```dybdeforklaring, med valgfri tittel på samme linje. */
const DYBDE_FENCE =
  /```dybdeforklaring(?:[ \t]+([^\n]*?))?[ \t]*\r?\n([\s\S]*?)\r?\n```/g;

/** Åpen dybdeforklaring uten avsluttende gjerde. Innholdet skal vises som vanlig tekst. */
const DYBDE_OPEN = /```dybdeforklaring(?:[ \t]+([^\n]*?))?[ \t]*\r?\n?([\s\S]*)$/;

export function listedWidgetIds(markdown: string): Set<string> {
  const ids = new Set<string>();
  const re = new RegExp(WIDGET_FENCE.source, "g");
  let match: RegExpExecArray | null;
  while ((match = re.exec(markdown))) {
    ids.add(match[1] ?? "");
  }
  ids.delete("");
  return ids;
}

function dybdeTittelOgTekst(info: string | undefined, body: string): { tittel: string; value: string } {
  const fromFence = (info ?? "").trim();
  const trimmed = body.replace(/^\uFEFF/, "");
  if (fromFence) return { tittel: fromFence, value: trimmed.replace(/^\n+/, "").replace(/\n+$/, "") };
  const split = trimmed.split(/\r?\n/);
  const first = (split[0] ?? "").trim();
  if (first && split.length > 1) {
    return { tittel: first, value: split.slice(1).join("\n").replace(/^\n+/, "").replace(/\n+$/, "") };
  }
  return { tittel: "", value: trimmed.trim() };
}

function utenApneDybdegjerder(markdown: string): string {
  return markdown.replace(DYBDE_OPEN, (_all, info: string | undefined, body: string) => {
    const { tittel, value } = dybdeTittelOgTekst(info, body ?? "");
    return [tittel, value].filter(Boolean).join("\n\n");
  });
}

export function parsePosterMarkdown(markdown: string): PosterPart[] {
  const parts: PosterPart[] = [];
  type Hit = { index: number; length: number; part: PosterPart };
  const hits: Hit[] = [];

  const widgetRe = new RegExp(WIDGET_FENCE.source, "g");
  let match: RegExpExecArray | null;
  while ((match = widgetRe.exec(markdown))) {
    hits.push({
      index: match.index,
      length: match[0].length,
      part: { type: "widget", id: match[1] ?? "" },
    });
  }

  const dybdeRe = new RegExp(DYBDE_FENCE.source, "g");
  while ((match = dybdeRe.exec(markdown))) {
    const { tittel, value } = dybdeTittelOgTekst(match[1], match[2] ?? "");
    hits.push({
      index: match.index,
      length: match[0].length,
      part: { type: "dybde", tittel, value },
    });
  }

  hits.sort((a, b) => a.index - b.index);

  let last = 0;
  for (const hit of hits) {
    if (hit.index < last) continue;
    const before = utenApneDybdegjerder(markdown.slice(last, hit.index));
    if (before.trim()) parts.push({ type: "markdown", value: before });
    parts.push(hit.part);
    last = hit.index + hit.length;
  }
  const rest = utenApneDybdegjerder(markdown.slice(last));
  if (rest.trim()) parts.push({ type: "markdown", value: rest });
  if (parts.length === 0) parts.push({ type: "markdown", value: markdown });
  return parts;
}

/** Puts the 3D layer figure in Jordens indre when a saved post predates the file. */
export function injectEarthLayersPhoto(markdown: string): string {
  if (markdown.includes(EARTH_LAYERS_PHOTO_SRC)) return markdown;
  return insertBefore(markdown, EARTH_LAYERS_SECTION_HEADING, `\n\n${EARTH_LAYERS_PHOTO_MD}\n\n`);
}

export function injectPosterWidgets(markdown: string): string {
  const present = listedWidgetIds(markdown);
  let out = injectEarthLayersPhoto(markdown);
  for (const rule of INJECT_RULES) {
    if (rule.require && !markdown.includes(rule.require)) continue;
    const missing = rule.widgets.filter((id) => !present.has(id));
    if (missing.length === 0) continue;
    const insertion = fences(missing);
    const next = applyRule(out, rule, insertion);
    if (next === out) continue;
    for (const id of missing) present.add(id);
    out = next;
  }
  return stripCatalogImageCaptions(out);
}

export function stripCatalogImageCaptions(markdown: string): string {
  let out = markdown;
  for (const src of POSTER_PHOTO_SRCS) {
    const re = new RegExp(
      `(!\\[[^\\]]*\\]\\(${escapeRegExp(src)}\\))(?:\\s*\\n+(?:-{3,}|\\*{3,}|_{3,}))*\\s*\\n+\\*[^\\n*]+\\*\\s*`,
      "g",
    );
    out = out.replace(re, "$1\n\n");
  }
  return out;
}

function fences(ids: string[]): string {
  return `\n\n${ids.map((id) => `\`\`\`widget\n${id}\n\`\`\``).join("\n\n")}\n\n`;
}

function applyRule(markdown: string, rule: InjectRule, insertion: string): string {
  if ("atStart" in rule) {
    return `${insertion.replace(/^\n+/, "")}${markdown}`;
  }
  if ("beforeHeading" in rule) {
    return insertBefore(markdown, headingPattern(rule.beforeHeading), insertion);
  }
  if ("afterHeading" in rule) {
    return insertAfter(markdown, headingPattern(rule.afterHeading), insertion);
  }
  if ("beforeImage" in rule) {
    return insertBefore(markdown, imagePattern(rule.beforeImage), insertion);
  }
  if ("afterParagraph" in rule) {
    return insertAfterParagraph(markdown, rule.afterParagraph, insertion);
  }
  return insertBefore(markdown, linePattern(rule.beforeLine), insertion);
}

function insertAfterParagraph(markdown: string, needle: string | RegExp, insertion: string): string {
  const pattern =
    typeof needle === "string"
      ? new RegExp(escapeRegExp(needle))
      : new RegExp(needle.source, needle.flags.replace("g", ""));
  const match = pattern.exec(markdown);
  if (!match) return markdown;
  const from = match.index + match[0].length;
  const blank = /\r?\n[ \t]*\r?\n/.exec(markdown.slice(from));
  const end = blank ? from + blank.index : markdown.length;
  return markdown.slice(0, end) + insertion + markdown.slice(end);
}

function headingPattern(needle: string): RegExp {
  return new RegExp(`^#{2,6}[^\\n]*${escapeRegExp(needle)}[^\\n]*$`, "m");
}

function linePattern(needle: string): RegExp {
  return new RegExp(`^[^\\n]*${escapeRegExp(needle)}[^\\n]*$`, "m");
}

function imagePattern(src: string): RegExp {
  return new RegExp(`!\\[[^\\]]*\\]\\(${escapeRegExp(src)}\\)`);
}

function insertBefore(markdown: string, pattern: RegExp, insertion: string): string {
  const match = pattern.exec(markdown);
  if (!match) return markdown;
  return markdown.slice(0, match.index) + insertion + markdown.slice(match.index);
}

function insertAfter(markdown: string, pattern: RegExp, insertion: string): string {
  const match = pattern.exec(markdown);
  if (!match) return markdown;
  const end = match.index + match[0].length;
  return markdown.slice(0, end) + insertion + markdown.slice(end);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function stripChapterEditorNotice(markdown: string): string {
  return markdown.replace(
    /^>\s*Interaktive modeller, quizer og 3D-diagrammer ligger i kapittelet[^\r\n]*\r?\n+/i,
    "",
  );
}
