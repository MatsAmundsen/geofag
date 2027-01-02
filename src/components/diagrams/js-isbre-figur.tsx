/**
 * Figur 1.3 (Geofag 1, «Jordsystemene», «Isbreen graver og avsetter»): isbreen som kobling mellom kryosfæren,
 * geosfæren og hydrosfæren, fra bre til innsjø. Prosessene følger teksten: bresålen sliper berget og gir
 * skuringsstriper, isen legger igjen usortert morene, breelva sorterer sand og grus og fører slam, og innsjøen
 * fanger slammet (NGU, u.å.-a, u.å.-d; Kjensmo og Hongve, 2025). Når breen trekker seg tilbake, demmes en ny
 * innsjø opp på oversiden av endemorenen. Profilet er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { linjeD, op, yPaa } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala, korn, tilfeldig, type P } from "./bg-geo";

const ID = "jsi";
type S = { slip: number; mor: number; elv: number; sjo: number; tilb: number };

const TERR: P[] = [[0, 120], [70, 140], [130, 180], [180, 222], [220, 246], [270, 256], [410, 258], [450, 272], [520, 312], [560, 340], [610, 372], [720, 372], [770, 338], [820, 380], [880, 410], [960, 420]];
const SJO = 340; // den nedre innsjøens overflate
const OVRE = 232; // innsjøen som demmes opp bak morenen
const HAV = 380;
const FRONT0 = 362;
const FRONT1 = 150;
const MOR_A = 356;
const MOR_B = 428;
const MOR_H = 36;

const t = (x: number) => yPaa(TERR, x);
const morHoyde = (x: number, k: number) => (x <= MOR_A || x >= MOR_B ? 0 : MOR_H * k * Math.sin((Math.PI * (x - MOR_A)) / (MOR_B - MOR_A)));
const flate = (x: number, k: number) => t(x) - morHoyde(x, k);
const spenn = (a: number, b: number, steg = 6): number[] => {
  const ut: number[] = [];
  for (let x = a; x < b; x += steg) ut.push(x);
  ut.push(b);
  return ut;
};
const vann = (a: number, b: number, niva: number, bunn: (x: number) => number) =>
  linjeD([[a, niva], [b, niva], ...spenn(a, b).reverse().map((x): P => [x, Math.max(niva, bunn(x))])]) + " Z";

const rS = tilfeldig(5);
const STEIN = Array.from({ length: 15 }, (_, i) => ({ x: 50 + i * 21, r: 3 + rS() * 4, seed: 90 + i }));
const MORSTEIN = Array.from({ length: 12 }, (_, i) => ({ x: 366 + i * 4.6, f: 0.2 + rS() * 0.55, r: 2.5 + rS() * 3, seed: 30 + i }));

const etiketter: Lab[][] = [
  [
    L("isen glir nedover", 230, 80, { color: BG.is, at: [170, 172], badge: [230, 80] }),
    L("stein i bresålen sliper berget", 260, 350, { color: BG.tekst, at: [250, 252], badge: [260, 350] }),
    Skala("kryosfæren endrer geosfæren", 260, 410),
  ],
  [
    L("morene: usortert stein, grus og leire", 560, 170, { color: BG.sedimentaerLys, size: 13, at: [394, 232], badge: [560, 170] }),
    L("brefronten", 320, 150, { color: BG.is, at: [352, 240], badge: [320, 150] }),
  ],
  [
    L("breelva fører slam, sand og grus", 400, 410, { color: BG.vann, size: 13, at: [490, 296], badge: [400, 410] }),
    L("grus først, så sand", 640, 240, { color: BG.sand, size: 13, at: [470, 282], badge: [640, 240] }),
    Skala("kryosfæren mater hydrosfæren", 400, 470),
  ],
  [
    L("melkeaktig vann med slam", 560, 260, { color: "#e2eef2", size: 13, at: [600, 348], badge: [560, 260] }),
    L("slammet synker til bunns", 640, 440, { color: "#c4b59c", at: [660, 368], badge: [640, 440] }),
    L("klarere vann renner ut", 830, 290, { color: BG.vann, at: [795, 359], badge: [830, 290] }),
  ],
  [
    L("skuringsstriper i berget", 150, 340, { color: BG.tekst, at: [172, 216], badge: [150, 340] }),
    L("morenen demmer en ny innsjø", 470, 160, { color: BG.sedimentaerLys, at: [392, 228], badge: [470, 160] }),
    L("brefronten har smeltet tilbake", 150, 60, { color: BG.is, at: [110, 128], badge: [150, 60] }),
    Skala("isen glir fortsatt nedover", 160, 120, { anchor: "start" }),
    Skala("innsjøen fylles sakte opp", 640, 450),
  ],
];

const def: Def<S> = {
  id: "js-isbre",
  tekst: {
    heading: "Isbreen kobler kryosfæren, geosfæren og hydrosfæren",
    title:
      "Et konstruert lengdeprofil fra en isbre på fjellet ned til en innsjø og en fjord. Isen glir nedover, og stein i bunnen av isen sliper berget. Ved brefronten blir det liggende en rygg av usortert morene. Breelva renner fra fronten og fører slam, sand og grus. Grus og sand blir liggende først, og slammet gjør vannet i innsjøen melkeaktig. Slammet synker til bunns, og vannet som renner ut, er klarere. Til slutt har brefronten smeltet tilbake. Igjen ligger skuringsstriper i berget, og en ny innsjø er demmet opp bak morenen.",
    caption: "",
  },
  faser: ["Breen sliper", "Morene", "Breelva sorterer", "Innsjøen fanger slam", "Breen trekker seg tilbake"],
  status: [
    "1. Isen glir sakte nedover fjellsiden. Stein som sitter fast i bresålen, sliper berget under. Slik graver kryosfæren i geosfæren.",
    "2. Ved brefronten smelter isen. Steinene den har fraktet, blir liggende i en rygg av usortert morene, med store og små korn om hverandre.",
    "3. Smeltevannet renner bort som en breelv. Vannet sorterer kornene: grus faller først, så sand. De fineste kornene, slammet, holder seg svevende i vannet.",
    "4. I innsjøen faller farten. Slammet synker sakte til bunns, og vannet som renner ut, blir klarere. Innsjøen er altså en felle for sediment.",
    "5. Når klimaet blir varmere, smelter mer is enn det som kommer til, og brefronten flytter seg oppover. Selve isen glir fortsatt nedover. Igjen ligger skuringsstriper, og morenen demmer opp en ny innsjø der breen lå.",
  ],
  bilder: [
    { slip: 0, mor: 0, elv: 0, sjo: 0, tilb: 0 },
    { slip: 1, mor: 0, elv: 0, sjo: 0, tilb: 0 },
    { slip: 1, mor: 1, elv: 0, sjo: 0, tilb: 0 },
    { slip: 1, mor: 1, elv: 1, sjo: 0, tilb: 0 },
    { slip: 1, mor: 1, elv: 1, sjo: 1, tilb: 0 },
    { slip: 0.3, mor: 1, elv: 0.6, sjo: 1, tilb: 1 },
  ],
  etiketter,
  keys: [
    { text: "isbre", color: BG.is, kind: "fill" },
    { text: "morene", color: "#9b8a74", kind: "fill" },
    { text: "slam", color: "#cfdfe4", kind: "fill" },
  ],
  notes: ["Konstruert profil, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.25) % 1;
    const front = FRONT0 - (FRONT0 - FRONT1) * s.tilb;
    const terrD = linjeD(TERR) + " L960 540 L0 540 Z";
    const isX = spenn(0, front, 8);
    const tykk = 58 - 14 * s.tilb;
    const isTopp = (x: number) => r1(t(x) - tykk * Math.pow(Math.max(0, (front - x) / front), 0.4));
    const isD = linjeD([...isX.map((x): P => [x, isTopp(x)]), ...[...isX].reverse().map((x): P => [x, t(x)])]) + " Z";
    const sjoX = spenn(560, 768);
    const sjoD = vann(560, 768, SJO, t);
    const niva = 258 - (258 - OVRE) * s.tilb;
    const ovreD = vann(180, 392, niva, (x) => flate(x, s.mor));
    const slamH = 3 + 8 * s.sjo * (0.6 + 0.4 * s.tilb);
    const elvFra = Math.max(front, s.mor > 0.5 ? 392 : front);
    const elv: P[] = spenn(elvFra, 562).map((x) => [x, flate(x, s.mor) - 2]);
    const ovreElv: P[] = spenn(front, 200).map((x) => [x, t(x) - 2]);
    const pil: P[] = s.tilb > 0.5 ? [40, 80, 120].map((x): P => [x, (isTopp(x) + t(x)) / 2 - 4]) : [70, 140, 210, 290].map((x): P => [x, (isTopp(x) + t(x)) / 2 - 6]);
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={ID + "-slam"} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#d9e6ea" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#d9e6ea" stopOpacity="0" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <rect x={800} y={HAV} width={160} height={160} fill={"url(#" + ID + "-hav)"} data-nocheck="" />
        <path d={terrD} fill="#8f6f60" stroke="#3b2a20" strokeWidth={1.5} />
        <g opacity={op(Math.max(s.tilb, s.slip * 0.35))}>
          {[152, 164, 176, 188].map((x) => (
            <path key={x} d={"M" + x + " " + r1(t(x) + 5) + " L" + (x + 8) + " " + r1(t(x + 8) + 5)} stroke="#f1e7df" strokeWidth={2} data-nocheck="" />
          ))}
        </g>
        <path d={sjoD} fill={"url(#" + ID + "-hav)"} opacity={0.9} />
        <path d={sjoD} fill={"url(#" + ID + "-slam)"} opacity={op(s.sjo * (1 - 0.4 * s.tilb))} data-nocheck="" />
        <path d={linjeD([...sjoX.map((x): P => [x, Math.max(SJO, t(x) - slamH * Math.max(0, Math.min(1, (t(x) - SJO) / 18)))]), ...[...sjoX].reverse().map((x): P => [x, Math.max(SJO, t(x))])]) + " Z"} fill="#b7a98e" opacity={op(s.sjo)} />
        <g opacity={op(s.sjo)}>
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={r1(598 + i * 8.3)} cy={r1(SJO + 4 + ((i * 7 + fase * 16) % 16))} r={1.6} fill="#f1f5f9" data-nocheck="" />
          ))}
        </g>
        <path d={linjeD([[768, SJO], [770, 338], [820, 380]])} stroke={BG.vann} strokeWidth={4} fill="none" />
        {s.tilb > 0.02 && <path d={ovreD} fill="#9fc3cf" opacity={op(s.tilb * 1.5)} />}
        <g opacity={op(s.elv)}>
          {s.tilb > 0.8 && <path d={linjeD(ovreElv)} stroke="#cfe3ea" strokeWidth={5} fill="none" />}
          <path d={linjeD(elv)} stroke="#cfe3ea" strokeWidth={6} fill="none" />
          <Strom pts={elv} farge="#f8fafc" antall={5} fase={fase} r={3} />
          {[[436, 6], [450, 5.2], [466, 4.4], [492, 3.4], [510, 2.8], [528, 2.3], [546, 1.9]].map(([x, r], i) => (
            <circle key={i} cx={x} cy={r1(t(x) - r * 0.6)} r={r} fill={i < 3 ? BG.grus : BG.sand} stroke="#3b2a20" strokeWidth={0.8} />
          ))}
        </g>
        <path d={isD} fill="#eef6fb" stroke="#93c5fd" strokeWidth={2} />
        <g opacity={op(s.mor)}>
          <path d={linjeD([...spenn(MOR_A, MOR_B, 4).map((x): P => [x, flate(x, s.mor)]), [MOR_B, t(MOR_B)], [410, t(410)], [MOR_A, t(MOR_A)]]) + " Z"} fill="#9b8a74" stroke="#3b2a20" strokeWidth={1} />
          {MORSTEIN.map((m, i) => (
            <polygon key={i} points={korn(m.x, t(m.x) - morHoyde(m.x, s.mor) * m.f, m.r, 5, tilfeldig(m.seed), 0.5)} fill="#d8cbb5" data-nocheck="" />
          ))}
        </g>
        {STEIN.filter((st) => st.x < front - 14).map((st, i) => (
          <polygon key={i} points={korn(st.x + 6 * fase * s.slip, t(st.x) - st.r, st.r, 5, tilfeldig(st.seed), 0.5)} fill="#7b6a5c" data-nocheck="" />
        ))}
        <g opacity={op(Math.max(s.slip, s.tilb))}>
          <Pil pts={pil} farge="#2563eb" w={s.tilb > 0.5 ? 3 : 4} />
        </g>
      </>
    );
  },
};

export const JsIsbreFigur = lagFigur(def);
