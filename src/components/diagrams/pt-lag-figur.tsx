/**
 * Figur 2.1 (Geofag 1, «Platetektonikk», «Jordas oppbygning»): jordas lag, litosfære og astenosfære,
 * temperatur og tetthet mot dypet, og seismiske bølger som avslører den flytende ytre kjernen.
 *
 * Kjerne og mantel er tegnet i riktig forhold (radius 6371 km, kjerne-mantel-grensen på 2900 km, indre kjerne
 * fra 5150 km). Skorpen er tegnet for tykk. Tall for temperatur og tetthet følger kapitteltekstens kilder
 * (Fowler, 2005; Lowrie og Fichtner, 2020; Tarbuck mfl., 2020). P-bølgenes skyggesone er 104–140° fra skjelvet,
 * og S-bølger når ikke fram lenger enn 104° fordi de ikke går gjennom væske (USGS, u.å.-d). Strålene er en
 * prinsippskisse, ikke beregnede strålebaner.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op } from "./klima-modell-geo";
import { IndreDefs, Stjerne } from "./indre-kit";
import { L, PT, Skala, bez, bueP, del, pol, type P } from "./pt-geo";

const ID = "ptl";
const C: P = [262, 284];
const R = 236;
const rad = (d: number) => (R * (6371 - d)) / 6371;
const R_UM = rad(660);
const R_YK = rad(2900);
const R_IK = rad(5150);
const SK = 9;
/** Høyre panel. */
const PX = 548;
const PY = 64;
const PW = 392;
const PH = 420;

const KILDE = pol(C, R, -90);
/** Direkte stråle fra skjelvet til et punkt Δ grader unna på overflaten (bøyd innover, som i jorda). */
function straale(delta: number, side: 1 | -1): P[] {
  const a = -90 + side * delta;
  const bis = -90 + (side * delta) / 2;
  const korde = R * Math.cos(((delta / 2) * Math.PI) / 180);
  const rmin = korde * (1 - 0.113 * Math.pow(delta / 104, 1.5));
  const m = pol(C, rmin, bis);
  const k0 = pol(C, korde, bis);
  const k: P = [2 * m[0] - k0[0], 2 * m[1] - k0[1]];
  return bez(KILDE, k, pol(C, R, a));
}
/** S-stråle som treffer kjernen og stopper. */
function stoppet(theta: number, side: 1 | -1): P[] {
  const e = pol(C, R_YK, -90 + side * theta);
  const k: P = [(KILDE[0] + e[0]) / 2 + side * 14, (KILDE[1] + e[1]) / 2];
  return bez(KILDE, k, e, 16);
}
/** P-stråle gjennom kjernen (PKP) som kommer fram Δ grader unna. Brytes ved kjerne-mantel-grensen. */
function pkp(delta: number, side: 1 | -1): P[] {
  const a1 = 30 + (delta - 140) * 0.45;
  const e1 = pol(C, R_YK, -90 + side * a1);
  const e2 = pol(C, R_YK, -90 + side * (delta - a1));
  const b = pol(C, R, -90 + side * delta);
  const k1: P = [(KILDE[0] + e1[0]) / 2 + side * 10, (KILDE[1] + e1[1]) / 2];
  const midt = -90 + (side * delta) / 2;
  const kc = pol(C, R_YK * 0.42, midt);
  const k3: P = [(e2[0] + b[0]) / 2 + side * 8, (e2[1] + b[1]) / 2];
  return [...bez(KILDE, k1, e1, 14), ...bez(e1, kc, e2, 18).slice(1), ...bez(e2, k3, b, 14).slice(1)];
}
const P_DIREKTE = [28, 55, 80, 103];
const P_KJERNE = [150, 168];
const S_STOPP = [18, 34];

/** Stasjoner på høyre side (Δ) og radene i seismogrampanelet. */
const STASJONER = [
  { d: 60, y: PY + 130, p: 1, s: 1 },
  { d: 120, y: PY + 244, p: 0, s: 0 },
  { d: 160, y: PY + 358, p: 1, s: 0 },
];

