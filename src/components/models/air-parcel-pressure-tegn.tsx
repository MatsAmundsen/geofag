import { Pil, Strom } from "@/components/diagrams/klima-modell-kit";
import { type P } from "@/components/diagrams/klima-modell-geo";
import { smoothPath } from "@/components/diagrams/isbre-kit";
import {
  MAKS,
  isobarAntall,
  pakkeStorrelse,
  tall,
  temperaturfarge,
  trykkIMidten,
  vinterprofil,
  type Modus,
} from "./air-parcel-pressure-fysikk";

const HALO = "#0b1620";
const TEKST = "#e8eef2";
const DEMPET = "#a9b8c4";
const SKALA = "#cbd5e1";
const OPP = "#fb923c";
const NED = "#38bdf8";
const VIND = "#34d399";
const GUL = "#fde047";

export type SceneInn = {
  id: string;
  lav: boolean;
  vinter: boolean;
  sommer: boolean;
  fuktig: boolean;
  h: number;
  temp: number;
  skybase: number;
  mettetLav: boolean;
  skyrest: number;
  vekst: number;
  fase: number;
  trykk: number;
  styrke: number;
  smal: boolean;
  vintertemp: number;
};

function Etikett({
  x,
  y,
  tekst,
  farge = TEKST,
  storrelse = 13,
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

function himmelFarger(inn: SceneInn): [string, string] {
  if (inn.lav && inn.fuktig && inn.mettetLav) return ["#3a4654", "#6a7884"];
  if (inn.lav && inn.fuktig && inn.skybase <= MAKS && inn.h > inn.skybase * 0.7) return ["#2a3d52", "#5a7388"];
  if (!inn.lav && inn.sommer) return ["#2a4d6c", "#6a9bb4"];
  if (inn.vinter) return ["#1a2c40", "#4a6578"];
  return ["#1d3550", "#4d7697"];
}

function terrengPunkter(vinter: boolean, bunn: number, W: number): P[] {
  const sx = (x: number) => (x / 400) * W;
  if (vinter) {
    return [
      [sx(20), bunn - 14],
      [sx(48), bunn - 46],
      [sx(72), bunn - 62],
      [sx(98), bunn - 34],
      [sx(124), bunn - 10],
      [sx(156), bunn + 8],
      [sx(188), bunn + 18],
      [sx(220), bunn + 14],
      [sx(252), bunn + 4],
      [sx(284), bunn - 18],
      [sx(312), bunn - 48],
      [sx(338), bunn - 66],
      [sx(366), bunn - 36],
      [sx(400), bunn - 14],
    ];
  }
  return [
    [sx(28), bunn - 4],
    [sx(52), bunn - 18],
    [sx(78), bunn - 8],
    [sx(104), bunn - 32],
    [sx(128), bunn - 44],
    [sx(154), bunn - 22],
    [sx(180), bunn - 50],
    [sx(206), bunn - 28],
    [sx(232), bunn - 16],
    [sx(258), bunn - 38],
    [sx(284), bunn - 14],
    [sx(312), bunn - 6],
    [sx(340), bunn + 6],
    [sx(368), bunn + 16],
    [sx(400), bunn + 22],
  ];
}

function Traer({ pts, fra, til }: { pts: P[]; fra: number; til: number }) {
  const xs = [];
  for (let x = fra; x <= til; x += 18) xs.push(x);
  return (
    <g aria-hidden="true">
      {xs.map((x, i) => {
        const y = bakkeY(pts, x);
        const h = 10 + (i % 4) * 3;
        const bred = 4.4 + (i % 3) * 0.7;
        return (
          <g key={x}>
            <rect x={x - 1} y={y - 3} width={2} height={4} fill="#3b2a1e" />
            <polygon points={`${x},${y - h} ${x - bred},${y - 2} ${x + bred},${y - 2}`} fill={i % 2 === 0 ? "#2f6b45" : "#3d7a4e"} />
            <polygon points={`${x},${y - h - 4} ${x - bred * 0.7},${y - h + 3} ${x + bred * 0.7},${y - h + 3}`} fill="#24583a" />
          </g>
        );
      })}
    </g>
  );
}

type Merke = { n: number; x: number; y: number; atX: number; atY: number; mal: string; via?: { x: number; y: number }[] };

function skillMerker(merker: Merke[], W: number, H: number) {
  const pos = merker.map((m) => ({ ...m }));
  const gap = 30;
  for (let it = 0; it < 36; it++) {
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const dx = pos[j].x - pos[i].x;
        const dy = pos[j].y - pos[i].y;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d < gap) {
          const push = (gap - d) / 2;
          pos[i].x -= (dx / d) * push;
          pos[i].y -= (dy / d) * push;
          pos[j].x += (dx / d) * push;
          pos[j].y += (dy / d) * push;
        }
      }
      pos[i].x = Math.min(W - 42, Math.max(16, pos[i].x));
      pos[i].y = Math.min(H - 18, Math.max(18, pos[i].y));
      if (pos[i].y < 52 && pos[i].n !== 2) pos[i].x = Math.min(pos[i].x, W - 72);
    }
  }
  return pos;
}

