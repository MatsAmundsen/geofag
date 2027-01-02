/**
 * Kollisjonstest for tverrsnittet i figur 2.3.
 * Går gjennom fire scener, høyder 0–3000 m i steg på 100 m, ved 1440, 1280, 1024 og 390 px.
 * Krever at appen svarer på LUFTPAKKE_URL, ellers http://127.0.0.1:8080.
 */
import { chromium } from "playwright";

const BASE = process.env.LUFTPAKKE_URL || "http://127.0.0.1:8080";
const BREDDER = [1440, 1280, 1024, 390];
const SCENER = ["lav-fuktig", "lav-torr", "hoy-sommer", "hoy-vinter"];
const HOYDER = Array.from({ length: 31 }, (_, i) => i * 100);
const MINSTE_AVSTAND = 4;

function avstand(a, b) {
  const dx = Math.max(0, Math.max(a.left - b.right, b.left - a.right));
  const dy = Math.max(0, Math.max(a.top - b.bottom, b.top - a.bottom));
  const overlapX = a.left < b.right && b.left < a.right;
  const overlapY = a.top < b.bottom && b.top < a.bottom;
  if (overlapX && overlapY) return 0;
  if (overlapX) return dy;
  if (overlapY) return dx;
  return Math.hypot(dx, dy);
}

async function settScene(page, scene) {
  if (scene.startsWith("lav")) await page.getByRole("button", { name: "Lavtrykk" }).click();
  else {
    await page.getByRole("button", { name: "Høytrykk" }).click();
    await page.getByRole("button", { name: scene === "hoy-vinter" ? /Vinter/ : "Sommer" }).click();
  }
  await page.getByRole("button", { name: scene === "lav-torr" ? "Tørr luft" : "Fuktig luft" }).click();
  const pause = page.getByRole("button", { name: /Pause vind|Start vind/ });
  if ((await pause.count()) && (await pause.textContent())?.includes("Pause")) await pause.click();
}

async function maal(page) {
  return page.evaluate((minste) => {
    const snitt = [...document.querySelectorAll("svg")].find(
      (s) => (s.querySelector("title")?.textContent || "").includes("Tverrsnitt") && s.getBoundingClientRect().width > 0,
    );
    if (!snitt) return { feil: ["fant ikke tverrsnittet"] };
    const flate = snitt.getBoundingClientRect();
    const boks = (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };
    const synlig = (b) => b.width > 0.4 && b.height > 0.4;
    const figurer = [];
    for (const el of snitt.querySelectorAll("[data-rolle='pakke']")) {
      figurer.push({ rolle: "pakke", boks: boks(el), el });
    }
    for (const el of snitt.querySelectorAll("[data-rolle='sky'] circle, [data-rolle='sky'] ellipse, [data-rolle='sky'] path")) {
      figurer.push({ rolle: "sky", boks: boks(el), el });
    }
    for (const el of snitt.querySelectorAll("[data-rolle='pil'] path, [data-rolle='pil'] polygon")) {
      figurer.push({ rolle: "pil", boks: boks(el), el });
    }
    const figurerSynlige = figurer.filter((f) => synlig(f.boks));
    const tekster = [...snitt.querySelectorAll("text")]
      .map((el) => ({ tekst: (el.textContent || "").trim(), boks: boks(el), el }))
      .filter((t) => t.tekst && synlig(t.boks));

    const avstand = (a, b) => {
      const dx = Math.max(0, Math.max(a.left - b.right, b.left - a.right));
      const dy = Math.max(0, Math.max(a.top - b.bottom, b.top - a.bottom));
      const overlapX = a.left < b.right && b.left < a.right;
      const overlapY = a.top < b.bottom && b.top < a.bottom;
      if (overlapX && overlapY) return 0;
      if (overlapX) return dy;
      if (overlapY) return dx;
      return Math.hypot(dx, dy);
    };
    const feil = [];
    const innenfor = (navn, b) => {
      const slack = 0.6;
      if (b.left < flate.left - slack || b.top < flate.top - slack || b.right > flate.right + slack || b.bottom > flate.bottom + slack) {
        feil.push(`${navn} klippes av tegneflaten`);
      }
    };
    for (const f of figurerSynlige) innenfor(f.rolle, f.boks);
    for (const t of tekster) innenfor(`tekst «${t.tekst}»`, t.boks);

    for (const f of figurerSynlige) {
      for (const t of tekster) {
        if (f.el.contains(t.el)) continue;
        const pakke = t.el.closest("[data-rolle='pakke']");
        // Skyen tegnes bak luftpakken, så pakkens eget temperaturstall blir liggende oppå.
        if (pakke && f.rolle === "sky") continue;
        const d = avstand(f.boks, t.boks);
        if (d < minste) feil.push(`${f.rolle} mot «${t.tekst}» har ${d.toFixed(1)} px`);
      }
    }
    return { feil, figurer: figurerSynlige.length, tekster: tekster.length };
  }, MINSTE_AVSTAND);
}

const browser = await chromium.launch();
const funn = [];
let kombinasjoner = 0;

for (const bredde of BREDDER) {
  const page = await browser.newPage({ viewport: { width: bredde, height: bredde === 390 ? 2400 : 1600 } });
  await page.goto(`${BASE}/tema/hoytrykk-lavtrykk`, { waitUntil: "networkidle" });
  for (const scene of SCENER) {
    await settScene(page, scene);
    for (const hoyde of HOYDER) {
      await page.locator('input[aria-label="Høyde"]').fill(String(hoyde));
      await page.waitForTimeout(40);
      const res = await maal(page);
      kombinasjoner += 1;
      if (res.feil?.length) funn.push({ bredde, scene, hoyde, feil: res.feil });
    }
  }
  await page.close();
}

await browser.close();

const unike = new Map();
for (const f of funn) {
  for (const tekst of f.feil) {
    const nokkel = tekst.replace(/ har [\d.]+ px$/, "");
    if (!unike.has(nokkel)) unike.set(nokkel, []);
    unike.get(nokkel).push(`${f.scene} ${f.hoyde} m @ ${f.bredde}`);
  }
}

console.log(`kombinasjoner ${kombinasjoner}`);
console.log(`feilkombinasjoner ${funn.length}`);
if (funn.length === 0) {
  console.log("alle kombinasjoner er fri");
} else {
  for (const [nokkel, steder] of unike) {
    console.log(`${nokkel} (${steder.length}): ${steder.slice(0, 6).join(", ")}`);
  }
  process.exitCode = 1;
}
