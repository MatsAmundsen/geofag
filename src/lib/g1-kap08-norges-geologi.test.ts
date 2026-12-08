import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { figurSerie, gf1KapittelNr, lesFigurhenvisninger } from "./figur-nummer.ts";

const les = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");
const POST = les("./posts/norges-geologi.md");
const WIDGETS = les("../components/poster-widgets-ng.tsx");
const RENDERER = les("../components/poster-widget-renderer.tsx");
const KAP = 8;
const ANTALL = 9;

/** Widget-id → figurnummer, lest fra registreringene i poster-widgets-ng.tsx. */
function figurnumre(): Map<string, number> {
  const ut = new Map<string, number>();
  const blokker = WIDGETS.split(/\n {2}(?=Ng\w+: )/).slice(1);
  for (const b of blokker) {
    const id = /^(Ng\w+):/.exec(b)?.[1];
    const nr = /figur\.overskrift\(\s*(\d+),/.exec(b)?.[1];
    if (id && nr) ut.set(id, Number(nr));
  }
  return ut;
}

describe("norges-geologi-figurnummer", () => {
  const figur = figurSerie("norges-geologi");
  const numre = figurnumre();

  it("Norges geologiske historie er kapittel 8 i Geofag 1", () => {
    assert.equal(gf1KapittelNr("norges-geologi"), KAP);
    assert.equal(figur.henvisning(2), "figur 8.2");
    assert.match(WIDGETS, /figurSerie\("norges-geologi"\)/);
  });

  it("nummererer 9 figurer, hver én gang", () => {
    const alle = [...WIDGETS.matchAll(/figur\.overskrift\(\s*(\d+),/g)].map((m) => Number(m[1]));
    assert.deepEqual(
      [...alle].sort((a, b) => a - b),
      Array.from({ length: ANTALL }, (_, i) => i + 1),
    );
    assert.equal(numre.size, ANTALL);
  });

  it("figurene står i teksten i samme rekkefølge som numrene", () => {
    const iTekst = [...POST.matchAll(/```widget\n(\w+)\n```/g)]
      .map((m) => m[1]!)
      .filter((id) => numre.has(id));
    assert.equal(iTekst.length, ANTALL, "hver nummererte figur skal stå én gang i teksten");
    assert.deepEqual(
      iTekst.map((id) => numre.get(id)),
      Array.from({ length: ANTALL }, (_, i) => i + 1),
    );
  });

  it("omtaler hver figur i samme seksjon før figuren, og ingen figurer som ikke finnes", () => {
    for (const h of lesFigurhenvisninger(POST)) {
      assert.equal(h.kapittel, KAP, `henvisning til feil kapittel: figur ${h.kapittel}.${h.nr}`);
      assert.ok(
        h.nr >= 1 && h.nr <= ANTALL,
        `henvisning til figur som ikke finnes: figur ${KAP}.${h.nr}`,
      );
    }
    for (const [id, nr] of numre) {
      const pos = POST.indexOf("```widget\n" + id + "\n```");
      const re = new RegExp(`[Ff]igur ${KAP}\\.${nr}(?!\\d)`);
      const avsnittFor = POST.slice(POST.lastIndexOf("\n## ", pos), pos);
      assert.match(avsnittFor, re, `figur ${KAP}.${nr} skal omtales i samme seksjon, før figuren`);
    }
  });

  it("gamle widgeter er erstattet, og bilder har ikke nummer", () => {
    for (const id of [
      "OfiolittSnitt",
      "Kaledonidene",
      "OsloriftBergarter",
      "Norskehavet",
      "IsostasiSnittNorgesGeologi",
      "NorwayTectonics",
      "NorgesGeodynamikkKart",
    ]) {
      assert.doesNotMatch(POST, new RegExp("```widget\\n" + id + "\\n```"), id);
    }
    for (const id of ["YtMaria"]) {
      assert.doesNotMatch(WIDGETS, new RegExp(id));
    }
    assert.match(RENDERER, /\.\.\.POSTER_WIDGETS_NG,/);
  });
});

describe("norges-geologi-trinnfigurer", () => {
  for (const navn of ["ng-grunnfjell", "ng-lokal"]) {
    it(`${navn}: faser, status og bilder passer sammen`, () => {
      const src = les(`../components/diagrams/${navn}-figur.tsx`);
      const faser = JSON.parse(/faser: (\[[^\]]*\])/.exec(src)![1]!) as string[];
      const status = [...src.matchAll(/^ {4}"(\d+)\. /gm)].map((m) => Number(m[1]));
      assert.deepEqual(
        status,
        faser.map((_, i) => i + 1),
        "status skal være nummerert 1, 2, 3 …",
      );
      const bilder = /bilder: \[([\s\S]*?)\n {2}\],/.exec(src)![1]!.match(/\{[^}]*\}/g)!;
      assert.equal(bilder.length, faser.length + 1, "bilder skal ha ett trinn mer enn faser");
      const etik = /const etiketter: Lab\[\]\[\] = \[([\s\S]*?)\n\];/.exec(src)?.[1];
      if (etik)
        assert.equal(
          (etik.match(/^ {2}\[/gm) ?? []).length,
          faser.length,
          "én etikettliste per fase",
        );
      assert.doesNotMatch(src, /!["'`]|\w!\s/, "ingen utropstegn");
      assert.doesNotMatch(src, / & /, "og, ikke &");
      assert.match(src, /badge:/, "etiketter skal ha markører på smal skjerm");
    });
  }
});

describe("norges-geologi-tekst og kilder", () => {
  it("ingen utropstegn eller &-tegn i brødteksten", () => {
    const tekst = POST.replace(/!\[[^\]]*\]\([^)]*\)/g, "");
    assert.doesNotMatch(tekst, /!/);
    assert.doesNotMatch(tekst.replace(/\|.*\|/g, ""), / & /);
    assert.doesNotMatch(tekst, /\bfrem\b|\bet al\./);
  });

  it("nye begreper og reseed-flagg er på plass", () => {
    for (const b of [
      "Svekonorvegisk fjellkjededannelse",
      "Det subkambriske peneplanet",
      "Diskordans",
    ]) {
      assert.match(POST, new RegExp(`\\*\\*${b}:\\*\\*`), b);
    }
    assert.match(
      les("./copy-reseeds-b.ts"),
      /flag: "g1-norges-geologi-trinnfigurer-kap8-2026-12-08", slug: "norges-geologi"/,
    );
  });

  it("nye kilder står i kildelista og er sitert i teksten", () => {
    const kilder = les("./kilder.ts");
    const start = kilder.indexOf('  "norges-geologi": [');
    assert.ok(start >= 0);
    const bolk = kilder.slice(start, kilder.indexOf("\n  ],", start));
    const par: [string, string][] = [
      ["https://snl.no/peneplan", "(Bryhni, 2026b)"],
      ["https://snl.no/marin_grense", "(Bryhni, 2026a)"],
    ];
    for (const [url, sitat] of par) {
      assert.ok(bolk.includes(`href: "${url}"`), url);
      assert.ok(POST.includes(sitat) || WIDGETS.includes(sitat), sitat);
    }
  });
});
