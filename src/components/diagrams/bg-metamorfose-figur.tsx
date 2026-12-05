/**
 * Figur 6.11 (Geofag 1, «Bergarter og det geologiske kretsløpet», «Hvordan skjer metamorfose?»):
 * metamorfose i et trykk–temperatur-diagram med tre veier: regional metamorfose, kontaktmetamorfose og
 * høytrykksmetamorfose i en subduksjonssone. Til høyre en linse som viser teksturen i bergarten.
 *
 * Tallene er de samme som i kapitlet: diagenese under ca. 200 °C (Askheim, 2025), geotermisk gradient ca.
 * 25 °C/km som regneeksempel og lavest gradient ved subduksjonssoner (Bryhni, 2025a), grønnskifer ved
 * 300–500 °C (SNL, 2024c), amfibolitt ved ca. 600 °C (Raade og Fossen, 2024), hornfels under 10 km og
 * 400–800 °C (Raade, 2024), eklogitt over 600 °C og opp til 150 km dyp, på Vestlandet opp til 130 km
 * (Raade, Bryhni mfl., 2025). Migmatitt er grensen mot smelting (Fossen, 2025). Grensen for smelting er skjematisk,
 * og plasseringen av fyllitt, glimmerskifer og gneis langs pilen er omtrentlig.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala, korn, tilfeldig, type P } from "./bg-geo";

const ID = "bgm";
const X0 = 96;
const Y0 = 70;
const tx = (t: number) => r1(X0 + t * 0.5);
const dy = (d: number) => r1(Y0 + d * 2.8);
const pt = (t: number, d: number): P => [tx(t), dy(d)];
const LC: P = [790, 280];
const LR = 140;

type S = { reg: number; fol: number; kon: number; sub: number; smelt: number };

const REG: P[] = [pt(0, 0), pt(200, 8), pt(350, 14), pt(500, 20), pt(650, 26), pt(720, 29)];
const KON: P[] = [pt(60, 5), pt(720, 5)];
const SUB: P[] = [pt(0, 0), pt(150, 30), pt(320, 70), pt(500, 105), pt(650, 130)];

function del(pts: P[], t: number): P[] {
  if (t <= 0.001) return [];
  const n = pts.length - 1;
  const k = Math.min(n - 1, Math.floor(t * n));
  const u = t * n - k;
  const ende: P = [r1(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * u), r1(pts[k][1] + (pts[k + 1][1] - pts[k][1]) * u)];
  return [...pts.slice(0, k + 1), ende];
}

/** Flak av glimmer i linsen. Vinkelen går fra tilfeldig (0) til vinkelrett på trykket (1). */
const rF = tilfeldig(31);
const FLAK = Array.from({ length: 90 }, () => {
  const a = rF() * Math.PI * 2;
  const d = Math.sqrt(rF()) * (LR - 8);
  return { x: LC[0] + Math.cos(a) * d, y: LC[1] + Math.sin(a) * d, v: (rF() - 0.5) * 180, l: 10 + rF() * 12 };
});
const rH = tilfeldig(57);
const HORN = Array.from({ length: 160 }, () => {
  const a = rH() * Math.PI * 2;
  const d = Math.sqrt(rH()) * LR;
  return { x: LC[0] + Math.cos(a) * d, y: LC[1] + Math.sin(a) * d, r: 5 + rH() * 5, mork: rH() < 0.45, seed: Math.floor(rH() * 1e6) };
});
const GRANAT = Array.from({ length: 14 }, (_, i) => {
  const a = i * 2.4;
  const d = Math.sqrt((i + 0.5) / 14) * (LR - 20);
  return { x: LC[0] + Math.cos(a) * d, y: LC[1] + Math.sin(a) * d, r: 11 + (i % 3) * 3 };
});

const AKSER: Lab[] = [
  ...[0, 200, 400, 600, 800, 1000].map((t) => Skala(`${t} °C`, tx(t), Y0 - 12)),
  ...[0, 50, 100, 150].map((d) => Skala(`${d} km`, X0 - 10, dy(d) + 4, { anchor: "end" })),
  Skala("temperatur →", tx(500), 24, { size: 13 }),
  Skala("dyp og trykk ↓", 60, dy(150) + 34, { size: 13, anchor: "start" }),
];
const lupe = (t: string, farge: string): Lab => L(t, LC[0], LC[1] + LR + 30, { color: farge, size: 15 });

