/**
 * Kollisjonstest for tverrsnittet i figur 2.3.
 * Går gjennom fire scener, høyder 0–3000 m i steg på 100 m, ved 1440, 1280, 1024 og 390 px.
 * Krever at appen svarer på LUFTPAKKE_URL, ellers http://127.0.0.1:8080.
 *
 * Dekning:
 * - tekst mot luftpakke og skyer (bokser)
 * - tekst mot piler, målt langs den faktiske streken og pilspissen
 * - tekst mot tekst
 * - nummererte merker mot piler, tekst og andre merker
 * - lederstreker mot piler, tekst og andre merker, målt langs streken
 * - tekst mot akselinjer, aksesøyle og stiplede linjer, målt langs streken
 * - merke 2 høyst 12 px fra kanten av ovalen
 * - den gule høydemarkøren mot pilene
 * - klipping av figurer, tekst, merker og lederstreker
 *
 * Lederstreken får treffe sitt eget mål de siste 16 px, for eksempel pilspissen merke 1 peker på.
 * Merkets eget tall måles ikke mot merkesirkelen.
 */
import { chromium } from "playwright";

const BASE = process.env.LUFTPAKKE_URL || "http://127.0.0.1:8080";
const BREDDER = [1440, 1280, 1024, 390];
const SCENER = ["lav-fuktig", "lav-torr", "hoy-sommer", "hoy-vinter"];
const HOYDER = Array.from({ length: 31 }, (_, i) => i * 100);
const MINSTE_AVSTAND = 4;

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
    if (!snitt) return { feil: ["fant ikke tverrsnittet"], dekning: null };
    const flate = snitt.getBoundingClientRect();
    const boks = (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
    };
    const synlig = (b) => b.width > 0.4 || b.height > 0.4;
    const ctm = snitt.getScreenCTM();
    const px = ctm ? Math.hypot(ctm.a, ctm.b) || 1 : 1;

    const tilSkjerm = (el, x, y) => {
      const m = el.getScreenCTM();
      if (!m) return { x, y };
      return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f };
    };

    const punkterLangs = (el, steg = 2) => {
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
      if (tag === "circle") {
        const cx = Number(el.getAttribute("cx"));
        const cy = Number(el.getAttribute("cy"));
        const r = Number(el.getAttribute("r"));
        const n = Math.max(16, Math.ceil((2 * Math.PI * r * px) / steg));
        for (let k = 0; k <= n; k++) {
          const a = (k / n) * Math.PI * 2;
          punkter.push(tilSkjerm(el, cx + Math.cos(a) * r, cy + Math.sin(a) * r));
        }
        return punkter;
      }
      if (tag === "rect") {
        const x = Number(el.getAttribute("x"));
        const y = Number(el.getAttribute("y"));
        const w = Number(el.getAttribute("width"));
        const h = Number(el.getAttribute("height"));
        const kanter = [
          [x, y, x + w, y],
          [x + w, y, x + w, y + h],
          [x + w, y + h, x, y + h],
          [x, y + h, x, y],
        ];
        for (const [x1, y1, x2, y2] of kanter) {
          const len = Math.hypot(x2 - x1, y2 - y1);
          const n = Math.max(1, Math.ceil((len * px) / steg));
          for (let k = 0; k <= n; k++) {
            const t = k / n;
            punkter.push(tilSkjerm(el, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t));
          }
        }
      }
      return punkter;
    };

    const halvStrek = (el) => {
      const tag = el.tagName.toLowerCase();
      const sw = Number(el.getAttribute("stroke-width") || 0);
      if (tag === "polygon" || tag === "circle" || tag === "rect") return Math.max(sw / 2, 0.5) * px;
      return (sw / 2) * px;
    };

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

    const minstePunktBoks = (punkter, b, hopp) => {
      let best = Infinity;
      for (const p of punkter) {
        if (hopp && hopp(p)) continue;
        best = Math.min(best, avstandPunktBoks(p, b));
      }
      return best;
    };

    const minstePunktSett = (a, b, hopp) => {
      let best = Infinity;
      for (const p of a) {
        if (hopp && hopp(p)) continue;
        for (const q of b) best = Math.min(best, Math.hypot(p.x - q.x, p.y - q.y));
      }
      return best;
    };

    const figurer = [];
    for (const el of snitt.querySelectorAll("[data-rolle='pakke']")) {
      figurer.push({ rolle: "pakke", boks: boks(el), el });
    }
    for (const el of snitt.querySelectorAll("[data-rolle='sky'] circle, [data-rolle='sky'] ellipse, [data-rolle='sky'] path")) {
      figurer.push({ rolle: "sky", boks: boks(el), el });
    }

    const piler = [...snitt.querySelectorAll("[data-rolle='pil'] path, [data-rolle='pil'] polygon")]
      .map((el) => ({ el, punkter: punkterLangs(el), halv: halvStrek(el), boks: boks(el) }))
      .filter((p) => p.punkter.length && synlig(p.boks));

    const tekster = [...snitt.querySelectorAll("text")]
      .map((el) => ({ tekst: (el.textContent || "").trim(), boks: boks(el), el }))
      .filter((t) => t.tekst && synlig(t.boks));

    const merker = [...snitt.querySelectorAll("[data-rolle='merke']")].map((g) => {
      const sirkel = g.querySelector("[data-rolle='merke-sirkel']");
      const lederEl = [...g.querySelectorAll("[data-rolle='leder']")];
      const leder = lederEl.flatMap((el) => punkterLangs(el));
      const halvLeder = lederEl.reduce((m, el) => Math.max(m, halvStrek(el)), 0);
      const ende = leder.length ? leder[leder.length - 1] : null;
      return {
        n: g.getAttribute("data-n") || "?",
        mal: g.getAttribute("data-mal") || "",
        g,
        sirkel,
        boks: sirkel ? boks(sirkel) : boks(g),
        punkter: sirkel ? punkterLangs(sirkel) : [],
        halv: sirkel ? halvStrek(sirkel) : 0,
        leder,
        halvLeder,
        ende,
      };
    });

    const linjer = [...snitt.querySelectorAll("[data-rolle='akse'], [data-rolle='stiplet']")]
      .map((el) => ({
        el,
        rolle: el.getAttribute("data-rolle"),
        punkter: punkterLangs(el),
        halv: halvStrek(el),
        boks: boks(el),
      }))
      .filter((l) => l.punkter.length && (l.boks.width > 0.4 || l.boks.height > 0.4));

    const feil = [];
    const innenfor = (navn, b) => {
      const slack = 0.6;
      if (b.left < flate.left - slack || b.top < flate.top - slack || b.right > flate.right + slack || b.bottom > flate.bottom + slack) {
        feil.push(`${navn} klippes av tegneflaten`);
      }
    };

    for (const f of figurer.filter((f) => synlig(f.boks))) innenfor(f.rolle, f.boks);
    for (const t of tekster) innenfor(`tekst «${t.tekst}»`, t.boks);
    for (const m of merker) {
      innenfor(`merke ${m.n}`, m.boks);
      if (m.leder.length) {
        const xs = m.leder.map((p) => p.x);
        const ys = m.leder.map((p) => p.y);
        innenfor(`lederstrek ${m.n}`, {
          left: Math.min(...xs),
          top: Math.min(...ys),
          right: Math.max(...xs),
          bottom: Math.max(...ys),
        });
      }
    }

    const pakkeTekst = (t) => t.el.closest("[data-rolle='pakke']");
    const merkeTekst = (t) => t.el.closest("[data-rolle='merke']");

    for (const f of figurer.filter((f) => synlig(f.boks))) {
      for (const t of tekster) {
        if (f.el.contains(t.el)) continue;
        if (pakkeTekst(t) && f.rolle === "sky") continue;
        if (f.rolle === "pakke" && t.tekst === "2") {
          const oval = f.el.querySelector("ellipse");
          if (oval) {
            const kant = punkterLangs(oval, 1);
            const dOval = minstePunktBoks(kant, t.boks);
            if (dOval < minste) feil.push(`pakke mot «2» har ${dOval.toFixed(1)} px`);
            continue;
          }
        }
        const d = avstandBoks(f.boks, t.boks);
        if (d < minste) feil.push(`${f.rolle} mot «${t.tekst}» har ${d.toFixed(1)} px`);
      }
    }

    for (const pil of piler) {
      for (const t of tekster) {
        if (pil.el.contains(t.el)) continue;
        const d = minstePunktBoks(pil.punkter, t.boks) - pil.halv;
        if (d < minste) feil.push(`pil mot «${t.tekst}» har ${d.toFixed(1)} px`);
      }
    }

    for (let i = 0; i < tekster.length; i++) {
      for (let j = i + 1; j < tekster.length; j++) {
        const a = tekster[i];
        const b = tekster[j];
        if (a.el.closest("[data-rolle='pakke']") && a.el.closest("[data-rolle='pakke']") === b.el.closest("[data-rolle='pakke']")) continue;
        const d = avstandBoks(a.boks, b.boks);
        if (d < minste) feil.push(`tekst «${a.tekst}» mot «${b.tekst}» har ${d.toFixed(1)} px`);
      }
    }

    const ovalEl = snitt.querySelector("[data-rolle='pakke'] ellipse");
    const merke2 = merker.find((m) => m.n === "2" && m.sirkel);
    if (ovalEl && merke2) {
      const kant = punkterLangs(ovalEl, 1);
      const midt = tilSkjerm(merke2.sirkel, Number(merke2.sirkel.getAttribute("cx")), Number(merke2.sirkel.getAttribute("cy")));
      let naer = Infinity;
      for (const p of kant) naer = Math.min(naer, Math.hypot(p.x - midt.x, p.y - midt.y));
      const radius = Number(merke2.sirkel.getAttribute("r") || 10) * px;
      const gap = (naer - radius) / px;
      if (gap > 12) feil.push(`merke 2 er ${gap.toFixed(1)} px fra ovalen`);
    }

    const hoydemarkor = snitt.querySelector("[data-rolle='hoydemarkor']");
    if (hoydemarkor && synlig(boks(hoydemarkor))) {
      const punkter = punkterLangs(hoydemarkor);
      const halv = halvStrek(hoydemarkor);
      for (const pil of piler) {
        const d = minstePunktSett(punkter, pil.punkter) - halv - pil.halv;
        if (d < minste) feil.push(`høydemarkør mot pil har ${d.toFixed(1)} px`);
      }
    }

    for (const m of merker) {
      if (m.n === "2" && m.leder.length > 1) {
        let lengde = 0;
        for (let i = 1; i < m.leder.length; i++) lengde += Math.hypot(m.leder[i].x - m.leder[i - 1].x, m.leder[i].y - m.leder[i - 1].y);
        if (lengde > 12 * px) feil.push(`lederstrek 2 er ${lengde.toFixed(1)} px`);
      }
      for (const sky of figurer.filter((f) => f.rolle === "sky" && synlig(f.boks))) {
        const dSky = minstePunktBoks(m.punkter, sky.boks) - m.halv;
        if (dSky < minste) feil.push(`merke ${m.n} mot sky har ${dSky.toFixed(1)} px`);
      }
      for (const pil of piler) {
        const dSirkel = minstePunktSett(m.punkter, pil.punkter) - m.halv - pil.halv;
        if (dSirkel < minste) feil.push(`merke ${m.n} mot pil har ${dSirkel.toFixed(1)} px`);
        if (!m.leder.length) continue;
        const hopp = (p) => m.mal === "pil" && m.ende && Math.hypot(p.x - m.ende.x, p.y - m.ende.y) <= 16 * px;
        const dLeder = minstePunktSett(m.leder, pil.punkter, hopp) - m.halvLeder - pil.halv;
        if (dLeder < minste) feil.push(`lederstrek ${m.n} mot pil har ${dLeder.toFixed(1)} px`);
      }
      for (const t of tekster) {
        if (m.g.contains(t.el)) continue;
        const dSirkel = minstePunktBoks(m.punkter, t.boks) - m.halv;
        if (dSirkel < minste) feil.push(`merke ${m.n} mot «${t.tekst}» har ${dSirkel.toFixed(1)} px`);
        if (!m.leder.length) continue;
        const dLeder = minstePunktBoks(m.leder, t.boks) - m.halvLeder;
        if (dLeder < minste) feil.push(`lederstrek ${m.n} mot «${t.tekst}» har ${dLeder.toFixed(1)} px`);
      }
    }

    for (let i = 0; i < merker.length; i++) {
      for (let j = i + 1; j < merker.length; j++) {
        const a = merker[i];
        const b = merker[j];
        const d = minstePunktSett(a.punkter, b.punkter) - a.halv - b.halv;
        if (d < minste) feil.push(`merke ${a.n} mot merke ${b.n} har ${d.toFixed(1)} px`);
        if (a.leder.length) {
          const dL = minstePunktSett(a.leder, b.punkter) - a.halvLeder - b.halv;
          if (dL < minste) feil.push(`lederstrek ${a.n} mot merke ${b.n} har ${dL.toFixed(1)} px`);
        }
        if (b.leder.length) {
          const dL = minstePunktSett(b.leder, a.punkter) - b.halvLeder - a.halv;
          if (dL < minste) feil.push(`lederstrek ${b.n} mot merke ${a.n} har ${dL.toFixed(1)} px`);
        }
        if (a.leder.length && b.leder.length) {
          const dL = minstePunktSett(a.leder, b.leder) - a.halvLeder - b.halvLeder;
          if (dL < minste) feil.push(`lederstrek ${a.n} mot lederstrek ${b.n} har ${dL.toFixed(1)} px`);
        }
      }
    }

    for (const linje of linjer) {
      for (const t of tekster) {
        if (pakkeTekst(t)) continue;
        const d = minstePunktBoks(linje.punkter, t.boks) - linje.halv;
        if (d < minste) feil.push(`${linje.rolle} mot «${t.tekst}» har ${d.toFixed(1)} px`);
      }
    }

    return {
      feil,
      dekning: {
        figurer: figurer.length,
        piler: piler.length,
        tekster: tekster.length,
        merker: merker.length,
        ledere: merker.filter((m) => m.leder.length).length,
        linjer: linjer.length,
        pilpunkter: piler.reduce((n, p) => n + p.punkter.length, 0),
        lederpunkter: merker.reduce((n, m) => n + m.leder.length, 0),
      },
    };
  }, MINSTE_AVSTAND);
}

