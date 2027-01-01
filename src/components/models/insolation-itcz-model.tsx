import { useEffect, useId, useState } from "react";

type Pt = [number, number];
type V3 = [number, number, number];
type Tab = "areal" | "itcz";
type Flow = { from: Pt; to: Pt; count: number; radius: number; fill: string; stroke: string; speed: number };

const MONTHS = ["Januar", "Februar", "Mars", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Desember"];
const INITIALS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const DECL = [-21, -13, 0, 10, 19, 23.4, 21, 13, 0, -9, -18.5, -23.4];
const SHIFT = [-1, -0.75, 0, 0.35, 0.7, 0.9, 1, 0.85, 0.35, -0.2, -0.6, -0.9];
const QUICK = [0, 2, 6, 8];
const TILT = 23.4;
const LATITUDES = [
  { value: 0, label: "0° (ekvator)" },
  { value: 30, label: "30° N" },
  { value: 60, label: "60° N" },
];

// Skjematiske, relative nedbørnivåer fra 0 til 1. Dette er ikke måledata.
const RAIN_NORTH = [0.05, 0.05, 0.1, 0.2, 0.45, 0.85, 1, 0.95, 0.6, 0.25, 0.08, 0.05];
const RAIN_SOUTH = [1, 0.9, 0.7, 0.35, 0.12, 0.05, 0.05, 0.05, 0.1, 0.25, 0.55, 0.9];
const RAIN_INDIA = [0.08, 0.08, 0.1, 0.12, 0.25, 0.85, 1, 0.95, 0.75, 0.35, 0.2, 0.1];

// Forenklede landkonturer fra Natural Earth (offentlig eiendom), [lengdegrad, breddegrad].
const LAND: Pt[][] = [
  [[50,-13.5],[50,-15],[50,-16.5],[49.5,-18],[49,-19],[48.5,-20.5],[48,-22.5],[47.5,-24],[47,-25],[45.5,-25.5],[44,-25],[43.5,-23.5],[43.5,-22],[44,-21],[44.5,-20],[44,-19],[44,-17.5],[44.5,-16],[46,-16],[47,-15],[48,-14],[49,-13]],
  [[106,-6],[104.5,-6],[104,-5],[102.5,-4],[101.5,-3],[101,-2],[100,-0.5],[99,1],[98.5,2],[97.5,2.5],[97,3.5],[95.5,5],[97.5,5],[98.5,4.5],[99,3.5],[100.5,2],[102.5,1.5],[103,0.5],[104,0],[104.5,-1],[105,-2.5],[106,-3],[106,-4.5]],
  [[81,6],[80,7],[79.5,8],[80,10],[81,9.5],[81.5,8.5],[82,7.5],[81.5,6.5]],
  [[105,40],[105,8.5],[105,10],[103.5,10.5],[102.5,12],[101.5,12.5],[101,13.5],[100,12.5],[99.5,11],[99,10],[100,9],[100.5,7.5],[101.5,6.5],[102.5,6],[103.5,5],[103.5,3.5],[104,2.5],[103.5,1],[102.5,2],[101.5,3],[100.5,4],[100,5.5],[99.5,7],[99,8],[98,8.5],[98.5,10],[99,11.5],[98.5,13],[98,15],[97.5,16],[97,17],[95.5,15.5],[94,16],[94.5,17.5],[93.5,19.5],[92.5,20.5],[92,21.5],[91.5,23],[90.5,22.5],[89.5,22],[88,21.5],[87,20.5],[85,19.5],[84,18.5],[83,17.5],[82,17],[81,16],[80,15],[80.5,13],[80,12],[80,10.5],[79,9.5],[78,8.5],[76.5,9],[76,10.5],[75.5,11.5],[75,12.5],[74.5,14],[73.5,16],[73,18],[73,20.5],[72.5,21.5],[71,21],[69,22],[69.5,23],[68,23.5],[67,24.5],[66.5,25.5],[64.5,25],[63,25],[61.5,25],[59.5,25.5],[57.5,25.5],[57,27],[55.5,27],[54.5,26.5],[53.5,27],[52.5,27.5],[51.5,28],[51,29],[50,30],[49,30.5],[48,30],[48.5,28.5],[49,27.5],[50,26.5],[50.5,25.5],[51.5,26],[51.5,24.5],[52.5,24],[54,24],[54.5,25],[55.5,25.5],[56.5,26.5],[56.5,25],[57,24],[58,23.5],[59,23],[60,22.5],[59.5,21.5],[58.5,20.5],[57.5,19.5],[56.5,18.5],[55.5,18],[55,17],[53.5,16.5],[52,16],[51,15],[49.5,14.5],[48.5,14],[47.5,13.5],[46,13.5],[45,13],[44,12.5],[43,13],[43.5,14],[43,15],[43,16.5],[42.5,17.5],[41,18.5],[40,20],[39,21.5],[38.5,23.5],[37.5,24.5],[37,25.5],[36.5,26.5],[35.5,27.5],[34.5,28],[35,29],[34,28],[33,28.5],[32.5,30],[32.5,28.5],[33.5,27.5],[34,26],[35,25],[35.5,24],[36.5,22],[37,21],[37.5,18.5],[38.5,18],[39,17],[39.5,16],[41,14.5],[42.5,13.5],[43,12.5],[42.5,11.5],[43.5,11],[44.5,10.5],[46.5,11],[48,11],[49,11.5],[50.5,11.5],[51,10.5],[50.5,9],[50,8],[49.5,7],[48.5,5.5],[47.5,4],[46.5,3],[45.5,2],[44,1],[43,0.5],[42,-1],[41,-2],[40,-3.5],[39.5,-4.5],[38.5,-6],[39.5,-7],[39,-8.5],[40,-10],[40.5,-11],[40.5,-12.5],[40.5,-14],[40.5,-15.5],[39.5,-16.5],[38.5,-17],[37.5,-17.5],[36.5,-18.5],[35,-19.5],[34.5,-20.5],[35,-21.5],[35.5,-23],[35,-24.5],[34,-25],[33,-25.5],[32.5,-27.5],[32,-29],[31,-30],[30,-31],[29,-32],[28,-33],[26.5,-33.5],[25,-34],[23.5,-34],[21.5,-34.5],[20,-35],[19,-34.5],[18,-34],[18,-32.5],[17.5,-30.5],[16.5,-28.5],[15.5,-28],[15,-27],[14.5,-25.5],[14.5,-24],[14.5,-22.5],[14,-21.5],[13,-19.5],[12,-18],[11.5,-16.5],[12,-15],[12.5,-13.5],[13.5,-12.5],[13.5,-10.5],[13,-9],[13,-7.5],[12,-6.5],[12,-5],[11,-4],[10,-3],[9.5,-2],[9,-1],[9.5,0.5],[9.5,2.5],[9,4],[8.5,5],[7.5,4.5],[6.5,4],[5.5,5],[4.5,6.5],[2.5,6.5],[1,6],[-0.5,5.5],[-2,4.5],[-3,5],[-4.5,5],[-6,5],[-7.5,4.5],[-9,5],[-10,5.5],[-11,6],[-11.5,7],[-12.5,7.5],[-13,9],[-14,10],[-15,11],[-16,11.5],[-16.5,12.5],[-17,14.5],[-16.5,15.5],[-16.5,17],[-16,18],[-16.5,19],[-16.5,20.5],[-17,21.5],[-16.5,22.5],[-16,23.5],[-15.5,24.5],[-15,25.5],[-14.5,26.5],[-13,27.5],[-11.5,28],[-11,29],[-9.5,30],[-10,31],[-9.5,32],[-8.5,33],[-7.5,33.5],[-6,35],[-5,36],[-3.5,35.5],[-2.5,35],[-1,35.5],[0,36],[1.5,36.5],[3,37],[5,37],[6.5,37],[8.5,37],[9.5,37.5],[10,36.5],[11,37],[10.5,36],[11,35],[10,34.5],[11,34],[11.5,33],[13,33],[14,32.5],[15.5,31.5],[16.5,31],[18,31],[19,30.5],[20,31],[21,32.5],[23,32.5],[24,32],[25,31.5],[26.5,31.5],[28.5,31],[30,31.5],[31.5,31.5],[33,31],[34.5,31],[35,32],[35.5,34],[36,35.5],[36,40]],
];

const MAP_X = (lon: number) => 70 + (lon + 20) * 7.5;
const MAP_Y = (lat: number) => 20 + (35 - lat) * 7.5;
const LAND_PATHS = LAND.map((poly) => "M" + poly.map(([lon, lat]) => `${MAP_X(lon)},${MAP_Y(lat)}`).join("L") + "Z");

function fmt(value: number, decimals = 1): string {
  let text = value.toFixed(decimals);
  if (Number(text) === 0) text = (0).toFixed(decimals);
  return text.replace("-", "−").replace(".", ",");
}

function fmtDegrees(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${fmt(rounded, Number.isInteger(rounded) ? 0 : 1)}°`;
}

function fmtLat(lat: number): string {
  if (lat === 0) return "0°";
  return `${fmtDegrees(Math.abs(lat))} ${lat > 0 ? "N" : "S"}`;
}

function itczLat(lon: number, s: number): number {
  const africa = 4 + 12 * s;
  const india = 5 + (s >= 0 ? 18 : 15) * s;
  const t = Math.min(1, Math.max(0, (lon - 38) / 32));
  return africa + (india - africa) * t * t * (3 - 2 * t);
}

function Arrow({ from, to, color, width = 4, head = 13 }: { from: Pt; to: Pt; color: string; width?: number; head?: number }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  const bx = to[0] - ux * head;
  const by = to[1] - uy * head;
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={color} strokeWidth={width} />
      <polygon points={`${to[0]},${to[1]} ${bx - uy * head * 0.55},${by + ux * head * 0.55} ${bx + uy * head * 0.55},${by - ux * head * 0.55}`} fill={color} />
    </g>
  );
}

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-sm font-medium ${FOCUS} ${selected ? "border-sky-400 bg-sky-400 text-slate-950" : "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700"}`}
    >
      {children}
    </button>
  );
}