function plasserMerke2(
  m: Merke,
  g: {
    px: number;
    cy: number;
    prx: number;
    pry: number;
    lav: boolean;
    hoydeStrom: number;
    bakkeStrom: number;
    linjeY: number;
    skyrestVenstre: number;
    skyrestHoyre: number;
    skyrestTopp: number;
    skyrestBunn: number;
    skyVenstre: number;
    skyHoyre: number;
    skyTopp: number;
    skyBunn: number;
  },
): Merke {
  const R = 10;
  const gap = 9;
  const klaring = R + gap;
  const ut = (vinkel: number) => {
    const x = g.px + g.prx * Math.cos(vinkel);
    const y = g.cy + g.pry * Math.sin(vinkel);
    let nx = Math.cos(vinkel) / (g.prx || 1);
    let ny = Math.sin(vinkel) / (g.pry || 1);
    const len = Math.hypot(nx, ny) || 1;
    nx /= len;
    ny /= len;
    return { x: x + nx * klaring, y: y + ny * klaring };
  };
  const kandidater = [ut(0), ut(-0.55), ut(0.55), ut(-0.9), ut(0.9), ut(-0.35), ut(0.35), ut(-Math.PI / 2), ut(Math.PI), ut(Math.PI + 0.6), ut(Math.PI - 0.6)];

  const fri = (p: { x: number; y: number }) => {
    if (p.y < 26 || p.y > 456 || p.x < 18 || p.x > 330) return false;
    if (g.linjeY > 0 && Math.abs(p.y - g.linjeY) < R + 4) return false;
    if (g.lav && Math.abs(p.y - g.cy) < 16 && p.x > g.px && p.x < g.px + g.prx + 26) return false;
    if (g.lav && Math.abs(p.y - g.cy) < 16 && p.x < g.px && p.x > g.px - g.prx - 26) return false;
    if (g.cy < g.hoydeStrom + 58 && Math.abs(p.y - g.hoydeStrom) < 20) return false;
    if (Math.abs(p.y - g.bakkeStrom) < R + 10 && p.x > g.px - 8) return false;
    if (
      g.skyrestHoyre > 0 &&
      p.x + R > g.skyrestVenstre - 4 &&
      p.x - R < g.skyrestHoyre + 4 &&
      p.y + R > g.skyrestTopp - 8 &&
      p.y - R < g.skyrestBunn + 4
    ) {
      return false;
    }
    if (
      g.skyHoyre > 0 &&
      p.x + R > g.skyVenstre - 4 &&
      p.x - R < g.skyHoyre + 4 &&
      p.y + R > g.skyTopp - 6 &&
      p.y - R < g.skyBunn + 6
    ) {
      return false;
    }
    return true;
  };

  const utenSky = (k: { x: number; y: number }) =>
    !(g.skyHoyre > 0 && k.x + R > g.skyVenstre - 6 && k.x - R < g.skyHoyre + 6 && k.y + R > g.skyTopp - 6 && k.y - R < g.skyBunn + 6) &&
    !(g.skyrestHoyre > 0 && k.x + R > g.skyrestVenstre - 6 && k.x - R < g.skyrestHoyre + 6 && k.y + R > g.skyrestTopp - 6 && k.y - R < g.skyrestBunn + 6);
  const p = kandidater.find(fri) ?? kandidater.find((k) => k.x >= g.px - 4 && utenSky(k)) ?? kandidater.find(utenSky) ?? kandidater[5];
  return { ...m, x: p.x, y: p.y, atX: p.x, atY: p.y, via: [] };
}

function bakkeY(pts: P[], x: number): number {
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      const a = pts[i - 1];
      const b = pts[i];
      const t = (x - a[0]) / (b[0] - a[0] || 1);
      return a[1] + (b[1] - a[1]) * t;
    }
  }
  return pts[pts.length - 1][1];
}

function Cumulus({
  x,
  base,
  bredde,
  hoyde,
  id,
  opacity = 1,
}: {
  x: number;
  base: number;
  bredde: number;
  hoyde: number;
  id: string;
  opacity?: number;
}) {
  if (opacity <= 0.02 || hoyde < 4) return null;
  const b = bredde;
  const h = hoyde;
  const klumper: [number, number, number][] = [
    [-0.62 * b, -0.18 * h, 0.28 * b],
    [-0.28 * b, -0.48 * h, 0.34 * b],
    [0.08 * b, -0.62 * h, 0.38 * b],
    [0.42 * b, -0.4 * h, 0.3 * b],
    [0.68 * b, -0.16 * h, 0.24 * b],
    [-0.08 * b, -0.22 * h, 0.32 * b],
    [0.22 * b, -0.18 * h, 0.28 * b],
  ];
  return (
    <g opacity={opacity} aria-hidden="true">
      <ellipse cx={x} cy={base + 4} rx={b * 0.92} ry={7} fill="#0b1520" opacity={0.28} />
      {klumper.map(([dx, dy, r], i) => (
        <circle key={i} cx={x + dx} cy={base + dy} r={r} fill={`url(#${id}-sky)`} />
      ))}
      <path
        d={`M${x - b * 0.92} ${base} Q ${x} ${base + 8} ${x + b * 0.92} ${base} L ${x + b * 0.92} ${base + 10} Q ${x} ${base + 18} ${x - b * 0.92} ${base + 10} Z`}
        fill={`url(#${id}-skybunn)`}
      />
      <path d={`M${x - b * 0.9} ${base} L ${x + b * 0.9} ${base}`} stroke="#dbe4ec" strokeWidth={1.4} />
    </g>
  );
}

