/**
 * Figur 2.2 (geografi kap. 2, «Jordas oppbygning»): jordas lag, litosfære og astenosfære, varme fra dypet og
 * konveksjon i mantelen.
 *
 * Snittet gjennom jorda har kjerne og mantel i riktig forhold (USGS, u.å.-d: mantel om lag 2900 km, ytre kjerne
 * om lag 2200 km og indre kjerne om lag 1250 km tykk). Skorpa er tegnet mye tykkere enn den er. Utsnittet til
 * høyre viser skorpe, litosfære og astenosfære (havbunnsskorpe om lag 5 km, kontinentalskorpe om lag 30 km i
 * snitt, litosfæren minst 80 km i snitt over store deler av jorda). Konveksjonscellene er en prinsippmodell,
 * ikke et kart over virkelige strømmer.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op, type P } from "./klima-modell-geo";
import { IK, IndreDefs } from "./indre-kit";

const ID = "ilg";
const C: P = [270, 282];
const R = 238;
const R_IK = 47;
const R_YK = 129;
const R_SK = 226;
const RAD = Math.PI / 180;
const pol = (r: number, a: number): P => [C[0] + Math.cos(a * RAD) * r, C[1] + Math.sin(a * RAD) * r];
const bue = (r: number, a0: number, a1: number, n = 14): P[] => Array.from({ length: n + 1 }, (_, i) => pol(r, a0 + ((a1 - a0) * i) / n));

/** Seks celler: stigende søyler ved −90°, 30° og 150°, synkende ved −30°, 90° og 210°. */
const RI = R_YK + 14;
const RO = R_SK - 20;
type Celle = { opp: P[]; topp: P[]; ned: P[]; bunn: P[]; sloyfe: P[] };
function celle(aOpp: number, aNed: number): Celle {
  const s = Math.sign(aNed - aOpp);
  const a0 = aOpp + 7 * s;
  const a1 = aNed - 7 * s;
  const opp = [pol(RI, a0), pol(RO, a0)];
  const topp = bue(RO, a0, a1);
  const ned = [pol(RO, a1), pol(RI, a1)];
  const bunn = bue(RI, a1, a0);
  return { opp, topp, ned, bunn, sloyfe: [...opp, ...topp.slice(1), ...ned.slice(1), ...bunn.slice(1)] };
}
const CELLER: Celle[] = [celle(-90, -30), celle(30, -30), celle(30, 90), celle(150, 90), celle(150, 210), celle(270, 210)];

/** Utsnittet til høyre. */
const UX = 582;
const UY = 140;
const UW = 356;
const UH = 300;

type S = { lag: number; utsnitt: number; varme: number; konv: number; plate: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "start", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });

const etiketter: Lab[][] = [
  [
    L("jordskorpe (tegnet for tykk)", 560, 64, { color: "#f3dfbf", at: pol(R - 5, -58), badge: [455, 58] }),
    L("mantel: fast bergart, ca. 2900 km", 560, 150, { color: "#fdba74", at: pol(180, -30), badge: [470, 150] }),
    L("ytre kjerne: flytende metall", 560, 300, { color: "#fcd34d", at: pol(95, 5), badge: [470, 300] }),
    L("indre kjerne: fast metall", 560, 382, { color: "#fef3c7", at: pol(20, 40), badge: [470, 382] }),
    L("jern og nikkel i kjernen", 560, 404, { color: IK.dempet, size: 13, weight: 600 }),
  ],
  [
    L("havbunnsskorpe, ca. 5 km", UX + 14, UY + 72, { color: "#e2e8f0", size: 13, at: [UX + 90, UY + 62], badge: [UX + 30, UY + 90] }),
    L("kontinentalskorpe, ca. 30 km", UX + UW - 14, UY + 92, { anchor: "end", color: "#3b2a16", halo: "#e9d6b4", size: 13, badge: [UX + UW - 40, UY + 92] }),
    L("litosfære: skorpe + stiv øvre mantel", UX + UW / 2, UY + 178, { anchor: "middle", color: "#f5e9e2", size: 13, badge: [UX + UW / 2, UY + 178] }),
    L("astenosfære: svak, seig sone", UX + UW / 2, UY + 258, { anchor: "middle", color: "#ffe4d6", size: 13, badge: [UX + UW / 2, UY + 258] }),
    L("utsnitt av de øverste ca. 200 km", UX + UW / 2, UY - 12, { anchor: "middle", color: IK.dempet, size: 13, weight: 600 }),
  ],
  [
    L("varme fra kjernen", 560, 230, { color: "#fcd34d", at: pol(R_YK + 4, -20), badge: [470, 222] }),
    L("radioaktiv omdanning i mantelen", 560, 140, { color: "#fdba74", at: pol(185, -38), badge: [470, 140] }),
    L("varmen må ut mot overflaten", 560, 64, { color: IK.tekst, at: pol(R - 4, -56), badge: [455, 58] }),
  ],
  [
    L("varmt materiale stiger", 560, 120, { color: IK.varmLys, weight: 800, at: pol(180, -83), badge: [440, 96] }),
    L("kaldere materiale synker", 560, 196, { color: IK.kaldLys, weight: 800, at: pol(175, -30), badge: [470, 180] }),
    L("strømmen under platene", 560, 66, { color: "#fde68a", at: pol(RO, -60), badge: [455, 58] }),
    L("noen centimeter i året", 560, 88, { color: IK.dempet, size: 13, weight: 600 }),
  ],
  [
    L("spredningsrygg", UX + 92, UY + 14, { anchor: "middle", color: IK.tekst, size: 13, at: [UX + 92, UY + 46], badge: [UX + 92, UY + 18] }),
    L("varmt materiale stiger", UX + 92, UY + 232, { anchor: "middle", color: IK.varmLys, size: 13, at: [UX + 92, UY + 190], badge: [UX + 60, UY + 240] }),
    L("platetrekk: kald plate synker", UX + UW - 10, UY + 268, { anchor: "end", color: IK.kaldLys, size: 13, at: [UX + 262, UY + 200], badge: [UX + 300, UY + 262] }),
    L("dyphavsgrop", UX + 238, UY + 14, { anchor: "middle", color: IK.tekst, size: 13, at: [UX + 238, UY + 52], badge: [UX + 238, UY + 18] }),
  ],
];