/** Utsnittet av de øverste 400 km. */
const UY0 = PY + 44;
const UKM = 0.86;
const uy = (km: number) => UY0 + km * UKM;

/** Profilpanelet: dybde 0–6371 km nedover, temperatur 0–6000 °C bortover. */
const GX0 = PX + 70;
const GX1 = PX + PW - 30;
const GY0 = PY + 40;
const GY1 = PY + PH - 24;
const gx = (t: number) => GX0 + ((GX1 - GX0) * t) / 6000;
const gy = (d: number) => GY0 + ((GY1 - GY0) * d) / 6371;
const TEMP: P[] = [
  [0, 0],
  [100, 1300],
  [350, 1400],
  [660, 1900],
  [2900, 3370],
  [5150, 5000],
  [6371, 5000],
];

type S = { lag: number; utsnitt: number; profil: number; sbolge: number; pbolge: number };

const etiketter: Lab[][] = [
  [
    L("jordskorpe, 5–70 km (tegnet for tykk)", 560, 70, { anchor: "start", color: "#f3dfbf", at: pol(C, R - 4, -58), badge: [470, 66] }),
    L("øvre mantel, ned til ca. 660 km", 560, 146, { anchor: "start", color: "#fdba74", at: pol(C, 222, -36), badge: [500, 140] }),
    L("nedre mantel, ned til 2900 km", 560, 222, { anchor: "start", color: "#fca5a5", at: pol(C, 168, -18), badge: [470, 222] }),
    L("ytre kjerne: flytende jern og nikkel", 560, 298, { anchor: "start", color: "#fcd34d", at: pol(C, 88, 6), badge: [470, 300] }),
    L("indre kjerne: fast jern og nikkel", 560, 374, { anchor: "start", color: "#fef3c7", at: pol(C, 18, 30), badge: [470, 380] }),
    L("radius 6371 km", 560, 450, { anchor: "start", color: PT.dempet, size: 13, weight: 600, badge: [470, 450] }),
  ],
  [
    L("utsnitt: de øverste 400 km", PX + PW / 2, PY + 20, { color: PT.dempet, size: 13, weight: 600, narrowHide: true }),
    L("havbunnslitosfære, ca. 80 km", PX + 110, uy(46), { color: "#e2e8f0", size: 13, badge: [PX + 110, uy(46)] }),
    L("kontinentlitosfære, opptil 200 km", PX + PW - 12, uy(100), { anchor: "end", color: "#f5e9e2", size: 13, badge: [PX + 320, uy(100)] }),
    L("astenosfære: varm, seig og fast", PX + 196, uy(268), { color: "#ffe4d6", size: 13, badge: [PX + 196, uy(268)] }),
    L("lavhastighetssone: 1–2 prosent smelte", PX + 134, uy(134), { color: PT.gul, size: 13, badge: [PX + 70, uy(134)] }),
    L("stivere mantel under", PX + 196, uy(372), { color: PT.dempet, size: 13, badge: [PX + 196, uy(372)] }),
    Skala("0 km", PX + 22, uy(0) + 4, { anchor: "start" }),
    Skala("100", PX + 22, uy(100) + 4, { anchor: "start" }),
    Skala("200", PX + 22, uy(200) + 4, { anchor: "start" }),
    Skala("300", PX + 22, uy(300) + 4, { anchor: "start" }),
    Skala("400", PX + 22, uy(400) + 4, { anchor: "start" }),
  ],
  [
    L("temperatur", gx(2250), gy(1750), { anchor: "end", color: PT.varmLys, at: [gx(2560), gy(1700)], badge: [gx(1900), gy(1750)] }),
    L("ca. 1300 °C ved 100 km", gx(1900), gy(420), { anchor: "start", color: PT.oransjeLys, size: 13, at: [gx(1300), gy(100)], badge: [gx(2100), gy(420)] }),
    L("ca. 5000 °C i kjernen", gx(5000) - 6, gy(5650), { anchor: "end", color: PT.gul, size: 13, at: [gx(5000), gy(5900)], badge: [gx(4200), gy(5650)] }),
    L("tetthet: 5,5 → ca. 10 g/cm³", GX0 + 8, gy(4250), { anchor: "start", color: "#e2e8f0", size: 13, at: [GX0 + 60, gy(2900)], badge: [GX0 + 30, gy(4250)] }),
    L("trykk: ca. 3,6 millioner atmosfærer i sentrum", PX + PW / 2, 514, { color: PT.dempet, size: 13, weight: 600, badge: [PX + 40, 514] }),
    Skala("0 °C", GX0, GY0 - 10),
    Skala("3000", gx(3000), GY0 - 10),
    Skala("6000 °C", GX1, GY0 - 10),
    Skala("660 km", GX0 - 8, gy(660) + 4, { anchor: "end" }),
    Skala("2900 km", GX0 - 8, gy(2900) + 4, { anchor: "end" }),
    Skala("5150 km", GX0 - 8, gy(5150) + 4, { anchor: "end" }),
    Skala("6371 km", GX0 - 8, gy(6371) + 4, { anchor: "end" }),
  ],
  [
    L("jordskjelv", KILDE[0] + 44, KILDE[1] - 26, { anchor: "start", color: PT.skjelv, at: [KILDE[0] + 8, KILDE[1] - 6], badge: [KILDE[0] + 50, KILDE[1] - 26] }),
    L("S-bølger stopper i den flytende ytre kjernen", PX + PW / 2, PY + 40, { color: "#e9d5ff", size: 14 }),
    L("S-skyggesone: ingen S-bølger lenger enn 104°", 262, 540 - 8, { color: "#e9d5ff", size: 13, at: pol(C, R + 10, 120), badge: [140, 525] }),
    L("60° unna: S-bølgen kommer fram", PX + 196, STASJONER[0].y - 40, { color: "#e9d5ff", size: 13, badge: [PX + 30, STASJONER[0].y - 40] }),
    L("120° unna: ingen S-bølge", PX + 196, STASJONER[1].y - 40, { color: PT.dempet, size: 13, badge: [PX + 30, STASJONER[1].y - 40] }),
    L("160° unna: ingen S-bølge", PX + 196, STASJONER[2].y - 40, { color: PT.dempet, size: 13, badge: [PX + 30, STASJONER[2].y - 40] }),
  ],
  [
    L("jordskjelv", KILDE[0] + 44, KILDE[1] - 26, { anchor: "start", color: PT.skjelv, at: [KILDE[0] + 8, KILDE[1] - 6], badge: [KILDE[0] + 50, KILDE[1] - 26] }),
    L("P-bølger brytes i kjernen og når fram etter 140°", PX + PW / 2, PY + 40, { color: PT.gul, size: 14 }),
    L("P-skyggesone, 104–140°", 538, 506, { anchor: "end", color: PT.gul, size: 13, at: pol(C, R + 22, 30), badge: [490, 500] }),
    L("60° unna: P og S", PX + 196, STASJONER[0].y - 40, { color: PT.gul, size: 13, badge: [PX + 30, STASJONER[0].y - 40] }),
    L("120° unna: verken P eller S", PX + 196, STASJONER[1].y - 40, { color: PT.dempet, size: 13, badge: [PX + 30, STASJONER[1].y - 40] }),
    L("160° unna: P gjennom kjernen, ingen S", PX + 196, STASJONER[2].y - 40, { color: PT.gul, size: 13, badge: [PX + 30, STASJONER[2].y - 40] }),
  ],
];