const etiketter: Lab[][] = [
  [
    L("diagenese under ca. 200 °C", 260, 120, { color: BG.sedimentaerLys, size: 13, at: [tx(100), dy(4)], badge: [250, 120] }),
    L("vanlig gradient: ca. 25 °C per km", 340, 200, { color: BG.dempet, size: 13, at: pt(450, 18), badge: [340, 200] }),
    L("berget begynner å smelte", 560, 420, { color: BG.magmaLys, size: 13, at: [tx(820), dy(60)], badge: [560, 430] }),
    lupe("leirskifer: utgangsbergarten", BG.sedimentaerLys),
    ...AKSER,
  ],
  [
    L("fyllitt", tx(350) + 60, dy(14) - 4, { color: BG.metamorfLys, at: pt(350, 14), badge: [tx(350) + 40, dy(14) - 30] }),
    L("glimmerskifer", tx(500) + 70, dy(20) + 4, { color: BG.metamorfLys, at: pt(500, 20), badge: [tx(500) + 50, dy(20) + 30] }),
    L("gneis", tx(650) + 50, dy(26) + 18, { color: BG.metamorfLys, at: pt(650, 26), badge: [tx(650) + 30, dy(26) + 40] }),
    Skala("grønnskifer 300–500 °C", tx(400), dy(46), { color: "#86efac" }),
    Skala("amfibolitt ca. 600 °C", tx(640), dy(56), { color: "#a7f3d0" }),
    lupe("høyere grad gir større korn og bånd", BG.metamorfLys),
    ...AKSER,
  ],
  [
    L("rettet trykk", LC[0], 70, { color: BG.bevegelse, at: [LC[0], LC[1] - LR - 6], badge: [LC[0] + 120, 80] }),
    L("glimmer legger seg på tvers av trykket", 360, 470, { color: BG.metamorfLys, at: [LC[0] - 40, LC[1] + 10], badge: [360, 480] }),
    L("foliasjon og skifrighet", LC[0] - 170, LC[1] + LR + 30, { color: BG.metamorfLys, size: 15, anchor: "end" }),
    ...AKSER,
  ],
  [
    L("varme fra magma på grunt dyp", 380, 120, { color: BG.varmLys, at: pt(500, 5), badge: [380, 120] }),
    L("hornfels: 400–800 °C, under 10 km", 470, 160, { color: BG.metamorfLys, size: 13, at: pt(650, 8), badge: [470, 165] }),
    lupe("hornfels: korn uten felles retning", BG.metamorfLys),
    ...AKSER,
  ],
  [
    L("kald plate synker raskt", 200, 330, { color: BG.kaldLys, at: pt(320, 70), badge: [200, 330] }),
    L("eklogitt: over 600 °C, opp til 150 km", 520, 372, { color: "#fca5a5", size: 13, at: pt(720, 120), badge: [480, 372] }),
    L("Vestlandet: opp til 130 km dyp", 210, 470, { color: BG.dempet, size: 13, at: pt(640, 130), badge: [210, 470] }),
    lupe("eklogitt: rød granat og grønn pyroksen", "#fca5a5"),
    ...AKSER,
  ],
  [
    L("migmatitt: delvis smeltet", 420, 260, { color: BG.magmaLys, at: pt(740, 30), badge: [420, 265] }),
    L("smelten kan bli ny magma", 560, 420, { color: BG.magmaLys, size: 13, at: [tx(860), dy(60)], badge: [560, 430] }),
    lupe("migmatitt: lyse og mørke bånd", BG.magmaLys),
    ...AKSER,
  ],
];

