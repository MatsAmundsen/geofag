import { LAND_RINGS } from "./insolation-itcz-land";
import {
  HELNING,
  MANED_KORT,
  MANEDER,
  REGN_MAKS,
  breddeTekst,
  dagForPosisjon,
  dagligInnstralingManed,
  deklinasjon,
  deklinasjonTekst,
  innstralingFarge,
  itczBredde,
  monsunFase,
  relativtAreal,
  solhoydeMiddag,
  solIHorisonten,
  solUnderHorisonten,
  tall,
  tallGrad,
} from "./insolation-itcz-fysikk";

const HALO = "#0b1620";
const TEKST = "#e8eef2";
const DEMPET = "#a9b8c4";
const SKALA = "#cbd5e1";
const GUL = "#fde047";
const STRAAL = "#fde68a";
const LAND_MORK = "#8a6d4a";
const REGN = "#7dd3fc";
const MONSUN_SOMMER = "#34d399";
const MONSUN_VINTER = "#fbbf24";

type V3 = [number, number, number];
type Pt = [number, number];

function Etikett({
  x,
  y,
  tekst,
  farge = TEKST,
  storrelse = 14,
  anker = "middle",
  vekt = 700,
}: {
  x: number;
  y: number;
  tekst: string;
  farge?: string;
  storrelse?: number;
  anker?: "start" | "middle" | "end";
  vekt?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={farge}
      stroke={HALO}
      strokeWidth={3.6}
      paintOrder="stroke"
      fontSize={storrelse}
      fontWeight={vekt}
      textAnchor={anker}
      fontFamily="Source Sans 3, ui-sans-serif, sans-serif"
    >
      {tekst}
    </text>
  );
}

function geo(lon: number, lat: number): V3 {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
}