const def: Def<S> = {
  id: "pt-lag",
  tekst: {
    heading: "Jordas indre: lag, temperatur og seismiske bølger",
    title:
      "Snitt gjennom jorda til venstre med skorpe, øvre og nedre mantel, flytende ytre kjerne og fast indre kjerne. Til høyre vises først et utsnitt av de øverste 400 km med litosfæren over den varme, seige astenosfæren. Deretter vises et diagram der temperaturen stiger fra overflaten til om lag 5000 °C i kjernen. I de to siste trinnene går bølger fra et jordskjelv øverst gjennom jorda. S-bølger, vist i lilla, stopper ved den flytende ytre kjernen, så stasjoner lenger unna enn 104 grader ikke får noen S-bølge. P-bølger, vist i gult, brytes i kjernen, så det blir en skyggesone uten direkte P-bølger mellom 104 og 140 grader. Små seismogrammer til høyre viser hva stasjoner 60, 120 og 160 grader unna registrerer.",
    caption: "",
  },
  faser: ["Lagene", "Litosfære og astenosfære", "Temperatur og tetthet", "S-bølger", "P-bølger"],
  status: [
    "1. Jorda er delt i skorpe, mantel og kjerne etter hva lagene består av. Mantelen er fast bergart, ytre kjerne er flytende metall, og indre kjerne er fast metall.",
    "2. Etter hvordan bergartene oppfører seg, skiller vi stiv litosfære fra astenosfæren under. Astenosfæren er fast, men så varm at den kan flyte svært langsomt.",
    "3. Temperaturen øker mot dypet, fra om lag 1300 °C ved bunnen av litosfæren til rundt 5000 °C i kjernen. Tettheten øker også, med et stort hopp ved kjernen.",
    "4. S-bølger går bare gjennom fast stoff. De stopper ved den flytende ytre kjernen, så stasjoner mer enn 104° unna skjelvet får ingen S-bølger.",
    "5. P-bølger går gjennom væske, men brytes i kjernen. Mellom 104° og 140° kommer ingen direkte P-bølger fram. Slik fant forskerne den flytende ytre kjernen.",
  ],
  bilder: [
    { lag: 0.6, utsnitt: 0, profil: 0, sbolge: 0, pbolge: 0 },
    { lag: 1, utsnitt: 0, profil: 0, sbolge: 0, pbolge: 0 },
    { lag: 1, utsnitt: 1, profil: 0, sbolge: 0, pbolge: 0 },
    { lag: 1, utsnitt: 0, profil: 1, sbolge: 0, pbolge: 0 },
    { lag: 1, utsnitt: 0, profil: 0, sbolge: 1, pbolge: 0 },
    { lag: 1, utsnitt: 0, profil: 0, sbolge: 1, pbolge: 1 },
  ],
  etiketter,
  keys: [
    { text: "S-bølge", color: PT.sbolge, kind: "line" },
    { text: "P-bølge", color: PT.pbolge, kind: "line" },
    { text: "jordskjelv", color: PT.skjelv, kind: "fill" },
    { text: "temperatur", color: PT.varm, kind: "line" },
  ],
  notes: ["Mantel og kjerne i riktig forhold, skorpen for tykk", "Strålene er en prinsippskisse"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.35) % 1;
    const panelS = op(s.sbolge);
    const panelP = op(s.pbolge);
    const visSeismo = op(Math.max(s.sbolge, s.pbolge));
    return (
      <>
        <IndreDefs id={ID}>
          <radialGradient id={`${ID}-um`} cx="50%" cy="50%" r="50%">
            <stop offset="88%" stopColor="#a8492a" />
            <stop offset="100%" stopColor="#c2683a" />
          </radialGradient>
          <radialGradient id={`${ID}-nm`} cx="50%" cy="50%" r="50%">
            <stop offset="60%" stopColor="#7f2f1d" />
            <stop offset="100%" stopColor="#9a4a2c" />
          </radialGradient>
          <radialGradient id={`${ID}-yk`} cx="50%" cy="50%" r="50%">
            <stop offset="30%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#c2410c" />
          </radialGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill="#0b1620" data-nocheck="" />
        {/* kloden */}
        <g opacity={op(0.35 + 0.65 * s.lag)}>
          <circle cx={C[0]} cy={C[1]} r={R} fill={`url(#${ID}-kont)`} stroke="#1f140d" strokeWidth={1.5} />
          <circle cx={C[0]} cy={C[1]} r={R - SK} fill={`url(#${ID}-um)`} />
          <circle cx={C[0]} cy={C[1]} r={R_UM} fill={`url(#${ID}-nm)`} stroke="#3b1208" strokeWidth={1} strokeDasharray="5 4" />
          <circle cx={C[0]} cy={C[1]} r={R_YK} fill={`url(#${ID}-yk)`} stroke="#431407" strokeWidth={1.4} />
          <circle cx={C[0]} cy={C[1]} r={R_IK} fill="#fde68a" stroke="#92400e" strokeWidth={1.4} />
        </g>
        {/* utsnittsmarkering */}
        <g opacity={op(s.utsnitt)}>
          <path d={`${linjeD(bueP(C, R + 3, -66, -42, 10))} L${r1(pol(C, rad(400), -42)[0])} ${r1(pol(C, rad(400), -42)[1])} ${bueP(C, rad(400), -42, -66, 10).map((p) => `L${r1(p[0])} ${r1(p[1])}`).join(" ")} Z`} fill="none" stroke={PT.hvit} strokeWidth={2.5} />
          <line x1={pol(C, R + 3, -42)[0]} y1={pol(C, R + 3, -42)[1]} x2={PX} y2={PY + 30} stroke={PT.skala} strokeWidth={1.5} strokeDasharray="5 4" />
          <line x1={pol(C, rad(400), -42)[0]} y1={pol(C, rad(400), -42)[1]} x2={PX} y2={PY + PH} stroke={PT.skala} strokeWidth={1.5} strokeDasharray="5 4" />
        </g>
        <Utsnitt s={s} sek={sek} />
        <Profil s={s} />
        {/* skyggesoner */}
        <g opacity={op(s.sbolge * (1 - 0.6 * s.pbolge))}>
          <path d={linjeD(bueP(C, R + 10, 14, 166, 40))} stroke={PT.sbolge} strokeWidth={9} opacity={0.55} fill="none" strokeLinecap="round" />
          {S_STOPP.flatMap((t) => [1, -1].map((side) => {
            const pts = stoppet(t, side as 1 | -1);
            const e = pts[pts.length - 1];
            return (
              <g key={`${t}${side}`}>
                <Pil pts={del(pts, Math.min(1, s.sbolge * 1.2))} farge={PT.sbolge} w={2.5} spiss={false} />
                <path d={`M${r1(e[0] - 6)} ${r1(e[1] - 6)} L${r1(e[0] + 6)} ${r1(e[1] + 6)} M${r1(e[0] + 6)} ${r1(e[1] - 6)} L${r1(e[0] - 6)} ${r1(e[1] + 6)}`} stroke="#f5d0fe" strokeWidth={3} />
              </g>
            );
          }))}
          {P_DIREKTE.flatMap((d) => [1, -1].map((side) => (
            <Pil key={`s${d}${side}`} pts={del(straale(d, side as 1 | -1), Math.min(1, s.sbolge * 1.2))} farge={PT.sbolge} w={2.5} dash={s.pbolge > 0.5 ? "6 5" : undefined} />
          )))}
        </g>
        <g opacity={panelP}>
          {[1, -1].map((side) => (
            <path key={side} d={linjeD(bueP(C, R + 22, -90 + side * 104, -90 + side * 140, 16))} stroke={PT.pbolge} strokeWidth={9} opacity={0.6} fill="none" strokeLinecap="round" />
          ))}
          {P_DIREKTE.flatMap((d) => [1, -1].map((side) => (
            <Pil key={`p${d}${side}`} pts={del(straale(d, side as 1 | -1), s.pbolge)} farge={PT.pbolge} w={2.5} />
          )))}
          {P_KJERNE.flatMap((d) => [1, -1].map((side) => (
            <Pil key={`k${d}${side}`} pts={del(pkp(d, side as 1 | -1), s.pbolge)} farge={PT.pbolge} w={2.5} />
          )))}
        </g>
        {/* stasjoner */}
        <g opacity={visSeismo}>
          {STASJONER.map((st) => {
            const p = pol(C, R + 4, -90 + st.d);
            const a = ((-90 + st.d) * Math.PI) / 180;
            const ux = Math.cos(a);
            const uy2 = Math.sin(a);
            return <polygon key={st.d} points={`${r1(p[0] + ux * 14)},${r1(p[1] + uy2 * 14)} ${r1(p[0] - uy2 * 7)},${r1(p[1] + ux * 7)} ${r1(p[0] + uy2 * 7)},${r1(p[1] - ux * 7)}`} fill={PT.hvit} stroke="#0f172a" strokeWidth={1.2} />;
          })}
        </g>
        <Seismogram synlig={visSeismo} p={panelP} s={panelS} fase={fase} />
        <g opacity={visSeismo}>
          <Stjerne x={KILDE[0]} y={KILDE[1]} r={12} fase={(sek * 0.6) % 1} />
        </g>
      </>
    );
  },
};