function Globe({ latitude, decl, month }: { latitude: number; decl: number; month: number }) {
  const cx = 265;
  const cy = 255;
  const r = 130;
  const d = (decl * Math.PI) / 180;
  const e = (TILT * Math.PI) / 180;
  // x mot høyre (bort fra solen), y oppover, z mot betrakteren.
  const towardViewer = (month <= 4 ? 1 : -1) * Math.sqrt(Math.max(0, Math.sin(e) ** 2 - Math.sin(d) ** 2));
  const axis: V3 = [-Math.sin(d), Math.cos(e), towardViewer];
  const noonDir: V3 = [-Math.cos(d), -Math.tan(d) * Math.cos(e), -Math.tan(d) * towardViewer];
  const eastDir: V3 = [
    axis[1] * noonDir[2] - axis[2] * noonDir[1],
    axis[2] * noonDir[0] - axis[0] * noonDir[2],
    axis[0] * noonDir[1] - axis[1] * noonDir[0],
  ];
  const point = (lat: number, hour: number): V3 => {
    const p = (lat * Math.PI) / 180;
    const part = (i: 0 | 1 | 2) => Math.sin(p) * axis[i] + Math.cos(p) * (Math.cos(hour) * noonDir[i] + Math.sin(hour) * eastDir[i]);
    return [part(0), part(1), part(2)];
  };
  const screen = (v: V3, radius = r): Pt => [cx + radius * v[0], cy - radius * v[1]];
  const circle = (lat: number) => {
    let front = "";
    let back = "";
    for (let i = 0; i < 72; i += 1) {
      const p = point(lat, (i / 72) * 2 * Math.PI);
      const q = point(lat, ((i + 1) / 72) * 2 * Math.PI);
      const segment = `M${screen(p).join(",")}L${screen(q).join(",")}`;
      if (p[2] + q[2] >= -0.001) front += segment;
      else back += segment;
    }
    return { front, back };
  };
  const equator = circle(0);
  const chosen = circle(latitude);
  const equatorEnd = screen(point(0, Math.PI));
  const chosenEnd = screen(point(latitude, Math.PI));
  const noon = point(latitude, 0);
  const noonScreen = screen(noon);
  const northFront = towardViewer >= 0;
  const southFront = towardViewer <= 0;
  const northSurface = screen(axis);
  const northTip = screen(axis, r + 40);
  const southSurface = screen(axis, -r);
  const southTip = screen(axis, -(r + 40));
  const northLeft = decl > 0;
  const southLeft = decl < 0;

  const projected = Math.atan2(Math.sin(d), Math.cos(e));
  const arcR = 152;
  const arcEnd: Pt = [cx - arcR * Math.sin(projected), cy - arcR * Math.cos(projected)];
  const tiltText = decl === 0 ? "Jevndøgn" : `${fmtDegrees(Math.abs(decl))} ${decl > 0 ? "mot" : "bort fra"} solen`;

  const axisPart = (from: Pt, to: Pt) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />;
  const poleDot = (at: Pt, front: boolean) => (
    <circle cx={at[0]} cy={at[1]} r="5" fill={front ? "#f8fafc" : "none"} stroke="#f8fafc" strokeWidth="2" strokeDasharray={front ? undefined : "3 2"} />
  );

  return (
    <g fontSize="16">
      <text x="20" y="34" fontSize="19" fontWeight="600" fill="#f8fafc">Jordkloden ved middag</text>
      <text x="20" y="56" fill="#cbd5e1">Aksen heller alltid 23,4°</text>
      <text x="20" y="152" fill="#facc15">Solstråler</text>
      {[175, 205, 230, 285, 315, 345].map((y) => (
        <Arrow key={y} from={[18, y]} to={[112, y]} color="#facc15" width={3} head={11} />
      ))}
      {!northFront && axisPart(northSurface, northTip)}
      {!southFront && axisPart(southSurface, southTip)}
      <circle cx={cx} cy={cy} r={r} fill="#1d4ed8" />
      <path d={`M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} Z`} fill="#0f172a" opacity="0.6" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#cbd5e1" strokeWidth="1.5" />
      <path d={equator.back} fill="none" stroke={latitude === 0 ? "#fb923c" : "#f8fafc"} strokeWidth="1.5" strokeDasharray="3 4" opacity="0.7" />
      <path d={equator.front} fill="none" stroke={latitude === 0 ? "#fb923c" : "#f8fafc"} strokeWidth="2.5" />
      {latitude !== 0 && (
        <g>
          <path d={chosen.back} fill="none" stroke="#fb923c" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.8" />
          <path d={chosen.front} fill="none" stroke="#fb923c" strokeWidth="3" />
        </g>
      )}
      <line x1={cx} y1="66" x2={cx} y2="425" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="7 6" />
      <text x={cx - 8} y="80" textAnchor="end" fontSize="15" fill="#cbd5e1">Vinkelrett på strålene</text>
      {northFront && axisPart(northSurface, northTip)}
      {southFront && axisPart(southSurface, southTip)}
      {poleDot(northSurface, northFront)}
      {poleDot(southSurface, southFront)}
      {decl !== 0 && (
        <path d={`M${cx},${cy - arcR} A${arcR},${arcR} 0 0 ${decl > 0 ? 0 : 1} ${arcEnd[0]},${arcEnd[1]}`} fill="none" stroke="#facc15" strokeWidth="5" />
      )}
      <text x="315" y="66" fontSize="17" fontWeight="700" fill="#facc15">{tiltText}</text>
      <line x1={equatorEnd[0]} y1={equatorEnd[1]} x2="420" y2={equatorEnd[1]} stroke="#cbd5e1" strokeDasharray="3 4" />
      <text x="425" y={equatorEnd[1] + 5} fill={latitude === 0 ? "#fb923c" : "#f8fafc"}>Ekvator</text>
      {latitude !== 0 && (
        <g>
          <line x1={chosenEnd[0]} y1={chosenEnd[1]} x2="420" y2={chosenEnd[1]} stroke="#fb923c" strokeDasharray="3 4" />
          <text x="425" y={chosenEnd[1] + 5} fill="#fb923c">{latitude}° N</text>
        </g>
      )}
      <line x1="72" y1={cy} x2={cx - r - 9} y2={cy} stroke="#facc15" strokeDasharray="4 4" />
      <text x="20" y={cy + 5} fill="#facc15">Senit</text>
      <circle cx={cx - r} cy={cy} r="7" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
      <circle cx={noonScreen[0]} cy={noonScreen[1]} r="6" fill={noon[2] >= -0.001 ? "#fb923c" : "none"} stroke={noon[2] >= -0.001 ? "#f8fafc" : "#fb923c"} strokeWidth="2" strokeDasharray={noon[2] >= -0.001 ? undefined : "3 2"} />
      <text x={northTip[0] + (northLeft ? -9 : 10)} y={northTip[1] + 5} textAnchor={northLeft ? "end" : "start"} fill="#f8fafc">Nordpol</text>
      <text x={southTip[0] + (southLeft ? -9 : 10)} y={southTip[1] + 5} textAnchor={southLeft ? "end" : "start"} fill="#f8fafc">Sørpol</text>
      <text x="20" y="450" fill="#cbd5e1">Gult punkt er senit. Oransje punkt er valgt sted.</text>
      <text x="20" y="474" fill="#cbd5e1">Stiplede buer og hule punkter ligger på baksiden.</text>
    </g>
  );
}

