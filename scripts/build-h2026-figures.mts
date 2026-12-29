/* eslint-disable @typescript-eslint/no-explicit-any -- GeoJSON fra topojson og d3 er løst typet i et byggeskript. */
/**
 * Bygger figurene til H2026 (src/components/exam/h2026/figurer.generated.ts).
 * Kjør: node --experimental-strip-types scripts/build-h2026-figures.mts
 *
 * Figurene er tegnet på nytt av Geofag.com fra verdiene GeoBOT2 leste av i Udir-spilleren
 * 8.12.2026 (/workspace/geofag2-eksamen-kontroll/udir/H2026-figurer.md). Ingen piksler eller
 * utforming er hentet fra originalene. Kart: Natural Earth via world-atlas (offentlig eiendom).
 * Farger: CSS-variabler for tekst, rutenett og glorie, slik at figurene fungerer i begge tema.
 */
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { geoPath, geoEqualEarth, geoOrthographic, geoMercator, geoNaturalEarth1, geoCircle, type GeoProjection } from "d3-geo";
import { feature, mesh } from "topojson-client";

const require = createRequire(import.meta.url);
const land110 = require("world-atlas/land-110m.json");
const land50 = require("world-atlas/land-50m.json");
const countries50 = require("world-atlas/countries-50m.json");
const LAND110 = feature(land110, land110.objects.land) as any;
const LAND50 = feature(land50, land50.objects.land) as any;
const land10 = require("world-atlas/land-10m.json");
const LAND10 = feature(land10, land10.objects.land) as any;
const BORDERS50 = mesh(countries50, countries50.objects.countries, (a: any, b: any) => a !== b) as any;

const FG = "var(--color-foreground)";
const MUTED = "var(--color-muted-foreground)";
const GRID = "var(--color-border)";
const HALO = "var(--color-card)";
const FONT = "Source Sans 3, ui-sans-serif, system-ui, sans-serif";
const WARM = "#e0613f";
const COLD = "#3f8fd8";
const SEA = "#17324a";
const LANDC = "#56664f";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const f1 = (n: number) => (Math.round(n * 10) / 10).toString();
const nb = (n: number, d = 0) => n.toFixed(d).replace(".", ",").replace("-", "−");

type TOpt = { size?: number; weight?: number; anchor?: "start" | "middle" | "end"; fill?: string; halo?: boolean; italic?: boolean; rotate?: number };
function text(x: number, y: number, s: string, o: TOpt = {}) {
  const { size = 16, weight = 500, anchor = "start", fill = FG, halo = true, italic = false, rotate } = o;
  const h = halo ? ` stroke="${HALO}" stroke-width="4" paint-order="stroke" stroke-linejoin="round"` : "";
  const r = rotate ? ` transform="rotate(${rotate} ${f1(x)} ${f1(y)})"` : "";
  return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-family="${FONT}" font-size="${size}" font-weight="${weight}"${italic ? ' font-style="italic"' : ""} fill="${fill}"${h}${r}>${esc(s)}</text>`;
}
const pathD = (proj: GeoProjection, obj: any) => (geoPath(proj).digits?.(1) ?? geoPath(proj))(obj) ?? "";
function rectGeo(lon0: number, lat0: number, lon1: number, lat1: number) {
  // Polygon med tette punkt langs kantene (følger projeksjonen). Mot klokka = innsiden er rektangelet.
  const pts: [number, number][] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) pts.push([lon0 + ((lon1 - lon0) * i) / n, lat0]);
  for (let i = 1; i <= n; i++) pts.push([lon1, lat0 + ((lat1 - lat0) * i) / n]);
  for (let i = 1; i <= n; i++) pts.push([lon1 - ((lon1 - lon0) * i) / n, lat1]);
  for (let i = 1; i < n; i++) pts.push([lon0, lat1 - ((lat1 - lat0) * i) / n]);
  pts.push(pts[0]);
  return { type: "Polygon", coordinates: [pts.reverse()] };
}

type Fig = { id: string; heading: string; title: string; desc: string; w: number; h: number; minWidth: number; body: string };
const figs: Record<string, Fig[]> = {};
/** Minstebredden settes slik at den minste teksten aldri blir under 12 px på skjermen. */
const add = (task: number, f: Fig) => {
  const sizes = [...f.body.matchAll(/font-size="([\d.]+)"/g)].map((m) => Number(m[1]));
  const minFont = sizes.length ? Math.min(...sizes) : 16;
  f.minWidth = Math.max(f.minWidth, Math.ceil((f.w * 12) / minFont));
  (figs[task] ??= []).push(f);
};

// ---------------------------------------------------------------- albedo-skala
const ALB = ["#0d2440", "#123d63", "#1b5d7f", "#2f7d8a", "#5a9a83", "#93b37a", "#c9c88a", "#e9e2c4", "#fbf9f2"];
const albColor = (a: number) => ALB[Math.max(0, Math.min(8, Math.round(a * 10) - 1))];
function legendAlb(x: number, y: number, w: number, label: string, from = 0.1, to = 0.9) {
  const n = Math.round((to - from) * 10) + 1;
  const cw = w / n;
  let s = text(x, y - 10, label, { size: 16, weight: 600 });
  for (let i = 0; i < n; i++) {
    const a = from + i / 10;
    s += `<rect x="${f1(x + i * cw)}" y="${y}" width="${f1(cw)}" height="14" fill="${albColor(a)}"/>`;
    s += text(x + i * cw + cw / 2, y + 34, nb(a, 1), { size: 15, anchor: "middle", fill: MUTED });
  }
  return s;
}
function hatchDef(id: string) {
  return `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#5b6670"/><rect width="3" height="8" fill="#8b969f"/></pattern>`;
}

/** Albedokart: havbelter og landklasser, mykt blandet (uskarpe overganger) og klippet mot land. */
type Blob = [number, number, number, number | null]; // lon, lat, radius (grader), albedo
function albedoMap(proj: GeoProjection, ox: number, oy: number, clipId: string, oceanBands: [number, number, number | null][], landBase: [number, number, number | null][], blobs: Blob[], noDataId: string, oceanNoData = false, noDataBelow?: number) {
  const sphere = pathD(proj, { type: "Sphere" });
  let s = `<g transform="translate(${ox} ${oy})">`;
  s += `<clipPath id="${clipId}-s"><path d="${sphere}"/></clipPath><clipPath id="${clipId}"><path d="${pathD(proj, LAND110)}"/></clipPath>`;
  s += `<filter id="${clipId}-b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="7"/></filter>`;
  s += `<g clip-path="url(#${clipId}-s)">`;
  if (oceanNoData) s += `<path d="${sphere}" fill="url(#${noDataId})"/>`;
  else {
    s += `<g filter="url(#${clipId}-b)">`;
    for (const [a, b, v] of oceanBands) if (v !== null) s += `<path d="${pathD(proj, rectGeo(-180, a, 180, b))}" fill="${albColor(v)}"/>`;
    s += `</g>`;
    for (const [a, b, v] of oceanBands) if (v === null) s += `<path d="${pathD(proj, rectGeo(-180, a, 180, b))}" fill="url(#${noDataId})"/>`;
  }
  s += `</g><g clip-path="url(#${clipId})"><g filter="url(#${clipId}-b)">`;
  for (const [a, b, v] of landBase) if (v !== null) s += `<path d="${pathD(proj, rectGeo(-180, a, 180, b))}" fill="${albColor(v)}"/>`;
  for (const [lon, lat, r, v] of blobs) if (v !== null) s += `<path d="${pathD(proj, geoCircle().center([lon, lat]).radius(r)())}" fill="${albColor(v)}"/>`;
  s += `</g>`;
  if (noDataBelow !== undefined) s += `<path d="${pathD(proj, rectGeo(-180, -90, 180, noDataBelow))}" fill="url(#${noDataId})"/>`;
  s += `</g><path d="${pathD(proj, LAND110)}" fill="none" stroke="#0b1620" stroke-opacity="0.35" stroke-width="0.6"/></g>`;
  return s;
}
const DESERT = (v: number): Blob[] => [[-8, 22, 8, v], [8, 24, 8, v], [22, 23, 8, v], [32, 24, 5, v], [46, 23, 7, v], [54, 21, 4, v], [127, -24, 7, v], [136, -26, 6, v], [-110, 33, 3, v * 0.85], [-70, -24, 3, v * 0.85], [56, 39, 4, v * 0.85], [100, 42, 5, v * 0.8]];
const RAIN = (v: number): Blob[] => [[-63, -4, 9, v], [-52, -8, 6, v], [20, 0, 7, v], [12, 2, 4, v], [105, 0, 6, v], [115, 0, 5, v], [140, -5, 5, v]];
// ---------------------------------------------------------------- Oppg. 3
{
  const W = 640, mapH = 300;
  const proj = () => geoEqualEarth().fitExtent([[10, 10], [W - 10, mapH - 10]], { type: "Sphere" } as any);
  const feb = albedoMap(proj(), 0, 40, "alb-feb",
    [[78, 90, 0.6], [45, 78, 0.2], [35, 45, 0.15], [15, 35, 0.1], [5, 15, 0.15], [-5, 5, 0.3], [-15, -5, 0.15], [-35, -15, 0.1], [-45, -35, 0.15], [-66, -45, 0.25], [-90, -66, 0.35]],
    [[72, 90, 0.8], [62, 72, 0.7], [52, 62, 0.55], [42, 52, 0.3], [-60, 42, 0.2], [-90, -60, 0.85]],
    [...RAIN(0.15), ...DESERT(0.4), [-42, 74, 9, 0.8], [-100, 64, 10, 0.7], [25, 66, 6, 0.6], [100, 66, 14, 0.75], [-82, 40, 3, 0.4], [-120, 37, 2, 0.4]], "alb-nodata");
  const jul = albedoMap(proj(), 0, 40 + mapH + 60, "alb-jul",
    [[78, 90, 0.3], [45, 78, 0.2], [35, 45, 0.15], [15, 35, 0.1], [5, 15, 0.3], [-5, 5, 0.15], [-35, -5, 0.1], [-45, -35, 0.15], [-66, -45, 0.25], [-90, -66, null]],
    [[-60, 90, 0.2], [-90, -60, 0.8]],
    [...RAIN(0.15), ...DESERT(0.4), [-42, 74, 9, 0.8], [-42, 78, 6, 0.85], [-72, -45, 4, 0.5]], "alb-nodata", false, -75);
  const H = 40 + mapH + 60 + mapH + 100;
  const body = `<defs>${hatchDef("alb-nodata")}</defs>` + text(10, 26, "Februar", { size: 18, weight: 600 }) + feb + text(10, 40 + mapH + 46, "Juli", { size: 18, weight: 600 }) + jul +
    legendAlb(40, 40 + 2 * mapH + 90, 470, "Albedo") + `<rect x="528" y="${40 + 2 * mapH + 90}" width="30" height="14" fill="url(#alb-nodata)"/>` + text(528, 40 + 2 * mapH + 80, "Ingen data", { size: 15, fill: MUTED });
  add(3, { id: "h2026-3", heading: "Albedo i februar og juli", title: "Albedo på jorda i februar og juli",
    desc: "To verdenskart med albedo fra 0,1 (mørkt) til 0,9 (lyst). Havet har lav albedo, 0,1–0,25, lavest i subtropene, og skyrike belter ved ekvator har ca. 0,3. Ørkenene (Sahara, Arabia, indre Australia) har 0,3–0,4, regnskogen 0,1–0,2. I februar har Antarktis 0,7–0,9, og Nord-Canada, Arktis, Sibir og Nord-Europa 0,5–0,8. I juli har Grønland 0,7–0,8, Arktis har lav albedo, og deler av Antarktis mangler data (polarnatt).",
    w: W, h: H, minWidth: 480, body });
}

