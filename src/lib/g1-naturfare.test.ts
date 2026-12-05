import { it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const les = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

const FIGURER = [
  { widget: "G1SkjelvSpenning", komp: "G1SkjelvSpenningFigur", fil: "g1-skjelv-spenning-figur", md: "jordskjelv" },
  { widget: "G1SkjelvBolger", komp: "G1SkjelvBolgerFigur", fil: "g1-skjelv-bolger-figur", md: "jordskjelv" },
  { widget: "G1SkjelvEpisenter", komp: "G1SkjelvEpisenterFigur", fil: "g1-skjelv-episenter-figur", md: "jordskjelv" },
  { widget: "G1SkjelvIntensitet", komp: "G1SkjelvIntensitetFigur", fil: "g1-skjelv-intensitet-figur", md: "jordskjelv" },
  { widget: "G1SkjelvGrunn", komp: "G1SkjelvGrunnFigur", fil: "g1-skjelv-grunn-figur", md: "jordskjelv" },
  { widget: "G1SkjelvVarsling", komp: "G1SkjelvVarslingFigur", fil: "g1-skjelv-varsling-figur", md: "jordskjelv" },
  { widget: "G1VulkanFarer", komp: "G1VulkanFarerFigur", fil: "g1-vulkan-farer-figur", md: "vulkaner" },
  { widget: "G1VulkanVarsling", komp: "G1VulkanVarslingFigur", fil: "g1-vulkan-varsling-figur", md: "vulkaner" },
];

it("alle åtte trinnfigurer er registrert i rendereren og brukt i riktig kapittel", () => {
  const r = les("../components/poster-widget-renderer.tsx");
  for (const f of FIGURER) {
    assert.match(r, new RegExp(`import\\("@/components/diagrams/${f.fil}"\\)`), f.fil);
    assert.match(r, new RegExp(`\\b${f.widget}: \\(\\) => <${f.komp} heading="`), f.widget);
    assert.ok(les(`./posts/${f.md}.md`).includes("```widget\n" + f.widget + "\n```"), `${f.widget} i ${f.md}.md`);
  }
});

it("de gamle figurene er byttet ut i Geofag 1-kapitlene", () => {
  const j = les("./posts/jordskjelv.md");
  const v = les("./posts/vulkaner.md");
  for (const gammel of ["ElasticRebound", "Seismogram", "Bolgegenerering"]) assert.ok(!j.includes("```widget\n" + gammel + "\n"), gammel);
  for (const gammel of ["VolcanicHazards", "VolcanoMonitoring"]) assert.ok(!v.includes("```widget\n" + gammel + "\n"), gammel);
});

it("hver figur har like mange statustekster som faser og ett bilde mer enn faser", () => {
  for (const f of FIGURER) {
    const s = les(`../components/diagrams/${f.fil}.tsx`);
    const faser = JSON.parse(s.match(/faser: (\[[^\]]+\])/)![1]) as string[];
    const status = s.slice(s.indexOf("status: ["), s.indexOf("],", s.indexOf("status: [")));
    const antStatus = (status.match(/^\s+"\d\. /gm) ?? []).length;
    assert.equal(antStatus, faser.length, `${f.fil}: status`);
    const bilder = s.slice(s.indexOf("bilder: ["), s.indexOf("],", s.indexOf("bilder: [")));
    assert.equal((bilder.match(/\{ [a-zæøå]+: /g) ?? []).length, faser.length + 1, `${f.fil}: bilder`);
    assert.doesNotMatch(status, /!/, `${f.fil}: ingen utropstegn`);
  }
});

it("regneeksemplene i figurene henger sammen", () => {
  const ep = les("../components/diagrams/g1-skjelv-episenter-figur.tsx");
  for (const sp of [10, 17, 24]) assert.match(ep, new RegExp(`sp: ${sp}\\b`));
  const va = les("../components/diagrams/g1-skjelv-varsling-figur.tsx");
  assert.match(va, /29 s/);
  // 100 km med 3,5 km/s gir ca. 29 sekunder
  assert.equal(Math.round(100 / 3.5), 29);
});

it("vulkankapitlet forklarer askefall, gass og fargekodene med kilder", () => {
  const v = les("./posts/vulkaner.md");
  assert.match(v, /### 3\. Askefall/);
  assert.match(v, /### 4\. Vulkanske gasser/);
  assert.match(v, /### 5\. Vulkansk vinter/);
  assert.match(v, /### 1\. Pyroklastiske strømmer/);
  assert.match(v, /\| Oransje \|/);
  const k = les("./kilder.ts");
  for (const url of [
    "https://www.usgs.gov/programs/VHP/alert-level-system",
    "https://www.usgs.gov/programs/VHP/volcanic-gases-can-be-harmful-health-vegetation-and-infrastructure",
    "https://www.usgs.gov/programs/vhp/ashfall-most-widespread-and-frequent-volcanic-hazard",
  ])
    assert.ok(k.includes(url), url);
});

it("nye begreper og reseed-flagg er på plass", () => {
  const j = les("./posts/jordskjelv.md");
  for (const b of ["Love-bølge", "Rayleigh-bølge", "Triangulering", "Blindsone"]) assert.ok(j.includes(`**${b}:**`), b);
  const r = les("./copy-reseeds-b.ts");
  assert.match(r, /g1-jordskjelv-trinnfigurer-2026-12-05/);
  assert.match(r, /g1-vulkaner-trinnfigurer-2026-12-05/);
});