function Perspective({ month }: { month: number }) {
  const orbit = { x: 350, y: 137, rx: 245, ry: 88 };
  const place = (m: number): Pt => {
    const angle = ((90 + 30 * (m - 2)) * Math.PI) / 180;
    return [orbit.x + orbit.rx * Math.cos(angle), orbit.y - orbit.ry * Math.sin(angle)];
  };
  const note =
    month === 2
      ? "I mars heller nordenden av aksen mot deg som ser på kloden over."
      : month === 8
        ? "I september heller nordenden av aksen bort fra deg som ser på kloden over."
        : month >= 3 && month <= 7
          ? "Nordenden av aksen heller mot solen. Derfor er det vår eller sommer på den nordlige halvkulen."
          : "Nordenden av aksen heller bort fra solen. Derfor er det høst eller vinter på den nordlige halvkulen.";

  return (
    <div className="grid items-center gap-2 bg-[#0f172a] text-slate-100 md:grid-cols-[3fr_2fr]">
      <svg viewBox="0 0 700 308" className="block h-auto w-full" role="img" aria-label="Jordas bane rundt solen sett ovenfra. Nordenden av jordaksen peker samme vei hele året.">
        <text x="24" y="26" fontSize="18" fontWeight="600" fill="#f8fafc">Jordas bane rundt solen, sett ovenfra</text>
        <ellipse cx={orbit.x} cy={orbit.y} rx={orbit.rx} ry={orbit.ry} fill="none" stroke="#475569" strokeWidth="2" />
        <circle cx={orbit.x} cy={orbit.y} r="19" fill="#facc15" />
        <text x={orbit.x} y={orbit.y + 39} textAnchor="middle" fontSize="15" fill="#facc15">Solen</text>
        {MONTHS.map((name, m) => {
          const [x, y] = place(m);
          const selected = m === month;
          const top = m >= 1 && m <= 3;
          const bottom = m >= 7 && m <= 9;
          const left = m >= 4 && m <= 6;
          const september = m === 8;
          return (
            <g key={name}>
              {selected && <circle cx={x} cy={y} r="18" fill="none" stroke="#facc15" strokeWidth="3" />}
              <circle cx={x} cy={y} r={selected ? 12 : 9} fill="#1d4ed8" stroke="#cbd5e1" />
              <Arrow from={[x - 8, y]} to={[x + 13, y]} color="#f8fafc" width={2.5} head={7} />
              {(selected || m % 3 === 2) && (
                <text
                  x={september ? x : top || bottom ? x : x + (left ? -24 : 24)}
                  y={september ? y + 32 : top ? y + 34 : bottom ? y - 27 : y + 5}
                  textAnchor={september || top || bottom ? "middle" : left ? "end" : "start"}
                  fontSize="15"
                  fontWeight={selected ? 700 : 400}
                  fill={selected ? "#facc15" : "#cbd5e1"} stroke="#0f172a" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke"
                >
                  {name}
                </text>
              )}
            </g>
          );
        })}
        <text x="24" y="296" fontSize="15" fill="#cbd5e1">De hvite pilene viser hvor nordenden av aksen heller.</text>
      </svg>
      <div className="border-slate-700 p-4 text-sm leading-relaxed md:border-l">
        <p className="mb-2 text-base font-semibold">Slik ser du helningen i 3D</p>
        <p>Jordaksen heller alltid 23,4° og peker samme vei hele året.</p>
        <p className="mt-2">{note}</p>
        <p className="mt-2">Ved jevndøgn ser aksen derfor loddrett ut på kloden over. Banefiguren er ikke i målestokk.</p>
      </div>
    </div>
  );
}

