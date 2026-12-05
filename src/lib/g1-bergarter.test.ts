import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { figurSerie, gf1KapittelNr, lesFigurhenvisninger } from "./figur-nummer.ts";

const les = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const POST = les("./posts/bergarter.md");
const WIDGETS = les("../components/poster-widgets-bg.tsx");
const RENDERER = les("../components/poster-widget-renderer.tsx");
const ANTALL = 13;

/** Widget-id → figurnummer, lest fra registreringene i poster-widgets-bg.tsx. */
function figurnumre(): Map<string, number> {
  const ut = new Map<string, number>();
  const blokker = WIDGETS.split(/\n {2}(?=Bg\w+: )/).slice(1);
  for (const b of blokker) {
    const id = /^(Bg\w+):/.exec(b)?.[1];
    const nr = /figur\.overskrift\((\d+),/.exec(b)?.[1];
    if (id && nr) ut.set(id, Number(nr));
  }
  return ut;
}

describe("bergarter-figurnummer", () => {
  const figur = figurSerie("bergarter");
  const numre = figurnumre();

  it("bergartene er kapittel 6 i Geofag 1", () => {
    assert.equal(gf1KapittelNr("bergarter"), 6);
    assert.equal(figur.kapittel, 6);
    assert.equal(figur.henvisning(12), "figur 6.12");
    assert.equal(figur.overskrift(12, "Bergartenes kretsløp"), "Figur 6.12 – Bergartenes kretsløp");
    assert.match(WIDGETS, /figurSerie\("bergarter"\)/);
  });

  it("nummererer 13 figurer, hver én gang", () => {
    const alle = [...WIDGETS.matchAll(/figur\.overskrift\((\d+),/g)].map((m) => Number(m[1]));
    assert.equal(alle.length, ANTALL);
    assert.deepEqual([...alle].sort((a, b) => a - b), Array.from({ length: ANTALL }, (_, i) => i + 1));
    assert.equal(numre.size, ANTALL);
  });

  it("figurene står i teksten i samme rekkefølge som numrene", () => {
    const iTekst = [...POST.matchAll(/```widget\n(\w+)\n```/g)].map((m) => m[1]!).filter((id) => numre.has(id));
    assert.equal(iTekst.length, ANTALL, "hver nummererte figur skal stå én gang i teksten");
    assert.deepEqual(iTekst.map((id) => numre.get(id)), Array.from({ length: ANTALL }, (_, i) => i + 1));
  });

  it("omtaler hver figur i brødteksten før figuren, og ingen figurer som ikke finnes", () => {
    const henv = lesFigurhenvisninger(POST);
    for (const h of henv) {
      assert.equal(h.kapittel, 6, `henvisning til feil kapittel: figur ${h.kapittel}.${h.nr}`);
      assert.ok(h.nr >= 1 && h.nr <= ANTALL, `henvisning til figur som ikke finnes: figur 6.${h.nr}`);
    }
    for (const [id, nr] of numre) {
      const pos = POST.indexOf("```widget\n" + id + "\n```");
      const forste = POST.search(new RegExp(`[Ff]igur 6\\.${nr}(?!\\d)`));
      assert.ok(forste >= 0, `figur 6.${nr} er ikke omtalt i teksten`);
      assert.ok(forste < pos, `figur 6.${nr} skal omtales før figuren står`);
      const avsnittFor = POST.slice(POST.lastIndexOf("\n## ", pos), pos);
      assert.match(avsnittFor, new RegExp(`[Ff]igur 6\\.${nr}(?!\\d)`), `figur 6.${nr} skal omtales i samme seksjon`);
    }
  });

  it("gamle widgeter er erstattet, og bilder har ikke nummer", () => {
    for (const id of ["RockCycle", "Metamorfose", "AvkjolingKorn", "Silikatgrupper", "Steinlab", "OsloriftBergarter", "DiagenesePore"]) {
      assert.doesNotMatch(POST, new RegExp("```widget\\n" + id + "\\n```"), id);
    }
    assert.match(POST, /```widget\nForvitringFoto\n```/);
    assert.doesNotMatch(WIDGETS, /ForvitringFoto/);
  });

  it("widgetene er registrert i rendereren", () => {
    assert.match(RENDERER, /\.\.\.POSTER_WIDGETS_BG,/);
    assert.match(RENDERER, /RockCycle: \(\) => <BergartssyklusFigurLat \/>/);
  });
});

describe("bergarter-trinnfigurer", () => {
  for (const navn of ["krystall", "sediment", "metamorfose", "kretslop", "plater"]) {
    it(`${navn}: faser, status, bilder og etiketter passer sammen`, () => {
      const src = les(`../components/diagrams/bg-${navn}-figur.tsx`);
      const faser = JSON.parse(/faser: (\[[^\]]*\])/.exec(src)![1]!) as string[];
      const status = [...src.matchAll(/^ {4}"(\d+)\. /gm)].map((m) => Number(m[1]));
      assert.deepEqual(status, faser.map((_, i) => i + 1), "status skal være nummerert 1, 2, 3 …");
      const bilder = /bilder: \[([\s\S]*?)\n {2}\],/.exec(src)![1]!.match(/\{[^}]*\}/g)!;
      assert.equal(bilder.length, faser.length + 1, "bilder skal ha ett trinn mer enn faser");
      const etik = /const etiketter: Lab\[\]\[\] = \[([\s\S]*?)\n\];/.exec(src)![1]!;
      assert.equal((etik.match(/^ {2}\[/gm) ?? []).length, faser.length, "én etikettliste per fase");
      assert.doesNotMatch(src, /!["'`]|\w!\s/, "ingen utropstegn");
      assert.match(src, /badge:/, "etiketter skal ha markører på smal skjerm");
    });
  }
});

describe("bergarter-tekst og kilder", () => {
  it("ingen utropstegn eller &-tegn i brødteksten", () => {
    const tekst = POST.replace(/!\[[^\]]*\]\([^)]*\)/g, "");
    assert.doesNotMatch(tekst, /!/);
    assert.doesNotMatch(tekst.replace(/\|.*\|/g, ""), / & /);
  });

  it("nye begreper, sammendrag og reseed-flagg er på plass", () => {
    for (const b of ["Klastisk sediment", "Sortering", "Konglomerat", "Metamorf facies", "Eklogitt", "Migmatitt"]) {
      assert.match(POST, new RegExp(`\\*\\*${b}:\\*\\*`), b);
    }
    assert.match(les("./kapittel-mal.ts"), /Eklogitt på Vestlandet/);
    assert.match(les("./copy-reseeds-b.ts"), /flag: "g1-bergarter-trinnfigurer-2026-12-05", slug: "bergarter"/);
  });

  it("nye kilder står i kildelista og er sitert i teksten", () => {
    const kilder = les("./kilder.ts");
    const bolk = kilder.slice(kilder.indexOf("  bergarter: ["));
    const par: [string, string][] = [
      ["https://snl.no/leire", "Spjeldnæs, 2024a"],
      ["https://snl.no/sand", "Spjeldnæs, 2024b"],
      ["https://snl.no/grus", "SNL, 2024b"],
      ["https://snl.no/gr%C3%B8nnskifer", "SNL, 2024c"],
      ["https://snl.no/indeksmineral", "SNL, 2024d"],
      ["https://snl.no/silt", "SNL, 2024e"],
      ["https://snl.no/regionalmetamorfose", "SNL, 2025e"],
      ["https://snl.no/sortering_-_geologi", "Øien, 2025b"],
      ["https://snl.no/litifisering", "Øien, 2025a"],
      ["https://snl.no/konglomerat_-_geologi", "Johansen og Henriksen, 2025"],
      ["https://snl.no/eklogitt", "Raade, Bryhni mfl., 2025"],
      ["https://snl.no/metamorfe_facies", "Raade og Fossen, 2024"],
      ["https://snl.no/migmatitt", "Fossen, 2025"],
    ];
    for (const [url, sitat] of par) {
      assert.ok(bolk.includes(`href: "${url}"`), url);
      assert.ok(POST.includes(sitat), sitat);
    }
    assert.doesNotMatch(POST, /Øien, 2025\)/);
  });
});