const def: Def<S> = {
  id: "bg-metamorfose",
  tekst: {
    heading: "Metamorfose: trykk, temperatur og metamorf grad",
    title:
      "Et diagram med temperatur fra 0 til 1000 °C bortover og dyp fra 0 til 150 km nedover. Dypere betyr høyere trykk. Øverst til venstre ligger feltet for diagenese under ca. 200 °C. Til høyre er et skjematisk felt der berget begynner å smelte. Tre piler viser tre veier. Regional metamorfose følger en vanlig geotermisk gradient på ca. 25 °C per km, og leirskifer blir til fyllitt, glimmerskifer og gneis. Kontaktmetamorfose går vannrett på grunt dyp mot høy temperatur og gir hornfels. I en subduksjonssone synker kald bergart raskt ned til høyt trykk, og det dannes eklogitt. Til høyre viser en linse teksturen i bergarten for hvert trinn.",
    caption: "",
  },
  faser: ["Trykk og temperatur", "Regional metamorfose", "Foliasjon", "Kontaktmetamorfose", "Subduksjon: eklogitt", "Smelting: migmatitt"],
  status: [
    "1. Diagrammet viser temperatur bortover og dyp nedover. Jo dypere, desto høyere trykk. Under ca. 200 °C er det diagenese. Metamorfosen ligger mellom diagenesen og smeltingen.",
    "2. Ved fjellkjededannelse presses bergarter dypt ned. Både trykket og temperaturen øker, og leirskifer blir til fyllitt ved lav grad, glimmerskifer ved middels grad og gneis ved høy grad.",
    "3. Trykket er rettet, altså sterkest fra én kant. Glimmerflakene roterer og vokser vinkelrett på trykket. Den plane strukturen kalles foliasjon, og når berget spalter langs den, skifrighet.",
    "4. Rundt varm magma på grunt dyp er det varmen som omdanner berget. Trykket er lavt og ikke rettet, så kornene får ingen felles retning. Det gir hornfels, som rundt dypbergartene i Oslofeltet.",
    "5. I en subduksjonssone synker kald havbunnsplate raskt. Trykket øker mye fortere enn temperaturen. Basalt og gabbro blir til eklogitt med rød granat og grønn pyroksen, slik som på Vestlandet.",
    "6. Ved enda høyere temperatur begynner berget å smelte delvis. Da dannes migmatitt med lyse bånd av smelte og mørke bånd av restberg. Grensen for metamorfose er nådd, og smelten kan bli ny magma.",
  ],
  bilder: [
    { reg: 0, fol: 0, kon: 0, sub: 0, smelt: 0 },
    { reg: 0, fol: 0, kon: 0, sub: 0, smelt: 0 },
    { reg: 1, fol: 0, kon: 0, sub: 0, smelt: 0 },
    { reg: 1, fol: 1, kon: 0, sub: 0, smelt: 0 },
    { reg: 1, fol: 0, kon: 1, sub: 0, smelt: 0 },
    { reg: 1, fol: 0, kon: 1, sub: 1, smelt: 0 },
    { reg: 1, fol: 0, kon: 1, sub: 1, smelt: 1 },
  ],
  etiketter,
  keys: [
    { text: "regional metamorfose", color: BG.metamorfLys, kind: "line" },
    { text: "kontaktmetamorfose (varm)", color: BG.varm, kind: "line" },
    { text: "subduksjon (kald)", color: BG.kald, kind: "line" },
    { text: "smelting", color: BG.magma, kind: "fill" },
  ],
  notes: ["Grensen for smelting er skjematisk. Plasseringen langs pilene er omtrentlig"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    // linsen: hvilken tekstur som vises
    const rest = (1 - s.fol) * (1 - Math.min(1, s.kon * (1 - s.sub))) * (1 - s.sub) * (1 - s.smelt);
    const wReg = rest;
    const wFol = s.fol;
    const wHorn = s.kon * (1 - s.sub) * (1 - s.fol);
    const wEkl = s.sub * (1 - s.smelt);
    const wMig = s.smelt;
    const grad = s.reg;
    const vinkel = (v: number) => v * (1 - (wFol > 0 ? wFol : grad * 0.85));
    return (
      <>
        <IndreDefs id={ID}>
          <clipPath id={`${ID}-lupe`}>
            <circle cx={LC[0]} cy={LC[1]} r={LR} />
          </clipPath>
          <clipPath id={`${ID}-diag`}>
            <rect x={X0} y={Y0} width={500} height={420} />
          </clipPath>
          <linearGradient id={`${ID}-smelt`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ff7a45" stopOpacity="0" />
            <stop offset="45%" stopColor="#ff7a45" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffb347" stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id={`${ID}-bak`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e2a36" />
            <stop offset="100%" stopColor="#3a2622" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill="#0f1a24" data-nocheck="" />
        <g clipPath={`url(#${ID}-diag)`}>
          <rect x={X0} y={Y0} width={500} height={420} fill={`url(#${ID}-bak)`} />
          {/* diagenese */}
          <rect x={X0} y={Y0} width={100} height={r1(8 * 2.8)} fill={BG.sedimentaer} opacity={0.55} />
          {/* grønnskifer og amfibolitt som svake bånd */}
          <rect x={tx(300)} y={dy(8)} width={100} height={r1(40 * 2.8)} fill="#22c55e" opacity={op(0.16 * s.reg)} />
          <rect x={tx(560)} y={dy(12)} width={80} height={r1(45 * 2.8)} fill="#34d399" opacity={op(0.16 * s.reg)} />
          {/* hornfels-felt */}
          <rect x={tx(400)} y={dy(0)} width={200} height={r1(10 * 2.8)} fill={BG.varm} opacity={op(0.35 * s.kon)} stroke={BG.varmLys} strokeWidth={1} />
          {/* eklogitt-felt */}
          <path d={`M${tx(600)} ${dy(150)} L${tx(600)} ${dy(85)} Q ${tx(700)} ${dy(75)} ${tx(900)} ${dy(80)} L${tx(900)} ${dy(150)} Z`} fill="#dc2626" opacity={op(0.28 * s.sub)} stroke="#fca5a5" strokeWidth={1} />
          {/* smelting (skjematisk) */}
          <path d={`M${tx(780)} ${dy(0)} Q ${tx(690)} ${dy(40)} ${tx(740)} ${dy(80)} T ${tx(860)} ${dy(150)} L${tx(1000)} ${dy(150)} L${tx(1000)} ${dy(0)} Z`} fill={`url(#${ID}-smelt)`} />
          <path d={`M${tx(780)} ${dy(0)} Q ${tx(690)} ${dy(40)} ${tx(740)} ${dy(80)} T ${tx(860)} ${dy(150)}`} stroke={BG.magma} strokeWidth={2} strokeDasharray="7 5" fill="none" />
          {/* gradientlinje 25 °C/km */}
          <path d={`M${tx(0)} ${dy(0)} L${tx(1000)} ${dy(40)}`} stroke={BG.dempet} strokeWidth={1.5} strokeDasharray="4 5" data-nocheck="" />
          {[200, 400, 600, 800].map((t) => (
            <path key={t} d={`M${tx(t)} ${Y0} L${tx(t)} ${Y0 + 420}`} stroke="#ffffff" strokeOpacity={0.08} data-nocheck="" />
          ))}
          {[50, 100].map((d) => (
            <path key={d} d={`M${X0} ${dy(d)} L${X0 + 500} ${dy(d)}`} stroke="#ffffff" strokeOpacity={0.08} data-nocheck="" />
          ))}
        </g>
        <rect x={X0} y={Y0} width={500} height={420} fill="none" stroke={BG.skala} strokeWidth={1.5} />
        {/* veiene */}
        {s.reg > 0.01 ? <Pil pts={del(REG, s.reg)} farge={BG.metamorfLys} w={5} /> : null}
        {s.kon > 0.01 ? <Pil pts={del(KON, s.kon)} farge={BG.varm} w={5} /> : null}
        {s.sub > 0.01 ? <Pil pts={del(SUB, s.sub)} farge={BG.kald} w={5} /> : null}
        <g opacity={op(s.reg)}>
          {[pt(350, 14), pt(500, 20), pt(650, 26)].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={6} fill={BG.metamorf} stroke="#f8fafc" strokeWidth={1.5} />
          ))}
        </g>
        <g opacity={op(s.smelt)}>
          <circle cx={tx(740)} cy={dy(30)} r={10} fill={BG.magma} stroke="#fff7ed" strokeWidth={2} />
        </g>
        {/* linsen */}
        <g clipPath={`url(#${ID}-lupe)`}>
          <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill="#4b4552" />
          <g opacity={op(wReg + wFol)}>
            <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill={grad > 0.75 ? "#d9d3dc" : "#5b5363"} opacity={op(grad > 0.75 ? 0.25 + (grad - 0.75) * 2 : 1)} />
            {grad > 0.75
              ? [-90, -50, -10, 30, 70, 110].map((y, i) => (
                  <path key={y} d={`M${LC[0] - LR} ${LC[1] + y} q 70 ${i % 2 ? 14 : -14} 140 0 t 140 0`} stroke="#2f2836" strokeWidth={16} fill="none" opacity={op((grad - 0.75) * 4 * (1 - wFol))} />
                ))
              : null}
            {FLAK.map((f, i) => {
              const v = vinkel(f.v);
              const l = f.l * (1 + grad * 0.8);
              const dx = Math.cos((v * Math.PI) / 180) * l;
              const dyy = Math.sin((v * Math.PI) / 180) * l;
              return <path key={i} d={`M${r1(f.x - dx)} ${r1(f.y - dyy)} L${r1(f.x + dx)} ${r1(f.y + dyy)}`} stroke={i % 4 ? "#e5e0ea" : "#2b2430"} strokeWidth={r1(2 + grad * 2)} strokeLinecap="round" data-nocheck="" />;
            })}
            {grad > 0.45 && grad < 0.9
              ? GRANAT.slice(0, 7).map((g, i) => <polygon key={i} points={korn(g.x, g.y, g.r * 0.7, 6, tilfeldig(i + 3), 0.15)} fill="#b91c1c" stroke="#450a0a" strokeWidth={1.2} opacity={op((grad - 0.45) * 4)} />)
              : null}
          </g>
          <g opacity={op(wHorn)}>
            <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill="#2b2a2e" />
            {HORN.map((h, i) => (
              <polygon key={i} points={korn(h.x, h.y, h.r, 5, tilfeldig(h.seed), 0.4)} fill={h.mork ? "#1a181c" : "#7a7480"} data-nocheck="" />
            ))}
          </g>
          <g opacity={op(wEkl)}>
            <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill="#3f7a4a" />
            {HORN.slice(0, 60).map((h, i) => (
              <polygon key={i} points={korn(h.x, h.y, h.r * 0.9, 5, tilfeldig(h.seed), 0.3)} fill="#5f9e5a" data-nocheck="" />
            ))}
            {GRANAT.map((g, i) => (
              <polygon key={i} points={korn(g.x, g.y, g.r, 6, tilfeldig(i + 11), 0.15)} fill="#b91c1c" stroke="#450a0a" strokeWidth={1.4} />
            ))}
          </g>
          <g opacity={op(wMig)}>
            <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill="#3a3340" />
            {[-100, -55, -10, 35, 80, 125].map((y, i) => (
              <path key={y} d={`M${LC[0] - LR - 10} ${LC[1] + y} C ${LC[0] - 60} ${LC[1] + y - 40} ${LC[0] - 20} ${LC[1] + y + 40} ${LC[0] + 40} ${LC[1] + y} S ${LC[0] + 120} ${LC[1] + y + 30} ${LC[0] + LR + 10} ${LC[1] + y}`} stroke={i % 2 ? "#f5e6d8" : "#f2c4a8"} strokeWidth={14} fill="none" />
            ))}
          </g>
        </g>
        <circle cx={LC[0]} cy={LC[1]} r={LR} fill="none" stroke="#e2e8f0" strokeWidth={4} />
        <g opacity={op(Math.max(wFol, 0.0))}>
          {[-60, 0, 60].map((dx) => (
            <g key={dx}>
              <Pil pts={[[LC[0] + dx, LC[1] - LR - 50], [LC[0] + dx, LC[1] - LR - 8]]} farge={BG.bevegelse} w={4} />
              <Pil pts={[[LC[0] + dx, LC[1] + LR + 50], [LC[0] + dx, LC[1] + LR + 8]]} farge={BG.bevegelse} w={4} />
            </g>
          ))}
        </g>
      </>
    );
  },
};

export const BgMetamorfoseFigur = lagFigur(def);