// ---------------------------------------------------------------- Oppg. 5 støv
{
  const W = 640, H = 600;
  const proj = geoOrthographic().rotate([-15, -18]).fitExtent([[20, 20], [W - 20, H - 110]], { type: "Sphere" } as any);
  const sphere = pathD(proj, { type: "Sphere" });
  let b = `<defs><filter id="dust-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
  b += `<path d="${sphere}" fill="${SEA}"/><path d="${pathD(proj, LAND110)}" fill="${LANDC}"/>`;
  const blob = (lon: number, lat: number, r: number, color: string, op: number) => `<path d="${pathD(proj, geoCircle().center([lon, lat]).radius(r)())}" fill="${color}" fill-opacity="${op}"/>`;
  let d = "";
  // moderat belte: Vest-Afrika over Atlanteren mot Karibia, og over Nord-Afrika mot India
  for (let lon = -75; lon <= -10; lon += 5) d += blob(lon, 15 + (lon + 75) * 0.03, 6, "#e3a44f", 0.32);
  for (let lon = 0; lon <= 75; lon += 5) d += blob(lon, 24 - Math.max(0, lon - 45) * 0.15, 6, "#e3a44f", 0.3);
  d += blob(12, 36, 5, "#e3a44f", 0.25) + blob(2, 38, 4, "#e3a44f", 0.2);
  // høyest: Sahara (Mali/Niger/Tsjad), Arabia/Midtøsten, mindre område Iran/Sentral-Asia
  for (const [lon, lat] of [[-4, 17], [6, 18], [16, 17]]) d += blob(lon, lat, 6, "#d9772f", 0.7) + blob(lon, lat, 3, "#b4471f", 0.85);
  d += blob(45, 23, 6, "#d9772f", 0.7) + blob(46, 23, 3, "#b4471f", 0.8) + blob(58, 32, 3.5, "#d9772f", 0.6);
  b += `<g clip-path="url(#dust-clip)" filter="url(#dust-blur)">${d}</g><clipPath id="dust-clip"><path d="${sphere}"/></clipPath>`;
  // skala uten tall
  const ly = H - 70;
  b += `<defs><linearGradient id="dust-grad"><stop offset="0" stop-color="#e3a44f" stop-opacity="0.15"/><stop offset="0.5" stop-color="#d9772f" stop-opacity="0.75"/><stop offset="1" stop-color="#b4471f"/></linearGradient></defs>`;
  b += text(170, ly - 12, "Støvkonsentrasjon", { size: 16, weight: 600 }) + `<rect x="170" y="${ly}" width="300" height="14" fill="url(#dust-grad)"/>` + text(170, ly + 36, "Lav", { size: 15, fill: MUTED }) + text(470, ly + 36, "Høy", { size: 15, anchor: "end", fill: MUTED });
  add(5, { id: "h2026-5", heading: "Støv i atmosfæren 7. april 2026", title: "Støvkonsentrasjon i atmosfæren 7. april 2026",
    desc: "Globus sentrert over Nord-Afrika. Høyest støvkonsentrasjon over sentrale og vestlige Sahara (Mali, Niger, Tsjad) og over Arabia og Midtøsten, og et mindre område over Iran og Sentral-Asia. Et belte med moderat konsentrasjon går fra Vest-Afrika over Atlanteren mot Karibia, og over Nord-Afrika mot India. Noe støv går nord mot Middelhavet. Lav konsentrasjon på sørlige halvkule, i polare strøk og over det meste av Europa. Skalaen går fra lav til høy uten tall.",
    w: W, h: H, minWidth: 420, body: b });
}

// ---------------------------------------------------------------- Oppg. 6 globalbedo årsmiddel land
{
  const W = 640, mapH = 320;
  const proj = geoEqualEarth().fitExtent([[10, 10], [W - 10, mapH - 10]], { type: "Sphere" } as any);
  const m = albedoMap(proj, 0, 10, "galb", [], [[60, 90, 0.25], [48, 60, 0.15], [-60, 48, 0.2], [-90, -60, 0.9]], [...RAIN(0.12), ...DESERT(0.42), [-42, 74, 9, 0.85], [-42, 78, 6, 0.9], [-100, 56, 10, 0.15], [90, 58, 18, 0.15]], "galb-nd", true);
  const H = mapH + 110;
  const body = `<defs>${hatchDef("galb-nd")}</defs>` + m + legendAlb(40, mapH + 50, 470, "Albedo (årsmiddel, land)") + `<rect x="528" y="${mapH + 50}" width="30" height="14" fill="url(#galb-nd)"/>` + text(528, mapH + 40, "Hav: ikke med", { size: 15, fill: MUTED });
  add(6, { id: "h2026-6", heading: "Modell av jordas albedo på land, årsmiddel", title: "Forskernes modell av jordas albedo på land gjennom ett år",
    desc: "Verdenskart der bare land er farget. Regnskog har albedo 0,1–0,15, barskog 0,1–0,2 og ørken 0,3–0,45. Grønland og Antarktis har 0,8–0,9. Albedoen øker mot polene og over sand. Kartet er et årsmiddel og viser ingen variasjon gjennom året. Havet er ikke med.",
    w: W, h: H, minWidth: 480, body });
}

// ---------------------------------------------------------------- Oppg. 8 klimadiagrammer
type Clim = { key: string; tMin: [number, number]; tMax: [number, number]; pMax: [number, number]; pMin: [number, number]; /** Nedbøren vises som et bånd mellom laveste og høyeste avleste verdi, uten sesong (Bluff, «jevn nedbør»). */ pBand?: boolean };
function series(min: [number, number], max: [number, number]) {
  // [verdi, måned 1–12]. Halv cosinus fra min til maks og tilbake, langs året.
  const [vmin, mmin] = min, [vmax, mmax] = max;
  const up = ((mmax - mmin + 12) % 12) || 12;
  const out: number[] = [];
  for (let m = 1; m <= 12; m++) {
    const k = ((m - mmin + 12) % 12);
    const frac = k <= up ? 0.5 - 0.5 * Math.cos((Math.PI * k) / up) : 0.5 + 0.5 * Math.cos((Math.PI * (k - up)) / (12 - up));
    out.push(vmin + (vmax - vmin) * frac);
  }
  return out;
}
{
  const places: [string, number, number, number, number][] = [
    // navn, lon, lat, dx, dy (etikett)
    ["Hooper Bay", -166.1, 61.5, 10, -10], ["Vancouver", -123.1, 49.25, 10, 22], ["Manila", 121.0, 14.6, -10, -10],
    ["Honolulu", -157.9, 21.3, 10, 22], ["Lima", -77.0, -12.05, -10, 22], ["Bluff", 168.35, -46.6, 10, 22],
  ];
  const W = 640, mapH = 330;
  const proj = geoNaturalEarth1().rotate([160, 0]).fitExtent([[16, 10], [W - 16, mapH]], rectGeo(105, -62, 290 - 360, 72) as any);
  proj.clipExtent([[0, 0], [W, mapH + 10]]);
  let b = `<rect x="0" y="0" width="${W}" height="${mapH + 10}" fill="${SEA}"/><path d="${pathD(proj, LAND110)}" fill="${LANDC}"/>`;
  for (const lat of [60, 30, 0, -30, -60]) {
    const [, y] = proj([-160, lat])!;
    b += `<line x1="70" y1="${f1(y)}" x2="${W}" y2="${f1(y)}" stroke="#c9d3da" stroke-width="1" stroke-dasharray="5 4" stroke-opacity="0.7"/>`;
    b += text(8, y + 5, lat === 0 ? "0°" : `${Math.abs(lat)}° ${lat > 0 ? "N" : "S"}`, { size: 15, fill: "#e8eef2", halo: false });
  }
  for (const [name, lon, lat, dx, dy] of places) {
    const [x, y] = proj([lon, lat])!;
    b += `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="#e0453a" stroke="#ffffff" stroke-width="2"/>`;
    b += `<text x="${f1(x + dx)}" y="${f1(y + dy)}" text-anchor="${dx < 0 ? "end" : "start"}" font-family="${FONT}" font-size="16" font-weight="700" fill="#ffffff" stroke="#0b1620" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${esc(name)}</text>`;
  }
  // diagrammer A–F
  const C: Clim[] = [
    { key: "A", tMin: [6, 7], tMax: [14, 1], pMax: [127, 6], pMin: [88, 12], pBand: true },
    { key: "B", tMin: [22, 2], tMax: [25, 8], pMax: [55, 12], pMin: [12, 7] },
    { key: "C", tMin: [16.5, 8], tMax: [22, 2], pMax: [40, 2], pMin: [8, 8] },
    { key: "D", tMin: [3, 1], tMax: [18, 7], pMax: [360, 11], pMin: [57, 7] },
    { key: "E", tMin: [-12, 1], tMax: [10.5, 7], pMax: [100, 8], pMin: [32, 2] },
    { key: "F", tMin: [25, 1], tMax: [28.5, 5], pMax: [330, 7], pMin: [20, 4] },
  ];
  const cw = 300, chh = 230, top0 = mapH + 40;
  const NOTE_H = 22;
  C.forEach((c, i) => {
    const ox = (i % 2) * (cw + 40), oy = top0 + Math.floor(i / 2) * (chh + 30);
    const px0 = ox + 56, px1 = ox + cw - 40, py0 = oy + 30, py1 = oy + chh - 34;
    const T = series(c.tMin, c.tMax), P = series(c.pMin, c.pMax);
    const pTop = c.pMax[0] > 200 ? 400 : c.pMax[0] > 100 ? 150 : 100;
    const tLo = Math.min(0, Math.floor(c.tMin[0] / 10) * 10), tHi = Math.max(30, Math.ceil(c.tMax[0] / 10) * 10);
    const xm = (m: number) => px0 + ((m - 0.5) / 12) * (px1 - px0);
    const yp = (v: number) => py1 - (v / pTop) * (py1 - py0);
    const yt = (v: number) => py1 - ((v - tLo) / (tHi - tLo)) * (py1 - py0);
    let g = text(Math.max(ox, 4), oy + 12, c.key, { size: 20, weight: 700 });
    g += `<line x1="${px0}" y1="${py1}" x2="${px1}" y2="${py1}" stroke="${MUTED}" stroke-width="1"/>`;
    const bw = ((px1 - px0) / 12) * 0.7;
    if (c.pBand) {
      // Søyler opp til laveste avleste verdi + skravert bånd opp til høyeste avleste verdi, like i alle måneder.
      const lo = c.pMin[0], hi = c.pMax[0];
      g += `<defs><pattern id="pb-${c.key}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${COLD}" fill-opacity="0.18"/><rect width="2.2" height="6" fill="${COLD}"/></pattern></defs>`;
      g += text((px0 + px1) / 2, py1 + 44, `Nedbør: jevn, ${nb(lo)}–${nb(hi)} mm`, { size: 15, weight: 600, anchor: "middle" });
      for (let k = 1; k <= 12; k++) {
        g += `<rect x="${f1(xm(k) - bw / 2)}" y="${f1(yp(lo))}" width="${f1(bw)}" height="${f1(py1 - yp(lo))}" fill="${COLD}"/>`;
        g += `<rect x="${f1(xm(k) - bw / 2)}" y="${f1(yp(hi))}" width="${f1(bw)}" height="${f1(yp(lo) - yp(hi))}" fill="url(#pb-${c.key})"/>`;
      }
      g += `<line x1="${f1(px0)}" y1="${f1(yp(hi))}" x2="${f1(px1)}" y2="${f1(yp(hi))}" stroke="${COLD}" stroke-width="1.5" stroke-dasharray="5 3"/>`;
      // etiketten står under båndet (over temperaturkurven), midt i diagrammet
            
    } else {
      P.forEach((v, k) => (g += `<rect x="${f1(xm(k + 1) - bw / 2)}" y="${f1(yp(v))}" width="${f1(bw)}" height="${f1(py1 - yp(v))}" fill="${COLD}"/>`));
    }
    g += `<polyline points="${T.map((v, k) => `${f1(xm(k + 1))},${f1(yt(v))}`).join(" ")}" fill="none" stroke="${WARM}" stroke-width="3" stroke-linejoin="round"/>`;
    for (const v of [0, pTop / 2, pTop]) g += text(px0 - 6, yp(v) + 5, nb(v), { size: 15, anchor: "end", fill: COLD, halo: false });
    for (let v = tLo; v <= tHi; v += 10) g += text(px1 + 6, yt(v) + 5, nb(v), { size: 15, fill: WARM, halo: false });
    "JFMAMJJASOND".split("").forEach((m, k) => (g += text(xm(k + 1), py1 + 18, m, { size: 15, anchor: "middle", fill: MUTED, halo: false })));
    g += text(px0 - 6, py0 - 10, "mm", { size: 15, anchor: "end", fill: COLD, halo: false }) + text(px1 + 6, py0 - 10, "°C", { size: 15, fill: WARM, halo: false });
    b += g;
  });
  const H = top0 + 3 * (chh + 30) + NOTE_H + 10;
  add(8, { id: "h2026-8", heading: "Seks klimadiagrammer rundt Stillehavet", title: "Kart med seks steder og seks klimadiagrammer A–F",
    desc: "Kart over Stillehavet med breddegradene 60° N, 30° N, 0°, 30° S og 60° S og seks steder: Hooper Bay, Vancouver, Manila, Honolulu, Lima og Bluff. Under kartet står seks klimadiagrammer, A–F, med månedlig nedbør (blå søyler, mm) og temperatur (rød linje, °C). A: 6–14 °C, nedbør 88–127 mm, jevn, vist som et bånd mellom laveste og høyeste avleste verdi uten sesong. B: 22–25 °C, nedbør 12–55 mm, mest om vinteren. C: 16,5–22 °C, nedbør 8–40 mm, svært tørt. D: 3–18 °C, nedbør 57–360 mm, mest om vinteren. E: −12 til 10,5 °C, nedbør 32–100 mm, mest på sensommeren. F: 25–28,5 °C, nedbør 20–330 mm, monsun juni–oktober.",
    w: W, h: H, minWidth: 520, body: b });
}

// ---------------------------------------------------------------- Oppg. 9 havstrømmer, CTD, T-S
function rho(S: number, T: number) {
  const rw = 999.842594 + 6.793952e-2 * T - 9.09529e-3 * T ** 2 + 1.001685e-4 * T ** 3 - 1.120083e-6 * T ** 4 + 6.536332e-9 * T ** 5;
  return rw + S * (0.824493 - 4.0899e-3 * T + 7.6438e-5 * T ** 2 - 8.2467e-7 * T ** 3 + 5.3875e-9 * T ** 4) + S ** 1.5 * (-5.72466e-3 + 1.0227e-4 * T - 1.6546e-6 * T ** 2) + 4.8314e-4 * S ** 2;
}
function arrowHead(x: number, y: number, angle: number, color: string) {
  const a = 12, w = 7;
  const p = [[x, y], [x - a * Math.cos(angle) + w * Math.sin(angle), y - a * Math.sin(angle) - w * Math.cos(angle)], [x - a * Math.cos(angle) - w * Math.sin(angle), y - a * Math.sin(angle) + w * Math.cos(angle)]];
  return `<path d="M${p.map((q) => q.map(f1).join(",")).join("L")}Z" fill="${color}"/>`;
}
{
  // (a) kart
  const W = 640, H = 420;
  const proj = geoNaturalEarth1().rotate([180, 0]).fitExtent([[10, 10], [W - 10, H - 50]], rectGeo(105, -42, -70, 68) as any);
  proj.clipExtent([[0, 0], [W, H - 40]]);
  let b = `<rect x="0" y="0" width="${W}" height="${H - 40}" fill="${SEA}"/><path d="${pathD(proj, LAND110)}" fill="${LANDC}"/>`;
  // navn, varm?, punkter (lon, lat), etikettpunkt (lon, lat), anker
  const currents: [string, boolean, [number, number][], [number, number], "start" | "middle" | "end"][] = [
    ["Kuroshio", true, [[122, 22], [126, 27.5], [133, 32], [141, 35.5]], [124, 31.5], "end"],
    ["Oyashio", false, [[163, 54], [156, 48.5], [147, 43]], [158, 53.5], "end"],
    ["Nordlige\nStillehavsstrøm", true, [[146, 38.5], [165, 41], [-170, 42.5], [-142, 45]], [-166, 35.5], "middle"],
    ["Alaskastrømmen", false, [[-137, 51], [-139, 56.5], [-150, 59.5], [-162, 56.5]], [-150, 64.5], "middle"],
    ["Californiastrømmen", false, [[-130, 46], [-123, 35], [-115, 24]], [-121, 27], "start"],
    ["Nordlige ekvatorialstrøm", true, [[-112, 17], [-140, 16], [180, 15], [132, 16]], [157, 10.6], "middle"],
    ["Ekvatoriale motstrøm", true, [[132, 6], [170, 6], [-150, 6], [-95, 6]], [-160, -1], "middle"],
    ["Sørlige ekvatorialstrøm", true, [[-85, -9], [-120, -10], [-170, -11], [160, -12]], [-140, -16.5], "middle"],
    ["Østaustralske strøm", true, [[156, -15], [155.5, -25], [152.5, -35]], [158, -28], "start"],
  ];
  let labels = "";
  for (const [name, warm, pts, lp, anchor] of currents) {
    const dense: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 10; k++) {
      const [a0, b0] = pts[i], [a1, b1] = pts[i + 1];
      let dl = a1 - a0; if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
      dense.push([a0 + (dl * k) / 10, b0 + ((b1 - b0) * k) / 10]);
    }
    dense.push(pts[pts.length - 1]);
    const xy = dense.map((p) => proj(p)!);
    const color = warm ? WARM : COLD;
    b += `<polyline points="${xy.slice(0, -1).map((q) => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    const [x1, y1] = xy[xy.length - 2], [x2, y2] = xy[xy.length - 1];
    b += arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), color);
    const [lx, ly] = proj(lp)!;
    name.split("\n").forEach((part, i) => (labels += text(lx, ly + i * 17, part, { size: 15, weight: 600, anchor, halo: true })));
  }
  b += labels;
  b += `<line x1="20" y1="${H - 20}" x2="60" y2="${H - 20}" stroke="${WARM}" stroke-width="4"/>` + text(68, H - 14, "Varm strøm", { size: 15 });
  b += `<line x1="200" y1="${H - 20}" x2="240" y2="${H - 20}" stroke="${COLD}" stroke-width="4"/>` + text(248, H - 14, "Kald strøm", { size: 15 });
  add(9, { id: "h2026-9a", heading: "Overflatestrømmer i Stillehavet", title: "Kart over overflatestrømmer i Stillehavet",
    desc: "Kart over Stillehavet med varme strømmer i rødt og kalde i blått. Kalde: Oyashio, Alaskastrømmen og Californiastrømmen. Varme: Kuroshio, Nordlige Stillehavsstrøm, Nordlige og Sørlige ekvatorialstrøm, Ekvatoriale motstrøm og Østaustralske strøm. Kuroshio møter Oyashio øst for Japan, i det nordvestlige Stillehavet.",
    w: W, h: H, minWidth: 480, body: b });

  // (b) CTD-profiler
  const D = [0, 50, 100, 200, 300, 500, 800, 1000, 1500, 2000];
  const KT = [26.0, 25.5, 23, 18.5, 14, 8, 4.5, 3.5, 2.5, 2.1], OT = [8.0, 6.5, 4.0, 3.0, 2.5, 2.2, 2.0, 1.8, 1.7, 1.5];
  const KS = [34.7, 34.8, 34.9, 34.8, 34.6, 34.3, 34.4, 34.5, 34.55, 34.6], OS = [32.8, 33.1, 33.4, 33.7, 33.9, 34.1, 34.3, 34.4, 34.5, 34.6];
  const W2 = 640, H2 = 470;
  let c = "";
  const panel = (ox: number, label: string, xmin: number, xmax: number, ticks: number[], K: number[], O: number[], dec: number) => {
    const x0 = ox + 70, x1 = ox + 290, y0 = 60, y1 = H2 - 70;
    const X = (v: number) => x0 + ((v - xmin) / (xmax - xmin)) * (x1 - x0);
    const Y = (d: number) => y0 + (d / 2000) * (y1 - y0);
    let g = text((x0 + x1) / 2, 28, label, { size: 16, weight: 600, anchor: "middle" });
    g += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="${MUTED}" stroke-width="1"/>`;
    for (const t of ticks) g += `<line x1="${f1(X(t))}" y1="${y0}" x2="${f1(X(t))}" y2="${y1}" stroke="${GRID}" stroke-width="1"/>` + text(X(t), y0 - 8, nb(t, dec), { size: 15, anchor: "middle", fill: MUTED, halo: false });
    for (const d of [0, 500, 1000, 1500, 2000]) g += text(x0 - 8, Y(d) + 5, nb(d), { size: 15, anchor: "end", fill: MUTED, halo: false });
    for (const [vals, col] of [[K, WARM], [O, COLD]] as const) {
      g += `<polyline points="${vals.map((v, i) => `${f1(X(v))},${f1(Y(D[i]))}`).join(" ")}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`;
      g += vals.map((v, i) => `<circle cx="${f1(X(v))}" cy="${f1(Y(D[i]))}" r="3.5" fill="${col}"/>`).join("");
    }
    return g;
  };
  c += panel(0, "Temperatur (°C)", 0, 30, [0, 10, 20, 30], KT, OT, 0);
  c += panel(320, "Salinitet", 32.5, 35, [32.5, 33.5, 34.5], KS, OS, 1);
  c += text(18, (60 + H2 - 70) / 2, "Dybde (m)", { size: 15, anchor: "middle", rotate: -90, fill: MUTED, halo: false });
  c += `<line x1="70" y1="${H2 - 28}" x2="104" y2="${H2 - 28}" stroke="${WARM}" stroke-width="3"/>` + text(112, H2 - 22, "Kuroshio", { size: 15 });
  c += `<line x1="250" y1="${H2 - 28}" x2="284" y2="${H2 - 28}" stroke="${COLD}" stroke-width="3"/>` + text(292, H2 - 22, "Oyashio", { size: 15 });
  add(9, { id: "h2026-9b", heading: "CTD-data fra Kuroshio og Oyashio", title: "Temperatur og salinitet mot dybde i Kuroshio og Oyashio",
    desc: "To profiler fra 0 til 2000 m. Temperatur: Kuroshio 26 °C ved overflaten, 23 °C ved 100 m, 18,5 ved 200 m, 8 ved 500 m og 2,1 ved 2000 m. Oyashio 8 °C ved overflaten, 4 ved 100 m, 2,2 ved 500 m og 1,5 ved 2000 m. Salinitet: Kuroshio 34,7 ved overflaten, høyest 34,9 ved 100 m, lavest 34,3 ved 500 m og 34,6 ved 2000 m. Oyashio øker fra 32,8 ved overflaten til 34,6 ved 2000 m.",
    w: W2, h: H2, minWidth: 480, body: c });

  // (c) T-S-diagram med isopyknaler, uten markører (eleven skal plassere dem)
  const W3 = 640, H3 = 560;
  const x0 = 80, x1 = 560, y0 = 60, y1 = 480;
  const X = (s: number) => x0 + ((s - 30) / 6) * (x1 - x0);
  const Y = (t: number) => y1 - ((t + 2) / 32) * (y1 - y0);
  let t = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="${MUTED}" stroke-width="1"/>`;
  for (let k = 0; k <= 21; k++) {
    const r = 1018 + k * 0.5;
    const pts: [number, number][] = [];
    for (let s = 30; s <= 36.0001; s += 0.05) {
      let lo = -2, hi = 30;
      const fl = rho(s, lo) - r, fh = rho(s, hi) - r;
      if (fl * fh > 0) continue;
      for (let it = 0; it < 40; it++) { const mid = (lo + hi) / 2; if ((rho(s, mid) - r) * fl > 0) lo = mid; else hi = mid; }
      pts.push([X(s), Y((lo + hi) / 2)]);
    }
    if (pts.length < 2) continue;
    t += `<polyline points="${pts.map((p) => p.map(f1).join(",")).join(" ")}" fill="none" stroke="#8fa3b0" stroke-width="${k % 2 === 0 ? 1.6 : 0.9}" stroke-dasharray="${k % 2 === 0 ? "none" : "4 3"}"/>`;
    if (k % 2 === 0) {
      const [lx, ly] = pts[pts.length - 1];
      const onTop = lx < x1 - 2;
      const label = nb(r / 1000, 4);
      t += onTop ? text(lx, y0 - 10, label, { size: 15, anchor: "middle", fill: MUTED, halo: false, rotate: -40 }) : text(x1 + 8, ly + 5, label, { size: 15, fill: MUTED, halo: false });
    }
  }
  for (let s = 30; s <= 36; s += 1) t += text(X(s), y1 + 22, nb(s), { size: 15, anchor: "middle", fill: MUTED, halo: false });
  for (let tt = 0; tt <= 30; tt += 5) t += text(x0 - 8, Y(tt) + 5, nb(tt), { size: 15, anchor: "end", fill: MUTED, halo: false });
  t += text((x0 + x1) / 2, y1 + 50, "Salinitet", { size: 15, anchor: "middle", fill: MUTED, halo: false });
  t += text(24, (y0 + y1) / 2, "Temperatur (°C)", { size: 15, anchor: "middle", rotate: -90, fill: MUTED, halo: false });
  t += text(x1 + 8, H3 - 14, "kg/dm³", { size: 15, fill: MUTED, halo: false });
  add(9, { id: "h2026-9c", heading: "T-S-diagram med isopyknaler", title: "T-S-diagram med isopyknaler fra 1,0180 til 1,0285 kg/dm³",
    desc: "Diagram med salinitet 30–36 på førsteaksen og temperatur −2 til 30 °C på andreaksen. Linjene viser konstant tetthet fra 1,0180 kg/dm³ øverst til venstre til 1,0285 kg/dm³ nederst til høyre, med 0,0005 mellom hver linje. Hver andre linje er merket. Diagrammet har ingen markører: oppgaven er å plassere overflatevannet fra de to stasjonene.",
    w: W3, h: H3, minWidth: 480, body: t });
}

// ---------------------------------------------------------------- Oppg. 12 Japan
type PSym = [string, number, number, string?]; // "H 1016", lon, lat, ekstra
function frontSymbols(proj: GeoProjection, pts: [number, number][], kind: "stationary" | "cold" | "warm") {
  const dense: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 20; k++) dense.push([pts[i][0] + ((pts[i + 1][0] - pts[i][0]) * k) / 20, pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * k) / 20]);
  dense.push(pts[pts.length - 1]);
  const xy = dense.map((p) => proj(p)!);
  const col = kind === "warm" ? WARM : COLD;
  let s = kind === "stationary"
    ? `<polyline points="${xy.map((q) => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${WARM}" stroke-width="3"/><polyline points="${xy.map((q) => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${COLD}" stroke-width="3" stroke-dasharray="14 14"/>`
    : `<polyline points="${xy.map((q) => q.map(f1).join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="3"/>`;
  // symboler hver ~34 px
  let acc = 0, n = 0;
  for (let i = 1; i < xy.length; i++) {
    const [ax, ay] = xy[i - 1], [bx, by] = xy[i];
    const seg = Math.hypot(bx - ax, by - ay);
    acc += seg;
    if (acc < 34) continue;
    acc = 0;
    const ang = Math.atan2(by - ay, bx - ax);
    const nx = Math.sin(ang), ny = -Math.cos(ang);
    const isWarm = kind === "warm" || (kind === "stationary" && n % 2 === 0);
    const side = kind === "stationary" && !isWarm ? -1 : 1;
    if (isWarm) {
      const r = 7;
      s += `<path d="M${f1(bx - r * Math.cos(ang))},${f1(by - r * Math.sin(ang))} A${r},${r} 0 0 ${side > 0 ? 1 : 0} ${f1(bx + r * Math.cos(ang))},${f1(by + r * Math.sin(ang))}Z" fill="${WARM}" transform="translate(${f1(nx * 0 * side)} ${f1(ny * 0)})"/>`;
    } else {
      const a = 8, h = 10 * side;
      s += `<path d="M${f1(bx - a * Math.cos(ang))},${f1(by - a * Math.sin(ang))}L${f1(bx + a * Math.cos(ang))},${f1(by + a * Math.sin(ang))}L${f1(bx - nx * h)},${f1(by - ny * h)}Z" fill="${COLD}"/>`;
    }
    n++;
  }
  return s;
}
{
  const W = 640, H = 470;
  const mk = () => geoMercator().fitExtent([[0, 0], [W, H]], rectGeo(112, 22, 163, 50) as any).clipExtent([[0, 0], [W, H]]);
  const base = (proj: GeoProjection) => `<rect x="0" y="0" width="${W}" height="${H}" fill="${SEA}"/><path d="${pathD(proj, LAND50)}" fill="${LANDC}"/>`;
  const wak: [number, number] = [135.17, 34.23];
  const pin = (proj: GeoProjection) => { const [x, y] = proj(wak)!; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="6.5" fill="#ffd84d" stroke="#0b1620" stroke-width="2"/>`; };
  const lab = (proj: GeoProjection, lon: number, lat: number, s: string, o: TOpt = {}) => { const [x, y] = proj([lon, lat])!; return text(x, y, s, { size: 16, weight: 600, fill: "#ffffff", ...o, halo: false }) .replace('fill="#ffffff"', `fill="${o.fill ?? "#ffffff"}" stroke="#0b1620" stroke-width="4" paint-order="stroke" stroke-linejoin="round"`); };
  const press = (proj: GeoProjection, items: PSym[]) => items.map(([s, lon, lat, extra]) => {
    const [x, y] = proj([lon, lat])!;
    const isH = s.startsWith("H");
    const col = isH ? "#7cc4ff" : "#ff8a7a";
    return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" font-family="${FONT}" font-size="26" font-weight="800" fill="${col}" stroke="#0b1620" stroke-width="4" paint-order="stroke">${isH ? "H" : "L"}</text>` +
      `<text x="${f1(x)}" y="${f1(y + 20)}" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="700" fill="#ffffff" stroke="#0b1620" stroke-width="4" paint-order="stroke">${esc(s.slice(2))}</text>` +
      (extra ? `<text x="${f1(x)}" y="${f1(y + 38)}" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="600" fill="#ffffff" stroke="#0b1620" stroke-width="4" paint-order="stroke">${esc(extra)}</text>` : "");
  }).join("");

  // 1 kart
  { const p = mk(); let b = base(p) + `<path d="${pathD(p, BORDERS50)}" fill="none" stroke="#9fb0a0" stroke-width="1" stroke-opacity="0.6"/>`;
    b += pin(p) + lab(p, 135.6, 33.55, "Wakayama", { anchor: "start", fill: "#ffffff" });
    b += lab(p, 142.8, 43.6, "Hokkaido", { anchor: "middle" }) + lab(p, 139.6, 37.0, "Honshu", { anchor: "middle" }) + lab(p, 130.7, 32.2, "Kyushu", { anchor: "end" }) + lab(p, 133.4, 33.35, "Shikoku", { anchor: "middle", size: 15 } as any);
    b += lab(p, 134, 40, "Japanhavet", { italic: true, weight: 500, fill: "#cfe3f2", anchor: "middle" }) + lab(p, 150, 30, "Stillehavet", { italic: true, weight: 500, fill: "#cfe3f2", anchor: "middle" });
    b += lab(p, 127.6, 37.5, "Korea", { anchor: "middle", weight: 500 }) + lab(p, 116, 31, "Kina", { anchor: "middle", weight: 500 });
    add(12, { id: "h2026-12a", heading: "Kart over Japan med Wakayama", title: "Kart over Japan med Wakayama", desc: "Kart over Japan og nabolandene. Wakayama ligger sør på Honshu, ved ca. 34° N og 135° Ø, på vestsiden av Kii-halvøya.", w: W, h: H, minWidth: 460, body: b }); }

  // 2 vær kl. 09 UTC: temperatur, nedbør, skyer
  { const p = mk();
    let b = `<rect x="0" y="0" width="${W}" height="${H}" fill="${SEA}"/><clipPath id="jp-land"><path d="${pathD(p, LAND50)}"/></clipPath>`;
    b += `<path d="${pathD(p, LAND50)}" fill="${LANDC}"/>`;
    b += `<g clip-path="url(#jp-land)"><path d="${pathD(p, rectGeo(129.6, 30, 142, 35.6))}" fill="#e0763f"/><path d="${pathD(p, rectGeo(138, 38, 147, 46))}" fill="#e7c34a"/><path d="${pathD(p, rectGeo(136.6, 35.3, 139.4, 37.2))}" fill="#9bc46a"/><path d="${pathD(p, rectGeo(139, 36.2, 141.5, 38))}" fill="#e7c34a"/></g>`;
    b += `<defs><pattern id="jp-rain" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="10" height="10" fill="none"/><rect width="3" height="10" fill="#2f74c8"/></pattern></defs>`;
    b += `<g clip-path="url(#jp-land)"><path d="${pathD(p, rectGeo(139.5, 39.5, 146, 46))}" fill="url(#jp-rain)"/><path d="${pathD(p, rectGeo(132, 35.2, 140, 38.2))}" fill="url(#jp-rain)"/><path d="${pathD(p, rectGeo(129.6, 30.5, 132.2, 34))}" fill="url(#jp-rain)"/></g>`;
    // skybånd fra satellittbildet (SV–NØ sør for Japan)
    b += `<defs><filter id="jp-cloud" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="10"/></filter></defs>`;
    const band = [[112, 23.5], [120, 26], [128, 29], [134, 31.2], [141, 32.6], [150, 34.5], [160, 37]] as [number, number][];
    {
      // Skybåndet tegnes som en fylt flate (ikke strek), slik at etiketter kan ligge oppå.
      const xy = band.map((q) => p(q)!);
      const up: string[] = [], down: string[] = [];
      xy.forEach(([x, y], i) => {
        const [ax, ay] = xy[Math.max(0, i - 1)], [bx, by] = xy[Math.min(xy.length - 1, i + 1)];
        const ang = Math.atan2(by - ay, bx - ax), nx = -Math.sin(ang) * 20, ny = Math.cos(ang) * 20;
        up.push(`${f1(x + nx)},${f1(y + ny)}`);
        down.unshift(`${f1(x - nx)},${f1(y - ny)}`);
      });
      b += `<polygon points="${up.concat(down).join(" ")}" fill="#f2f5f8" fill-opacity="0.55" filter="url(#jp-cloud)"/>`;
    }
    b += pin(p) + lab(p, 135.5, 33.75, "Wakayama", { anchor: "start", fill: "#ffffff", size: 15 } as any);
    // tegnforklaring
    const L = [["#e0763f", "25–30 °C"], ["#e7c34a", "20–25 °C"], ["#9bc46a", "15–20 °C"]];
    b += `<rect x="10" y="${H - 132}" width="196" height="122" rx="8" fill="#0b1620" fill-opacity="0.82"/>`;
    L.forEach(([c, s], i) => (b += `<rect x="22" y="${H - 120 + i * 24}" width="18" height="14" fill="${c}"/>` + `<text x="48" y="${H - 108 + i * 24}" font-family="${FONT}" font-size="15" fill="#ffffff">${s}</text>`));
    b += `<rect x="22" y="${H - 48}" width="18" height="14" fill="url(#jp-rain)"/><text x="48" y="${H - 36}" font-family="${FONT}" font-size="15" fill="#ffffff">Regn</text>`;
    b += `<rect x="22" y="${H - 26}" width="18" height="10" rx="5" fill="#f2f5f8" fill-opacity="0.7"/><text x="48" y="${H - 16}" font-family="${FONT}" font-size="15" fill="#ffffff">Skybånd</text>`;
    add(12, { id: "h2026-12b", heading: "Temperatur, nedbør og skyer 15. juni kl. 09 UTC", title: "Temperatur, nedbør og skybånd over Japan 15. juni 2026 kl. 09 UTC",
      desc: "Wakayama og Sør-Japan har 25–30 °C, Tohoku og Hokkaido 20–25 °C og indre Honshu 15–20 °C. Det regner i Nord-Japan, langs kysten mot Japanhavet og på Kyushu. Indre Honshu er skyet. Wakayama har mest sol og litt skyer. Et langt skybånd (fronten) går fra Sør-Kina og Taiwan mot nordøst, sør for Japan, med Wakayama like nord for båndet.",
      w: W, h: H, minWidth: 460, body: b }); }

  const panelMap = (id: string, heading: string, title: string, desc: string, fronts: [("stationary" | "cold" | "warm"), [number, number][]][], ps: PSym[], extraLabels = "") => {
    const p = mk();
    let b = base(p);
    for (const [k, pts] of fronts) b += frontSymbols(p, pts, k);
    b += pin(p) + press(p, ps) + extraLabels;
    add(12, { id, heading, title, desc, w: W, h: H, minWidth: 460, body: b });
  };
  {
    const p = mk(); const fog = (lon: number, lat: number) => lab(p, lon, lat, "FOG", { size: 15, fill: "#d6dde3", anchor: "middle" });
    panelMap("h2026-12c", "Analysekart 15. juni kl. 06 UTC", "Analysekart 15. juni 2026 kl. 06 UTC",
      "En stasjonær front ligger langs ca. 30–33° N fra Sør-Kina til like sør for Kii-halvøya og videre til et lavtrykk på 1004 hPa sør-sørøst for Japan, som beveger seg med 20 knop og har kulingvarsel. Høytrykk 1016 hPa over Japanhavet og Korea er nesten stillestående. Lavtrykk 996 hPa over Kina beveger seg sakte. Lavtrykk 1010 hPa nord for Japan. Tåke nær Korea, i Japanhavet og sør for Japan. Wakayama er merket med gul prikk.",
      [["stationary", [[113, 27.5], [120, 29.5], [127, 31], [132, 32.6], [135.5, 33.1], [139, 32.2], [142, 31]]]],
      [["L 996", 116, 33, "sakte"], ["H 1016", 131, 39, "nesten stille"], ["L 1010", 145, 47], ["L 1004", 142, 29.2, "20 knop, kuling"]],
      fog(125, 36) + fog(136.5, 41.5) + fog(146, 33.5));
  }
  panelMap("h2026-12d", "Prognose 24 timer: 16. juni kl. 06 UTC", "24-timers prognosekart, gyldig 16. juni 2026 kl. 06 UTC",
    "Den stasjonære fronten ligger fortsatt langs ca. 30–33° N over Sørvest-Japan mot 135–140° Ø og går over i en kaldfront og en varmfront rundt et lavtrykk på 1008 hPa øst for Japan. Høytrykk 1014 hPa over Korea og Japanhavet, 1018 hPa nær Sørvest-Japan og 1032 hPa i Stillehavet.",
    [["stationary", [[114, 28], [122, 30], [129, 31.5], [134, 32.4], [139, 33.2]]], ["warm", [[147, 36.5], [154, 36], [159, 34]]], ["cold", [[147, 36.5], [143, 33], [137, 30.5], [131, 29]]]],
    [["H 1014", 129, 39.5], ["H 1018", 125, 26.5], ["L 1008", 147.5, 38.8], ["H 1032", 157, 44]]);
  panelMap("h2026-12e", "Prognose 48 timer: 17. juni kl. 06 UTC", "48-timers prognosekart, gyldig 17. juni 2026 kl. 06 UTC",
    "Den stasjonære fronten er trukket nordover og ligger nær eller over Wakayama. Et nytt lavtrykk på 1012 hPa ligger på fronten rett sør-sørvest for Wakayama. Lavtrykk på 1006–1008 hPa over Korea og vest for Japan, og lavtrykkene trekker østover. Et lavtrykk på 1006 hPa i Stillehavet har kaldfront og varmfront. Høytrykk 1032 hPa i Stillehavet.",
    [["stationary", [[116, 30.5], [124, 32], [130, 33.2], [134.6, 33.4], [138, 34.6], [144, 35.6]]], ["warm", [[155, 38], [160, 36.5]]], ["cold", [[155, 38], [151, 34], [147, 31]]]],
    [["L 1012", 134.2, 31.4], ["L 1006–1008", 126.5, 38.6], ["L 1006", 155.5, 40.5], ["H 1032", 157.5, 46.8]]);
  // tegnforklaring som egen liten figur
  { let b = "";
    const p = (x: number, y: number, k: "stationary" | "cold" | "warm", s: string) => {
      const proj = geoMercator().scale(1).translate([0, 0]);
      void proj;
      const yy = y;
      let g = "";
      if (k === "warm") g += `<line x1="${x}" y1="${yy}" x2="${x + 70}" y2="${yy}" stroke="${WARM}" stroke-width="3"/>` + [18, 52].map((dx) => `<path d="M${x + dx - 7},${yy} A7,7 0 0 1 ${x + dx + 7},${yy}Z" fill="${WARM}"/>`).join("");
      if (k === "cold") g += `<line x1="${x}" y1="${yy}" x2="${x + 70}" y2="${yy}" stroke="${COLD}" stroke-width="3"/>` + [18, 52].map((dx) => `<path d="M${x + dx - 8},${yy}L${x + dx + 8},${yy}L${x + dx},${yy - 10}Z" fill="${COLD}"/>`).join("");
      if (k === "stationary") g += `<line x1="${x}" y1="${yy}" x2="${x + 70}" y2="${yy}" stroke="${WARM}" stroke-width="3"/><line x1="${x}" y1="${yy}" x2="${x + 70}" y2="${yy}" stroke="${COLD}" stroke-width="3" stroke-dasharray="14 14"/>` + `<path d="M${x + 11},${yy} A7,7 0 0 1 ${x + 25},${yy}Z" fill="${WARM}"/><path d="M${x + 44},${yy}L${x + 60},${yy}L${x + 52},${yy + 10}Z" fill="${COLD}"/>`;
      return g + text(x + 86, yy + 6, s, { size: 16, halo: false });
    };
    b += p(16, 32, "warm", "Varmfront") + p(16, 74, "cold", "Kaldfront") + p(16, 116, "stationary", "Stasjonær front");
    b += `<text x="352" y="40" font-family="${FONT}" font-size="24" font-weight="800" fill="#7cc4ff" text-anchor="middle">H</text>` + text(376, 38, "Høytrykk (hPa)", { size: 16, halo: false });
    b += `<text x="352" y="82" font-family="${FONT}" font-size="24" font-weight="800" fill="#ff8a7a" text-anchor="middle">L</text>` + text(376, 80, "Lavtrykk (hPa)", { size: 16, halo: false });
    b += `<circle cx="352" cy="117" r="6.5" fill="#ffd84d" stroke="#0b1620" stroke-width="2"/>` + text(376, 122, "Wakayama", { size: 16, halo: false });
    add(12, { id: "h2026-12f", heading: "Tegnforklaring til kartene", title: "Tegnforklaring til analysekart og prognosekart", desc: "Varmfront: rød linje med halvsirkler. Kaldfront: blå linje med trekanter. Stasjonær front: vekselvis rød og blå linje med halvsirkler og trekanter på hver sin side. H er høytrykk og L lavtrykk, med trykket i hPa under. Gul prikk er Wakayama.", w: W, h: 150, minWidth: 460, body: b }); }
}

// ---------------------------------------------------------------- Oppg. 13 regioner A–D
{
  const W = 640, H = 400;
  const proj = geoNaturalEarth1().rotate([170, 0]).fitExtent([[10, 10], [W - 10, H - 10]], rectGeo(100, -50, -60, 55) as any);
  proj.clipExtent([[0, 0], [W, H]]);
  let b = `<rect x="0" y="0" width="${W}" height="${H}" fill="${SEA}"/><path d="${pathD(proj, LAND110)}" fill="${LANDC}"/>`;
  const R: [string, number, number, number, number, number, number][] = [
    ["A", 120, -20, 150, -10, -14, 0], ["B", -120, 33, -113, 42, 10, 0], ["C", -75, -30, -68, -15, 10, 0], ["D", -160, 19, -155, 23, -14, 0],
  ];
  for (const [k, lon0, lat0, lon1, lat1, dx] of R) {
    b += `<path d="${pathD(proj, rectGeo(lon0, lat0, lon1, lat1))}" fill="#ffd84d" fill-opacity="0.28" stroke="#ffd84d" stroke-width="2.5"/>`;
    const [x0, y0] = proj([dx < 0 ? lon0 : lon1, (lat0 + lat1) / 2])!;
    b += `<text x="${f1(x0 + dx)}" y="${f1(y0 + 8)}" text-anchor="${dx < 0 ? "end" : "start"}" font-family="${FONT}" font-size="24" font-weight="800" fill="#ffd84d" stroke="#0b1620" stroke-width="4" paint-order="stroke">${k}</text>`;
  }
  add(13, { id: "h2026-13", heading: "Fire regioner rundt Stillehavet", title: "Kart med regionene A–D rundt Stillehavet",
    desc: "Kart over Stillehavet med fire markerte regioner: A nordlige Australia (Queensland og Northern Territory, ca. 10–20° S, 120–150° Ø), B Mojave-ørkenen i California (ca. 33–42° N, 113–120° V), C Atacama-ørkenen i Chile og Peru (ca. 15–30° S, 68–75° V) og D Hawaii (ca. 20° N, 155–160° V).",
    w: W, h: H, minWidth: 460, body: b });
}

// ---------------------------------------------------------------- Oppg. 18 solflekker (skjematisk)
{
  const W = 640, H = 380;
  const x0 = 64, x1 = 620, y0 = 30, y1 = 310;
  const X = (yr: number) => x0 + ((yr - 1600) / 425) * (x1 - x0);
  const Y = (v: number) => y1 - (v / 300) * (y1 - y0);
  // omhylning gjennom de avleste punktene; ingenting før 1645 er avlest
  const env: [number, number][] = [[1645, 0], [1715, 0], [1722, 100], [1780, 260], [1790, 100], [1810, 50], [1830, 100], [1845, 180], [1957, 270], [2012, 100], [2020, 100]];
  const envAt = (yr: number) => { for (let i = 0; i < env.length - 1; i++) if (yr >= env[i][0] && yr <= env[i + 1][0]) { const [a, va] = env[i], [b2, vb] = env[i + 1]; return va + ((vb - va) * (yr - a)) / (b2 - a); } return 0; };
  // Sykluser: toppene ligger ca. 11 år fra hverandre og er låst til de avleste toppene 1780 og 1957.
  // Hver syklus stiger raskt (ca. 4 år) og faller langsomt (ca. 7 år), som en typisk solflekksyklus.
  const peaks: number[] = [];
  for (let k = 5; k >= 1; k--) peaks.push(1780 - 11 * k);
  for (let k = 0; k <= 16; k++) peaks.push(1780 + (177 / 16) * k);
  for (let k = 1; k <= 5; k++) peaks.push(1957 + 11 * k);
  const shape = (yr: number) => peaks.reduce((acc, P) => {
    const h = envAt(P);
    const w = yr < P ? 2.2 : 3.4;
    return acc + h * Math.exp(-(((yr - P) / w) ** 2));
  }, 0);
  const pts: string[] = [];
  for (let yr = 1645; yr <= 2015; yr += 0.25) pts.push(`${f1(X(yr))},${f1(Y(yr < 1715 ? 0 : shape(yr)))}`);
  let b = `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="${MUTED}" stroke-width="1"/>`;
  for (const v of [0, 100, 200, 300]) b += `<line x1="${x0}" y1="${f1(Y(v))}" x2="${x1}" y2="${f1(Y(v))}" stroke="${GRID}" stroke-width="1"/>` + text(x0 - 8, Y(v) + 5, nb(v), { size: 15, anchor: "end", fill: MUTED, halo: false });
  for (const yr of [1600, 1700, 1800, 1900, 2000]) b += text(X(yr), y1 + 22, String(yr), { size: 15, anchor: "middle", fill: MUTED, halo: false });
  b += `<rect x="${f1(X(1645))}" y="${y0}" width="${f1(X(1715) - X(1645))}" height="${y1 - y0}" fill="#3f8fd8" fill-opacity="0.18"/>`;
  b += text((X(1645) + X(1715)) / 2, y0 + 40, "Maunder-", { size: 15, weight: 600, anchor: "middle" }) + text((X(1645) + X(1715)) / 2, y0 + 58, "minimum", { size: 15, weight: 600, anchor: "middle" });
  b += `<polyline points="${pts.join(" ")}" fill="none" stroke="#c9d3da" stroke-width="1.4" stroke-opacity="0.9"/>`;
  // avleste ankerpunkter
  b += `<rect x="${f1(X(1790))}" y="${f1(Y(100))}" width="${f1(X(1830) - X(1790))}" height="${f1(Y(50) - Y(100))}" fill="${WARM}" fill-opacity="0.25" stroke="${WARM}" stroke-width="1.5"/>`;
  for (const [yr, v] of [[1780, 260], [1957, 270], [2012, 100]]) b += `<circle cx="${f1(X(yr))}" cy="${f1(Y(v))}" r="5.5" fill="${WARM}" stroke="${HALO}" stroke-width="2"/>`;
  b += text(X(1780) - 10, Y(260) - 10, "ca. 260", { size: 15, weight: 600, anchor: "end" });
  b += text(X(1957), Y(270) - 12, "ca. 270", { size: 15, weight: 600, anchor: "middle" });
  b += `<line x1="${f1(X(2012))}" y1="${f1(Y(100) - 8)}" x2="${f1(X(2008))}" y2="${f1(Y(100) - 40)}" stroke="${MUTED}" stroke-width="1.2"/>`;
  b += text(X(2008), Y(100) - 46, "ca. 100", { size: 15, weight: 600, anchor: "middle" });
  b += text(X(1810), Y(100) - 10, "50–100", { size: 15, weight: 600, anchor: "middle" });
  b += text(X(1622), Y(150), "ikke", { size: 15, anchor: "middle", fill: MUTED, halo: false }) + text(X(1622), Y(150) + 18, "avlest", { size: 15, anchor: "middle", fill: MUTED, halo: false });
  b += text(x0 - 48, (y0 + y1) / 2, "Antall solflekker", { size: 15, anchor: "middle", rotate: -90, fill: MUTED, halo: false });
  b += text((x0 + x1) / 2, H - 16, "År", { size: 15, anchor: "middle", fill: MUTED, halo: false });
  add(18, { id: "h2026-18", heading: "Solflekker fra 1600 til i dag (skjematisk)", title: "Skjematisk kurve over antall solflekker fra 1600 til i dag",
    desc: "Kurve med en solflekksyklus på ca. 11 år. Under Maunder-minimum, ca. 1645–1715, er antallet nær null. Etter Maunder-minimum ligger toppene på ca. 100–260, med ca. 260 rundt 1780. Rundt 1790–1830 er toppene lave, ca. 50–100. Den høyeste toppen er rundt 1957, ca. 270. Kurven slutter rundt 2010–2015 på ca. 100. Før 1645 er ingenting avlest.",
    w: W, h: H, minWidth: 460, body: b });
}

// ---------------------------------------------------------------- Oppg. 19 solsyklus 25
{
  const W = 640, H = 440;
  const x0 = 64, x1 = 620, y0 = 30, y1 = 330;
  const X = (yr: number) => x0 + ((yr - 2023.5) / 7.2) * (x1 - x0);
  const Y = (v: number) => y1 - (v / 250) * (y1 - y0);
  let b = "";
  for (const v of [0, 50, 100, 150, 200, 250]) b += `<line x1="${x0}" y1="${f1(Y(v))}" x2="${x1}" y2="${f1(Y(v))}" stroke="${GRID}" stroke-width="1"/>` + text(x0 - 8, Y(v) + 5, nb(v), { size: 15, anchor: "end", fill: MUTED, halo: false });
  for (let yr = 2024; yr <= 2030; yr++) b += text(X(yr), y1 + 22, String(yr), { size: 15, anchor: "middle", fill: MUTED, halo: false });
  const NOAA = [[2025, 115, 115], [2026, 105, 110], [2027, 90, 100], [2028, 65, 75], [2029, 42, 52], [2030, 20, 28]];
  const band = NOAA.map(([y, lo]) => `${f1(X(y))},${f1(Y(lo))}`).concat(NOAA.slice().reverse().map(([y, , hi]) => `${f1(X(y))},${f1(Y(hi))}`));
  b += `<polygon points="${band.join(" ")}" fill="#3f8fd8" fill-opacity="0.3"/>`;
  b += `<polyline points="${NOAA.map(([y, lo, hi]) => `${f1(X(y))},${f1(Y((lo + hi) / 2))}`).join(" ")}" fill="none" stroke="${COLD}" stroke-width="3"/>`;
  const MC = [[2024.5, 183], [2026, 145], [2027, 90], [2028, 40], [2029, 22], [2030, 12.5]];
  b += `<polyline points="${MC.map(([y, v]) => `${f1(X(y))},${f1(Y(v))}`).join(" ")}" fill="none" stroke="#c48be6" stroke-width="3" stroke-dasharray="8 5"/>`;
  const SN = [[2025, 180], [2026, 165], [2027, 138], [2028, 100], [2029, 62], [2030, 28]];
  b += `<polyline points="${SN.map(([y, v]) => `${f1(X(y))},${f1(Y(v))}`).join(" ")}" fill="none" stroke="${MUTED}" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>`;
  const OBS = [[2024.55, 215], [2025.5, 155], [2026.2, 95]];
  b += `<polyline points="${OBS.map(([y, v]) => `${f1(X(y))},${f1(Y(v))}`).join(" ")}" fill="none" stroke="${WARM}" stroke-width="3"/>` + OBS.map(([y, v]) => `<circle cx="${f1(X(y))}" cy="${f1(Y(v))}" r="5" fill="${WARM}"/>`).join("");
  b += text(x0 - 48, (y0 + y1) / 2, "Antall solflekker", { size: 15, anchor: "middle", rotate: -90, fill: MUTED, halo: false });
  // tegnforklaring
  const ly = y1 + 46;
  const leg: [string, string, string][] = [[WARM, "none", "Observert månedsmiddel (avlest)"], [COLD, "none", "NOAA-prediksjon (spenn)"], ["#c48be6", "8 5", "McIntosh-prediksjon"], [MUTED, "2 5", "Snitt av syklusene siden 1750"]];
  leg.forEach(([c, dash, s], i) => { const lx = x0 + (i % 2) * 290, yy = ly + Math.floor(i / 2) * 26; b += `<line x1="${lx}" y1="${yy}" x2="${lx + 36}" y2="${yy}" stroke="${c}" stroke-width="3" stroke-dasharray="${dash}"/>` + text(lx + 44, yy + 5, s, { size: 15, halo: false }); });
  add(19, { id: "h2026-19", heading: "Solsyklus 25: observert og predikert", title: "Solsyklus 25 med observerte solflekker og prediksjoner til 2030",
    desc: "Observert månedsmiddel: topp ca. 215 sommeren 2024, ca. 150–160 i 2025 og ca. 90–100 i mars 2026. Prediksjoner per år 2026–2030: NOAA 105–110, 90–100, 65–75, 42–52 og 20–28, med topp ca. 115 i 2025. McIntosh 145, 90, 40, 22 og 10–15, med topp ca. 183 midt i 2024. Snittet av syklusene siden 1750: 165, 138, 100, 62 og 28, med topp ca. 180 i 2025.",
    w: W, h: H, minWidth: 460, body: b });
}

// ---------------------------------------------------------------- Oppg. 21 snøprofil
{
  const W = 640, H = 440;
  const cx0 = 90, cx1 = 230, y0 = 30, y1 = 400;
  const Y = (cm: number) => y1 - (cm / 100) * (y1 - y0);
  const L: [number, number, string, string, string][] = [
    [0, 59, "#a9b8c6", "Gammel snø", "59 cm"],
    [59, 64, "#d7c7a4", "Kantkornet snø", "5 cm (løs, svak)"],
    [64, 65, "#e9f4ff", "Skare", "1 cm (hard isskare)"],
    [65, 85, "#c9d8e6", "Vindpakket snø", "20 cm (tett, hardhet P = blyant)"],
    [85, 100, "#f4f8fb", "Nysnø", "15 cm (lav tetthet)"],
  ];
  let b = `<defs><pattern id="sn-facet" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#d7c7a4"/><rect x="2" y="2" width="5" height="5" fill="none" stroke="#7a6a48" stroke-width="1"/></pattern></defs>`;
  const labelY = [370, 292, 238, 186, 82];
  L.forEach(([a, c, col, name, info], i) => {
    const fill = i === 1 ? "url(#sn-facet)" : col;
    b += `<rect x="${cx0}" y="${f1(Y(c))}" width="${cx1 - cx0}" height="${f1(Y(a) - Y(c))}" fill="${fill}"/>`;
    const my = (Y(a) + Y(c)) / 2, ly = labelY[i];
    b += `<polyline points="${cx1 + 4},${f1(my)} ${cx1 + 40},${f1(my)} ${cx1 + 64},${ly - 6}" fill="none" stroke="${MUTED}" stroke-width="1.5"/>`;
    b += text(cx1 + 70, ly, name, { size: 16, weight: 600 }) + text(cx1 + 70, ly + 20, info, { size: 15, fill: MUTED });
  });
  b += `<line x1="${cx0 - 20}" y1="${y0}" x2="${cx0 - 20}" y2="${y1}" stroke="${MUTED}" stroke-width="1"/>`;
  for (const v of [0, 20, 40, 60, 80, 100]) b += `<line x1="${cx0 - 26}" y1="${f1(Y(v))}" x2="${cx0 - 20}" y2="${f1(Y(v))}" stroke="${MUTED}" stroke-width="1"/>` + text(cx0 - 30, Y(v) + 5, nb(v), { size: 15, anchor: "end", fill: MUTED, halo: false });
  b += text(18, (y0 + y1) / 2, "Høyde over bakken (cm)", { size: 15, anchor: "middle", rotate: -90, fill: MUTED, halo: false });
  b += `<rect x="${cx0 - 30}" y="${y1}" width="${cx1 - cx0 + 60}" height="10" fill="#6b5a45"/>`;
  add(21, { id: "h2026-21", heading: "Snøprofil", title: "Snøprofil, 1 meter snø",
    desc: "Snøprofil på 100 cm, fra toppen og ned: 15 cm nysnø med lav tetthet, 20 cm vindpakket snø (tett, hardhet P, blyant), 1 cm hard isskare, 5 cm løs og svak kantkornet snø og 59 cm gammel snø nederst. Over det kantkornede laget ligger 36 cm snø.",
    w: W, h: H, minWidth: 460, body: b });
}

// ---------------------------------------------------------------- Oppg. 22 himmel
{
  const W = 640, H = 380;
  // Skyflak: mange små, overlappende «tuster» i rader, gjort luftige med turbulens + forskyvning.
  let b = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a63a8"/><stop offset="0.6" stop-color="#5a93cf"/><stop offset="1" stop-color="#a9cdee"/></linearGradient>` +
    `<filter id="cl" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="1.6"/></filter>` +
    `<radialGradient id="puff" cx="0.45" cy="0.4" r="0.6"><stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#f1f5fa"/><stop offset="1" stop-color="#c8d6e6" stop-opacity="0"/></radialGradient></defs>`;
  b += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let g = "";
  for (let row = 0; row < 13; row++) {
    const t = row / 12;
    const y = 18 + t ** 1.6 * 330;
    const size = 30 - t * 21;
    const gap = size * (1.7 + rnd() * 0.3);
    for (let x = -30 + rnd() * gap; x < W + 30; x += gap * (0.8 + rnd() * 0.5)) {
      if (rnd() < 0.12) continue; // hull mellom flakene
      const cx = x, cy = y + (rnd() - 0.5) * size * 0.6;
      const n = 3 + Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        const rx = size * (0.35 + rnd() * 0.3), ry = rx * (0.55 + rnd() * 0.2);
        g += `<ellipse cx="${f1(cx + (rnd() - 0.5) * size * 0.9)}" cy="${f1(cy + (rnd() - 0.5) * size * 0.35)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#puff)" fill-opacity="${f1(0.95 - t * 0.35)}"/>`;
      }
    }
  }
  b += `<g filter="url(#cl)" transform="rotate(-7 320 190)">${g}</g>`;
  add(22, { id: "h2026-22", heading: "Himmelen før kajakkturen (illustrasjon)", title: "Illustrasjon av himmelen den dagen",
    desc: "Blå himmel med mange små, regelmessige hvite skyflak ordnet i rader. Skyflakene ligner altocumulus eller cirrocumulus.",
    w: W, h: H, minWidth: 360, body: b });
}

