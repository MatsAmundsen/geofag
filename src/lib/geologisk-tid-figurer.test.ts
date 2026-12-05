import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { figurSerie, lesFigurhenvisninger } from "./figur-nummer.ts";
import { COPY_RESEEDS_B } from "./copy-reseeds-b.ts";
import { SAMMENDRAG } from "./kapittel-mal.ts";

const les = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const POST = les("./posts/geologisk-tid.md");
const WIDGETS = les("../components/poster-widgets-gt.tsx");
const RENDERER = les("../components/poster-widget-renderer.tsx");
const KILDER = les("./kilder.ts");

/** Figurene i rekkefølge: widget-id, fil og løpenummer. */
const FIGURER = [
  { id: "GtTidsskala", fil: "gt-tidsskala-figur", nr: 1 },
  { id: "GtDogn", fil: "gt-dogn-figur", nr: 2 },
  { id: "GtKorrelasjon", fil: "gt-korrelasjon-figur", nr: 3 },
  { id: "GtDiskordans", fil: "gt-diskordans-figur", nr: 4 },
  { id: "GtRelativ", fil: "gt-relativ-figur", nr: 5 },
  { id: "GtHalvering", fil: "gt-halvering-figur", nr: 6 },
  { id: "GtKombinert", fil: "gt-kombinert-figur", nr: 7 },
];

describe("Geologisk tid: figurnummer", () => {
  const figur = figurSerie("geologisk-tid");

  it("er kapittel 7 i innholdsfortegnelsen", () => {
    assert.equal(figur.kapittel, 7);
    assert.match(WIDGETS, /figurSerie\("geologisk-tid"\)/);
  });

  it("nummererer figurene 7.1–7.7 i den rekkefølgen de står i teksten", () => {
    const iTekst = [...POST.matchAll(/```widget\n(Gt\w+)\n```/g)].map((m) => m[1]);
    assert.deepEqual(iTekst, FIGURER.map((f) => f.id));
    for (const f of FIGURER) {
      assert.match(WIDGETS, new RegExp(`${f.id}: \\(\\) => \\(\\s*<\\w+\\s+heading=\\{figur\\.overskrift\\(${f.nr},`), f.id);
    }
    assert.match(RENDERER, /\.\.\.POSTER_WIDGETS_GT/);
  });

  it("omtaler hver figur i teksten før eller rett ved figuren, og ingen figurer som ikke finnes", () => {
    const henv = lesFigurhenvisninger(POST);
    for (const h of henv) {
      assert.equal(h.kapittel, 7, `henvisning til feil kapittel: figur ${h.kapittel}.${h.nr}`);
      assert.ok(h.nr >= 1 && h.nr <= FIGURER.length, `figur 7.${h.nr} finnes ikke`);
    }
    for (const f of FIGURER) {
      const forste = POST.search(new RegExp(`[Ff]igur 7\\.${f.nr}\\b`));
      assert.ok(forste >= 0, `figur 7.${f.nr} er ikke omtalt i teksten`);
      assert.ok(forste < POST.indexOf("```widget\n" + f.id), `figur 7.${f.nr} omtales først etter figuren`);
    }
    assert.doesNotMatch(POST, /\(figur 1\)/);
  });
});

describe("Geologisk tid: trinnfigurene", () => {
  it("har like mange statustekster som faser og ett bilde mer enn faser, uten utropstegn", () => {
    for (const f of FIGURER) {
      const s = les(`../components/diagrams/${f.fil}.tsx`);
      const faser = JSON.parse(s.match(/faser: (\[[^\]]+\])/)![1]) as string[];
      const status = s.slice(s.indexOf("status: ["), s.indexOf("],", s.indexOf("status: [")));
      assert.equal((status.match(/^\s+"\d\. /gm) ?? []).length, faser.length, `${f.fil}: status`);
      const bilder = s.slice(s.indexOf("bilder: ["), s.indexOf("],", s.indexOf("bilder: [")));
      assert.equal((bilder.match(/\{ [a-zæøå]+: /g) ?? []).length, faser.length + 1, `${f.fil}: bilder`);
      assert.doesNotMatch(status, /!/, `${f.fil}: ingen utropstegn`);
      assert.match(s, new RegExp(`Figur 7\\.${f.nr} `), `${f.fil}: kommentaren har figurnummeret`);
    }
  });

  it("regneeksemplene stemmer", () => {
    // 2 halveringstider for C-14
    assert.equal(2 * 5730, 11460);
    assert.match(POST, /2 × 5730 år = 11 460 C-14-år/);
    // døgnet: 4567 millioner år = 86 400 sekunder
    const kl = (ma: number) => {
      const s = ((4567 - ma) / 4567) * 86400;
      return `${String(Math.floor(s / 3600)).padStart(2, "0")}.${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}`;
    };
    assert.equal(kl(538.8), "21.10");
    assert.equal(kl(66), "23.39");
    assert.equal(kl(4540), "00.08");
    assert.equal(Math.round(4567e6 / 86400 / 100) * 100, 52900);
    const dogn = les("../components/diagrams/gt-dogn-figur.tsx");
    for (const t of ["21.10", "23.39", "00.08", "05.36", "22.41"]) assert.ok(dogn.includes(t), t);
  });

  it("bruker ICS-grensene v2026/06", () => {
    const ts = les("../components/diagrams/gt-tidsskala-figur.tsx");
    for (const g of ["538.8", "486.85", "443.1", "419.62", "358.86", "298.9", "251.902", "201.4", "143.1", "66", "23.04", "2.58", "4031", "2500"]) {
      assert.ok(ts.includes(g), g);
    }
  });
});

describe("Geologisk tid: tekst, begreper, kilder og reseed", () => {
  it("har nye begreper og masseutryddelser", () => {
    for (const b of ["Masseutryddelse", "Lateral kontinuitet", "Bakt kant", "Faunasuksesjon", "Korrelasjon"]) assert.ok(POST.includes(`**${b}:**`), b);
    assert.match(POST, /### Masseutryddelser/);
    assert.match(POST, /### Korrelasjon mellom lagrekker/);
    assert.equal(SAMMENDRAG.GeologiskTid.length, 7);
  });

  it("følger husstilen", () => {
    assert.doesNotMatch(POST.replace(/!\[[^\]]*\]\([^)]*\)/g, ""), /!/);
    assert.doesNotMatch(POST, / & /);
    assert.doesNotMatch(POST, /\(Earle, 2019\)/);
    assert.doesNotMatch(POST, /\d %/);
  });

  it("har kildene i lista", () => {
    for (const k of ["Earle, S. (2019a)", "Earle, S. (2019b)", "Delsett, L. L., Nakrem, H., & Giæver, J. (2022"]) assert.ok(KILDER.includes(k), k);
  });

  it("har reseed-flagg for kapitlet", () => {
    const r = COPY_RESEEDS_B.find((x) => x.flag === "g1-geologisk-tid-trinnfigurer-kap7-2026-12-05");
    assert.ok(r);
    assert.equal(r.slug, "geologisk-tid");
    for (const m of r.stale) assert.ok(!POST.includes(m), `stale-markøren finnes fortsatt: ${m}`);
  });
});
