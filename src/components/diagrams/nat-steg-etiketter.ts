/**
 * Etiketter som følger tidslinjen i stegfigurer (flyttet ikke ut av steg-figur.tsx; kopi for naturfag-varianten
 * av figur 7.4, så steg-figur.tsx og Geofag-figurene står urørt). Ren hjelpefil uten komponenter.
 */
import type { Lab } from "./isbre-figur";
import { clamp, lerp, smooth } from "./isbre-kit";
import { r1 } from "./steg-kit";

type P = [number, number];
type Pkt = [number, number] | undefined;
const blandP = (a: Pkt, b: Pkt, t: number): Pkt =>
  a && b ? [r1(lerp(a[0], b[0], t)), r1(lerp(a[1], b[1], t))] : t < 0.5 ? a : b;

/**
 * Etikettene følger det som faktisk tegnes: mellom to steg flyttes de med samme myke overgang som tegningen
 * (tidslinjeVerdi). Etiketter som bare finnes i det ene steget, vises først mot slutten av overgangen (eller
 * forsvinner tidlig), så de ikke peker på noe som ikke er tegnet ennå. Lagres per tiendedel av tidslinjen,
 * så det ikke lages nye objekter hvert bilde.
 */
export function etiketterVed(
  etiketter: Lab[][],
  lager: Map<number, Lab[]>,
  p: number,
  merker?: { fra: P; d: number } | { kolonne: [number, number]; midt: number },
): Lab[] {
  const q = Math.round(p * 10);
  const hit = lager.get(q);
  if (hit) return hit;
  const pp = q / 10;
  const n = etiketter.length;
  const ved = (k: number) => etiketter[clamp(k - 1, 0, n - 1)];
  const k = Math.min(n - 1, Math.floor(clamp(pp, 0, n)));
  const t = smooth(clamp(pp, 0, n) - k);
  const A = ved(k);
  const B = ved(k + 1);
  const out: Lab[] = [];
  const brukt = new Set<number>();
  A.forEach((a) => {
    const j = B.findIndex((b, i) => !brukt.has(i) && b.text === a.text);
    if (j < 0) {
      if (t < 0.15) out.push(a);
      return;
    }
    brukt.add(j);
    const b = B[j];
    out.push({
      ...b,
      x: r1(lerp(a.x, b.x, t)),
      y: r1(lerp(a.y, b.y, t)),
      at: blandP(a.at, b.at, t),
      badge: blandP(a.badge, b.badge, t),
    });
  });
  if (t > 0.85) B.forEach((b, i) => !brukt.has(i) && out.push(b));
  if (merker && "kolonne" in merker)
    // smal skjerm: merkene i en kolonne på hver side av globusen, på samme høyde som punktet
    out.forEach((l, i) => {
      if (!l.at || l.badge) return;
      const x = l.at[0] < merker.midt ? merker.kolonne[0] : merker.kolonne[1];
      out[i] = { ...l, badge: [x, l.at[1]] };
    });
  else if (merker)
    out.forEach((l, i) => {
      if (!l.at || l.badge) return;
      const dx = l.at[0] - merker.fra[0];
      const dy = l.at[1] - merker.fra[1];
      const len = Math.hypot(dx, dy);
      const [ux, uy] = len > 1 ? [dx / len, dy / len] : [0, -1];
      out[i] = { ...l, badge: [r1(l.at[0] + ux * merker.d), r1(l.at[1] + uy * merker.d)] };
    });
  lager.set(q, out);
  return out;
}

/** Fast høyde på statusfeltet (lengste statustekst), så figuren ikke hopper mellom stegene. */
const LAGER = new WeakMap<object, Map<number, Lab[]>>();
export function lagerFor(def: object) {
  let l = LAGER.get(def);
  if (!l) LAGER.set(def, (l = new Map()));
  return l;
}
