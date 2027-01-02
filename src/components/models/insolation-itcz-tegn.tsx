import { LAND_RINGS } from "./insolation-itcz-land";
import {
  HELNING,
  MANED_KORT,
  MANEDER,
  breddeTekst,
  dagForPosisjon,
  dagligInnstralingManed,
  deklinasjon,
  innstralingFarge,
  itczBredde,
  monsunFase,
  relativtAreal,
  solhoydeMiddag,
  tall,
  tallGrad,
} from "./insolation-itcz-fysikk";

const HALO = "#0b1620";
const TEKST = "#e8eef2";
const DEMPET = "#a9b8c4";
const SKALA = "#cbd5e1";
const GUL = "#fde047";
const STRAAL = "#fde68a";
const LAND = "#c8a97e";
const LAND_MORK = "#8a6d4a";
const HAV = "#0c4a6e";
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
  storrelse = 12,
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

export function Globus({
  id,
  pos,
  bredde,
  smal,
}: {
  id: string;
  pos: number;
  bredde: number;
  smal: boolean;
}) {
  const dag = dagForPosisjon(pos);
  const dekl = deklinasjon(dag);
  const lonMiddag = 18;
  const basis = globusBasis(dekl, lonMiddag);
  const cx = smal ? 210 : 250;
  const cy = smal ? 188 : 200;
  const r = smal ? 100 : 112;
  const vb = smal ? "0 0 420 390" : "0 0 500 410";
  const nord = tilView([0, 0, 1], basis);
  const sor = tilView([0, 0, -1], basis);
  const senit = tilView(geo(lonMiddag, dekl), basis);
  const sted = tilView(geo(lonMiddag, bredde), basis);
  const nordPol = skjerm(nord, cx, cy, r);
  const sorPol = skjerm(sor, cx, cy, r);
  const nordUt = skjerm(nord, cx, cy, r + 28);
  const sorUt = skjerm(sor, cx, cy, r + 28);
  const senitP = skjerm(senit, cx, cy, r);
  const stedP = skjerm(sted, cx, cy, r);
  const ekv = breddeSirkel(0, basis, cx, cy, r);
  const kreps = breddeSirkel(HELNING, basis, cx, cy, r);
  const stein = breddeSirkel(-HELNING, basis, cx, cy, r);
  const valgt = breddeSirkel(bredde, basis, cx, cy, r);
  const straaler = smal ? [cy - 48, cy - 24, cy, cy + 24, cy + 48] : [cy - 64, cy - 32, cy, cy + 32, cy + 64];
  const sammePunkt = Math.hypot(senitP[0] - stedP[0], senitP[1] - stedP[1]) < 22;

  return (
    <svg viewBox={vb} className="block h-auto w-full" role="img" aria-label={`Jordkloden i ${MANEDER[Math.round(pos) % 12].toLowerCase()}. Solen står i senit ved ${breddeTekst(dekl)}. Valgt breddegrad er ${breddeTekst(bredde)}.`}>
      <title>{`Jordkloden med dag og natt, kontinenter og solstråler. Deklinasjonen er ${tallGrad(dekl)}.`}</title>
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
      <Etikett x={16} y={22} tekst="Solstråler" farge={STRAAL} anker="start" />
      {straaler.map((y) => (
        <g key={y} data-rolle="straale">
          <line x1={18} y1={y} x2={cx - r - 28} y2={y} stroke={STRAAL} strokeWidth={2.4} />
          <polygon
            points={`${cx - r - 26},${y} ${cx - r - 36},${y - 4.5} ${cx - r - 36},${y + 4.5}`}
            fill={STRAAL}
          />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}-hav)`} />
      <g clipPath={`url(#${id}-klode)`}>
        {LAND_RINGS.flatMap((ring, i) =>
          synligeStier(ring, basis, cx, cy, r).map((d, k) => (
            <path key={`${i}-${k}`} d={d} fill={`url(#${id}-land)`} stroke={LAND_MORK} strokeWidth={0.7} data-nocheck="" />
          )),
        )}
        <path d={`M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} Z`} fill={`url(#${id}-natt)`} />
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
      <Etikett x={nordUt[0]} y={Math.max(16, nordUt[1] - 10)} tekst="Nordpol" />
      <Etikett x={sorUt[0]} y={Math.min((smal ? 390 : 410) - 28, sorUt[1] + 18)} tekst="Sørpol" />
      <Etikett x={16} y={(smal ? 390 : 410) - 32} tekst={`Senit ${breddeTekst(dekl)}`} farge={GUL} anker="start" />
      <Etikett
        x={16}
        y={(smal ? 390 : 410) - 14}
        tekst={sammePunkt ? "Gult punkt er både senit og valgt sted." : "Gult punkt er senit. Oransje punkt er valgt sted."}
        farge={DEMPET}
        anker="start"
        vekt={600}
        storrelse={11}
      />
      <Etikett x={cx - r - 8} y={cy - r - 14} tekst="Dag" farge={TEKST} anker="end" />
      <Etikett x={cx + r + 8} y={cy - r - 14} tekst="Natt" farge={DEMPET} anker="start" />
    </svg>
  );
}

export function StraaleSnitt({
  id,
  bredde,
  dekl,
  tittel,
}: {
  id: string;
  bredde: number;
  dekl: number;
  tittel: string;
}) {
  const hoyde = solhoydeMiddag(bredde, dekl);
  const natt = hoyde <= 0.4;
  const areal = relativtAreal(hoyde);
  const bakke = 168;
  const beam = 46;
  const vinkel = natt ? 8 : Math.max(8, Math.min(90, hoyde));
  const t = (vinkel * Math.PI) / 180;
  const fot = natt ? 90 : Math.min(210, beam / Math.sin(t));
  const mid = 160;
  const a = mid - fot / 2;
  const b = mid + fot / 2;
  const lengde = 118;
  const bak = (x: number): Pt => [x - Math.cos(t) * lengde, bakke - Math.sin(t) * lengde];

  return (
    <svg viewBox="0 0 320 248" className="block h-auto w-full" role="img" aria-label={`${tittel}. Solhøyde ${natt ? "under horisonten" : tallGrad(hoyde)}.`}>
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
      <rect width="320" height="248" fill={`url(#${id}-himmel2)`} />
      <Etikett x={160} y={20} tekst={tittel} />
      <Etikett x={160} y={38} tekst={breddeTekst(bredde)} farge={DEMPET} vekt={600} />
      {!natt && (
        <g data-rolle="straale">
          <polygon
            points={`${a},${bakke} ${b},${bakke} ${bak(b)[0]},${bak(b)[1]} ${bak(a)[0]},${bak(a)[1]}`}
            fill="#fde047"
            opacity={0.18}
          />
          {[a, mid, b].map((x) => (
            <line key={x} x1={bak(x)[0]} y1={bak(x)[1]} x2={x} y2={bakke} stroke={STRAAL} strokeWidth={2.2} />
          ))}
          <line
            x1={bak(a)[0]}
            y1={bak(a)[1]}
            x2={bak(b)[0]}
            y2={bak(b)[1]}
            stroke="#f8fafc"
            strokeWidth={2.4}
            data-rolle="akse"
          />
        </g>
      )}
      <rect x={8} y={bakke} width={304} height={18} fill={`url(#${id}-bakke)`} />
      {!natt && <line x1={a} y1={bakke + 3} x2={b} y2={bakke + 3} stroke="#fb923c" strokeWidth={6} data-rolle="akse" />}
      <Etikett x={160} y={214} tekst={natt ? "Solen er under horisonten" : `Solhøyde ${tallGrad(hoyde)}`} farge={natt ? "#93c5fd" : TEKST} />
      <Etikett
        x={160}
        y={234}
        tekst={natt ? "Ingen innstråling ved middag" : `Relativt areal ${tall(areal)}`}
        farge={natt ? DEMPET : "#fb923c"}
        vekt={600}
      />
    </svg>
  );
}

export function InnstralingFigur({
  pos,
  bredde,
  smal,
}: {
  pos: number;
  bredde: number;
  smal: boolean;
}) {
  const w = smal ? 360 : 820;
  const h = smal ? 312 : 332;
  const left = smal ? 52 : 62;
  const right = w - 28;
  const top = 36;
  const bottom = h - 68;
  const xAv = (lat: number) => left + ((lat + 90) / 180) * (right - left);
  const yAv = (q: number) => bottom - (q / 560) * (bottom - top);
  const punkter = Array.from({ length: 73 }, (_, i) => {
    const lat = -90 + i * 2.5;
    return `${xAv(lat).toFixed(1)},${yAv(dagligInnstralingManed(lat, pos)).toFixed(1)}`;
  }).join(" ");
  const q = dagligInnstralingManed(bredde, pos);
  const maned = MANEDER[Math.round(pos) % 12];
  const merker = [-90, -60, -30, 0, 30, 60, 90];
  const yMerker = [0, 140, 280, 420, 560];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label={`Daglig innstråling i ${maned.toLowerCase()}. Ved ${breddeTekst(bredde)} er den ${tall(q, 0)} W/m².`}>
      <title>{`Innstråling ved toppen av atmosfæren i ${maned.toLowerCase()}.`}</title>
      <defs>
        <linearGradient id="solinn-skala" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#1e406e" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="#12110f" />
      {yMerker.map((v) => (
        <g key={v}>
          <line x1={left + 2} y1={yAv(v)} x2={right} y2={yAv(v)} stroke="#334155" strokeWidth={1} data-rolle="stiplet" />
          <Etikett x={left - 12} y={v === 0 ? yAv(v) - 2 : yAv(v) + 4} tekst={String(v)} farge={SKALA} anker="end" storrelse={11} vekt={600} />
        </g>
      ))}
      {merker.map((lat) => (
        <g key={lat}>
          <line x1={xAv(lat)} y1={top} x2={xAv(lat)} y2={bottom - 2} stroke="#1f2a33" strokeWidth={1} data-rolle="akse" />
          <Etikett x={xAv(lat)} y={bottom + 28} tekst={lat === 0 ? "0°" : `${Math.abs(lat)}°${lat > 0 ? "N" : "S"}`} farge={SKALA} storrelse={11} vekt={600} />
        </g>
      ))}
      <polyline points={punkter} fill="none" stroke={innstralingFarge(Math.max(q, 80))} strokeWidth={2.6} data-rolle="akse" />
      <line x1={xAv(bredde)} y1={top} x2={xAv(bredde)} y2={bottom} stroke="#fb923c" strokeWidth={1.6} strokeDasharray="4 3" data-rolle="stiplet" />
      <circle cx={xAv(bredde)} cy={yAv(q)} r={5.5} fill="#fb923c" stroke="#f8fafc" strokeWidth={1.4} data-rolle="merke" />
      <Etikett x={left} y={18} tekst={`${tall(q, 0)} W/m² ved ${breddeTekst(bredde)}`} farge="#fb923c" anker="start" />
      <Etikett x={(left + right) / 2} y={h - 12} tekst="Breddegrad" farge={SKALA} storrelse={11} />
      <rect x={right + 8} y={top} width={8} height={bottom - top} fill="url(#solinn-skala)" />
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

export function ItczKart({
  pos,
  fase,
  smal,
}: {
  pos: number;
  fase: number;
  smal: boolean;
}) {
  const w = smal ? 360 : 820;
  const h = smal ? 280 : 360;
  const pad = smal ? { l: 54, t: 16, r: 10, b: 22 } : { l: 52, t: 18, r: 14, b: 24 };
  const maned = Math.round(pos) % 12;
  const monsun = monsunFase(maned);
  const lons = Array.from({ length: 73 }, (_, i) => -180 + i * 5);
  const merker = [
    { n: "A", lon: 20, lat: 12 },
    { n: "B", lon: 25, lat: -12 },
    { n: "C", lon: 78, lat: 22 },
  ];
  const naerMerke = (lon: number, lat: number) =>
    merker.some((m) => {
      const [x, y] = kartXY(lon, lat, w, h, pad);
      const [mx, my] = kartXY(m.lon, m.lat, w, h, pad);
      return Math.hypot(x - mx, y - my) < (smal ? 16 : 18);
    });
  const linje = (offset: number) => {
    const deler: string[] = [];
    let aktuell: string[] = [];
    for (const lon of lons) {
      const lat = itczBredde(lon, pos) + offset;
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
  const india = kartXY(88, 8, w, h, pad);
  const hav = kartXY(62, -6, w, h, pad);
  const pilFra = monsun === "sommer" ? hav : india;
  const pilTil = monsun === "sommer" ? india : hav;
  const pilFarge = monsun === "sommer" ? MONSUN_SOMMER : monsun === "vinter" ? MONSUN_VINTER : DEMPET;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full" role="img" aria-label={`Verdenskart med ITCZ i ${MANEDER[maned].toLowerCase()}.`}>
      <title>{`ITCZ og monsun i ${MANEDER[maned].toLowerCase()}. Kyster fra Natural Earth.`}</title>
      <defs>
        <linearGradient id="solinn-havkart" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f78ab" />
          <stop offset="100%" stopColor="#123a59" />
        </linearGradient>
        <linearGradient id="solinn-landkart" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d4b68a" />
          <stop offset="100%" stopColor="#9c7c55" />
        </linearGradient>
        <clipPath id="solinn-kartklipp">
          <rect x={pad.l} y={pad.t} width={w - pad.l - pad.r} height={h - pad.t - pad.b} />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill="#12110f" />
      <rect x={pad.l} y={pad.t} width={w - pad.l - pad.r} height={h - pad.t - pad.b} fill="url(#solinn-havkart)" />
      <g clipPath="url(#solinn-kartklipp)">
        {stier.map((d, i) => (
          <path key={i} d={d} fill="url(#solinn-landkart)" stroke={LAND_MORK} strokeWidth={0.6} data-nocheck="" />
        ))}
        {[-30, 0, 30].map((lat) => {
          const y = kartXY(0, lat, w, h, pad)[1];
          return <line key={lat} x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="#94a3b8" strokeWidth={1} strokeDasharray="5 4" opacity={0.7} data-rolle="stiplet" />;
        })}
        <polygon points={band} fill={REGN} opacity={0.38} />
        {linje(0).map((punkter) => (
          <polyline key={punkter} points={punkter} fill="none" stroke="#f8fafc" strokeWidth={2.4} data-rolle="akse" />
        ))}
        {monsun !== "skifte" && (
          <g data-rolle="straale">
            <line x1={pilFra[0]} y1={pilFra[1]} x2={pilTil[0]} y2={pilTil[1]} stroke={pilFarge} strokeWidth={3.2} />
            <circle
              cx={pilFra[0] + (pilTil[0] - pilFra[0]) * ((fase % 1))}
              cy={pilFra[1] + (pilTil[1] - pilFra[1]) * ((fase % 1))}
              r={4}
              fill={monsun === "sommer" ? "#60a5fa" : "#fef3c7"}
              stroke="#f8fafc"
              strokeWidth={1}
            />
          </g>
        )}
        {merker.map((m) => {
          const [x, y] = kartXY(m.lon, m.lat, w, h, pad);
          return (
            <g key={m.n} data-rolle="merke" data-n={m.n}>
              <circle cx={x} cy={y} r={smal ? 8 : 10} fill="#f8fafc" stroke="#0f172a" strokeWidth={1.4} data-rolle="merke-sirkel" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={smal ? 11 : 12} fontWeight={700} fill="#0f172a">
                {m.n}
              </text>
            </g>
          );
        })}
      </g>
      <Etikett x={4} y={kartXY(0, 30, w, h, pad)[1] + 4} tekst="30° N" farge={SKALA} anker="start" storrelse={11} />
      <Etikett x={4} y={kartXY(0, 0, w, h, pad)[1] + 4} tekst="0°" farge={SKALA} anker="start" storrelse={11} />
      <Etikett x={4} y={kartXY(0, -30, w, h, pad)[1] + 4} tekst="30° S" farge={SKALA} anker="start" storrelse={11} />
    </svg>
  );
}

export function RegnMini({ niva, maned, navn }: { niva: number[]; maned: number; navn: string }) {
  return (
    <svg viewBox="0 0 252 86" className="mt-2 block h-auto w-full" role="img" aria-label={`Relativ nedbør for ${navn}.`}>
      <rect width="252" height="86" fill="#12110f" rx="6" />
      <rect x={6 + maned * 20} y={4} width={18} height={78} rx={3} fill="#1b262e" stroke={GUL} strokeWidth={1.4} />
      {niva.map((v, i) => (
        <g key={i}>
          <rect x={8 + i * 20} y={62 - v * 48} width={14} height={v * 48} fill="#60a5fa" />
          <text x={15 + i * 20} y={80} textAnchor="middle" fontSize={11} fill={i === maned ? GUL : TEKST} fontWeight={i === maned ? 700 : 500}>
            {MANED_KORT[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}

export { LAND, HAV };
