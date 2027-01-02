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
    const referanse = [...(rot?.querySelectorAll("svg") || [])].find((s) => (s.getAttribute("aria-label") || "").startsWith("Referanse"))?.textContent || "";
    const valgt = [...(rot?.querySelectorAll("svg") || [])].find((s) => (s.getAttribute("aria-label") || "").startsWith("Valgt breddegrad"))?.textContent || "";
    const kortTekst = [...(rot?.querySelectorAll("p") || [])].map((p) => p.textContent || "").join(" | ");
    const knapp = [...(rot?.querySelectorAll("button") || [])].find((b) => /animasjon/i.test(b.textContent || ""));
    const maned = rot?.querySelector(".font-mono")?.textContent || "";
    return { status, kort, globus, referanse, valgt, kortTekst, knapp: knapp?.textContent || "", maned };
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
  krev(tilstand.referanse.includes(dekl), `${navn} referanse ${tilstand.referanse}`);
  krev(!tilstand.referanse.includes("23,5") && !tilstand.referanse.includes("0,1") && !tilstand.referanse.includes("0,2"), `${navn} referanse viser råverdi ${tilstand.referanse}`);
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

for (const [knapp, maned, dekl] of [
  ["Januar", "Januar", ""],
  ["Mars", "Mars", "0°"],
  ["Juni", "Juni", "23,4° N"],
  ["Desember", "Desember", "23,4° S"],
]) {
  await page.locator("#solinnstraling-itcz").getByRole("button", { name: knapp, exact: true }).click();
  await page.locator("#solinnstraling-itcz").getByRole("button", { name: "▶ Start animasjon" }).click();
  await page.waitForTimeout(450);
  await page.locator("#solinnstraling-itcz").getByRole("button", { name: "⏸ Pause animasjon" }).click();
  tilstand = await les(page);
  krev(tilstand.knapp.includes("Start"), `pause fra ${maned} skal stoppe`);
  if (tilstand.maned === maned && dekl) {
    krev(tilstand.status.includes(dekl) && tilstand.referanse.includes(dekl), `pause på ${maned}: ${tilstand.status} / ${tilstand.referanse}`);
  }
  if (tilstand.maned === "Januar") {
    krev(tilstand.status.startsWith("Januar, nordlig vinter"), `januarstatus ${tilstand.status}`);
    krev(tilstand.status.includes("21,3° S") && tilstand.status.includes("8,7°") && tilstand.status.includes("6,6"), `januarverdier ${tilstand.status}`);
    krev(tilstand.kort.includes("21,3° S"), `januarkort ${tilstand.kort}`);
    krev(tilstand.referanse.includes("21,3° S") && tilstand.referanse.includes("Innstråling per flate 1,00"), `januarreferanse ${tilstand.referanse}`);
    krev(tilstand.valgt.includes("Solhøyde 8,7°") && tilstand.valgt.includes("Relativt areal 6,6") && tilstand.valgt.includes("Innstråling per flate 0,15"), `januarpanel ${tilstand.valgt}`);
  }
}

await page.locator("#solinnstraling-itcz").getByRole("button", { name: "Mars", exact: true }).click();
await page.locator('#solinnstraling-itcz input[aria-label="Breddegrad"]').fill("90");
tilstand = await les(page);
krev(tilstand.status.includes("står solen i horisonten ved middag"), `mars 90 status ${tilstand.status}`);
krev(tilstand.kortTekst.includes("Solen i horisonten ved valgt bredde"), `mars 90 solhøydekort ${tilstand.kortTekst}`);
krev(tilstand.kortTekst.includes("Strålebunten blir svært bred"), `mars 90 arealkort ${tilstand.kortTekst}`);
krev(tilstand.valgt.includes("Solen står i horisonten") && tilstand.valgt.includes("Solhøyde om lag 0°"), `mars 90 panel ${tilstand.valgt}`);
krev(!tilstand.status.includes("Polarnatt") && !tilstand.kortTekst.includes("Polarnatt ved valgt bredde"), "mars 90 skal ikke kalles polarnatt");

await page.locator("#solinnstraling-itcz").getByRole("button", { name: "Innstråling etter breddegrad" }).click();
tilstand = await les(page);
krev(tilstand.kortTekst.includes("Om lag 0 W/m², overgang mellom polardag og polarnatt"), `mars polkort ${tilstand.kortTekst}`);

await page.locator("#solinnstraling-itcz").getByRole("button", { name: "Solinnstråling og areal" }).click();
await page.locator("#solinnstraling-itcz").getByRole("button", { name: "3 Septemberjevndøgn" }).click();
await page.locator('#solinnstraling-itcz input[aria-label="Breddegrad"]').fill("90");
tilstand = await les(page);
krev(tilstand.status.includes("Septemberjevndøgn") && tilstand.status.includes("står solen i horisonten ved middag"), `september 90 status ${tilstand.status}`);
krev(tilstand.referanse.includes("0°") && tilstand.referanse.includes("Innstråling per flate 1,00"), `september referanse ${tilstand.referanse}`);
krev(tilstand.valgt.includes("Solen står i horisonten") && tilstand.valgt.includes("Innstråling per flate om lag 0"), `september 90 panel ${tilstand.valgt}`);
krev(tilstand.kortTekst.includes("Solen i horisonten ved valgt bredde"), `september 90 solhøydekort ${tilstand.kortTekst}`);
krev(tilstand.kortTekst.includes("Strålebunten blir svært bred"), `september 90 arealkort ${tilstand.kortTekst}`);

await page.locator("#solinnstraling-itcz").getByRole("button", { name: "Innstråling etter breddegrad" }).click();
tilstand = await les(page);
krev(tilstand.kortTekst.includes("Om lag 0 W/m², overgang mellom polardag og polarnatt"), `september polkort ${tilstand.kortTekst}`);
krev(!tilstand.kortTekst.includes("Polarnatt"), `september skal ikke si polarnatt ${tilstand.kortTekst}`);

await browser.close();

if (feil.length) {
  console.log(`feil ${feil.length}`);
  for (const tekst of feil) console.log(tekst);
  process.exitCode = 1;
} else {
  console.log("tilstandstest ok");
}