function Section({ x, title, subtitle, angle, beam, clipId }: { x: number; title: string; subtitle: string; angle: number; beam: number; clipId: string }) {
  const t = (angle * Math.PI) / 180;
  const sin = Math.sin(t);
  const cos = Math.cos(t);
  const foot = beam / cos;
  const ground = 360;
  const a = x + (320 - foot) / 2 + ((320 - foot - 30) / 2) * sin;
  const b = a + foot;
  const back = (px: number, length: number): Pt => [px - sin * length, ground - cos * length];
  const far = 900;
  const widthStart = back(a, 70);
  const widthEnd: Pt = [widthStart[0] + cos * beam, widthStart[1] - sin * beam];

  return (
    <g fontSize="16">
      <defs>
        <clipPath id={clipId}>
          <rect x={x + 6} y="85" width="308" height={ground - 80} />
        </clipPath>
      </defs>
      <rect x={x} y="10" width="320" height="465" rx="12" fill="none" stroke="#475569" />
      <text x={x + 160} y="42" textAnchor="middle" fontSize="19" fontWeight="600" fill="#f8fafc">{title}</text>
      <text x={x + 160} y="68" textAnchor="middle" fill="#cbd5e1">{subtitle}</text>
      <g clipPath={`url(#${clipId})`}>
        <polygon points={`${a},${ground} ${b},${ground} ${back(b, far).join(",")} ${back(a, far).join(",")}`} fill="#facc15" opacity="0.2" />
        {[a, (a + b) / 2, b].map((px, i) => (
          <Arrow key={i} from={back(px, far)} to={[px, ground]} color="#facc15" width={2.5} head={11} />
        ))}
        <line x1={widthStart[0]} y1={widthStart[1]} x2={widthEnd[0]} y2={widthEnd[1]} stroke="#f8fafc" strokeWidth="3" />
      </g>
      <line x1={x + 12} y1={ground + 3} x2={x + 308} y2={ground + 3} stroke="#cbd5e1" strokeWidth="3" />
      <line x1={a} y1={ground + 4} x2={b} y2={ground + 4} stroke="#fb923c" strokeWidth="8" />
      <text x={x + 160} y="395" textAnchor="middle" fill="#fb923c" fontSize="19" fontWeight="600">Relativt areal {fmt(1 / cos)}×</text>
      <text x={x + 160} y="425" textAnchor="middle" fill="#f8fafc">Innstråling per flate {fmt(cos, 2)}</text>
      <text x={x + 160} y="452" textAnchor="middle" fill="#cbd5e1">Solhøyde {fmtDegrees(90 - angle)}</text>
    </g>
  );
}