function prikk(a: V3, b: V3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function kryss(a: V3, b: V3): V3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function norm(v: V3): V3 {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
}

function globusBasis(dekl: number, lonMiddag: number) {
  const sol = geo(lonMiddag, dekl);
  const nord: V3 = [0, 0, 1];
  const vx: V3 = [-sol[0], -sol[1], -sol[2]];
  const d = prikk(nord, vx);
  let vy: V3 = [nord[0] - d * vx[0], nord[1] - d * vx[1], nord[2] - d * vx[2]];
  vy = norm(vy);
  if (prikk(vy, nord) < 0) vy = [-vy[0], -vy[1], -vy[2]];
  const vz = norm(kryss(vx, vy));
  return { vx, vy, vz };
}

function tilView(p: V3, b: ReturnType<typeof globusBasis>): V3 {
  return [prikk(p, b.vx), prikk(p, b.vy), prikk(p, b.vz)];
}

function skjerm(v: V3, cx: number, cy: number, r: number): Pt {
  return [cx + r * v[0], cy - r * v[1]];
}

function synligeStier(ring: readonly (readonly [number, number])[], b: ReturnType<typeof globusBasis>, cx: number, cy: number, r: number) {
  const punkter = ring.map(([lon, lat]) => tilView(geo(lon, lat), b));
  const stier: string[] = [];
  let aktuell = "";
  const start = (p: Pt) => {
    aktuell = `M${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  };
  const linje = (p: Pt) => {
    aktuell += `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  };
  const slutt = () => {
    if (aktuell) stier.push(aktuell);
    aktuell = "";
  };
  for (let i = 0; i < punkter.length; i++) {
    const a = punkter[i];
    const c = punkter[(i + 1) % punkter.length];
    const aSyn = a[2] >= -0.002;
    const cSyn = c[2] >= -0.002;
    if (aSyn && !aktuell) start(skjerm(a, cx, cy, r));
    if (aSyn && cSyn) linje(skjerm(c, cx, cy, r));
    else if (aSyn && !cSyn) {
      const t = a[2] / (a[2] - c[2] || 1);
      const kant = norm([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, 0]);
      linje(skjerm(kant, cx, cy, r));
      slutt();
    } else if (!aSyn && cSyn) {
      const t = a[2] / (a[2] - c[2] || 1);
      const kant = norm([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, 0]);
      start(skjerm(kant, cx, cy, r));
      linje(skjerm(c, cx, cy, r));
    }
  }
  slutt();
  return stier;
}

function breddeSirkel(lat: number, b: ReturnType<typeof globusBasis>, cx: number, cy: number, r: number) {
  let front = "";
  let bak = "";
  for (let i = 0; i < 72; i++) {
    const p = tilView(geo((i / 72) * 360, lat), b);
    const q = tilView(geo(((i + 1) / 72) * 360, lat), b);
    const ps = skjerm(p, cx, cy, r);
    const qs = skjerm(q, cx, cy, r);
    const segment = `M${ps[0].toFixed(1)} ${ps[1].toFixed(1)}L${qs[0].toFixed(1)} ${qs[1].toFixed(1)}`;
    if (p[2] + q[2] >= 0) front += segment;
    else bak += segment;
  }
  return { front, bak };
}

export function Globus({ id, pos, bredde, smal }: { id: string; pos: number; bredde: number; smal: boolean }) {
  const dag = dagForPosisjon(pos);
  const dekl = deklinasjon(dag);
  const lonMiddag = 18;
  const basis = globusBasis(dekl, lonMiddag);
  const cx = smal ? 200 : 268;
  const cy = smal ? 196 : 214;
  const r = smal ? 118 : 148;
  const vb = smal ? "0 0 400 430" : "0 0 540 470";
  const skrift = smal ? 16 : 16;
  const nord = tilView([0, 0, 1], basis);
  const sor = tilView([0, 0, -1], basis);
  const senit = tilView(geo(lonMiddag, dekl), basis);
  const sted = tilView(geo(lonMiddag, bredde), basis);
  const nordPol = skjerm(nord, cx, cy, r);
  const sorPol = skjerm(sor, cx, cy, r);
  const nordUt = skjerm(nord, cx, cy, r + 26);
  const sorUt = skjerm(sor, cx, cy, r + 26);
  const senitP = skjerm(senit, cx, cy, r);
  const stedP = skjerm(sted, cx, cy, r);
  const ekv = breddeSirkel(0, basis, cx, cy, r);
  const kreps = breddeSirkel(HELNING, basis, cx, cy, r);
  const stein = breddeSirkel(-HELNING, basis, cx, cy, r);
  const valgt = breddeSirkel(bredde, basis, cx, cy, r);
  const straaler = smal ? [cy - 52, cy - 26, cy, cy + 26, cy + 52] : [cy - 78, cy - 39, cy, cy + 39, cy + 78];
  const sammePunkt = Math.hypot(senitP[0] - stedP[0], senitP[1] - stedP[1]) < 22;
  const bunn = smal ? 430 : 470;

  return (
    <svg viewBox={vb} className="block h-auto w-full" role="img" aria-label={`Jordkloden i ${MANEDER[Math.round(pos) % 12].toLowerCase()}. Solen står i senit ved ${deklinasjonTekst(dekl)}. Valgt breddegrad er ${breddeTekst(bredde)}.`}>
      <title>{`Jordkloden med dag og natt, kontinenter og solstråler. Deklinasjonen er ${deklinasjonTekst(dekl)}.`}</title>
      <defs>
        <radialGradient id={`${id}-hav`} cx="38%" cy="36%" r="70%">
          <stop offset="0%" stopColor="#3d8ec4" />
          <stop offset="55%" stopColor="#1a5f8a" />
          <stop offset="100%" stopColor="#0b334c" />
        </radialGradient>
        <linearGradient id={`${id}-land`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4b68a" />
          <stop offset="100%" stopColor="#9c7c55" />
        </linearGradient>
        <radialGradient id={`${id}-natt`} cx="70%" cy="50%" r="70%">
          <stop offset="0%" stopColor="#071018" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#05080c" stopOpacity="0.72" />
        </radialGradient>
        <clipPath id={`${id}-klode`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <linearGradient id={`${id}-himmel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d3550" />
          <stop offset="100%" stopColor="#12110f" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-himmel)`} />
      <Etikett x={14} y={24} tekst="Solstråler" farge={STRAAL} anker="start" storrelse={skrift} />
      {straaler.map((y) => (
        <g key={y} data-rolle="straale">
          <line x1={16} y1={y} x2={cx - r - 30} y2={y} stroke={STRAAL} strokeWidth={2.6} />
          <polygon points={`${cx - r - 28},${y} ${cx - r - 40},${y - 5} ${cx - r - 40},${y + 5}`} fill={STRAAL} />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-hav)`} data-rolle="fyll" data-fyll="hav" />
      <g clipPath={`url(#${id}-klode)`}>
        {LAND_RINGS.flatMap((ring, i) =>
          synligeStier(ring, basis, cx, cy, r).map((d, k) => (
            <path key={`${i}-${k}`} d={d} fill={`url(#${id}-land)`} stroke={LAND_MORK} strokeWidth={0.7} data-rolle="fyll" data-fyll="land" />
          )),
        )}
        <path d={`M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} Z`} fill={`url(#${id}-natt)`} data-rolle="fyll" data-fyll="natt" />
        <path d={ekv.bak} fill="none" stroke="#e8eef2" strokeWidth={1.2} strokeDasharray="3 4" opacity={0.55} data-rolle="stiplet" />
        <path d={ekv.front} fill="none" stroke="#e8eef2" strokeWidth={1.8} data-rolle="akse" />
        <path d={kreps.front} fill="none" stroke="#fde68a" strokeWidth={1.2} strokeDasharray="4 3" data-rolle="stiplet" />
        <path d={stein.front} fill="none" stroke="#fde68a" strokeWidth={1.2} strokeDasharray="4 3" data-rolle="stiplet" />
        {Math.abs(bredde) > 0.4 && (
          <>
            <path d={valgt.bak} fill="none" stroke="#fb923c" strokeWidth={1.2} strokeDasharray="3 4" opacity={0.7} data-rolle="stiplet" />
            <path d={valgt.front} fill="none" stroke="#fb923c" strokeWidth={2.2} data-rolle="akse" />
          </>
        )}
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#cbd5e1" strokeWidth={1.4} />
      <line x1={cx} y1={cy - r - 8} x2={cx} y2={cy + r + 8} stroke="#94a3b8" strokeWidth={1.2} strokeDasharray="5 5" data-rolle="stiplet" />
      {nord[2] >= 0 ? (
        <line x1={nordPol[0]} y1={nordPol[1]} x2={nordUt[0]} y2={nordUt[1]} stroke="#f1f5f9" strokeWidth={3} strokeLinecap="round" data-rolle="akse" />
      ) : (
        <line x1={nordPol[0]} y1={nordPol[1]} x2={nordUt[0]} y2={nordUt[1]} stroke="#f1f5f9" strokeWidth={2} strokeDasharray="3 3" data-rolle="stiplet" />
      )}
      {sor[2] >= 0 ? (
        <line x1={sorPol[0]} y1={sorPol[1]} x2={sorUt[0]} y2={sorUt[1]} stroke="#f1f5f9" strokeWidth={3} strokeLinecap="round" data-rolle="akse" />
      ) : (
        <line x1={sorPol[0]} y1={sorPol[1]} x2={sorUt[0]} y2={sorUt[1]} stroke="#f1f5f9" strokeWidth={2} strokeDasharray="3 3" data-rolle="stiplet" />
      )}
      {senit[2] >= -0.02 && <circle cx={senitP[0]} cy={senitP[1]} r={6} fill={GUL} stroke="#0f172a" strokeWidth={1.5} data-rolle="merke" />}
      {sted[2] >= -0.02 && !sammePunkt && <circle cx={stedP[0]} cy={stedP[1]} r={5.5} fill="#fb923c" stroke="#f8fafc" strokeWidth={1.4} data-rolle="merke" />}
      <Etikett x={nordUt[0]} y={Math.max(18, nordUt[1] - 14)} tekst="Nordpol" storrelse={skrift} />
      <Etikett
        x={sorUt[0] + (sorUt[0] >= cx ? 16 : -16)}
        y={Math.min(bunn - 58, sorUt[1] + (sorUt[1] >= cy ? 18 : -10))}
        tekst="Sørpol"
        anker={sorUt[0] >= cx ? "start" : "end"}
        storrelse={skrift}
      />
      <Etikett x={14} y={bunn - 40} tekst={`Senit ${deklinasjonTekst(dekl)}`} farge={GUL} anker="start" storrelse={skrift} />
      <Etikett
        x={14}
        y={bunn - 12}
        tekst={sammePunkt ? "Gult punkt er både senit og valgt sted." : "Gult punkt er senit. Oransje punkt er valgt sted."}
        farge={DEMPET}
        anker="start"
        vekt={600}
        storrelse={16}
      />
      <Etikett x={cx - r - 6} y={cy - r - 16} tekst="Dag" farge={TEKST} anker="end" storrelse={skrift} />
      <Etikett x={cx + r + 6} y={cy - r - 16} tekst="Natt" farge={DEMPET} anker="start" storrelse={skrift} />
    </svg>
  );
}

function innstralingPerFlate(hoyde: number): string {
  if (solUnderHorisonten(hoyde)) return "0";
  if (solIHorisonten(hoyde)) return "om lag 0";
  return tall(Math.sin((hoyde * Math.PI) / 180), 2);
}

export function StraaleSnitt({ id, bredde, dekl, tittel }: { id: string; bredde: number; dekl: number; tittel: string }) {
  const hoyde = solhoydeMiddag(bredde, dekl);
  const natt = solUnderHorisonten(hoyde);
  const horisont = solIHorisonten(hoyde);
  const areal = relativtAreal(hoyde);
  const bakke = 198;
  const bunn = bakke - 4;
  const beam = 52;
  const kant = 14;
  const vinkel = natt ? 8 : horisont ? 4 : Math.max(8, Math.min(90, hoyde));
  const overdrevet = !natt && vinkel > hoyde + 0.05;
  const merknad = overdrevet && tittel.startsWith("Valgt");
  const t = (vinkel * Math.PI) / 180;
  const cos = Math.cos(t);
  let fot = natt ? 90 : Math.min(292, beam / Math.sin(t));
  let a = 160 - fot / 2;
  let lengde = 124;
  if (!natt && cos > 0.05) {
    const plass = a - kant;
    if (plass / cos < lengde) lengde = Math.max(28, plass / cos);
    const venstre = a - cos * lengde;
    if (venstre < kant) {
      const dx = kant - venstre;
      a += dx;
    }
    if (a + fot > 320 - kant) fot = 320 - kant - a;
  }
  const b = a + fot;
  const mid = (a + b) / 2;
  const bak = (x: number): Pt => [x - cos * lengde, bunn - Math.sin(t) * lengde];
  const flate = innstralingPerFlate(hoyde);
  const aria = `${tittel}. Solhøyde ${natt ? "under horisonten" : horisont ? "om lag 0°" : tallGrad(hoyde)}. Innstråling per flate ${flate}.${merknad ? " Vinkelen er tegnet større for at den skal synes." : ""}`;

  return (
    <svg viewBox="0 0 320 312" className="block h-auto w-full" role="img" aria-label={aria}>
      <title>{`${tittel}. Solhøyde ved middag.`}</title>
      <defs>
        <linearGradient id={`${id}-bakke`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3f6b4a" />
          <stop offset="100%" stopColor="#24382c" />
        </linearGradient>
        <linearGradient id={`${id}-himmel2`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d3550" />
          <stop offset="100%" stopColor="#2a4a62" />
        </linearGradient>
      </defs>
      <rect width="320" height="312" fill={`url(#${id}-himmel2)`} />
      <Etikett x={160} y={24} tekst={tittel} storrelse={15} />
      <Etikett x={160} y={50} tekst={tittel.startsWith("Referanse") ? deklinasjonTekst(bredde) : breddeTekst(bredde)} farge={DEMPET} vekt={600} storrelse={14} />
      {!natt && (
        <g data-rolle="straale">
          <polygon points={`${a},${bunn} ${b},${bunn} ${bak(b)[0]},${bak(b)[1]} ${bak(a)[0]},${bak(a)[1]}`} fill="#fde047" opacity={0.18} data-rolle="fyll" data-fyll="bunt" />
          {[a, mid, b].map((x) => (
            <line key={x} x1={bak(x)[0]} y1={bak(x)[1]} x2={x} y2={bunn} stroke={STRAAL} strokeWidth={2.2} />
          ))}
          <line x1={bak(a)[0]} y1={bak(a)[1]} x2={bak(b)[0]} y2={bak(b)[1]} stroke="#f8fafc" strokeWidth={2.4} data-rolle="akse" />
        </g>
      )}
      <rect x={8} y={bakke} width={304} height={16} fill={`url(#${id}-bakke)`} data-rolle="fyll" data-fyll="bakke" />
      {!natt && <line x1={a} y1={bakke - 2} x2={b} y2={bakke - 2} stroke="#fb923c" strokeWidth={5} data-rolle="akse" />}
      <Etikett x={160} y={236} tekst={natt ? "Solen er under horisonten" : horisont ? "Solen står i horisonten" : `Solhøyde ${tallGrad(hoyde)}`} farge={natt ? "#93c5fd" : TEKST} storrelse={15} />
      <Etikett x={160} y={258} tekst={natt ? "Ingen innstråling ved middag" : horisont ? "Solhøyde om lag 0°" : `Relativt areal ${tall(areal)}`} farge={natt ? DEMPET : "#fb923c"} vekt={600} storrelse={14} />
      <Etikett x={160} y={280} tekst={`Innstråling per flate ${flate}`} farge={TEKST} vekt={600} storrelse={14} />
      {merknad && <Etikett x={160} y={300} tekst="Vinkelen er tegnet større for at den skal synes." farge={DEMPET} vekt={600} storrelse={12} />}
    </svg>
  );
}

export function InnstralingFigur({ id, pos, bredde, smal }: { id: string; pos: number; bredde: number; smal: boolean }) {
  const w = smal ? 360 : 820;
  const h = smal ? 300 : 300;
  const left = smal ? 78 : 86;
  const right = w - 52;
  const top = 40;
  const bottom = h - 62;
  const xAv = (lat: number) => left + ((lat + 90) / 180) * (right - left);
  const yAv = (q: number) => bottom - (q / 560) * (bottom - top);
  const punkter = Array.from({ length: 73 }, (_, i) => {
    const lat = -90 + i * 2.5;
    return `${xAv(lat).toFixed(1)},${yAv(dagligInnstralingManed(lat, pos)).toFixed(1)}`;
  }).join(" ");
  const q = dagligInnstralingManed(bredde, pos);
  const maned = MANEDER[Math.round(pos) % 12];
  const merker = smal ? [-90, -45, 0, 45, 90] : [-90, -60, -30, 0, 30, 60, 90];
  const yMerker = [0, 140, 280, 420, 560];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label={`Daglig innstråling etter breddegrad i ${maned.toLowerCase()}. Ved ${breddeTekst(bredde)} er den ${tall(q, 0)} W/m².`}>
      <title>{`Innstråling etter breddegrad i ${maned.toLowerCase()}.`}</title>
      <defs>
        <linearGradient id={`${id}-skala`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#1e406e" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="#12110f" />
      {yMerker.map((v) => (
        <g key={v}>
          <line x1={left + 2} y1={yAv(v)} x2={right} y2={yAv(v)} stroke="#334155" strokeWidth={1} data-rolle="stiplet" />
          <Etikett x={left - 8} y={v === 0 ? yAv(v) - 2 : yAv(v) + 4} tekst={`${v} W/m²`} farge={SKALA} anker="end" storrelse={13} vekt={600} />
        </g>
      ))}
      {merker.map((lat) => (
        <g key={lat}>
          <line x1={xAv(lat)} y1={top} x2={xAv(lat)} y2={bottom - 2} stroke="#1f2a33" strokeWidth={1} data-rolle="akse" />
          <Etikett x={xAv(lat)} y={bottom + 28} tekst={lat === 0 ? "0°" : `${Math.abs(lat)}°${lat > 0 ? "N" : "S"}`} farge={SKALA} storrelse={13} vekt={600} />
        </g>
      ))}
      <polyline points={punkter} fill="none" stroke={innstralingFarge(Math.max(q, 80))} strokeWidth={2.6} data-rolle="akse" />
      <line x1={xAv(bredde)} y1={top} x2={xAv(bredde)} y2={bottom} stroke="#fb923c" strokeWidth={1.6} strokeDasharray="4 3" data-rolle="stiplet" />
      <circle cx={xAv(bredde)} cy={yAv(q)} r={5.5} fill="#fb923c" stroke="#f8fafc" strokeWidth={1.4} data-rolle="merke" />
      <Etikett x={left} y={22} tekst={`${tall(q, 0)} W/m² ved ${breddeTekst(bredde)}`} farge="#fb923c" anker="start" storrelse={14} />
      <Etikett x={(left + right) / 2} y={h - 8} tekst="Breddegrad" farge={SKALA} storrelse={13} />
      <rect x={right + 10} y={top} width={8} height={bottom - top} fill={`url(#${id}-skala)`} data-rolle="fyll" data-fyll="skala" />
      <Etikett x={w - 6} y={top + 16} tekst="560" farge={SKALA} anker="end" storrelse={13} />
      <Etikett x={w - 6} y={bottom + 4} tekst="0" farge={SKALA} anker="end" storrelse={13} />
      <Etikett x={w - 6} y={16} tekst="W/m²" farge={SKALA} anker="end" storrelse={13} />
    </svg>
  );
}

export function InnstralingManedFigur({ pos, bredde, smal }: { pos: number; bredde: number; smal: boolean }) {
  const w = smal ? 360 : 820;
  const h = smal ? 270 : 260;
  const left = smal ? 78 : 86;
  const right = w - 20;
  const top = 36;
  const bottom = h - 64;
  const xAv = (m: number) => left + ((m + 0.5) / 12) * (right - left);
  const yAv = (q: number) => bottom - (q / 560) * (bottom - top);
  const punkter = Array.from({ length: 12 }, (_, m) => `${xAv(m).toFixed(1)},${yAv(dagligInnstralingManed(bredde, m)).toFixed(1)}`).join(" ");
  const maned = Math.round(pos) % 12;
  const q = dagligInnstralingManed(bredde, pos);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-3 block h-auto w-full" role="img" aria-label={`Daglig innstråling gjennom året ved ${breddeTekst(bredde)}.`}>
      <title>{`Innstråling gjennom året ved ${breddeTekst(bredde)}.`}</title>
      <rect width={w} height={h} fill="#12110f" />
      {[0, 140, 280, 420, 560].map((v) => (
        <g key={v}>
          <line x1={left + 2} y1={yAv(v)} x2={right} y2={yAv(v)} stroke="#334155" strokeWidth={1} data-rolle="stiplet" />
          <Etikett x={left - 8} y={yAv(v) + 4} tekst={`${v} W/m²`} farge={SKALA} anker="end" storrelse={13} vekt={600} />
        </g>
      ))}
      {MANED_KORT.map((bokstav, m) => (
        <Etikett key={`${bokstav}-${m}`} x={xAv(m)} y={bottom + 28} tekst={bokstav} farge={m === maned ? GUL : SKALA} storrelse={13} vekt={600} />
      ))}
      <polyline points={punkter} fill="none" stroke="#7dd3fc" strokeWidth={2.4} data-rolle="akse" />
      <circle cx={xAv(maned)} cy={yAv(q)} r={5.5} fill="#fb923c" stroke="#f8fafc" strokeWidth={1.4} data-rolle="merke" />
      <Etikett x={left} y={20} tekst={`${tall(q, 0)} W/m² i ${MANEDER[maned].toLowerCase()}`} farge="#fb923c" anker="start" storrelse={14} />
      <Etikett x={w - 8} y={20} tekst="W/m²" farge={SKALA} anker="end" storrelse={13} />
      <Etikett x={(left + right) / 2} y={h - 8} tekst="Måned" farge={SKALA} storrelse={13} />
    </svg>
  );
}

const KART = { lon0: -180, lon1: 180, lat0: 70, lat1: -55 };

function kartXY(lon: number, lat: number, w: number, h: number, pad: { l: number; t: number; r: number; b: number }): Pt {
  const x = pad.l + ((lon - KART.lon0) / (KART.lon1 - KART.lon0)) * (w - pad.l - pad.r);
  const y = pad.t + ((KART.lat0 - lat) / (KART.lat0 - KART.lat1)) * (h - pad.t - pad.b);
  return [x, y];
}

function landSti(w: number, h: number, pad: { l: number; t: number; r: number; b: number }) {
  return LAND_RINGS.map((ring) => {
    const pts = ring.map(([lon, lat]) => kartXY(lon, lat, w, h, pad));
    return `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z`;
  });
}

function pilHode(fra: Pt, til: Pt, farge: string) {
  const dx = til[0] - fra[0];
  const dy = til[1] - fra[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const hx = til[0] - ux * 12;
  const hy = til[1] - uy * 12;
  return <polygon points={`${til[0]},${til[1]} ${hx - uy * 6},${hy + ux * 6} ${hx + uy * 6},${hy - ux * 6}`} fill={farge} data-rolle="pilhode" />;
}

export function ItczKart({ id, pos, fase, smal }: { id: string; pos: number; fase: number; smal: boolean }) {
  const w = smal ? 360 : 820;
  const h = smal ? 280 : 360;
  const pad = smal ? { l: 54, t: 16, r: 10, b: 22 } : { l: 52, t: 18, r: 14, b: 24 };
  const maned = Math.round(pos) % 12;
  const monsun = monsunFase(maned);
  const lons = Array.from({ length: 73 }, (_, i) => -180 + i * 5);
  const merker = [
    { n: "A", lon: -1.5, lat: 12.4 },
    { n: "B", lon: 28.6, lat: -13 },
    { n: "C", lon: 72.8, lat: 18.9 },
  ];
  const naerMerke = (lon: number, lat: number) =>
    merker.some((m) => {
      const [x, y] = kartXY(lon, lat, w, h, pad);
      const [mx, my] = kartXY(m.lon, m.lat, w, h, pad);
      return Math.hypot(x - mx, y - my) < (smal ? 28 : 30);
    });
  const linje = () => {
    const deler: string[] = [];
    let aktuell: string[] = [];
    for (const lon of lons) {
      const lat = itczBredde(lon, pos);
      const [x, y] = kartXY(lon, lat, w, h, pad);
      if (naerMerke(lon, lat)) {
        if (aktuell.length > 1) deler.push(aktuell.join(" "));
        aktuell = [];
      } else aktuell.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    if (aktuell.length > 1) deler.push(aktuell.join(" "));
    return deler;
  };
  const band = [
    ...lons.map((lon) => {
      const [x, y] = kartXY(lon, itczBredde(lon, pos) + 5, w, h, pad);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }),
    ...[...lons].reverse().map((lon) => {
      const [x, y] = kartXY(lon, itczBredde(lon, pos) - 5, w, h, pad);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }),
  ].join(" ");
  const stier = landSti(w, h, pad);
  const hav = kartXY(58, -8, w, h, pad);
  const indiaHav = kartXY(66, 6, w, h, pad);
  const pilFra = monsun === "sommer" ? hav : indiaHav;
  const pilTil = monsun === "sommer" ? indiaHav : hav;
  const pilFarge = monsun === "sommer" ? MONSUN_SOMMER : MONSUN_VINTER;
  const navn = [
    { tekst: "Afrika", lon: 18, lat: 25.5, land: true },
    { tekst: "Asia", lon: 100, lat: 42, land: true },
    { tekst: "Det indiske hav", lon: 80, lat: -40, land: false },
  ];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label={`Verdenskart med ITCZ i ${MANEDER[maned].toLowerCase()}.`}>
      <title>{`ITCZ og monsun i ${MANEDER[maned].toLowerCase()}.`}</title>
      <defs>
        <linearGradient id={`${id}-havkart`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f78ab" />
          <stop offset="100%" stopColor="#123a59" />
        </linearGradient>
        <linearGradient id={`${id}-landkart`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4b68a" />
          <stop offset="100%" stopColor="#9c7c55" />
        </linearGradient>
        <clipPath id={`${id}-kartklipp`}>
          <rect x={pad.l} y={pad.t} width={w - pad.l - pad.r} height={h - pad.t - pad.b} />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill="#12110f" />
      <rect x={pad.l} y={pad.t} width={w - pad.l - pad.r} height={h - pad.t - pad.b} fill={`url(#${id}-havkart)`} data-rolle="fyll" data-fyll="hav" />
      <g clipPath={`url(#${id}-kartklipp)`}>
        {stier.map((d, i) => (
          <path key={i} d={d} fill={`url(#${id}-landkart)`} stroke={LAND_MORK} strokeWidth={0.6} data-rolle="fyll" data-fyll="land" />
        ))}
        {[-30, 0, 30].map((lat) => {
          const y = kartXY(0, lat, w, h, pad)[1];
          const hull = navn
            .filter((n) => Math.abs(kartXY(n.lon, n.lat, w, h, pad)[1] - y) < 16)
            .map((n) => kartXY(n.lon, n.lat, w, h, pad)[0]);
          if (!hull.length) {
            return <line key={lat} x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="#94a3b8" strokeWidth={1} strokeDasharray="5 4" opacity={0.7} data-rolle="stiplet" />;
          }
          const kutt = hull.sort((a, b) => a - b);
          const deler: Array<[number, number]> = [];
          let start = pad.l;
          for (const x of kutt) {
            const venstre = x - (smal ? 28 : 34);
            if (venstre - start > 8) deler.push([start, venstre]);
            start = x + (smal ? 28 : 34);
          }
          if (w - pad.r - start > 8) deler.push([start, w - pad.r]);
          return deler.map(([x1, x2]) => (
            <line key={`${lat}-${x1}`} x1={x1} x2={x2} y1={y} y2={y} stroke="#94a3b8" strokeWidth={1} strokeDasharray="5 4" opacity={0.7} data-rolle="stiplet" />
          ));
        })}
        <polygon points={band} fill={REGN} opacity={0.38} data-rolle="fyll" data-fyll="regn" />
        {linje().map((punkter) => (
          <polyline key={punkter} points={punkter} fill="none" stroke="#f8fafc" strokeWidth={2.4} data-rolle="akse" data-itcz="1" />
        ))}
        {monsun !== "skifte" && (
          <g data-rolle="straale">
            <line x1={pilFra[0]} y1={pilFra[1]} x2={pilTil[0]} y2={pilTil[1]} stroke={pilFarge} strokeWidth={3.4} />
            {pilHode(pilFra, pilTil, pilFarge)}
            <circle
              cx={pilFra[0] + (pilTil[0] - pilFra[0]) * (fase % 1)}
              cy={pilFra[1] + (pilTil[1] - pilFra[1]) * (fase % 1)}
              r={4.5}
              fill={pilFarge}
              stroke="#f8fafc"
              strokeWidth={1}
            />
          </g>
        )}
        {navn.map((n) => {
          const [x, y] = kartXY(n.lon, n.lat, w, h, pad);
          return (
            <g key={n.tekst} data-stedsnavn={n.land ? "land" : "hav"}>
              <Etikett x={x} y={y} tekst={n.tekst} storrelse={smal ? 13 : 14} />
            </g>
          );
        })}
        {merker.map((m) => {
          const [x, y] = kartXY(m.lon, m.lat, w, h, pad);
          return (
            <g key={m.n} data-rolle="merke" data-n={m.n}>
              <circle cx={x} cy={y} r={smal ? 9 : 11} fill="#f8fafc" stroke="#0f172a" strokeWidth={1.4} data-rolle="merke-sirkel" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={smal ? 13 : 14} fontWeight={700} fill="#0f172a">
                {m.n}
              </text>
            </g>
          );
        })}
      </g>
      <Etikett x={4} y={kartXY(0, 30, w, h, pad)[1] + 4} tekst="30° N" farge={SKALA} anker="start" storrelse={13} />
      <Etikett x={4} y={kartXY(0, 0, w, h, pad)[1] + 4} tekst="0°" farge={SKALA} anker="start" storrelse={13} />
      <Etikett x={4} y={kartXY(0, -30, w, h, pad)[1] + 4} tekst="30° S" farge={SKALA} anker="start" storrelse={13} />
    </svg>
  );
}

export function Banefigur({ pos, smal }: { pos: number; smal: boolean }) {
  const maned = Math.round(pos) % 12;
  const w = smal ? 360 : 520;
  const h = smal ? 340 : 350;
  const cx = w / 2;
  const cy = 140;
  const rx = smal ? 92 : 132;
  const ry = smal ? 40 : 48;
  const helling = (23.4 * Math.PI) / 180;
  const merke: Record<number, string> = { 2: "Mars", 5: "Juni", 8: "September", 11: "Desember" };
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label={`Jorda rundt solen i ${MANEDER[maned].toLowerCase()}. Aksen peker samme vei hele året.`}>
      <title>Jorda rundt solen. Banen er ikke i målestokk.</title>
      <rect width={w} height={h} fill="#12110f" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke="#475569" strokeWidth={2} data-rolle="akse" />
      <circle cx={cx} cy={cy} r={16} fill="#fde047" />
      <Etikett x={cx + 22} y={cy + 5} tekst="Solen" farge={GUL} anker="start" storrelse={16} />
      {MANEDER.map((navn, m) => {
        const a = ((90 + 30 * (m - 2)) * Math.PI) / 180;
        const x = cx + rx * Math.cos(a);
        const y = cy - ry * Math.sin(a);
        const valgt = m === maned;
        const akse = 16;
        const x1 = x - Math.sin(helling) * akse;
        const y1 = y + Math.cos(helling) * akse;
        const x2 = x + Math.sin(helling) * akse;
        const y2 = y - Math.cos(helling) * akse;
        const etikett = merke[m];
        const over = m === 5 || m === 2;
        return (
          <g key={navn}>
            {valgt && <circle cx={x} cy={y} r={13} fill="none" stroke={GUL} strokeWidth={2} data-rolle="merke" />}
            <circle cx={x} cy={y} r={valgt ? 8 : 6} fill="#1a5f8a" stroke="#cbd5e1" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f8fafc" strokeWidth={2} data-rolle="akse" />
            {etikett && (
              <Etikett
                x={m === 5 ? cx - rx - 36 : m === 11 ? (smal ? cx + rx - 6 : Math.min(w - 86, cx + rx + 28)) : m === 8 ? cx + 36 : cx}
                y={m === 2 ? cy - ry - 40 : m === 8 ? cy + ry + 36 : m === 11 && smal ? cy - ry - 18 : cy + 5}
                tekst={etikett}
                farge={valgt ? GUL : DEMPET}
                anker={m === 5 || m === 11 ? (m === 5 ? "end" : "start") : m === 8 ? "start" : "middle"}
                storrelse={17}
              />
            )}
          </g>
        );
      })}
      <Etikett x={12} y={h - 48} tekst={`${MANEDER[maned]}. Banen er ikke i målestokk.`} farge={DEMPET} anker="start" storrelse={16} vekt={600} />
      <Etikett x={12} y={h - 16} tekst="Aksene er parallelle og peker samme vei." farge={DEMPET} anker="start" storrelse={16} vekt={600} />
    </svg>
  );
}

function VarmePil({ x1, y1, x2, y2, farge }: { x1: number; y1: number; x2: number; y2: number; farge: string }) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  return (
    <g data-rolle="straale">
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={farge} strokeWidth={4} />
      <polygon points={`${x2},${y2} ${x2 - ux * 10 - uy * 5},${y2 - uy * 10 + ux * 5} ${x2 - ux * 10 + uy * 5},${y2 - uy * 10 - ux * 5}`} fill={farge} />
    </g>
  );
}

export function Energibalanse({ smal }: { smal: boolean }) {
  const w = smal ? 360 : 820;
  const h = smal ? 300 : 196;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label="Årsgjennomsnitt. Luft og hav flytter varme fra tropene mot polene.">
      <title>Energibalansen som årsgjennomsnitt.</title>
      <rect width={w} height={h} fill="#12110f" />
      <Etikett x={w / 2} y={22} tekst="Energibalansen som årsgjennomsnitt" storrelse={14} />
      {smal ? (
        <>
          <rect x={20} y={36} width={320} height={64} rx={10} fill="none" stroke="#7dd3fc" strokeWidth={2} />
          <Etikett x={180} y={60} tekst="Mot polene" storrelse={14} />
          <Etikett x={180} y={86} tekst="Energiunderskudd" farge="#7dd3fc" storrelse={13} />
          <VarmePil x1={180} y1={156} x2={180} y2={108} farge="#34d399" />
          <VarmePil x1={204} y1={156} x2={204} y2={108} farge="#60a5fa" />
          <rect x={20} y={164} width={320} height={64} rx={10} fill="none" stroke="#fb923c" strokeWidth={2} />
          <Etikett x={180} y={188} tekst="Tropene" storrelse={14} />
          <Etikett x={180} y={214} tekst="Energioverskudd" farge="#fb923c" storrelse={13} />
          <VarmePil x1={180} y1={236} x2={180} y2={268} farge="#34d399" />
          <Etikett x={196} y={264} tekst="Luft" farge="#34d399" anker="start" storrelse={13} />
          <VarmePil x1={250} y1={236} x2={250} y2={268} farge="#60a5fa" />
          <Etikett x={266} y={264} tekst="Hav" farge="#60a5fa" anker="start" storrelse={13} />
        </>
      ) : (
        <>
          {[
            { x: 24, tekst: "Mot polene", under: "Energiunderskudd", farge: "#7dd3fc" },
            { x: w / 2 - 90, tekst: "Tropene", under: "Energioverskudd", farge: "#fb923c" },
            { x: w - 204, tekst: "Mot polene", under: "Energiunderskudd", farge: "#7dd3fc" },
          ].map((b) => (
            <g key={b.x}>
              <rect x={b.x} y={40} width={180} height={72} rx={10} fill="none" stroke={b.farge} strokeWidth={2} />
              <Etikett x={b.x + 90} y={70} tekst={b.tekst} storrelse={14} />
              <Etikett x={b.x + 90} y={94} tekst={b.under} farge={b.farge} storrelse={13} />
            </g>
          ))}
          <VarmePil x1={w / 2 - 98} y1={64} x2={212} y2={64} farge="#34d399" />
          <VarmePil x1={w / 2 + 98} y1={64} x2={w - 212} y2={64} farge="#34d399" />
          <VarmePil x1={w / 2 - 98} y1={92} x2={212} y2={92} farge="#60a5fa" />
          <VarmePil x1={w / 2 + 98} y1={92} x2={w - 212} y2={92} farge="#60a5fa" />
          <VarmePil x1={24} y1={140} x2={64} y2={140} farge="#34d399" />
          <Etikett x={74} y={145} tekst="Varmetransport med luft" farge={TEKST} anker="start" storrelse={13} />
          <VarmePil x1={360} y1={140} x2={400} y2={140} farge="#60a5fa" />
          <Etikett x={410} y={145} tekst="Varmetransport med hav" farge={TEKST} anker="start" storrelse={13} />
          <Etikett x={w / 2} y={178} tekst="Luft og hav flytter varme fra tropene mot polene." farge={DEMPET} storrelse={13} vekt={600} />
        </>
      )}
    </svg>
  );
}

export function RegnMini({ niva, maned, navn }: { niva: number[]; maned: number; navn: string }) {
  const topp = Math.max(...niva);
  const maks = topp > 400 ? 800 : topp > 200 ? 400 : 250;
  const merker = maks === 800 ? [0, 400, 800] : maks === 400 ? [0, 200, 400] : [0, 125, 250];
  const bunn = 100;
  const hoyde = 68;
  const yAv = (v: number) => bunn - (v / maks) * hoyde;
  return (
    <svg viewBox="0 0 320 136" className="mt-2 block h-auto w-full" role="img" aria-label={`Nedbør i millimeter for ${navn}.`}>
      <rect width="320" height="136" fill="#12110f" rx="6" />
      {merker.map((v) => (
        <g key={v}>
          <line x1={78} y1={yAv(v)} x2={312} y2={yAv(v)} stroke="#334155" strokeWidth={1} data-rolle="stiplet" />
          <Etikett x={62} y={yAv(v) + 5} tekst={`${v} mm`} farge={SKALA} anker="end" storrelse={17} vekt={600} />
        </g>
      ))}
      <rect x={70 + maned * 20} y={24} width={17} height={78} rx={3} fill="#1b262e" stroke={GUL} strokeWidth={1.4} />
      {niva.map((v, i) => (
        <g key={i}>
          <rect x={72 + i * 20} y={yAv(v)} width={13} height={(v / maks) * hoyde} fill="#60a5fa" data-rolle="fyll" data-fyll="regnsoyle" />
          <text x={78.5 + i * 20} y={126} textAnchor="middle" fontSize={17} fill={i === maned ? GUL : TEKST} fontWeight={i === maned ? 700 : 500}>
            {MANED_KORT[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}