function Utsnitt({ s, sek }: { s: S; sek: number }) {
  const a = op(s.utsnitt * (1 - s.plate));
  const b = op(s.utsnitt * s.plate);
  if (a + b <= 0.01) return null;
  const hav = UY + 40;
  const lit = UY + 210;
  const fase = (sek * 0.18) % 1;
  return (
    <g aria-hidden="true">
      <rect x={UX} y={UY} width={UW} height={UH} rx={10} fill="#0b1620" stroke="#cbd5e1" strokeWidth={2} />
      <clipPath id={`${ID}-uk`}>
        <rect x={UX + 2} y={UY + 2} width={UW - 4} height={UH - 4} rx={9} />
      </clipPath>
      <g clipPath={`url(#${ID}-uk)`}>
        {/* A: lagene */}
        <g opacity={a}>
          <rect x={UX} y={UY} width={UW} height={UH} fill={`url(#${ID}-asteno)`} />
          <rect x={UX} y={UY} width={UW} height={lit - UY} fill={`url(#${ID}-litm)`} />
          <path d={`M${UX} ${lit} C ${UX + 120} ${lit + 6} ${UX + 220} ${lit + 14} ${UX + UW} ${lit + 18}`} stroke="#fde68a" strokeWidth={2} strokeDasharray="7 5" fill="none" />
          <rect x={UX} y={UY} width={170} height={hav - UY} fill={`url(#${ID}-hav)`} />
          <rect x={UX} y={hav} width={170} height={12} fill={IK.havbunn} stroke="#1f2937" strokeWidth={1} />
          <path d={`M${UX + 170} ${hav + 12} L${UX + 200} ${UY + 30} L${UX + 240} ${UY + 22} L${UX + 270} ${UY + 12} L${UX + 300} ${UY + 24} L${UX + UW} ${UY + 20} L${UX + UW} ${UY + 132} C ${UX + 300} ${UY + 140} ${UX + 230} ${UY + 112} ${UX + 170} ${hav + 12} Z`} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.2} />
        </g>
        {/* B: rygg og subduksjon */}
        <g opacity={b}>
          <rect x={UX} y={UY} width={UW} height={UH} fill={`url(#${ID}-asteno)`} />
          <rect x={UX} y={UY} width={UW} height={70} fill={`url(#${ID}-hav)`} />
          <path d={`M${UX} ${UY + 74} L${UX + 80} ${UY + 52} L${UX + 104} ${UY + 52} L${UX + 230} ${UY + 72} L${UX + 246} ${UY + 84} L${UX + 252} ${UY + 72} L${UX + 270} ${UY + 40} L${UX + UW} ${UY + 34} L${UX + UW} ${UY + 120} L${UX + 270} ${UY + 118} L${UX + 330} ${UY + 300} L${UX + 280} ${UY + 300} L${UX + 236} ${UY + 140} L${UX + 104} ${UY + 112} L${UX + 92} ${UY + 64} L${UX + 80} ${UY + 112} L${UX} ${UY + 130} Z`} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1.2} />
          <path d={`M${UX + 252} ${UY + 72} L${UX + 270} ${UY + 40} L${UX + UW} ${UY + 34} L${UX + UW} ${UY + 84} L${UX + 270} ${UY + 80} Z`} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1} />
          <path d={`M${UX} ${UY + 74} L${UX + 80} ${UY + 52} L${UX + 104} ${UY + 52} L${UX + 236} ${UY + 74} L${UX + 236} ${UY + 84} L${UX + 104} ${UY + 62} L${UX + 80} ${UY + 62} L${UX} ${UY + 84} Z`} fill={IK.havbunn} />
          <path d={`M${UX + 250} ${UY + 120} L${UX + 300} ${UY + 290}`} stroke={IK.kald} strokeWidth={5} opacity={0.5} />
          <Pil pts={[[UX + 92, UY + 270], [UX + 92, UY + 130]]} farge={IK.varm} w={5} />
          <Pil pts={[[UX + 70, UY + 92], [UX + 20, UY + 102]]} farge={IK.bevegelse} w={3} />
          <Pil pts={[[UX + 116, UY + 92], [UX + 200, UY + 106]]} farge={IK.bevegelse} w={3} />
          <Pil pts={[[UX + 262, UY + 150], [UX + 300, UY + 276]]} farge={IK.kald} w={5} />
          <Strom pts={[[UX + 92, UY + 290], [UX + 92, UY + 120]]} farge={IK.magmaLys} antall={4} fase={fase} r={4} />
        </g>
      </g>
    </g>
  );
}

