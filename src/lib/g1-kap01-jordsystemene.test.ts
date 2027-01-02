import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { CO2_START, karbonForlop, likevekt, vulkanUtbrudd } from "./jordsystem-modell.ts";
import { figurSerie, gf1KapittelNr, lesFigurhenvisninger } from "./figur-nummer.ts";

const les = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const POST = les("./posts/jordsystemene.md");
const WIDGETS = les("../components/poster-widgets-js.tsx");
const RENDERER = les("../components/poster-widget-renderer.tsx");
const KAP = 1;
const ANTALL = 7;

/** Widget-id → figurnummer, lest fra registreringene i poster-widgets-js.tsx. */
function figurnumre(): Map<string, number> {
  const ut = new Map<string, number>();
  const blokker = WIDGETS.split(/\n {2}(?=Js\w+: )/).slice(1);
  for (const b of blokker) {
    const id = /^(Js\w+):/.exec(b)?.[1];
    const nr = /figur\.overskrift\((\d+),/.exec(b)?.[1];
    if (id && nr) ut.set(id, Number(nr));
  }
  return ut;
}

describe("jordsystemene-figurnummer", () => {
  const figur = figurSerie("jordsystemene");
  const numre = figurnumre();

  it("Jordsystemene er kapittel 1 i Geofag 1", () => {
    assert.equal(gf1KapittelNr("jordsystemene"), KAP);
    assert.equal(figur.henvisning(2), "figur 1.2");
    assert.match(WIDGETS, /figurSerie\("jordsystemene"\)/);
  });

  it("nummererer 7 figurer, hver én gang", () => {
    const alle = [...WIDGETS.matchAll(/figur\.overskrift\((\d+),/g)].map((m) => Number(m[1]));
    assert.deepEqual([...alle].sort((a, b) => a - b), Array.from({ length: ANTALL }, (_, i) => i + 1));
    assert.equal(numre.size, ANTALL);
  });

  it("figurene står i teksten i samme rekkefølge som numrene", () => {
    const iTekst = [...POST.matchAll(/```widget\n(\w+)\n```/g)].map((m) => m[1]!).filter((id) => numre.has(id));
    assert.equal(iTekst.length, ANTALL, "hver nummererte figur skal stå én gang i teksten");
    assert.deepEqual(iTekst.map((id) => numre.get(id)), Array.from({ length: ANTALL }, (_, i) => i + 1));
  });

  it("omtaler hver figur i samme seksjon før figuren, og ingen figurer som ikke finnes", () => {
    for (const h of lesFigurhenvisninger(POST)) {
      assert.equal(h.kapittel, KAP, `henvisning til feil kapittel: figur ${h.kapittel}.${h.nr}`);
      assert.ok(h.nr >= 1 && h.nr <= ANTALL, `henvisning til figur som ikke finnes: figur ${KAP}.${h.nr}`);
    }
    for (const [id, nr] of numre) {
      const pos = POST.indexOf("```widget\n" + id + "\n```");
      const re = new RegExp(`[Ff]igur ${KAP}\\.${nr}(?!\\d)`);
      const avsnittFor = POST.slice(POST.lastIndexOf("\n## ", pos), pos);
      assert.match(avsnittFor, re, `figur ${KAP}.${nr} skal omtales i samme seksjon, før figuren`);
    }
  });

  it("gamle widgeter er erstattet, og bilder har ikke nummer", () => {
    for (const id of ["SpheresDiagram","CarbonCycleDiagram","EarthSystemsModel"]) {
      assert.doesNotMatch(POST, new RegExp("```widget\\n" + id + "\\n```"), id);
    }
    for (const id of ["FjordFoto"]) {
      assert.doesNotMatch(WIDGETS, new RegExp(id));
    }
    assert.match(RENDERER, /\.\.\.POSTER_WIDGETS_JS,/);
  });
});

describe("jordsystemene-trinnfigurer", () => {
  for (const navn of ["js-losmasser","js-isbre","js-vulkan","js-tidsskala"]) {
    it(`${navn}: faser, status og bilder passer sammen`, () => {
      const src = les(`../components/diagrams/${navn}-figur.tsx`);
      const faser = JSON.parse(/faser: (\[[^\]]*\])/.exec(src)![1]!) as string[];
      const status = [...src.matchAll(/^ {4}"(\d+)\. /gm)].map((m) => Number(m[1]));
      assert.deepEqual(status, faser.map((_, i) => i + 1), "status skal være nummerert 1, 2, 3 …");
      const bilder = /bilder: \[([\s\S]*?)\n {2}\],/.exec(src)![1]!.match(/\{[^}]*\}/g)!;
      assert.equal(bilder.length, faser.length + 1, "bilder skal ha ett trinn mer enn faser");
      const etik = /const etiketter: Lab\[\]\[\] = \[([\s\S]*?)\n\];/.exec(src)?.[1];
      if (etik) assert.equal((etik.match(/^ {2}\[/gm) ?? []).length, faser.length, "én etikettliste per fase");
      assert.doesNotMatch(src, /!["'`]|\w!\s/, "ingen utropstegn");
      assert.doesNotMatch(src, / & /, "og, ikke &");
      assert.match(src, /badge:/, "etiketter skal ha markører på smal skjerm");
    });
  }
});

describe("jordsystemene-tekst og kilder", () => {
  it("ingen utropstegn eller &-tegn i brødteksten", () => {
    const tekst = POST.replace(/!\[[^\]]*\]\([^)]*\)/g, "");
    assert.doesNotMatch(tekst, /!/);
    assert.doesNotMatch(tekst.replace(/\|.*\|/g, ""), / & /);
    assert.doesNotMatch(tekst, /\bfrem\b|\bet al\./);
  });

  it("nye begreper og reseed-flagg er på plass", () => {
    for (const b of ["Solenergi og indre varme","Morene","Marin grense","Sulfataerosoler"]) {
      assert.match(POST, new RegExp(`\\*\\*${b}:\\*\\*`), b);
    }
    assert.match(les("./copy-reseeds-b.ts"), /flag: "g1-jordsystemene-trinnfigurer-kap1-2026-12-08", slug: "jordsystemene"/);
  });

  it("nye kilder står i kildelista og er sitert i teksten", () => {
    const kilder = les("./kilder.ts");
    const start = kilder.indexOf("  jordsystemene: [");
    assert.ok(start >= 0);
    const bolk = kilder.slice(start, kilder.indexOf("\n  ],", start));
    const par: [string, string][] = [["https://snl.no/jordsmonn","SNL, 2024"],["https://doi.org/10.1038/ngeo1205","The KamLAND Collaboration, 2011"],["https://snl.no/vannets_kretsl%C3%B8p_i_naturen","Vestgarden, 2026"],["https://snl.no/Den_kaledonske_fjellkjeden","Bryhni og Fossen, 2025"],["https://www.geologi.no/images/Landet_blir_til/PDF_kapitler/LBT_kapittel_16_web.pdf","Vorren mfl., 2013"],["https://snl.no/grunnvann","Tollan, 2026"]];
    for (const [url, sitat] of par) {
      assert.ok(bolk.includes(`href: "${url}"`), url);
      assert.ok(POST.includes(sitat) || WIDGETS.includes(sitat), sitat);
    }
  });
});

describe("jordsystemene-rettelser", () => {
  it("har reseed-flagg, og markøren finnes ikke i ny tekst", () => {
    assert.match(les("./copy-reseeds-b.ts"), /flag: "g1-jordsystemene-fagrettelser-2027-01-02", slug: "jordsystemene"/);
    assert.doesNotMatch(POST, /I geofag 1 er geosfæren og hydrosfæren mottakerne\./);
  });

  it("hver NGU-bokstav i teksten finnes i kildelista", () => {
    const kilder = les("./kilder.ts");
    const start = kilder.indexOf("  jordsystemene: [");
    const bolk = kilder.slice(start, kilder.indexOf("\n  ],", start));
    for (const [, b] of POST.matchAll(/NGU, u\.å\.-(\w)/g)) assert.ok(bolk.includes(`[NGU]. (u.å.-${b})`), b);
  });
});

describe("jordsystem-modell", () => {
  it("fjerner et plutselig utslipp over noen hundre tusen år", () => {
    const f = karbonForlop({ vulkan: 1, berg: 1, puls: true });
    assert.equal(f[0]!.co2, 2 * CO2_START);
    assert.ok(f[10]!.co2 > 1.5 * CO2_START, "mye er igjen etter 100 000 år");
    assert.ok(f[100]!.co2 < 1.05 * CO2_START);
    assert.equal(f[100]!.uten, 2 * CO2_START);
  });

  it("finner ny balanse når utslipp eller blottlagt berg endres", () => {
    for (const innst of [{ vulkan: 1.2, berg: 1, puls: false }, { vulkan: 1, berg: 1.2, puls: false }]) {
      const slutt = karbonForlop(innst).at(-1)!;
      assert.ok(Math.abs(slutt.co2 - likevekt(innst)) < 5);
      assert.equal(slutt.temp > 0, innst.vulkan > innst.berg);
    }
  });

  it("gir realistisk avkjøling for Pinatubo og Tambora", () => {
    assert.ok(Math.abs(vulkanUtbrudd(20, 32, "tropene").kjoling + 0.5) < 0.01);
    const tambora = -vulkanUtbrudd(55, 40, "tropene").kjoling;
    assert.ok(tambora > 0.5 && tambora <= 0.8);
    for (const m of [1, 20, 60]) {
      assert.ok(vulkanUtbrudd(m, 30, "tropene").kjoling < vulkanUtbrudd(m, 8, "tropene").kjoling);
    }
  });
});
