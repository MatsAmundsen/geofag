import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseLosning } from "./losning-md.ts";

const SETT = ["v2026", "h2026", "h2025", "v2025", "h2024", "v2024", "h2023", "eksempel"];
const les = (slug: string) =>
  readFileSync(new URL(`./losning/${slug}.md`, import.meta.url), "utf8");

test("hver linje i løsningsforslaget havner i nøyaktig én del, og ingenting endres", () => {
  for (const slug of SETT) {
    const md = les(slug);
    const doc = parseLosning(md);
    assert.equal(doc.lines.map((l) => l.text).join("\n"), md.replace(/\r\n/g, "\n"), slug);
  }
});

test("oppgavene står i stigende rekkefølge uten hull", () => {
  for (const slug of SETT) {
    const { order } = parseLosning(les(slug));
    assert.deepEqual(order, order.map((_, i) => i + 1), slug);
  }
});

test("blokkene per oppgave inneholder bare tekst fra originalen", () => {
  for (const slug of SETT) {
    const md = les(slug);
    const doc = parseLosning(md);
    for (const n of doc.order) {
      for (const line of doc.perTask[n].split("\n")) {
        if (!line.trim()) continue;
        assert.ok(md.includes(line.trim()), `${slug} ${n}: ${line.slice(0, 60)}`);
      }
    }
  }
});

test("deloppgaver under overskrift og nummererte svar havner hos riktig oppgave", () => {
  const v2025 = parseLosning(les("v2025"));
  assert.match(v2025.perTask[21], /^## Oppgave 21a/m);
  assert.match(v2025.perTask[21], /^## Oppgave 21b/m);
  assert.match(v2025.perTask[21], /^1\. \*\*Sann\./m);
  assert.equal(v2025.perTask[1].startsWith("**Vestkysten"), true);
  const v2024 = parseLosning(les("v2024"));
  assert.match(v2024.perTask[21], /^Situasjonen ifølge analysekartene/);
  assert.match(v2024.perTask[12], /^- Orkaner er lavtrykk\./m);
  const h2026 = parseLosning(les("h2026"));
  assert.equal(h2026.order.length, 24);
});