const browser = await chromium.launch();
const funn = [];
let kombinasjoner = 0;
const dekning = {
  figurer: 0,
  piler: 0,
  tekster: 0,
  merker: 0,
  ledere: 0,
  linjer: 0,
  pilpunkter: 0,
  lederpunkter: 0,
};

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
      if (res.dekning) {
        for (const nokkel of Object.keys(dekning)) dekning[nokkel] = Math.max(dekning[nokkel], res.dekning[nokkel] || 0);
      }
      if (res.feil?.length) funn.push({ bredde, scene, hoyde, feil: res.feil });
    }
  }
  await page.close();
}

await browser.close();

const unike = new Map();
for (const f of funn) {
  for (const tekst of f.feil) {
    const nokkel = tekst.replace(/ har -?[\d.]+ px$/, "");
    const sted = `${f.scene} ${f.hoyde} m @ ${f.bredde}`;
    if (!unike.has(nokkel)) unike.set(nokkel, []);
    if (!unike.get(nokkel).includes(sted)) unike.get(nokkel).push(sted);
  }
}

console.log(`kombinasjoner ${kombinasjoner}`);
console.log(
  `dekning maks per visning: figurer ${dekning.figurer}, pilstreker ${dekning.piler}, tekst ${dekning.tekster}, merker ${dekning.merker}, lederstreker ${dekning.ledere}, akse og stiplet ${dekning.linjer}, pilpunkter ${dekning.pilpunkter}, lederpunkter ${dekning.lederpunkter}`,
);
console.log("målt: tekst mot pakke og sky, tekst mot pilestrek, tekst mot tekst, merke og lederstrek mot pil, tekst og andre merker, tekst mot akse og stiplet linje, merke 2 mot ovalen, høydemarkør mot pil");
console.log(`feilkombinasjoner ${funn.length}`);
if (funn.length === 0) {
  console.log("alle kombinasjoner er fri");
} else {
  for (const [nokkel, steder] of unike) {
    console.log(`${nokkel} (${steder.length}): ${steder.slice(0, 8).join(", ")}`);
  }
  process.exitCode = 1;
}