function Utsnitt({ s, sek }: { s: S; sek: number }) {
  const a = op(s.utsnitt);
  if (a <= 0.01) return null;
  const ox = PX + 60;
  const midt = PX + 200;
  const bolge = Math.sin(sek * 1.4);
  return (
    <g aria-hidden="true" opacity={a}>
      <rect x={PX} y={PY + 30} width={PW} height={PH - 30} rx={10} fill="#0b1620" stroke={PT.skala} strokeWidth={2} />
      <clipPath id={`${ID}-uk`}>
        <rect x={PX + 2} y={PY + 32} width={PW - 4} height={PH - 34} rx={9} />
      </clipPath>
      <g clipPath={`url(#${ID}-uk)`}>
        <rect x={PX} y={uy(0)} width={PW} height={PH} fill={`url(#${ID}-asteno)`} />
        {/* stivere mantel under astenosfæren */}
        <rect x={PX} y={uy(350)} width={PW} height={PH} fill="#6b2a1a" />
        {/* litosfærisk mantel */}
        <path d={`M${ox} ${uy(0)} L${midt} ${uy(0)} L${midt} ${uy(90)} C ${midt + 40} ${uy(170)} ${midt + 80} ${uy(200)} ${PX + PW} ${uy(200)} L${PX + PW} ${uy(-20)} L${PX} ${uy(-20)} L${PX} ${uy(80)} L${ox} ${uy(80)} L${midt - 20} ${uy(86)} Z`} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1.2} />
        {/* lithosfærens bunn */}
        <path d={`M${PX} ${uy(80)} L${midt - 20} ${uy(86)} C ${midt + 40} ${uy(170)} ${midt + 80} ${uy(200)} ${PX + PW} ${uy(200)}`} stroke={PT.gul} strokeWidth={2.5} strokeDasharray="8 6" fill="none" />
        {/* hav og havbunnsskorpe */}
        <rect x={PX} y={uy(-20)} width={midt - PX} height={uy(0) - uy(-20) + 6} fill={`url(#${ID}-hav)`} />
        <rect x={PX} y={uy(0) + 6} width={midt - PX} height={8} fill={PT.havbunn} stroke="#1f2937" strokeWidth={1} />
        {/* kontinentalskorpe */}
        <path d={`M${midt} ${uy(0) + 6} L${midt + 30} ${uy(-6)} L${PX + PW} ${uy(-8)} L${PX + PW} ${uy(40)} C ${midt + 90} ${uy(42)} ${midt + 40} ${uy(36)} ${midt} ${uy(14)} Z`} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.2} />
        {/* lavhastighetssone med smeltedråper */}
        <path d={`M${PX} ${uy(100)} L${midt - 10} ${uy(104)} C ${midt + 40} ${uy(186)} ${midt + 80} ${uy(214)} ${PX + PW} ${uy(214)} L${PX + PW} ${uy(250)} C ${midt + 80} ${uy(250)} ${midt + 40} ${uy(230)} ${midt - 10} ${uy(160)} L${PX} ${uy(160)} Z`} fill={PT.magmaLys} opacity={0.18} />
        {Array.from({ length: 14 }, (_, i) => {
          const x = PX + 30 + i * 26;
          const top = x < midt ? uy(112) : uy(120 + (x - midt) * 0.5);
          return <circle key={i} cx={x} cy={r1(top + 18 + ((i * 37) % 23) + bolge * 2)} r={2.6} fill={PT.magma} opacity={0.85} data-nocheck="" />;
        })}
        <line x1={PX} x2={PX + PW} y1={uy(350)} y2={uy(350)} stroke="#fdba74" strokeWidth={1.5} strokeDasharray="4 5" />
        {/* dybdeskala */}
        {[0, 100, 200, 300, 400].map((km) => (
          <line key={km} x1={PX + 4} x2={PX + 16} y1={uy(km)} y2={uy(km)} stroke={PT.skala} strokeWidth={2} />
        ))}
      </g>
    </g>
  );
}

