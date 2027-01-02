/**
 * Kollisjonstest for figur 3.1, solinnstråling og ITCZ.
 * Går gjennom tre faner, alle tolv måneder og breddegrader 0–90° i steg på 15°,
 * ved 1440, 1280, 1024 og 390 px.
 * Krever at appen svarer på SOLINN_URL, ellers http://127.0.0.1:8080.
 *
 * Dekning:
 * - tekst mot tekst
 * - tekst mot solstråler, målt langs den faktiske streken og pilspissen
 * - tekst mot akser og stiplede linjer, målt langs streken
 * - tekst mot fyll, land, nattskygge, regnbånd og fargestolpe
 * - merker A, B og C mot ITCZ-linjen med minst 10 px luft
 * - merker mot tekst, stråler og andre merker
 * - klipping av figurer, tekst og merker mot tegneflaten
 * - minste viste skriftstørrelse
 *
 * Første måling venter på at skrifter og layout er ferdige, slik at
 * første kjøring ikke gir andre treff enn de neste.
 */
import { chromium } from "playwright";

const BASE = process.env.SOLINN_URL || "http://127.0.0.1:8080";
const BREDDER = [1440, 1280, 1024, 390];
const FANER = [
  { id: "areal", navn: "Solinnstråling og areal" },
  { id: "inn", navn: "Innstråling etter breddegrad" },
  { id: "itcz", navn: "ITCZ og monsun" },
];
const MANEDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const LATITUDER = [0, 15, 30, 45, 60, 75, 90];
const MINSTE_AVSTAND = 4;
const MINSTE_ITCZ = 10;

async function pause(page) {
  const knapp = page.locator("#solinnstraling-itcz").getByRole("button", { name: /Pause animasjon|Start animasjon/ });
  await knapp.waitFor();
  if ((await knapp.textContent())?.includes("Pause")) await knapp.click();
  await page.waitForFunction(() => {
    const knapp = [...document.querySelectorAll("#solinnstraling-itcz button")].find((el) => /animasjon/i.test(el.textContent || ""));
    return Boolean(knapp && (knapp.textContent || "").includes("Start"));
  });
}

async function laasManed(page, maned) {
  await pause(page);
  await page.locator('#solinnstraling-itcz input[aria-label="Måned"]').fill(String(maned));
  const navn = ["Januar", "Februar", "Mars", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Desember"][maned];
  await page.waitForFunction(
    ({ m, navn }) => {
      const felt = document.querySelector('#solinnstraling-itcz input[aria-label="Måned"]');
      const vist = document.querySelector("#solinnstraling-itcz .font-mono")?.textContent;
      return felt && Number(felt.value) === m && vist === navn;
    },
    { m: maned, navn },
  );
}

async function ventPaaLayout(page) {
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
    if (document.fonts?.load) {
      await Promise.all([
        document.fonts.load('16px "Source Sans 3"'),
        document.fonts.load('700 16px "Source Sans 3"'),
      ]);
    }
  });
  await page.waitForFunction(() => {
    const rot = document.getElementById("solinnstraling-itcz");
    if (!rot) return false;
    const tekster = [...rot.querySelectorAll("svg text")];
    if (tekster.length < 4) return false;
    const nokkel = () =>
      tekster
        .map((el) => {
          const r = el.getBoundingClientRect();
          return `${r.left.toFixed(1)},${r.top.toFixed(1)},${r.width.toFixed(1)},${r.height.toFixed(1)}`;
        })
        .join("|");
    return new Promise((resolve) => {
      requestAnimationFrame(() => {
        const a = nokkel();
        requestAnimationFrame(() => resolve(a === nokkel() && a.length > 0));
      });
    });
  }, null, { timeout: 8000 });
}

