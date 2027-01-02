/**
 * Tilstandstest for figur 3.1.
 * Sjekker at steg og hurtigknapper gir riktig deklinasjon, også etter start og pause,
 * og at et klikk under animasjon stopper den. Status, kort og aria-label skal stemme med tallene.
 */
import { chromium } from "playwright";

const BASE = process.env.SOLINN_URL || "http://127.0.0.1:8080";
const feil = [];

function krev(ok, tekst) {
  if (!ok) feil.push(tekst);
}

async function les(page) {
  return page.evaluate(() => {
    const rot = document.getElementById("solinnstraling-itcz");
    const status = rot?.querySelector("[aria-live]")?.textContent || "";
    const kort = [...(rot?.querySelectorAll("p") || [])].map((p) => p.textContent || "").find((t) => t.startsWith("Solen står i senit")) || "";
    const globus = rot?.querySelector("svg[aria-label^='Jordkloden']")?.getAttribute("aria-label") || "";
    const knapp = [...(rot?.querySelectorAll("button") || [])].find((b) => /animasjon/i.test(b.textContent || ""));
    const maned = rot?.querySelector(".font-mono")?.textContent || "";
    return { status, kort, globus, knapp: knapp?.textContent || "", maned };
  });
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1800 } });
await page.goto(`${BASE}/tema/vindsystemet`, { waitUntil: "networkidle" });
await page.locator("#solinnstraling-itcz svg").first().waitFor();

let tilstand = await les(page);
krev(tilstand.knapp.includes("Start"), `start skal være i ro, knapp ${tilstand.knapp}`);
krev(tilstand.maned === "Mars", `startmåned ${tilstand.maned}`);
krev(tilstand.status.includes("Marsjevndøgn") && tilstand.status.includes("0°"), `startstatus ${tilstand.status}`);
krev(tilstand.kort.includes("0°"), `startkort ${tilstand.kort}`);
krev(!tilstand.status.includes("23,5") && !tilstand.kort.includes("23,5"), "23,5 skal ikke vises");

const steg = [
  ["1 Marsjevndøgn", "0°", "Mars"],
  ["2 Nordlig sommer", "23,4° N", "Juni"],
  ["3 Septemberjevndøgn", "0°", "September"],
  ["4 Nordlig vinter", "23,4° S", "Desember"],
];
for (const [navn, dekl, maned] of steg) {
  await page.locator("#solinnstraling-itcz").getByRole("button", { name: navn }).click();
  tilstand = await les(page);
  krev(tilstand.knapp.includes("Start"), `${navn} skal stoppe animasjonen`);
  krev(tilstand.maned === maned, `${navn} ga måned ${tilstand.maned}`);
  krev(tilstand.status.includes(dekl), `${navn} status ${tilstand.status}`);
  krev(tilstand.kort.includes(dekl), `${navn} kort ${tilstand.kort}`);
  krev(tilstand.globus.includes(dekl), `${navn} aria ${tilstand.globus}`);
}

for (const [navn, dekl] of [
  ["Mars", "0°"],
  ["Juni", "23,4° N"],
  ["Desember", "23,4° S"],
]) {
  await page.locator("#solinnstraling-itcz").getByRole("button", { name: navn, exact: true }).click();
  tilstand = await les(page);
  krev(tilstand.status.includes(dekl) && tilstand.kort.includes(dekl), `hurtigvalg ${navn}: ${tilstand.status} / ${tilstand.kort}`);
}

await page.locator("#solinnstraling-itcz").getByRole("button", { name: "▶ Start animasjon" }).click();
await page.waitForTimeout(1600);
tilstand = await les(page);
krev(tilstand.knapp.includes("Pause"), "animasjonen skal gå etter start");
krev(!/Marsjevndøgn|Nordlig sommer|Septemberjevndøgn|Nordlig vinter/.test(tilstand.status), `status under animasjon skal vise måned, ikke steg: ${tilstand.status}`);
await page.locator("#solinnstraling-itcz").getByRole("button", { name: "⏸ Pause animasjon" }).click();
tilstand = await les(page);
krev(tilstand.knapp.includes("Start"), "pause skal stoppe animasjonen");
const festet = tilstand.maned;
await page.waitForTimeout(400);
tilstand = await les(page);
krev(tilstand.maned === festet, `pause skal feste måneden, ${festet} ble ${tilstand.maned}`);

await page.locator("#solinnstraling-itcz").getByRole("button", { name: "▶ Start animasjon" }).click();
await page.waitForTimeout(800);
await page.locator("#solinnstraling-itcz").getByRole("button", { name: "Mars", exact: true }).click();
await page.waitForTimeout(1500);
tilstand = await les(page);
krev(tilstand.knapp.includes("Start"), "klikk på Mars under animasjon skal stoppe den");
krev(tilstand.maned === "Mars", `etter Mars-klikk er måneden ${tilstand.maned}`);
krev(tilstand.status.includes("0°") && tilstand.kort.includes("0°"), `etter Mars-klikk ${tilstand.status} / ${tilstand.kort}`);

await page.locator("#solinnstraling-itcz").getByRole("button", { name: "2 Nordlig sommer" }).click();
await page.locator("#solinnstraling-itcz").getByRole("button", { name: "▶ Start animasjon" }).click();
await page.waitForTimeout(500);
await page.locator("#solinnstraling-itcz").getByRole("button", { name: "⏸ Pause animasjon" }).click();
tilstand = await les(page);
krev(tilstand.knapp.includes("Start"), "pause etter start fra juni skal stoppe");
if (tilstand.maned === "Juni") {
  krev(tilstand.status.includes("23,4° N") && !tilstand.status.includes("23,5"), `pause på juni ${tilstand.status}`);
}

await browser.close();

if (feil.length) {
  console.log(`feil ${feil.length}`);
  for (const tekst of feil) console.log(tekst);
  process.exitCode = 1;
} else {
  console.log("tilstandstest ok");
}