function Profil({ s }: { s: S }) {
  const a = op(s.profil);
  if (a <= 0.01) return null;
  const kurve = TEMP.map(([d, t]) => [gx(t), gy(d)] as P);
  const sone = (d0: number, d1: number, farge: string) => <rect x={GX0} y={gy(d0)} width={GX1 - GX0} height={gy(d1) - gy(d0)} fill={farge} opacity={0.28} />;
  return (
    <g aria-hidden="true" opacity={a}>
      <rect x={PX} y={PY + 10} width={PW} height={PH - 10} rx={10} fill="#0b1620" stroke={PT.skala} strokeWidth={2} />
      {sone(0, 660, "#c2683a")}
      {sone(660, 2900, "#7f2f1d")}
      {sone(2900, 5150, "#f59e0b")}
      {sone(5150, 6371, "#fde68a")}
      {[660, 2900, 5150].map((d) => (
        <line key={d} x1={GX0} x2={GX1} y1={gy(d)} y2={gy(d)} stroke={PT.skala} strokeWidth={1.2} strokeDasharray="5 4" />
      ))}
      <line x1={GX0} x2={GX0} y1={GY0} y2={GY1} stroke={PT.skala} strokeWidth={1.6} />
      <line x1={GX0} x2={GX1} y1={GY0} y2={GY0} stroke={PT.skala} strokeWidth={1.6} />
      {[0, 3000, 6000].map((t) => (
        <line key={t} x1={gx(t)} x2={gx(t)} y1={GY0 - 4} y2={GY0 + 4} stroke={PT.skala} strokeWidth={1.6} />
      ))}
      <Pil pts={kurve} farge={PT.varm} w={4} spiss={false} />
      {kurve.map((p, i) => (i > 0 && i < kurve.length - 1 ? <circle key={i} cx={p[0]} cy={p[1]} r={4} fill={PT.varmLys} stroke="#7f1d1d" strokeWidth={1} /> : null))}
    </g>
  );
}