function EnergyBand() {
  const boxes = [
    { x: 20, w: 300, color: "#38bdf8", title: "Mot sørpolen", text: "Energiunderskudd" },
    { x: 430, w: 300, color: "#f97316", title: "Tropene", text: "Energioverskudd" },
    { x: 840, w: 300, color: "#38bdf8", title: "Mot nordpolen", text: "Energiunderskudd" },
  ];
  return (
    <>
      <svg viewBox="0 0 1160 200" className="hidden h-auto w-full max-w-full md:block" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Årsgjennomsnitt. Luft og hav transporterer varme fra tropene mot polene.">
        <rect width="1160" height="200" fill="#0f172a" />
        <text x="580" y="28" textAnchor="middle" fontSize="19" fontWeight="600" fill="#f8fafc">Energibalansen som årsgjennomsnitt</text>
        {boxes.map((box) => (
          <g key={box.x}>
            <rect x={box.x} y="44" width={box.w} height="108" rx="12" fill="none" stroke={box.color} strokeWidth="3" />
            <text x={box.x + box.w / 2} y="88" textAnchor="middle" fontSize="18" fill="#f8fafc">{box.title}</text>
            <text x={box.x + box.w / 2} y="122" textAnchor="middle" fontSize="20" fontWeight="600" fill={box.color}>{box.text}</text>
          </g>
        ))}
        <Arrow from={[422, 74]} to={[328, 74]} color="#34d399" width={7} head={20} />
        <Arrow from={[738, 74]} to={[832, 74]} color="#34d399" width={7} head={20} />
        <Arrow from={[422, 122]} to={[328, 122]} color="#60a5fa" width={7} head={20} />
        <Arrow from={[738, 122]} to={[832, 122]} color="#60a5fa" width={7} head={20} />
        <Arrow from={[205, 179]} to={[250, 179]} color="#34d399" />
        <text x="260" y="185" fontSize="16" fill="#f8fafc">Varmetransport med luft (atmosfæren)</text>
        <Arrow from={[645, 179]} to={[690, 179]} color="#60a5fa" />
        <text x="700" y="185" fontSize="16" fill="#f8fafc">Varmetransport med hav (havstrømmer)</text>
      </svg>
      <div className="space-y-2 p-3 md:hidden">
        <p className="text-center text-base font-semibold text-slate-50">Energibalansen som årsgjennomsnitt</p>
        {boxes.map((box) => (
          <div key={box.title} className="rounded-xl border-2 px-3 py-3 text-center" style={{ borderColor: box.color }}>
            <p className="text-slate-50">{box.title}</p>
            <p className="text-lg font-semibold" style={{ color: box.color }}>{box.text}</p>
          </div>
        ))}
        <p className="flex items-center gap-2 text-sm text-slate-50">
          <span aria-hidden="true" className="inline-block h-1.5 w-8 rounded bg-emerald-400" />
          Varmetransport med luft (atmosfæren)
        </p>
        <p className="flex items-center gap-2 text-sm text-slate-50">
          <span aria-hidden="true" className="inline-block h-1.5 w-8 rounded bg-blue-400" />
          Varmetransport med hav (havstrømmer)
        </p>
      </div>
    </>
  );
}