function Nedbor({ x, base, bredde, fase, synlig }: { x: number; base: number; bredde: number; fase: number; synlig: boolean }) {
  if (!synlig) return null;
  return (
    <g aria-hidden="true" opacity={0.88}>
      {Array.from({ length: 9 }, (_, i) => {
        const rx = x - bredde * 0.55 + i * ((bredde * 1.1) / 8);
        const off = ((fase * 70 + i * 17) % 28) - 2;
        return (
          <line
            key={i}
            x1={rx}
            y1={base + 14 + off}
            x2={rx - 4}
            y2={base + 32 + off}
            stroke="#93c5fd"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

function Pakke({
  x,
  y,
  rx,
  ry,
  temp,
  id,
  stiger,
}: {
  x: number;
  y: number;
  rx: number;
  ry: number;
  temp: number;
  id: string;
  stiger: boolean;
}) {
  const farge = temperaturfarge(temp);
  const pil = stiger ? 1 : -1;
  return (
    <g data-rolle="pakke">
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id}-pakke)`} opacity={0.92} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={farge} opacity={0.38} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke="#f8fafc" strokeWidth={1.4} opacity={0.85} />
      <ellipse cx={x - rx * 0.28} cy={y - ry * 0.32} rx={rx * 0.28} ry={ry * 0.18} fill="#ffffff" opacity={0.22} />
      {[
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ].map(([ux, uy], i) => {
        const x1 = x + ux * (rx + 3);
        const y1 = y + uy * (ry + 3);
        const x2 = x + ux * (rx + 3 + pil * 11);
        const y2 = y + uy * (ry + 3 + pil * 11);
        const hx = x2 + ux * pil * 5;
        const hy = y2 + uy * pil * 5;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f8fafc" strokeWidth={1.8} strokeLinecap="round" />
            <polygon
              points={`${hx},${hy} ${x2 - uy * 3.2},${y2 + ux * 3.2} ${x2 + uy * 3.2},${y2 - ux * 3.2}`}
              fill="#f8fafc"
            />
          </g>
        );
      })}
      <text
        x={x}
        y={y + 5}
        fill="#0b1620"
        stroke="#f8fafc"
        strokeWidth={3}
        paintOrder="stroke"
        fontSize={15}
        fontWeight={800}
        textAnchor="middle"
        fontFamily="ui-monospace, monospace"
      >
        {tall(temp)} °C
      </text>
    </g>
  );
}

export function Tverrsnitt(inn: SceneInn) {
  const W = inn.smal ? 360 : 430;
  const H = inn.smal ? 478 : 448;
  const bakke = inn.smal ? 396 : 370;
  const topp = 90;
  const yFor = (h: number) => bakke - (h * (bakke - topp)) / MAKS;
  const pts = terrengPunkter(inn.vinter, bakke, W);
  const skalaX = 54;
  const landD = `${smoothPath(pts)} L${W} ${H} L0 ${H} Z`;
  const [himTopp, himBunn] = himmelFarger(inn);
  const { andel, rx, ry } = pakkeStorrelse(inn.h);
  const skala = inn.smal ? 0.78 : 0.72;
  const prx = rx * skala;
  const pry = ry * skala;
  const px = W * 0.5;
  const cy = yFor(inn.h) - 18 * (1 - andel);
  const skyY = yFor(Math.min(inn.skybase, MAKS));
  const vekst = inn.vekst;
  const skyBRa = Math.min((75 + 100 * Math.sqrt(vekst)) * (inn.smal ? 0.72 : 0.78), inn.smal ? 72 : 84);
  const skyB = inn.smal ? Math.min(skyBRa, Math.max(26, prx - 4)) : skyBRa;
  const skyH = Math.max(14, Math.min(skyY - (topp + 42), 28 + Math.max(0, skyY - (cy - pry)) + 18 * vekst));
  const visSky = inn.lav && inn.fuktig && inn.mettetLav && inn.skybase <= MAKS;
  const visRegn = visSky && vekst > 0.18;
  const visSkybase = inn.lav && inn.fuktig && inn.skybase <= MAKS;
  const stromFarge = inn.lav ? OPP : NED;
  const bakkeStrom = inn.vinter ? bakkeY(pts, px) - 18 : bakkeY(pts, px) - 14;
  const hoydeStrom = topp;
  const pakkeTrefferHoyde = cy + pry + 12 >= hoydeStrom - 12 && cy - pry - 12 <= hoydeStrom + 12;
  const hoydeKlaring = prx + (inn.smal ? 10 : 24);
  const hoydeVenstre = pakkeTrefferHoyde ? px - hoydeKlaring : inn.smal ? px - 56 : px - 40;
  const hoydeHoyre = pakkeTrefferHoyde ? px + hoydeKlaring : inn.smal ? px + 56 : px + 40;
  const hoydeKant = pakkeTrefferHoyde ? Math.max(hoydeStrom + 10, cy + pry + 20) : hoydeStrom;
  const stromVenstre = inn.smal ? 58 : Math.max(skalaX + 14, 64);
  const gulHoyre = skalaX + 16;
  const markorY = yFor(inn.h);
  const toppVenstre = Math.abs(markorY - topp) < 18 ? Math.max(stromVenstre, gulHoyre + 10) : stromVenstre;
  const bakkeVenstre = Math.abs(markorY - bakkeStrom) < 18 ? gulHoyre + 10 : null;
  const stromHoyre = inn.smal ? 292 : W - 64;
  const loddX = inn.smal ? 76 : 58;
  const loddHoyre = inn.smal ? 112 : 58;
  const pakkeNaerBakke = cy + pry + 6 >= bakkeStrom - 28;
  const bakkePilY = pakkeNaerBakke ? Math.min(bakkeStrom - 8, cy - pry - 18) : bakkeStrom - 8;

  const innVenstre: P[] = inn.lav
    ? [
        [bakkeVenstre ?? 36, bakkeStrom],
        [90, bakkeStrom - 4],
        [px - prx - 30, bakkeStrom],
      ]
    : [
        [px - prx - 30, bakkeStrom],
        [inn.vinter ? 104 : 90, bakkeStrom - 4],
        [inn.vinter ? Math.max(78, bakkeVenstre ?? 78) : (bakkeVenstre ?? 36), bakkeStrom],
      ];
  const innHoyre: P[] = inn.lav
    ? [
        [inn.vinter ? (inn.smal ? W - 96 : W - 148) : W - 58, bakkeStrom],
        [inn.smal ? W - 72 : W - 108, bakkeStrom - 4],
        [px + prx + (inn.smal && inn.h < 1400 ? 58 : 30), bakkeStrom],
      ]
    : [
        [px + prx + (inn.smal && !inn.vinter && inn.h < 1400 ? 58 : 30), bakkeStrom],
        [inn.smal ? W - 80 : W - 108, bakkeStrom - 4],
        [inn.vinter ? (inn.smal ? W - 96 : W - 148) : W - 58, bakkeStrom],
      ];
  const oppVenstre: P[] = inn.lav
    ? [
        [px - loddX, bakkePilY],
        [px - loddX - 12, (bakkePilY + hoydeKant) / 2],
        [px - loddX + 6, hoydeKant],
      ]
    : [
        [px - loddX + 6, hoydeKant],
        [px - loddX - 12, (bakkePilY + hoydeKant) / 2],
        [px - loddX, bakkePilY],
      ];
  const oppHoyre: P[] = inn.lav
    ? [
        [px + loddHoyre, bakkePilY],
        [px + loddHoyre + 12, (bakkePilY + hoydeKant) / 2],
        [px + loddHoyre - 6, hoydeKant],
      ]
    : [
        [px + loddHoyre - 6, hoydeKant],
        [px + loddHoyre + (inn.smal && inn.vinter ? 2 : 12), (bakkePilY + hoydeKant) / 2],
        [px + loddHoyre, bakkePilY],
      ];
  const utVenstre: P[] = inn.lav
    ? [
        [hoydeVenstre, hoydeStrom],
        [90, hoydeStrom - 6],
        [toppVenstre, hoydeStrom],
      ]
    : [
        [toppVenstre, hoydeStrom],
        [90, hoydeStrom - 6],
        [hoydeVenstre, hoydeStrom],
      ];
  const utHoyre: P[] = inn.lav
    ? [
        [hoydeHoyre, hoydeStrom],
        [W - 90, hoydeStrom - 6],
        [stromHoyre, hoydeStrom],
      ]
    : [
        [stromHoyre, hoydeStrom],
        [W - 90, hoydeStrom - 6],
        [hoydeHoyre, hoydeStrom],
      ];

  const skyrestX = Math.min(W - (inn.smal ? 96 : 58), px + prx + 36 + 22 * inn.skyrest);
  const skyrestBredde = (22 + 16 * inn.skyrest) * (inn.smal ? 0.82 : 1);
  const skyrestBase = Math.max(yFor(2500), 36 + 18 * inn.skyrest) + (inn.smal ? 12 : 0);
  const merke2: Merke = {
    n: 2,
    x: px + prx + 28,
    y: cy,
    atX: px + prx + 2,
    atY: cy,
    mal: "pakke",
  };
  const landX = 78;
  const landY = bakkeY(pts, landX);
  const merke3: Merke = visSkybase
    ? { n: 3, x: 26, y: Math.min(bakkeStrom - 78, skyY + 44), atX: skalaX + 18, atY: skyY, mal: "skybase" }
    : inn.vinter
      ? { n: 3, x: 68, y: yFor(400) + 22, atX: 86, atY: yFor(400) + 1, mal: "inversjon" }
      : { n: 3, x: 78, y: bakke + 36, atX: landX, atY: landY - 2, mal: "terreng" };
  const merke4: Merke = {
    n: 4,
    x: 124,
    y: Math.min(H - 22, bakkeStrom + 22),
    atX: inn.lav ? 108 : 100,
    atY: bakkeStrom + 2,
    mal: "pil",
  };
  const merker = inn.smal
    ? skillMerker(
        [
          { n: 1, x: 22, y: hoydeStrom + 44, atX: stromVenstre + 4, atY: hoydeStrom + 16, mal: "pil" },
          merke2,
          merke3,
          merke4,
        ],
        W,
        H,
      ).map((m) =>
        m.n === 2
          ? plasserMerke2(m, {
              px,
              cy,
              prx,
              pry,
              lav: inn.lav,
              hoydeStrom,
              bakkeStrom,
              linjeY: visSkybase ? skyY : inn.vinter ? yFor(400) : 0,
              skyrestVenstre: inn.skyrest > 0 ? skyrestX - skyrestBredde : 0,
              skyrestHoyre: inn.skyrest > 0 ? skyrestX + skyrestBredde : 0,
              skyrestTopp: skyrestBase - (12 + 12 * inn.skyrest),
              skyrestBunn: skyrestBase + 10,
              skyVenstre: visSky ? px - skyB * 1.05 : 0,
              skyHoyre: visSky ? px + skyB * 1.05 : 0,
              skyTopp: visSky ? skyY - skyH - 14 : 0,
              skyBunn: visSky ? skyY + 16 : 0,
            })
          : m.n === 4
            ? { ...m, x: 112, y: Math.min(H - 22, bakkeStrom + 34) }
            : m,
      )
    : [];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full"
      role="img"
      aria-labelledby={`${inn.id}-snitt`}
    >
      <title id={`${inn.id}-snitt`}>
        {`Tverrsnitt over et ${inn.lav ? "lavtrykk" : "høytrykk"}. Luftpakken er ${tall(inn.h, 0)} meter over bakken og holder ${tall(inn.temp)} °C.`}
      </title>
      <defs>
        <linearGradient id={`${inn.id}-him`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={himTopp} />
          <stop offset="100%" stopColor={himBunn} />
        </linearGradient>
        <linearGradient id={`${inn.id}-land`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={inn.vinter ? "#eef6fb" : "#d4b68a"} />
          <stop offset="55%" stopColor={inn.vinter ? "#c5d5e0" : "#b08960"} />
          <stop offset="100%" stopColor={inn.vinter ? "#8aa0ae" : "#9c7c55"} />
        </linearGradient>
        <linearGradient id={`${inn.id}-fjord`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2f78ab" />
          <stop offset="100%" stopColor="#123a59" />
        </linearGradient>
        <radialGradient id={`${inn.id}-sky`} cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#dfe7ee" />
          <stop offset="100%" stopColor="#8fa0b0" />
        </radialGradient>
        <linearGradient id={`${inn.id}-skybunn`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8494a6" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#4b5b6c" />
        </linearGradient>
        <radialGradient id={`${inn.id}-pakke`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor={temperaturfarge(inn.temp)} stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={`${inn.id}-temp`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={temperaturfarge(-25)} />
          <stop offset="100%" stopColor={temperaturfarge(25)} />
        </linearGradient>
        <clipPath id={`${inn.id}-klipp`}>
          <rect x="0" y="0" width={W} height={H} rx="10" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${inn.id}-klipp)`}>
        <rect width={W} height={H} fill={`url(#${inn.id}-him)`} />
        <path
          d={`${smoothPath(
            inn.vinter
              ? [
                  [0, bakke - 78],
                  [W * 0.14, bakke - 108],
                  [W * 0.3, bakke - 84],
                  [W * 0.48, bakke - 104],
                  [W * 0.66, bakke - 116],
                  [W * 0.84, bakke - 88],
                  [W, bakke - 80],
                ]
              : [
                  [0, bakke - 64],
                  [W * 0.14, bakke - 92],
                  [W * 0.3, bakke - 70],
                  [W * 0.48, bakke - 104],
                  [W * 0.66, bakke - 76],
                  [W * 0.82, bakke - 96],
                  [W, bakke - 66],
                ],
          )} L${W} ${H} L0 ${H} Z`}
          fill={inn.vinter ? "#7f96a4" : "#6f5a40"}
          opacity={0.42}
        />
        <path
          d={`${smoothPath(
            inn.vinter
              ? [
                  [0, bakke - 70],
                  [W * 0.18, bakke - 108],
                  [W * 0.34, bakke - 78],
                  [W * 0.52, bakke - 96],
                  [W * 0.7, bakke - 118],
                  [W * 0.88, bakke - 82],
                  [W, bakke - 74],
                ]
              : [
                  [0, bakke - 58],
                  [W * 0.16, bakke - 86],
                  [W * 0.32, bakke - 64],
                  [W * 0.5, bakke - 98],
                  [W * 0.68, bakke - 70],
                  [W * 0.84, bakke - 88],
                  [W, bakke - 60],
                ],
          )} L${W} ${H} L0 ${H} Z`}
          fill={inn.vinter ? "#9bb0bc" : "#8a6d4a"}
          opacity={0.55}
        />
        <path
          d={`${smoothPath(
            inn.vinter
              ? [
                  [0, bakke - 42],
                  [W * 0.14, bakke - 70],
                  [W * 0.3, bakke - 48],
                  [W * 0.48, bakke - 78],
                  [W * 0.66, bakke - 52],
                  [W * 0.82, bakke - 74],
                  [W, bakke - 46],
                ]
              : [
                  [0, bakke - 36],
                  [W * 0.12, bakke - 58],
                  [W * 0.28, bakke - 40],
                  [W * 0.46, bakke - 66],
                  [W * 0.62, bakke - 42],
                  [W * 0.8, bakke - 60],
                  [W, bakke - 34],
                ],
          )} L${W} ${H} L0 ${H} Z`}
          fill={inn.vinter ? "#c5d4de" : "#a78458"}
          opacity={0.72}
        />
        {!inn.vinter && (
          <path
            d={`M${W * 0.78} ${bakke - 2} Q ${W * 0.86} ${bakke + 16} ${W} ${bakke + 24} L${W} ${H} L${W * 0.78} ${H} Z`}
            fill={`url(#${inn.id}-fjord)`}
          />
        )}
        <path d={landD} fill={`url(#${inn.id}-land)`} stroke={inn.vinter ? "#9bb0bc" : "#3b2a16"} strokeWidth={1.3} />
        <path d={smoothPath(pts)} fill="none" stroke={inn.vinter ? "#f8fafc" : "#c4a574"} strokeWidth={1.6} opacity={0.45} />
        {!inn.vinter && (
          <>
            <path d={smoothPath(pts)} fill="none" stroke="#6f8f55" strokeWidth={3.2} opacity={0.55} />
            <Traer pts={pts} fra={skalaX + 18} til={W * 0.72} />
          </>
        )}
        {inn.vinter && <path d={smoothPath(pts)} fill="none" stroke="#f8fafc" strokeWidth={2.4} opacity={0.5} />}
        {inn.vinter && (
          <g>
            <path
              d={`M28 ${yFor(400)} L${W - 8} ${yFor(400)} L${W - 8} ${H} L28 ${H} Z`}
              fill="#38bdf8"
              opacity={0.16}
            />
            <line data-rolle="stiplet" x1={36} y1={yFor(400)} x2={W - 28} y2={yFor(400)} stroke="#7dd3fc" strokeWidth={1.4} strokeDasharray="6 5" />
            {inn.fuktig &&
              [0.4, 0.5, 0.6].map((u, i) => {
                const x = W * u;
                return (
                  <ellipse
                    key={u}
                    cx={x}
                    cy={bakkeY(pts, x) - 5 - (i % 2)}
                    rx={18}
                    ry={5}
                    fill="#e8eef2"
                    opacity={0.55}
                  />
                );
              })}
          </g>
        )}

        <line data-rolle="akse" x1={skalaX} y1={topp} x2={skalaX} y2={bakke} stroke={SKALA} strokeWidth={1.4} />
        {[0, 1000, 2000, 3000].map((m) => (
          <g key={m}>
            <line data-rolle="akse" x1={skalaX} y1={yFor(m)} x2={skalaX + 8} y2={yFor(m)} stroke={SKALA} strokeWidth={1.4} />
            <Etikett x={skalaX - 9} y={m === 0 ? yFor(m) - 6 : yFor(m) + 4} tekst={`${m} m`} farge={SKALA} storrelse={11} anker="end" vekt={600} />
          </g>
        ))}
        {visSkybase && (
          <line data-rolle="stiplet" x1={skalaX + 8} y1={skyY} x2={W - 28} y2={skyY} stroke="#e8eef2" strokeWidth={1.2} strokeDasharray="6 5" opacity={0.8} />
        )}

        {visSky && (
          <g data-rolle="sky">
            <Cumulus x={px} base={skyY} bredde={skyB} hoyde={skyH} id={inn.id} opacity={0.92} />
          </g>
        )}
        <Nedbor x={px - skyB * 0.55} base={skyY} bredde={skyB * 0.45} fase={inn.fase} synlig={visRegn} />
        <Nedbor x={px + skyB * 0.55} base={skyY} bredde={skyB * 0.45} fase={inn.fase + 0.3} synlig={visRegn} />
        {inn.skyrest > 0 && (
          <g data-rolle="sky">
            <Cumulus
              x={skyrestX}
              base={skyrestBase}
              bredde={(22 + 16 * inn.skyrest) * (inn.smal ? 0.82 : 1)}
              hoyde={12 + 12 * inn.skyrest}
              id={inn.id}
              opacity={Math.max(0.45, inn.skyrest)}
            />
          </g>
        )}

        <Pakke x={px} y={cy} rx={prx} ry={pry} temp={inn.temp} id={inn.id} stiger={inn.lav} />

        <g data-rolle="pil">
          <Pil pts={innVenstre} farge={stromFarge} w={3.4} />
          <Pil pts={innHoyre} farge={stromFarge} w={3.4} />
          <Pil pts={oppVenstre} farge={stromFarge} w={3.6} />
          <Pil pts={oppHoyre} farge={stromFarge} w={3.6} />
          <Pil pts={utVenstre} farge={stromFarge} w={3.4} />
          <Pil pts={utHoyre} farge={stromFarge} w={3.4} />
        </g>
        <Strom pts={innVenstre} farge="#f1f5f9" antall={3} fase={inn.fase} r={3.2} />
        <Strom pts={innHoyre} farge="#f1f5f9" antall={3} fase={inn.fase + 0.3} r={3.2} />
        <Strom pts={oppVenstre} farge={stromFarge} antall={4} fase={inn.fase} r={3.4} />
        <Strom pts={oppHoyre} farge={stromFarge} antall={4} fase={inn.fase + 0.2} r={3.4} />
        <Strom pts={utVenstre} farge="#f1f5f9" antall={3} fase={inn.fase + 0.1} r={3.2} />
        <Strom pts={utHoyre} farge="#f1f5f9" antall={3} fase={inn.fase + 0.4} r={3.2} />
        <polygon
          data-rolle="hoydemarkor"
          points={`${skalaX + 4},${yFor(inn.h)} ${skalaX + 16},${yFor(inn.h) - 6} ${skalaX + 16},${yFor(inn.h) + 6}`}
          fill={GUL}
          stroke={HALO}
          strokeWidth={0.8}
        />

        {visSkybase && !inn.smal && (
          <g>
            <line x1={W - 34} y1={yFor(1120)} x2={W - 34} y2={skyY} stroke={HALO} strokeWidth={3.2} />
            <line x1={W - 34} y1={yFor(1120)} x2={W - 34} y2={skyY} stroke="#e8eef2" strokeWidth={1.4} />
            <Etikett x={W - 40} y={yFor(1220)} tekst={`Skybase ${tall(inn.skybase, 0)} m`} storrelse={12} anker="end" />
          </g>
        )}

        {!inn.smal && (
          <>
            <Etikett x={W / 2} y={20} tekst={inn.lav ? "Divergens i høyden" : "Konvergens i høyden"} storrelse={13} />
            <Etikett
              x={W / 2}
              y={H - 12}
              tekst={
                inn.lav
                  ? "Konvergens ved bakken"
                  : inn.vinter
                    ? "Divergens over det kalde laget"
                    : "Divergens ved bakken"
              }
              storrelse={13}
            />
            {inn.vinter && (
              <>
                <path
                  data-rolle="akse"
                  d={`M${skalaX + 3} ${yFor(400)} H${skalaX + 9} V${yFor(0)} H${skalaX + 3}`}
                  fill="none"
                  stroke={HALO}
                  strokeWidth={3.6}
                />
                <path
                  data-rolle="akse"
                  d={`M${skalaX + 3} ${yFor(400)} H${skalaX + 9} V${yFor(0)} H${skalaX + 3}`}
                  fill="none"
                  stroke="#e0f2fe"
                  strokeWidth={1.6}
                />
                <Etikett x={W - 28} y={yFor(400) - 28} tekst="Bakkeinversjon" storrelse={12} farge="#bae6fd" anker="end" />
                <Etikett x={W - 28} y={yFor(400) - 8} tekst="0–400 m" storrelse={12} farge="#bae6fd" anker="end" />
              </>
            )}
            {inn.vinter && inn.fuktig && <Etikett x={W - 28} y={H - 28} tekst="Lav tåke i dalbunnen" storrelse={12} anker="end" />}
          </>
        )}

        {inn.smal &&
          merker.map((m) => {
            const kjede = [{ x: m.x, y: m.y }, ...(m.via ?? []), { x: m.atX, y: m.atY }];
            const dx = kjede[1].x - kjede[0].x;
            const dy = kjede[1].y - kjede[0].y;
            const len = kjede.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - kjede[i].x, p.y - kjede[i].y), 0) || 1;
            const forste = Math.hypot(dx, dy) || 1;
            const ux = dx / forste;
            const uy = dy / forste;
            const start = { x: m.x + ux * 10, y: m.y + uy * 10 };
            const d = [`M${start.x} ${start.y}`, ...kjede.slice(1).map((p) => `L${p.x} ${p.y}`)].join(" ");
            return (
              <g key={m.n} data-rolle="merke" data-n={m.n} data-mal={m.mal}>
                {len > 16 ? (
                  <>
                    <path data-rolle="leder" d={d} fill="none" stroke={HALO} strokeWidth={3} />
                    <path data-rolle="leder" d={d} fill="none" stroke={TEKST} strokeWidth={1.2} />
                    <circle cx={m.atX} cy={m.atY} r={2.2} fill={TEKST} stroke={HALO} />
                  </>
                ) : null}
                <circle data-rolle="merke-sirkel" cx={m.x} cy={m.y} r={10} fill={TEKST} stroke={HALO} strokeWidth={1.6} />
                <text x={m.x} y={m.y + 4} textAnchor="middle" fontSize={12} fontWeight={800} fill={HALO}>
                  {m.n}
                </text>
              </g>
            );
          })}

        <rect data-rolle="akse" x={W - 18} y={topp} width={8} height={bakke - topp} rx={2} fill={`url(#${inn.id}-temp)`} stroke={HALO} strokeWidth={0.6} />
        {[25, 0, -25].map((t) => {
          const y = bakke - ((t + 25) / 50) * (bakke - topp);
          return (
            <g key={t}>
              <line data-rolle="akse" x1={W - 22} y1={y} x2={W - 18} y2={y} stroke={SKALA} strokeWidth={1.2} />
              <Etikett x={W - 31} y={y + 4} tekst={t < 0 ? "−25" : String(t)} farge={SKALA} storrelse={11} anker="end" vekt={600} />
            </g>
          );
        })}
        <Etikett x={W - 36} y={topp - 16} tekst="°C" farge={SKALA} storrelse={11} anker="end" vekt={600} />
      </g>
    </svg>
  );
}

export function TverrsnittListe({ inn }: { inn: SceneInn }) {
  if (!inn.smal) return null;
  const rader = [
    inn.lav ? "Divergens i høyden, luft strømmer fra hverandre" : "Konvergens i høyden, luft strømmer sammen",
    `Luftpakken ${tall(inn.h, 0)} m, ${tall(inn.temp)} °C`,
    inn.lav && inn.fuktig && inn.skybase <= MAKS
      ? `Skybase ${tall(inn.skybase, 0)} m`
      : inn.vinter
        ? "Bakkeinversjon i det kalde laget 0–400 m"
        : "Landskap med åser og kyst",
    inn.lav ? "Konvergens ved bakken, luft strømmer sammen" : inn.vinter ? "Divergens over det kalde laget" : "Divergens ved bakken, luft strømmer fra hverandre",
  ];
  return (
    <ol className="mt-2 space-y-1 text-sm text-muted-foreground">
      {rader.map((t, i) => (
        <li key={t}>
          <span className="mr-2 inline-flex size-5 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background">{i + 1}</span>
          {t}
        </li>
      ))}
    </ol>
  );
}

function spiralPunkt(kx: number, ky: number, lav: boolean, start: number, u: number) {
  const rYtre = 118;
  const rIndre = 44;
  const kryss = Math.tan((30 * Math.PI) / 180);
  const radius = lav ? rYtre * (rIndre / rYtre) ** u : rIndre * (rYtre / rIndre) ** u;
  const dVinkel = Math.log(lav ? rYtre / radius : radius / rIndre) / kryss;
  const vinkel = start + (lav ? 1 : -1) * dVinkel;
  return { x: kx + radius * Math.cos(vinkel), y: ky - radius * Math.sin(vinkel) };
}

function kartPunkt(cx: number, cy: number, r: number, vinkel: number) {
  return { x: cx + r * Math.cos(vinkel), y: cy - r * Math.sin(vinkel) };
}

/** Isobar med brudd der trykktallet står, slik tallet følger linjen. */
function isobarBue(cx: number, cy: number, r: number, brudd: number, halv: number) {
  const a = kartPunkt(cx, cy, r, brudd + halv);
  const b = kartPunkt(cx, cy, r, brudd - halv);
  const stor = Math.PI * 2 - 2 * halv > Math.PI ? 1 : 0;
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${r} ${r} 0 ${stor} 0 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

function etikettDreining(vinkel: number) {
  let rot = Math.atan2(-Math.cos(vinkel), -Math.sin(vinkel));
  if (rot > Math.PI / 2) rot -= Math.PI;
  if (rot < -Math.PI / 2) rot += Math.PI;
  return (rot * 180) / Math.PI;
}

/** Halve bruddvinkelen, slik isobaren stopper like utenfor trykktallet. */
function bruddHalv(cx: number, cy: number, r: number, vinkel: number, bredde: number, hoyde: number, innrykk = 0) {
  const midt = kartPunkt(cx, cy, r - innrykk, vinkel);
  const rot = (etikettDreining(vinkel) * Math.PI) / 180;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  let halv = 0.08;
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const q = kartPunkt(cx, cy, r, a);
    const dx = q.x - midt.x;
    const dy = q.y - midt.y;
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;
    if (Math.abs(lx) <= bredde / 2 + 3 && Math.abs(ly) <= hoyde / 2 + 2.5) {
      let d = a - vinkel;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      halv = Math.max(halv, Math.abs(d));
    }
  }
  return halv + 0.015;
}

function IsobarTall({
  cx,
  cy,
  r,
  vinkel,
  tekst,
  innrykk = 0,
}: {
  cx: number;
  cy: number;
  r: number;
  vinkel: number;
  tekst: string;
  innrykk?: number;
}) {
  const p = kartPunkt(cx, cy, r - innrykk, vinkel);
  const dreining = etikettDreining(vinkel);
  return (
    <g transform={`rotate(${dreining.toFixed(2)} ${p.x.toFixed(2)} ${p.y.toFixed(2)})`}>
      <Etikett x={p.x} y={p.y + 3.6} tekst={tekst} farge={SKALA} storrelse={11} vekt={600} anker="middle" />
    </g>
  );
}

export function Isobarkart(inn: SceneInn) {
  const W = 320;
  const H = 300;
  const kx = 160;
  const ky = 142;
  const intervaller = isobarAntall(inn.trykk);
  const pilLengde = 0.3 + 0.4 * inn.styrke;
  const vindBredde = 2 + 3.5 * inn.styrke;
  const midt = trykkIMidten(inn.lav ? "lav" : "hoy", inn.trykk);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby={`${inn.id}-kart`}>
      <title id={`${inn.id}-kart`}>
        {`Skjematisk isobarkart over et ${inn.lav ? "lavtrykk" : "høytrykk"}. Trykket er ${midt} hPa i midten og 1012 hPa ytterst.`}
      </title>
      <defs>
        <linearGradient id={`${inn.id}-kartflate`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a3348" />
          <stop offset="100%" stopColor="#0d1c2a" />
        </linearGradient>
        <radialGradient id={`${inn.id}-kartlys`} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#2f78ab" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0a1118" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} rx="10" fill={`url(#${inn.id}-kartflate)`} />
      <rect width={W} height={H} rx="10" fill={`url(#${inn.id}-kartlys)`} />
      <Etikett x={16} y={22} tekst="Sett ovenfra, nord opp" storrelse={12} anker="start" farge={DEMPET} vekt={600} />
      <Etikett x={292} y={28} tekst="N" storrelse={13} />
      <line x1={292} y1={52} x2={292} y2={34} stroke={TEKST} strokeWidth={1.8} />
      <polygon points="292,28 287,40 297,40" fill={TEKST} />

      {Array.from({ length: intervaller + 1 }, (_, i) => {
        const r = 24 + (108 * i) / Math.max(1, intervaller);
        const trykkverdi = inn.lav ? midt + inn.trykk * (i / Math.max(1, intervaller)) : midt - inn.trykk * (i / Math.max(1, intervaller));
        const innerst = i === 0;
        const ytterst = i === intervaller;
        const vinkel = innerst ? Math.PI : (200 * Math.PI) / 180;
        const halv = bruddHalv(kx, ky, r, vinkel, 46.3, 11.1, innerst ? 2 : 0);
        return (
          <g key={i}>
            {innerst || ytterst ? (
              <path d={isobarBue(kx, ky, r, vinkel, halv)} fill="none" stroke="#cbd5e1" strokeWidth={1.3} opacity={0.72} />
            ) : (
              <circle cx={kx} cy={ky} r={r} fill="none" stroke="#cbd5e1" strokeWidth={1.3} opacity={0.72} />
            )}
            {innerst && <IsobarTall cx={kx} cy={ky} r={r} vinkel={vinkel} tekst={`${Math.round(trykkverdi)} hPa`} innrykk={2} />}
            {ytterst && <IsobarTall cx={kx} cy={ky} r={r} vinkel={vinkel} tekst="1012 hPa" />}
          </g>
        );
      })}

      {Array.from({ length: 8 }, (_, i) => {
        const start = (i * Math.PI) / 4;
        const u0 = 0.5 - pilLengde / 2;
        const punkter = Array.from({ length: 13 }, (_, j) => {
          const p = spiralPunkt(kx, ky, inn.lav, start, u0 + (pilLengde * j) / 12);
          return [p.x, p.y] as P;
        });
        return <Pil key={i} pts={punkter} farge={VIND} w={vindBredde} kant={false} />;
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const u = (inn.fase + (i < 8 ? 0 : 0.5) + (i % 8) * 0.13) % 1;
        const p = spiralPunkt(kx, ky, inn.lav, ((i % 8) * Math.PI) / 4, u);
        return <circle key={i} cx={p.x} cy={p.y} r={3.2} fill="#f8fafc" stroke={HALO} strokeWidth={0.6} />;
      })}
      <text x={kx} y={ky + 10} fill={inn.lav ? OPP : NED} fontSize={32} fontWeight={800} textAnchor="middle" stroke={HALO} strokeWidth={4} paintOrder="stroke">
        {inn.lav ? "L" : "H"}
      </text>
      <Etikett x={kx} y={272} tekst={`${midt} hPa i midten, 1012 hPa ytterst`} storrelse={12} />
      <Etikett x={kx} y={290} tekst="4 hPa mellom isobarene" storrelse={12} farge={DEMPET} vekt={600} />
    </svg>
  );
}

export function Barometer({ modus, trykk, id }: { modus: Modus; trykk: number; id: string }) {
  const midt = trykkIMidten(modus, trykk);
  const min = 980;
  const max = 1040;
  const vinkel = (v: number) => -120 + ((v - min) / (max - min)) * 240;
  const naal = (v: number, lengde: number) => {
    const a = ((vinkel(v) - 90) * Math.PI) / 180;
    return { x: 100 + lengde * Math.cos(a), y: 86 + lengde * Math.sin(a) };
  };
  const nMidt = naal(midt, 48);
  const nYtter = naal(1012, 36);
  return (
    <div className="rounded-xl border border-border bg-[#0a1118] p-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">Barometer</p>
      <svg viewBox="0 0 200 158" className="mx-auto mt-1 h-auto w-full max-w-[240px]" role="img" aria-label={`Barometeret viser ${midt} hPa i midten og 1012 hPa ytterst`}>
        <defs>
          <linearGradient id={`${id}-baro`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b262e" />
            <stop offset="100%" stopColor="#0a1118" />
          </linearGradient>
        </defs>
        <circle cx={100} cy={86} r={62} fill={`url(#${id}-baro)`} stroke="#2a3943" strokeWidth={1.4} />
        <path d="M42 86 A58 58 0 0 1 158 86" fill="none" stroke="#334155" strokeWidth={8} />
        {[980, 1000, 1012, 1020, 1040].map((v) => {
          const a = ((vinkel(v) - 90) * Math.PI) / 180;
          const x1 = 100 + 46 * Math.cos(a);
          const y1 = 86 + 46 * Math.sin(a);
          const x2 = 100 + 56 * Math.cos(a);
          const y2 = 86 + 56 * Math.sin(a);
          const tx = 100 + 74 * Math.cos(a);
          const ty = 86 + 74 * Math.sin(a);
          return (
            <g key={v}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#cbd5e1" strokeWidth={1.4} />
              <text x={tx} y={ty + 3} fill="#cbd5e1" fontSize={11} fontWeight={600} textAnchor="middle">
                {v}
              </text>
            </g>
          );
        })}
        <line x1={100} y1={86} x2={nYtter.x} y2={nYtter.y} stroke="#a9b8c4" strokeWidth={2} />
        <line x1={100} y1={86} x2={nMidt.x} y2={nMidt.y} stroke={modus === "lav" ? OPP : NED} strokeWidth={3} />
        <circle cx={100} cy={86} r={5} fill="#e8eef2" />
        <text x={100} y={148} fill="#e8eef2" fontSize={12} fontWeight={700} textAnchor="middle">
          {midt} hPa
        </text>
      </svg>
      <p className="mt-1 text-center text-sm text-muted-foreground">I midten {midt} hPa, ytterst 1012 hPa</p>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        Den lange viseren viser trykket i midten. Den korte viseren viser 1012 hPa ytterst.
      </p>
    </div>
  );
}

export function Temperaturprofil({ vintertemp }: { vintertemp: number }) {
  const profil = vinterprofil(vintertemp);
  const xFor = (t: number) => 52 + ((t + 20) / 40) * 100;
  const yFor = (h: number) => 150 - (h / 1000) * 110;
  const pts = profil.map(([h, t]) => `${xFor(t)},${yFor(h)}`).join(" ");
  return (
    <svg viewBox="0 0 220 180" className="h-auto w-full max-w-[240px]" role="img" aria-label="Temperaturprofil om vinteren">
      <rect x="4" y="4" width="212" height="172" rx="8" fill="#0a1118" stroke="#2a3943" />
      <Etikett x={110} y={22} tekst="Temperaturprofil" storrelse={13} />
      <polyline points={pts} fill="none" stroke="#fb923c" strokeWidth={2.6} />
      {profil.map(([h, t]) => (
        <g key={h}>
          <circle cx={xFor(t)} cy={yFor(h)} r={4} fill="#f8fafc" stroke={HALO} />
          <Etikett x={168} y={yFor(h) + 4} tekst={`${tall(t, 0)} °C`} storrelse={12} anker="start" />
          <Etikett x={14} y={yFor(h) + 4} tekst={`${h} m`} storrelse={11} anker="start" farge={SKALA} vekt={600} />
        </g>
      ))}
    </svg>
  );
}