// ---------------------------------------------------------------- Oppg. 24 Nordland
{
  const W = 640, H = 520;
  const proj = geoMercator().fitExtent([[0, 0], [W, H]], rectGeo(9.5, 64.6, 19.5, 69.8) as any).clipExtent([[0, 0], [W, H]]);
  let b = `<rect width="${W}" height="${H}" fill="${SEA}"/><path d="${pathD(proj, LAND10)}" fill="${LANDC}"/><path d="${pathD(proj, BORDERS50)}" fill="none" stroke="#c9d3da" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  const lab = (lon: number, lat: number, s: string, o: TOpt = {}) => { const [x, y] = proj([lon, lat])!; return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.anchor ?? "middle"}" font-family="${FONT}" font-size="${o.size ?? 16}" font-weight="${o.weight ?? 600}"${o.italic ? ' font-style="italic"' : ""} fill="${o.fill ?? "#ffffff"}" stroke="#0b1620" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${esc(s)}</text>`; };
  const [ax, ay] = proj([16.12, 69.31])!;
  b += `<circle cx="${f1(ax)}" cy="${f1(ay)}" r="7" fill="#ffd84d" stroke="#0b1620" stroke-width="2"/>`;
  b += lab(16.5, 69.42, "Andenes", { anchor: "start", fill: "#ffd84d", size: 17 } as any);
  b += lab(14.2, 66.4, "Nordland", { size: 20 }) + lab(17.6, 66.6, "Sverige", { weight: 500 }) + lab(11.0, 67.6, "Norskehavet", { italic: true, weight: 500, fill: "#cfe3f2" }) + lab(13.0, 68.35, "Lofoten", { size: 15, anchor: "end" } as any);
  const [bx, by] = proj([14.4, 67.28])!;
  b += `<circle cx="${f1(bx)}" cy="${f1(by)}" r="4.5" fill="#ffffff"/>` + lab(14.25, 67.18, "Bodø", { size: 15, anchor: "end" } as any);
  add(24, { id: "h2026-24", heading: "Kart over Nordland med Andenes", title: "Kart over Nordland med Andenes på Andøya",
    desc: "Kart over Nordland fylke og kysten mot Norskehavet. Andenes ligger nordligst på Andøya, ved ca. 69,3° N og 16,1° Ø, nordøst for Lofoten. Svenskegrensen er stiplet.",
    w: W, h: H, minWidth: 420, body: b });
}

const out = `// GENERERT av scripts/build-h2026-figures.mts. Ikke rediger for hånd.\nexport type H2026Svg = { id: string; heading: string; title: string; desc: string; w: number; h: number; minWidth: number; body: string };\nexport const H2026_FIGURES: Record<number, H2026Svg[]> = ${JSON.stringify(figs)};\n`;
writeFileSync(new URL("../src/components/exam/h2026/figurer.generated.ts", import.meta.url), out);
console.log(Object.entries(figs).map(([k, v]) => `${k}: ${v.map((f) => `${f.id} ${Math.round(f.body.length / 1024)} kB`).join(", ")}`).join("\n"));