async function maal(page, bredde) {
  return page.evaluate(
    ({ minste, minsteItcz, krevElleve }) => {
      const rot = document.getElementById("solinnstraling-itcz");
      if (!rot) return { feil: ["fant ikke modellen"], dekning: null };
      const svgListe = [...rot.querySelectorAll("svg")].filter((s) => s.getBoundingClientRect().width > 40);
      if (!svgListe.length) return { feil: ["fant ingen tegning"], dekning: null };

      const boks = (el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      };
      const synlig = (b) => b.width > 0.4 || b.height > 0.4;
      const tilSkjerm = (el, x, y) => {
        const m = el.getScreenCTM();
        if (!m) return { x, y };
        return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f };
      };
      const punkterLangs = (el, px, steg = 2) => {
        const tag = el.tagName.toLowerCase();
        const punkter = [];
        if (tag === "polygon" || tag === "polyline") {
          const raa = (el.getAttribute("points") || "")
            .trim()
            .split(/[\s,]+/)
            .map(Number);
          const hjorner = [];
          for (let i = 0; i + 1 < raa.length; i += 2) hjorner.push({ x: raa[i], y: raa[i + 1] });
          if (tag === "polygon" && hjorner.length) hjorner.push(hjorner[0]);
          for (let i = 0; i + 1 < hjorner.length; i++) {
            const a = hjorner[i];
            const b = hjorner[i + 1];
            const len = Math.hypot(b.x - a.x, b.y - a.y);
            const n = Math.max(1, Math.ceil((len * px) / steg));
            for (let k = 0; k <= n; k++) {
              const t = k / n;
              punkter.push(tilSkjerm(el, a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t));
            }
          }
          return punkter;
        }
        if (typeof el.getTotalLength === "function") {
          const len = el.getTotalLength();
          const n = Math.max(1, Math.ceil((len * px) / steg));
          for (let k = 0; k <= n; k++) {
            const p = el.getPointAtLength((len * k) / n);
            punkter.push(tilSkjerm(el, p.x, p.y));
          }
          return punkter;
        }
        if (tag === "line") {
          const x1 = Number(el.getAttribute("x1"));
          const y1 = Number(el.getAttribute("y1"));
          const x2 = Number(el.getAttribute("x2"));
          const y2 = Number(el.getAttribute("y2"));
          const a = tilSkjerm(el, x1, y1);
          const b = tilSkjerm(el, x2, y2);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          const n = Math.max(1, Math.ceil(len / steg));
          for (let k = 0; k <= n; k++) {
            const t = k / n;
            punkter.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
          }
          return punkter;
        }
        if (tag === "circle") {
          const cx = Number(el.getAttribute("cx"));
          const cy = Number(el.getAttribute("cy"));
          const r = Number(el.getAttribute("r"));
          const n = Math.max(16, Math.ceil((2 * Math.PI * r * px) / steg));
          for (let k = 0; k <= n; k++) {
            const a = (k / n) * Math.PI * 2;
            punkter.push(tilSkjerm(el, cx + Math.cos(a) * r, cy + Math.sin(a) * r));
          }
        }
        return punkter;
      };
      const halvStrek = (el, px) => (Number(el.getAttribute("stroke-width") || 0) / 2) * px;
      const avstandBoks = (a, b) => {
        const dx = Math.max(0, Math.max(a.left - b.right, b.left - a.right));
        const dy = Math.max(0, Math.max(a.top - b.bottom, b.top - a.bottom));
        const overlapX = a.left < b.right && b.left < a.right;
        const overlapY = a.top < b.bottom && b.top < a.bottom;
        if (overlapX && overlapY) return 0;
        if (overlapX) return dy;
        if (overlapY) return dx;
        return Math.hypot(dx, dy);
      };
      const avstandPunktBoks = (p, b) => {
        if (p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom) return 0;
        const dx = Math.max(b.left - p.x, 0, p.x - b.right);
        const dy = Math.max(b.top - p.y, 0, p.y - b.bottom);
        return Math.hypot(dx, dy);
      };
      const minstePunktBoks = (punkter, b) => {
        let best = Infinity;
        for (const p of punkter) best = Math.min(best, avstandPunktBoks(p, b));
        return best;
      };
      const minstePunktSett = (a, b) => {
        let best = Infinity;
        for (const p of a) for (const q of b) best = Math.min(best, Math.hypot(p.x - q.x, p.y - q.y));
        return best;
      };
      const tekstTrefferFyll = (tekstBoks, fyll) => {
        const svg = fyll.ownerSVGElement;
        const ctm = svg?.getScreenCTM();
        if (!ctm || typeof fyll.isPointInFill !== "function") return avstandBoks(tekstBoks, boks(fyll)) === 0;
        const inv = ctm.inverse();
        const punkter = [
          [tekstBoks.left + 1, tekstBoks.top + 1],
          [tekstBoks.right - 1, tekstBoks.top + 1],
          [tekstBoks.left + 1, tekstBoks.bottom - 1],
          [tekstBoks.right - 1, tekstBoks.bottom - 1],
          [(tekstBoks.left + tekstBoks.right) / 2, (tekstBoks.top + tekstBoks.bottom) / 2],
        ];
        return punkter.some(([x, y]) => {
          const p = svg.createSVGPoint();
          p.x = inv.a * x + inv.c * y + inv.e;
          p.y = inv.b * x + inv.d * y + inv.f;
          return fyll.isPointInFill(p);
        });
      };

      const feil = [];
      let teksterN = 0;
      let straalerN = 0;
      let linjerN = 0;
      let merkerN = 0;
      let straalePunkter = 0;
      let fyllN = 0;

      for (const svg of svgListe) {
        const flate = svg.getBoundingClientRect();
        const ctm = svg.getScreenCTM();
        const px = ctm ? Math.hypot(ctm.a, ctm.b) || 1 : 1;
        const tekster = [...svg.querySelectorAll("text")]
          .map((el) => ({ tekst: (el.textContent || "").trim(), boks: boks(el), el }))
          .filter((t) => t.tekst && synlig(t.boks));
        const straaler = [...svg.querySelectorAll("[data-rolle='straale'] line, [data-rolle='straale'] polygon, [data-rolle='straale'] polyline")]
          .map((el) => ({ el, punkter: punkterLangs(el, px), halv: halvStrek(el, px), boks: boks(el) }))
          .filter((p) => p.punkter.length && synlig(p.boks));
        const linjer = [...svg.querySelectorAll("[data-rolle='akse'], [data-rolle='stiplet']")]
          .map((el) => ({ el, rolle: el.getAttribute("data-rolle"), punkter: punkterLangs(el, px), halv: halvStrek(el, px), boks: boks(el) }))
          .filter((l) => l.punkter.length && synlig(l.boks));
        const merker = [...svg.querySelectorAll("[data-rolle='merke'], [data-rolle='merke-sirkel']")]
          .map((el) => ({ el, punkter: punkterLangs(el, px), halv: halvStrek(el, px), boks: boks(el) }))
          .filter((m) => synlig(m.boks));
        const fyll = [...svg.querySelectorAll("[data-rolle='fyll']")].filter((el) => synlig(boks(el)));
        const itcz = [...svg.querySelectorAll("[data-itcz='1']")]
          .map((el) => ({ el, punkter: punkterLangs(el, px), halv: halvStrek(el, px) }))
          .filter((l) => l.punkter.length);

        teksterN += tekster.length;
        straalerN += straaler.length;
        linjerN += linjer.length;
        merkerN += merker.length;
        straalePunkter += straaler.reduce((n, p) => n + p.punkter.length, 0);
        fyllN += fyll.length;

        const innenfor = (navn, b) => {
          const slack = 1.2;
          if (b.left < flate.left - slack || b.top < flate.top - slack || b.right > flate.right + slack || b.bottom > flate.bottom + slack) {
            feil.push(`${navn} klippes av tegneflaten`);
          }
        };
        for (const t of tekster) {
          innenfor(`tekst «${t.tekst}»`, t.boks);
          const vist = Number.parseFloat(getComputedStyle(t.el).fontSize) * px;
          if (vist + 0.05 < 11) feil.push(`skrift «${t.tekst}» er ${vist.toFixed(1)} px`);
        }
        for (const m of merker) innenfor("merke", m.boks);

        for (let i = 0; i < tekster.length; i++) {
          for (let j = i + 1; j < tekster.length; j++) {
            const d = avstandBoks(tekster[i].boks, tekster[j].boks);
            if (d < minste) feil.push(`tekst «${tekster[i].tekst}» mot «${tekster[j].tekst}» har ${d.toFixed(1)} px`);
          }
        }
        for (const straal of straaler) {
          for (const t of tekster) {
            if (straal.el.contains(t.el) || t.el.closest("[data-rolle='straale']") === straal.el.closest("[data-rolle='straale']")) continue;
            const d = minstePunktBoks(straal.punkter, t.boks) - straal.halv;
            if (d < minste) feil.push(`stråle mot «${t.tekst}» har ${d.toFixed(1)} px`);
          }
        }
        for (const linje of linjer) {
          for (const t of tekster) {
            const d = minstePunktBoks(linje.punkter, t.boks) - linje.halv;
            if (d < minste) feil.push(`${linje.rolle} mot «${t.tekst}» har ${d.toFixed(1)} px`);
          }
        }
        for (const flateFyll of fyll) {
          const slag = flateFyll.getAttribute("data-fyll") || "fyll";
          for (const t of tekster) {
            if (t.el.closest("[data-rolle='merke']")) continue;
            const stedsnavn = t.el.closest("[data-stedsnavn]")?.getAttribute("data-stedsnavn");
            if ((slag === "land" || slag === "hav") && stedsnavn === "land") continue;
            if (slag === "hav" && stedsnavn === "hav") continue;
            if (tekstTrefferFyll(t.boks, flateFyll)) feil.push(`tekst «${t.tekst}» treffer ${slag}`);
          }
        }
        for (const t of tekster) {
          const stedsnavn = t.el.closest("[data-stedsnavn]")?.getAttribute("data-stedsnavn");
          if (!stedsnavn) continue;
          const land = fyll.filter((el) => el.getAttribute("data-fyll") === "land");
          const hav = fyll.filter((el) => el.getAttribute("data-fyll") === "hav");
          const paaLand = land.some((el) => tekstTrefferFyll(t.boks, el));
          const paaHav = hav.some((el) => tekstTrefferFyll(t.boks, el));
          if (stedsnavn === "land" && !paaLand) feil.push(`stedsnavn «${t.tekst}» står ikke på land`);
          if (stedsnavn === "hav" && paaLand) feil.push(`stedsnavn «${t.tekst}» treffer land`);
          if (stedsnavn === "hav" && !paaHav) feil.push(`stedsnavn «${t.tekst}» står ikke i havet`);
        }
        for (const m of merker) {
          const navn = m.el.closest("[data-n]")?.getAttribute("data-n");
          if (navn) {
            for (const linje of itcz) {
              const d = minstePunktSett(m.punkter, linje.punkter) - m.halv - linje.halv;
              if (d < minsteItcz) feil.push(`merke ${navn} mot ITCZ har ${d.toFixed(1)} px`);
            }
          }
          for (const t of tekster) {
            if (m.el.contains(t.el) || t.el.closest("[data-rolle='merke']") === m.el.closest("[data-rolle='merke']")) continue;
            const d = minstePunktBoks(m.punkter, t.boks) - m.halv;
            if (d < minste) feil.push(`merke mot «${t.tekst}» har ${d.toFixed(1)} px`);
          }
          for (const straal of straaler) {
            const d = minstePunktSett(m.punkter, straal.punkter) - m.halv - straal.halv;
            if (d < minste) feil.push(`merke mot stråle har ${d.toFixed(1)} px`);
          }
        }
        for (let i = 0; i < merker.length; i++) {
          for (let j = i + 1; j < merker.length; j++) {
            if (merker[i].el.closest("[data-rolle='merke']") && merker[i].el.closest("[data-rolle='merke']") === merker[j].el.closest("[data-rolle='merke']")) continue;
            const d = minstePunktSett(merker[i].punkter, merker[j].punkter) - merker[i].halv - merker[j].halv;
            if (d < minste) feil.push(`merke mot merke har ${d.toFixed(1)} px`);
          }
        }
      }

      const modell = rot.getBoundingClientRect();
      if (modell.width > window.innerWidth + 1) feil.push("modellen er bredere enn vinduet");

      return {
        feil,
        dekning: { tekster: teksterN, straaler: straalerN, linjer: linjerN, merker: merkerN, straalePunkter, fyll: fyllN },
      };
    },
    { minste: MINSTE_AVSTAND, minsteItcz: MINSTE_ITCZ },
  );
}