const def: Def<S> = {
  id: "indre-lag",
  tekst: {
    heading: "Jordas indre og konveksjon i mantelen",
    title:
      "Snitt gjennom jorda med indre kjerne, ytre kjerne, mantel og en tynn skorpe ytterst. Et utsnitt viser at litosfæren består av skorpa og den stive øverste delen av mantelen, og at astenosfæren under er svakere. Varme fra kjernen og radioaktiv omdanning i mantelen driver langsomme strømmer i den faste mantelen: varmt materiale stiger, vist med røde piler, og kaldere materiale synker, vist med blå piler. Til slutt viser utsnittet at varmt materiale stiger under en spredningsrygg, mens en kald plate synker ved en dyphavsgrop.",
    caption: "",
  },
  faser: ["Fire lag", "Litosfære og astenosfære", "Varme fra dypet", "Konveksjon", "Platene beveges"],
  status: [
    "1. Jorda har fire hovedlag: skorpe, mantel, ytre kjerne og indre kjerne. Mantelen er i hovedsak fast bergart. Den ytre kjernen er flytende, mens den indre kjernen er fast på grunn av det høye trykket.",
    "2. Litosfæren er skorpa og den stive øverste delen av mantelen, og det er den som er delt i plater. Under ligger astenosfæren, en svakere sone som kan deformeres langsomt.",
    "3. Jordas indre er varmt. Varmen kommer fra radioaktiv omdanning og fra varme som er igjen fra dannelsen av jorda. Varmen beveger seg ut mot den kalde overflaten.",
    "4. Varmt materiale har lavere tetthet og stiger (rødt). Kaldere materiale har høyere tetthet og synker (blått). Slik sirkulerer den faste mantelen svært langsomt i konveksjonsstrømmer.",
    "5. Platene er en del av systemet. Under en spredningsrygg stiger varmt materiale. Ved en dyphavsgrop synker kald og tung havbunnslitosfære og trekker resten av platen etter seg.",
  ],
  bilder: [
    { lag: 0.6, utsnitt: 0, varme: 0, konv: 0, plate: 0 },
    { lag: 1, utsnitt: 0, varme: 0, konv: 0, plate: 0 },
    { lag: 1, utsnitt: 1, varme: 0, konv: 0, plate: 0 },
    { lag: 1, utsnitt: 0, varme: 1, konv: 0, plate: 0 },
    { lag: 1, utsnitt: 0, varme: 1, konv: 1, plate: 0 },
    { lag: 1, utsnitt: 1, varme: 0.6, konv: 1, plate: 1 },
  ],
  etiketter,
  keys: [
    { text: "varmt materiale stiger", color: IK.varm, kind: "fill" },
    { text: "kaldere materiale synker", color: IK.kald, kind: "fill" },
    { text: "litosfære", color: IK.litMantel, kind: "fill" },
    { text: "astenosfære", color: IK.asteno, kind: "fill" },
  ],
  notes: ["Kjerne og mantel i riktig forhold, skorpa tegnet for tykk", "Strømmene er en prinsippmodell"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.08) % 1;
    const glod = 0.35 + 0.65 * s.varme;
    return (
      <>
        <IndreDefs id={ID}>
          <radialGradient id={`${ID}-mantel`} cx="50%" cy="50%" r="50%">
            <stop offset="50%" stopColor="#d2692f" />
            <stop offset="100%" stopColor="#8f3f22" />
          </radialGradient>
          <radialGradient id={`${ID}-yk`} cx="50%" cy="50%" r="50%">
            <stop offset="30%" stopColor="#ffcf5a" />
            <stop offset="100%" stopColor="#f08a24" />
          </radialGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill="#0b1620" data-nocheck="" />
        {/* jorda */}
        <circle cx={C[0]} cy={C[1]} r={R} fill={IK.kontinent} stroke="#e7d3b0" strokeWidth={1.5} />
        <circle cx={C[0]} cy={C[1]} r={R_SK} fill={`url(#${ID}-mantel)`} />
        <circle cx={C[0]} cy={C[1]} r={R_SK} fill="none" stroke="#5a2a17" strokeWidth={op(s.utsnitt) * 4 + 1} strokeDasharray={s.utsnitt > 0.1 ? "6 5" : undefined} opacity={0.9} data-nocheck="" />
        <circle cx={C[0]} cy={C[1]} r={R_YK} fill={`url(#${ID}-yk)`} stroke="#7c3a12" strokeWidth={1.5} />
        <circle cx={C[0]} cy={C[1]} r={R_IK} fill="#fff1b8" stroke="#b45309" strokeWidth={1.5} />
        {/* varme fra kjernen */}
        <circle cx={C[0]} cy={C[1]} r={R_YK + 30} fill={`url(#${ID}-glod)`} opacity={op(s.varme * 0.75)} data-nocheck="" />
        <g opacity={op(s.varme * (1 - s.konv))}>
          {[-150, -100, -50, 0, 50, 100, 150, 200].map((a) => (
            <Pil key={a} pts={[pol(R_YK + 8, a), pol(R_YK + 46 + 8 * glod, a)]} farge="#fcd34d" w={3} />
          ))}
          {[-120, -70, -20, 30, 80, 130, 180, 230].map((a, i) => (
            <circle key={a} cx={pol(170 + (i % 3) * 14, a)[0]} cy={pol(170 + (i % 3) * 14, a)[1]} r={3.5} fill="#fde68a" opacity={op(0.5 + 0.5 * Math.sin(sek * 2 + i))} data-nocheck="" />
          ))}
        </g>
        {/* konveksjon */}
        <g opacity={op(s.konv)}>
          {CELLER.map((c, i) => (
            <g key={i}>
              <Pil pts={c.bunn} farge="#94a3b8" w={2.5} dash="6 5" spiss={false} />
              <Pil pts={c.opp} farge={IK.varm} w={5} />
              <Pil pts={c.topp} farge="#fdba74" w={3.5} />
              <Pil pts={c.ned} farge={IK.kald} w={5} />
              <Strom pts={c.sloyfe} farge="#fde68a" antall={5} fase={(fase + i * 0.13) % 1} r={3.6} />
            </g>
          ))}
        </g>
        {/* markering av utsnittet */}
        <g opacity={op(s.utsnitt)}>
          <path d={`M${pol(R + 2, -64)[0]} ${pol(R + 2, -64)[1]} A ${R + 2} ${R + 2} 0 0 1 ${pol(R + 2, -40)[0]} ${pol(R + 2, -40)[1]} L${pol(R - 26, -40)[0]} ${pol(R - 26, -40)[1]} A ${R - 26} ${R - 26} 0 0 0 ${pol(R - 26, -64)[0]} ${pol(R - 26, -64)[1]} Z`} fill="none" stroke="#f8fafc" strokeWidth={2.5} />
          <line x1={pol(R + 2, -40)[0]} y1={pol(R + 2, -40)[1]} x2={UX} y2={UY} stroke="#cbd5e1" strokeWidth={1.5} strokeDasharray="5 4" />
          <line x1={pol(R - 26, -40)[0]} y1={pol(R - 26, -40)[1]} x2={UX} y2={UY + UH} stroke="#cbd5e1" strokeWidth={1.5} strokeDasharray="5 4" />
        </g>
        <Utsnitt s={s} sek={sek} />
      </>
    );
  },
};

export const IndreLagFigur = lagFigur(def);