function Seismogram({ synlig, p, s, fase }: { synlig: number; p: number; s: number; fase: number }) {
  if (synlig <= 0.01) return null;
  const x0 = PX + 30;
  const x1 = PX + PW - 20;
  const spor = (y: number, t: number, amp: number, n: number) => {
    const pts: P[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = x0 + (i / 60) * (x1 - x0);
      const u = (x - (x0 + t * (x1 - x0))) / 26;
      const env = u < 0 ? 0 : Math.exp(-u * 0.9);
      pts.push([x, y + Math.sin(i * n + fase * 6) * amp * env]);
    }
    return pts;
  };
  return (
    <g aria-hidden="true" opacity={synlig}>
      <rect x={PX} y={PY + 10} width={PW} height={PH - 10} rx={10} fill="#0b1620" stroke={PT.skala} strokeWidth={2} />
      {STASJONER.map((st) => (
        <g key={st.d}>
          <line x1={x0} x2={x1} y1={st.y} y2={st.y} stroke="#475569" strokeWidth={1.5} />
          {st.p ? <path d={linjeD(spor(st.y, st.d > 140 ? 0.38 : 0.18, 14, 2.1))} stroke={PT.pbolge} strokeWidth={2.2} fill="none" opacity={p} /> : null}
          {st.s ? <path d={linjeD(spor(st.y, 0.46, 20, 1.3))} stroke={PT.sbolge} strokeWidth={2.4} fill="none" opacity={s} /> : null}
          <polygon points={`${x0 - 18},${st.y + 8} ${x0 - 10},${st.y - 8} ${x0 - 2},${st.y + 8}`} fill={PT.hvit} stroke="#0f172a" strokeWidth={1} />
        </g>
      ))}
      <Pil pts={[[x0, PY + PH - 26], [x1, PY + PH - 26]]} farge={PT.dempet} w={2} />
    </g>
  );
}

export const PtLagFigur = lagFigur(def);