const browser = await chromium.launch();
const funn = [];
let kombinasjoner = 0;
const dekning = { tekster: 0, straaler: 0, linjer: 0, merker: 0, straalePunkter: 0, fyll: 0 };

for (const bredde of BREDDER) {
  const page = await browser.newPage({ viewport: { width: bredde, height: bredde === 390 ? 3200 : 2200 } });
  await page.goto(`${BASE}/tema/vindsystemet`, { waitUntil: "networkidle" });
  await page.locator("#solinnstraling-itcz svg").first().waitFor();
  await pause(page);
  await ventPaaLayout(page);
  for (const fane of FANER) {
    await page.getByRole("button", { name: fane.navn }).click();
    await pause(page);
    await ventPaaLayout(page);
    for (const maned of MANEDER) {
      await laasManed(page, maned);
      const latListe = fane.id === "itcz" ? [60] : LATITUDER;
      for (const lat of latListe) {
        if (fane.id !== "itcz") await page.locator('input[aria-label="Breddegrad"]').fill(String(lat));
        await ventPaaLayout(page);
        const res = await maal(page, bredde);
        kombinasjoner += 1;
        if (res.dekning) {
          for (const nokkel of Object.keys(dekning)) dekning[nokkel] = Math.max(dekning[nokkel], res.dekning[nokkel] || 0);
        }
        if (res.feil?.length) funn.push({ bredde, fane: fane.id, maned, lat, feil: res.feil });
      }
    }
  }
  await page.close();
}