function WindParticles({ flows, running }: { flows: Flow[]; running: boolean }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (time: number) => {
      if (last !== null) {
        const elapsed = Math.min(time - last, 100);
        setPhase((p) => p + elapsed / 2600);
      }
      last = time;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return (
    <g aria-hidden="true">
      {flows.map((flow, i) =>
        Array.from({ length: flow.count }, (_, k) => {
          const f = (phase * flow.speed + k / flow.count) % 1;
          return (
            <circle
              key={`${i}-${k}`}
              cx={flow.from[0] + (flow.to[0] - flow.from[0]) * f}
              cy={flow.from[1] + (flow.to[1] - flow.from[1]) * f}
              r={flow.radius}
              fill={flow.fill}
              stroke={flow.stroke}
              strokeWidth="1.5"
            />
          );
        }),
      )}
    </g>
  );
}

function ItczMap({ month, shift, clipId, windOn, viewBox = "0 0 1160 530" }: { month: number; shift: number; clipId: string; windOn: boolean; viewBox?: string }) {
  const summerWind = month >= 4 && month <= 8;
  const summer = month >= 5 && month <= 8;
  const winter = month === 11 || month <= 1;
  const transition = !summer && !winter;
  const lons = Array.from({ length: 61 }, (_, i) => -20 + i * 2);
  const line = (offset: number) => lons.map((lon) => `${MAP_X(lon)},${MAP_Y(itczLat(lon, shift) + offset)}`);
  const band = `M${line(5).join("L")}L${line(-5).reverse().join("L")}Z`;
  const at = (lon: number, lat: number): Pt => [MAP_X(lon), MAP_Y(lat)];
  const monsoon: [Pt, Pt][] = summerWind
    ? [[at(55, 0), at(70, 14)], [at(65, -4), at(76, 8)], [at(84, 4), at(91, 17)]]
    : [[at(88, 26), at(72, 12)], [at(94, 19), at(83, 6)], [at(71, 13), at(58, 1)]];
  const monsoonColor = summerWind ? "#34d399" : "#facc15";
  const trades: [Pt, Pt][] = [-10, 35].flatMap((lon): [Pt, Pt][] => {
    const mid = itczLat(lon, shift);
    return [
      [at(lon + 6, mid + 10), at(lon, mid + 1.5)],
      [at(lon + 6, mid - 10), at(lon, mid - 1.5)],
    ];
  });
  const flows: Flow[] = [
    ...trades.map(([from, to]): Flow => ({ from, to, count: 2, radius: 3.5, fill: "#f8fafc", stroke: "#475569", speed: 0.5 })),
    ...monsoon.map(([from, to]): Flow => ({
      from,
      to,
      count: transition ? 2 : 4,
      radius: summerWind ? 5.5 : 4.5,
      fill: summerWind ? "#60a5fa" : "#fef3c7",
      stroke: summerWind ? "#f8fafc" : "#a16207",
      speed: transition ? 0.6 : 1,
    })),
  ];
  const markers = [
    { letter: "A", lon: 10, lat: 12 },
    { letter: "B", lon: 22, lat: -12 },
    { letter: "C", lon: 77, lat: 22 },
  ];

  return (
    <svg viewBox={viewBox} className="block h-auto w-full max-w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Skjematisk kart over ITCZ og monsun i ${MONTHS[month].toLowerCase()}.`}>
      <defs>
        <clipPath id={clipId}>
          <rect x="70" y="20" width="900" height="487.5" />
        </clipPath>
      </defs>
      <rect width="1160" height="530" fill="#0f172a" />
      <g clipPath={`url(#${clipId})`}>
        {LAND_PATHS.map((path, i) => (
          <path key={i} d={path} fill="#334155" stroke="#94a3b8" strokeWidth="1" />
        ))}
        {[30, 0, -30].map((lat) => (
          <line key={lat} x1="70" x2="970" y1={MAP_Y(lat)} y2={MAP_Y(lat)} stroke="#475569" strokeWidth="1.5" strokeDasharray="6 5" />
        ))}
        <path d={band} fill="#60a5fa" opacity="0.38" />
        <polyline points={line(0).join(" ")} fill="none" stroke="#f8fafc" strokeWidth="3" />
        {trades.map(([from, to], i) => (
          <Arrow key={i} from={from} to={to} color="#cbd5e1" width={3} head={12} />
        ))}
        <g opacity={transition ? 0.4 : 1}>
          {monsoon.map(([from, to], i) => (
            <Arrow key={i} from={from} to={to} color={monsoonColor} width={5} head={17} />
          ))}
        </g>
        <WindParticles flows={flows} running={windOn} />
      </g>
      <rect x="70" y="20" width="900" height="487.5" fill="none" stroke="#64748b" />
      <g fontSize="16" fill="#cbd5e1" textAnchor="end">
        <text x="62" y={MAP_Y(30) + 5}>30° N</text>
        <text x="62" y={MAP_Y(0) + 5}>0°</text>
        <text x="62" y={MAP_Y(-30) + 5}>30° S</text>
      </g>
      <g fontSize="17" fill="#f8fafc" textAnchor="middle">
        <text x={MAP_X(16)} y={MAP_Y(27)}>Afrika</text>
        <text x={MAP_X(43)} y={MAP_Y(23)}>Arabia</text>
        <text x={MAP_X(65)} y={MAP_Y(31.5)}>Asia</text>
        <text x={MAP_X(75)} y={MAP_Y(-22)}>Det indiske hav</text>
      </g>
      {markers.map((m) => (
        <g key={m.letter}>
          <circle cx={MAP_X(m.lon)} cy={MAP_Y(m.lat)} r="14" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
          <text x={MAP_X(m.lon)} y={MAP_Y(m.lat) + 6} textAnchor="middle" fontSize="17" fontWeight="700" fill="#0f172a">{m.letter}</text>
        </g>
      ))}
      {!transition && (
        <g>
          <circle cx={MAP_X(90)} cy={MAP_Y(29)} r="16" fill="#0f172a" stroke={summer ? "#fb923c" : "#38bdf8"} strokeWidth="3" />
          <text x={MAP_X(90)} y={MAP_Y(29) + 6} textAnchor="middle" fontSize="18" fontWeight="700" fill="#f8fafc">{summer ? "L" : "H"}</text>
        </g>
      )}
      <g fontSize="15" fill="#f8fafc">
        <line x1="988" x2="1018" y1="45" y2="45" stroke="#f8fafc" strokeWidth="3" />
        <text x="1028" y="50">ITCZ</text>
        <rect x="988" y="70" width="30" height="18" fill="#60a5fa" opacity="0.5" />
        <text x="1028" y="84">Regnbånd</text>
        <Arrow from={[988, 115]} to={[1018, 115]} color="#cbd5e1" width={3} head={11} />
        <text x="1028" y="120">Passatvind</text>
        <Arrow from={[988, 150]} to={[1018, 150]} color={monsoonColor} width={5} head={14} />
        <text x="1028" y="155">Monsunvind</text>
        <circle cx="1003" cy="185" r="5.5" fill="#60a5fa" stroke="#f8fafc" strokeWidth="1.5" />
        <text x="1028" y="190">Fuktig luft</text>
        <circle cx="1003" cy="215" r="4.5" fill="#fef3c7" stroke="#a16207" strokeWidth="1.5" />
        <text x="1028" y="220">Tørr luft</text>
        <text x="988" y="262">L – lavtrykk</text>
        <text x="988" y="287">H – høytrykk</text>
        <text x="988" y="335">A – savanne 12° N</text>
        <text x="988" y="365">B – savanne 12° S</text>
        <text x="988" y="395">C – India</text>
      </g>
    </svg>
  );
}

function RainChart({ levels, month, label }: { levels: number[]; month: number; label: string }) {
  return (
    <svg viewBox="0 0 300 106" className="mt-1 block h-auto w-full rounded-lg" role="img" aria-label={`Skjematisk relativ nedbør for ${label}. Valgt måned er ${MONTHS[month].toLowerCase()}.`}>
      <rect width="300" height="106" fill="#0f172a" />
      <rect x={7 + month * 24} y="5" width="22" height="97" rx="4" fill="#334155" stroke="#facc15" strokeWidth="2" />
      <line x1="6" y1="77" x2="294" y2="77" stroke="#cbd5e1" />
      {levels.map((level, i) => (
        <g key={i}>
          <rect x={10 + i * 24} y={76 - level * 64} width="16" height={level * 64} fill="#60a5fa" />
          <text x={18 + i * 24} y="96" textAnchor="middle" fontSize="15" fontWeight={i === month ? 700 : 400} fill={i === month ? "#facc15" : "#f8fafc"}>{INITIALS[i]}</text>
        </g>
      ))}
    </svg>
  );
}

export function InsolationItczModel() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [position, setPosition] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [latitude, setLatitude] = useState(60);
  const [tab, setTab] = useState<Tab>("areal");
  const [windOn, setWindOn] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setWindOn(!query.matches);
    const onChange = () => setWindOn(!query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const applyHash = () => {
      if (window.location.hash === "#itcz-og-monsun") {
        setTab("itcz");
        document.getElementById("solinnstraling-itcz")?.scrollIntoView({ block: "start" });
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (time: number) => {
      if (last !== null) {
        const elapsed = Math.min(time - last, 100);
        setPosition((p) => (p + elapsed / 1400) % 12);
      }
      last = time;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const month = Math.round(position) % 12;
  const base = Math.floor(position) % 12;
  const fraction = position - Math.floor(position);
  const shift = SHIFT[base] + (SHIFT[(base + 1) % 12] - SHIFT[base]) * fraction;
  const decl = DECL[month];
  const angle = Math.abs(latitude - decl);
  const area = 1 / Math.cos((angle * Math.PI) / 180);
  const beam = Math.min(70, 220 / area);

  const chooseMonth = (value: number) => {
    setPlaying(false);
    setPosition(value);
  };
  const togglePlay = () => {
    if (playing) setPosition(month);
    setPlaying(!playing);
  };

  const monthNote =
    month === 2 || month === 8
      ? "Måneden viser jevndøgn, når solen står i senit over ekvator."
      : month === 5 || month === 11
        ? "Måneden viser omtrent solverv, når en av polene heller mest mot solen."
        : "Måneden viser en omtrentlig månedsverdi.";

  const summer = month >= 5 && month <= 7;
  const indiaSummer = month >= 5 && month <= 8;
  const winter = month === 11 || month <= 1;
  const rainy = { status: "Regntid", color: "#60a5fa" };
  const dry = { status: "Tørketid", color: "#fb923c" };
  const between = { status: "Overgangstid", color: "#94a3b8" };
  const cards = [
    {
      name: "A – Nordlig savanne (ca. 12° N)",
      levels: RAIN_NORTH,
      ...(summer ? rainy : winter ? dry : between),
      text: summer ? "Regnbåndet ligger over eller nær området." : winter ? "Regnbåndet ligger langt mot sør." : "Regnbåndet er på vei mot nord eller sør.",
    },
    {
      name: "B – Sørlig savanne (ca. 12° S)",
      levels: RAIN_SOUTH,
      ...(summer ? dry : winter ? rainy : between),
      text: summer ? "Regnbåndet ligger langt mot nord." : winter ? "Regnbåndet ligger over eller nær området." : "Regnbåndet er på vei mot nord eller sør.",
    },
    {
      name: "C – India",
      levels: RAIN_INDIA,
      ...(indiaSummer
        ? { status: "Sommermonsun", color: "#34d399" }
        : winter
          ? { status: "Vintermonsun", color: "#facc15" }
          : between),
      text: indiaSummer
        ? "Fuktig luft strømmer fra sørvest over Det indiske hav. Landet i Asia er varmt, med relativt lavt lufttrykk."
        : winter
          ? "Tørrere luft strømmer fra nordøst ut mot havet. Landet er kaldere, med relativt høyt lufttrykk."
          : "Vindsystemet skifter retning. Pilene er derfor dempet.",
    },
  ];

  return (
    <div
      id="solinnstraling-itcz"
      className="modell-mork-lerret my-8 w-full min-w-0 max-w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
      style={{ fontFamily: '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif' }}
    >
      <h2 className="text-2xl font-medium" style={{ fontFamily: "Fraunces, ui-serif, Georgia, serif" }}>Figur 3.1 – Solinnstråling, årstider og ITCZ</h2>

      <div className="mt-3 rounded-xl border border-slate-700 bg-slate-950 p-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor={`${uid}-month`} className="w-40 text-sm font-medium">Måned – {MONTHS[month].toLowerCase()}</label>
          <input
            id={`${uid}-month`}
            type="range"
            min={0}
            max={11}
            step={1}
            value={month}
            aria-valuetext={MONTHS[month]}
            onChange={(e) => chooseMonth(Number(e.target.value))}
            className={`w-full accent-sky-400 sm:w-auto sm:flex-1 ${FOCUS}`}
          />
          {QUICK.map((m) => (
            <Choice key={m} selected={month === m} onClick={() => chooseMonth(m)}>{MONTHS[m]}</Choice>
          ))}
          <Choice selected={playing} onClick={togglePlay}>{playing ? "Pause" : "Spill av året"}</Choice>
        </div>
        {tab === "areal" && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium">Breddegrad for innstrålingen</span>
            {LATITUDES.map((l) => (
              <Choice key={l.value} selected={latitude === l.value} onClick={() => setLatitude(l.value)}>{l.label}</Choice>
            ))}
          </div>
        )}
      </div>

      <p className="mt-3 text-sm">ITCZ er den intertropiske konvergenssonen, der passatvindene fra nord og sør møtes og lufta stiger.</p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Choice selected={tab === "areal"} onClick={() => setTab("areal")}>Solinnstråling og areal</Choice>
        <Choice selected={tab === "itcz"} onClick={() => setTab("itcz")}>ITCZ og monsun</Choice>
      </div>

      {tab === "areal" ? (
        <div className="mt-3 space-y-3">
          <div className="hidden min-w-0 overflow-hidden rounded-xl border border-slate-700 md:block" style={{ background: "#0f172a" }}>
            <svg viewBox="0 0 1160 485" className="block h-auto w-full max-w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Jordkloden og to solstrålebunter i ${MONTHS[month].toLowerCase()}. Relativt areal ved valgt breddegrad er ${fmt(area)}.`}>
              <rect width="1160" height="485" fill="#0f172a" />
              <Globe latitude={latitude} decl={decl} month={month} />
              <Section x={502} title="Referanse – solen i senit" subtitle={`Breddegrad ${fmtLat(decl)}`} angle={0} beam={beam} clipId={`${uid}-reference`} />
              <Section x={832} title="Valgt breddegrad" subtitle={latitude === 0 ? "Ekvator (0°)" : `${latitude}° N`} angle={angle} beam={beam} clipId={`${uid}-chosen`} />
            </svg>
          </div>
          <div className="grid min-w-0 gap-3 md:hidden">
            <div className="overflow-hidden rounded-xl border border-slate-700" style={{ background: "#0f172a" }}>
              <svg viewBox="0 0 500 485" className="block h-auto w-full max-w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Jordkloden og to solstrålebunter i ${MONTHS[month].toLowerCase()}. Relativt areal ved valgt breddegrad er ${fmt(area)}.`}>
                <rect width="1160" height="485" fill="#0f172a" />
                <Globe latitude={latitude} decl={decl} month={month} />
              </svg>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-700" style={{ background: "#0f172a" }}>
              <svg viewBox="502 0 330 485" className="block h-auto w-full max-w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Referanse – solen i senit">
                <rect width="1160" height="485" fill="#0f172a" />
                <Section x={502} title="Referanse – solen i senit" subtitle={`Breddegrad ${fmtLat(decl)}`} angle={0} beam={beam} clipId={`${uid}-reference-m`} />
              </svg>
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-700" style={{ background: "#0f172a" }}>
              <svg viewBox="832 0 328 485" className="block h-auto w-full max-w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Valgt breddegrad">
                <rect width="1160" height="485" fill="#0f172a" />
                <Section x={832} title="Valgt breddegrad" subtitle={latitude === 0 ? "Ekvator (0°)" : `${latitude}° N`} angle={angle} beam={beam} clipId={`${uid}-chosen-m`} />
              </svg>
            </div>
          </div>
          <div className="min-w-0 overflow-hidden rounded-xl border border-slate-700" style={{ background: "#0f172a" }}>
            <Perspective month={month} />
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm leading-relaxed">
            <p>
              Solens deklinasjon, breddegraden der solen står i senit ved middag, er {fmtLat(decl)}. Senit er punktet rett over hodet. {monthNote}
            </p>
            <p>
              Jordas akse heller alltid 23,4°. Årstidene skyldes denne helningen, ikke avstanden til solen. Det som endrer seg gjennom året, er hvilken vei aksen heller sett i forhold til solen.
            </p>
            <p>
              Kloden sees fra siden, med solen til venstre. I juli heller nordenden mot solen, i januar bort fra solen. Ved jevndøgn heller aksen mot deg i mars og bort fra deg i september. Derfor ser den loddrett ut.
            </p>
            <p>
              De hvite strekene viser at buntene er like brede, målt vinkelrett på strålene. Lav solhøyde fordeler energien på et større areal. Tallene gjelder middag og ser bort fra atmosfæren.
            </p>
          </div>
          <div className="min-w-0 overflow-hidden rounded-xl border border-slate-700" style={{ background: "#0f172a" }}>
            <EnergyBand />
          </div>
          <p className="text-sm leading-relaxed">
            Tropene får mer energi fra solen enn de sender ut igjen, mens områdene mot polene får mindre. Forskjeller i temperatur og trykk setter luft og havvann i bevegelse, slik at varme transporteres mot polene.
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-3" id="itcz-og-monsun">
          <div className="flex justify-end">
            <Choice selected={windOn} onClick={() => setWindOn(!windOn)}>{windOn ? "Pause vind" : "Spill av vind"}</Choice>
          </div>
          <div className="hidden min-w-0 overflow-hidden rounded-xl border border-slate-700 md:block" style={{ background: "#0f172a" }}>
            <ItczMap month={month} shift={shift} clipId={`${uid}-map`} windOn={windOn} />
          </div>
          <div className="min-w-0 overflow-hidden rounded-xl border border-slate-700 md:hidden" style={{ background: "#0f172a" }}>
            <ItczMap month={month} shift={shift} clipId={`${uid}-map-m`} windOn={windOn} viewBox="0 0 980 530" />
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1 px-3 pb-3 text-sm text-slate-50">
              <li>ITCZ</li>
              <li>Regnbånd</li>
              <li>Passatvind</li>
              <li>Monsunvind</li>
              <li>Fuktig luft</li>
              <li>Tørr luft</li>
              <li>L – lavtrykk</li>
              <li>H – høytrykk</li>
              <li>A – savanne 12° N</li>
              <li>B – savanne 12° S</li>
              <li>C – India</li>
            </ul>
          </div>
          <div className="grid gap-3 md:grid-cols-3" aria-live={playing ? "off" : "polite"}>
            {cards.map((card) => (
              <div key={card.name} className="flex flex-col rounded-xl border border-slate-700 bg-slate-950 p-3" style={{ borderLeft: `6px solid ${card.color}` }}>
                <p className="text-sm">{card.name}</p>
                <p className="text-lg font-semibold">{card.status}</p>
                <p className="text-sm leading-relaxed">{card.text}</p>
                <p className="mt-auto pt-2 text-sm font-medium">Nedbør gjennom året</p>
                <RainChart levels={card.levels} month={month} label={card.name} />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm leading-relaxed">
            <p>
              ITCZ, den intertropiske konvergenssonen, er området der passatvindene fra den nordlige og den sørlige halvkulen møtes. Passatvinder er stabile vinder som blåser mot ekvatorområdet. Lufta stiger, og det dannes skyer og regn.
            </p>
            <p>
              Monsun er et vindsystem som skifter retning med årstidene. Savanne er tropisk gressland med spredte trær. Kartet og nedbørgrafene er forenklet. Grafene viser relative nivåer, ikke målte nedbørmengder. Landkonturene er fra Natural Earth (u.å.).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default InsolationItczModel;