await browser.close();

const unike = new Map();
for (const f of funn) {
  for (const tekst of f.feil) {
    const nokkel = tekst.replace(/ har -?[\d.]+ px$/, "").replace(/ er [\d.]+ px$/, "");
    const sted = `${f.fane} m${f.maned} ${f.lat}° @ ${f.bredde}`;
    if (!unike.has(nokkel)) unike.set(nokkel, []);
    if (!unike.get(nokkel).includes(sted)) unike.get(nokkel).push(sted);
  }
}

console.log(`kombinasjoner ${kombinasjoner}`);
console.log(
  `dekning maks per visning: tekst ${dekning.tekster}, stråler ${dekning.straaler}, akse og stiplet ${dekning.linjer}, merker ${dekning.merker}, fyll ${dekning.fyll}, strålepunkter ${dekning.straalePunkter}`,
);
console.log(
  "målt: tekst mot tekst, tekst mot strålestrek, tekst mot akse og stiplet linje, tekst mot hav, land, nattskygge, strålebunt, bakke, regnbånd, regnsøyle og fargestolpe, merke A/B/C mot ITCZ med 10 px, merke mot tekst og stråle, klipping mot tegneflaten, minste viste skrift 11 px",
);
console.log(`feilkombinasjoner ${funn.length}`);
if (funn.length === 0) {
  console.log("alle kombinasjoner er fri");
} else {
  for (const [nokkel, steder] of unike) {
    console.log(`${nokkel} (${steder.length}): ${steder.slice(0, 8).join(", ")}`);
  }
  process.exitCode = 1;
}
