/**
 * Figur 6.3 (Geofag 1, «Bergarter og det geologiske kretsløpet», «Hva er magmatiske bergarter?»):
 * krystallisering, kimdannelse og kornstørrelse ved langsom og rask avkjøling.
 *
 * Følger kapitteltekstens kilder: langsom avkjøling på dypet gir grovkornet bergart, rask avkjøling ved
 * overflaten gir finkornet bergart, og obsidian er vulkansk glass (USGS, u.å.). Krystallisering skjer ved
 * kimdannelse og kornvekst (Årtun og Nesse, 2025). Få kim som vokser lenge gir store krystaller, mange kim gir
 * små krystaller, og svært rask avkjøling gir glass (Winter, 2014). Porfyrisk tekstur har store
 * fenokrystaller i en finkornet grunnmasse, som rombeporfyr (Selbekk, 2025b; NGU, u.å.-l).
 * Snittet er skjematisk, og linsen viser kornene sterkt forstørret.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs, Vulkan } from "./indre-kit";
import { BG, L, korn, tilfeldig, type P } from "./bg-geo";

const ID = "bgk";
const OVER = 120;
const KAMMER: P = [250, 440];
const GANG: P = [318, 280];
const LAVA: P = [470, 128];
const LC: P = [770, 270];
const LR = 160;

type S = { smelte: number; kim: number; grov: number; fin: number; glass: number; porf: number; sted: number };

/** Kornene i linsen lages én gang, så tegningen er lik ved hver visning. */
const rA = tilfeldig(11);
const GROV = Array.from({ length: 34 }, (_, i) => {
  const a = (i / 34) * Math.PI * 2 * 2.618;
  const d = Math.sqrt(i / 34) * (LR - 10);
  const x = LC[0] + Math.cos(a) * d + (rA() - 0.5) * 20;
  const y = LC[1] + Math.sin(a) * d + (rA() - 0.5) * 20;
  const t = rA();
  const farge = t < 0.38 ? BG.kvarts : t < 0.78 ? BG.feltspat : "#2f2a30";
  return { x, y, r: 30 + rA() * 18, n: 5 + Math.floor(rA() * 3), farge, seed: 100 + i };
});
const rB = tilfeldig(23);
const FIN = Array.from({ length: 420 }, (_, i) => {
  const a = rB() * Math.PI * 2;
  const d = Math.sqrt(rB()) * LR;
  const t = rB();
  return { x: LC[0] + Math.cos(a) * d, y: LC[1] + Math.sin(a) * d, r: 3 + rB() * 3.5, farge: t < 0.4 ? "#d9d4cc" : t < 0.7 ? "#9a8f86" : "#3a3236", seed: 1000 + i };
});
const KIM = [[-90, -60], [40, -100], [100, 30], [-40, 70], [-110, 50], [60, 110], [0, -10], [120, -70]].map(([dx, dy]) => [LC[0] + dx, LC[1] + dy] as P);
const FENO = [[-80, -70, 20], [60, -90, -15], [90, 50, 30], [-50, 80, -25], [10, 0, 10], [-120, 20, 40]].map(([dx, dy, rot]) => ({ x: LC[0] + dx, y: LC[1] + dy, rot }));

function polyFra(seed: number, x: number, y: number, r: number, n: number, kantet = 0.3) {
  return korn(x, y, r, n, tilfeldig(seed), kantet);
}
const GROV_POLY = GROV.map((g) => ({ ...g, pts: (k: number) => polyFra(g.seed, g.x, g.y, g.r * k, g.n) }));
const FIN_POLY = FIN.map((f) => ({ ...f, pts: polyFra(f.seed, f.x, f.y, f.r, 5) }));

const LUPE_TITTEL = (tekst: string, farge: string): Lab => L(tekst, LC[0], LC[1] + LR + 30, { color: farge, size: 15 });

const etiketter: Lab[][] = [
  [
    L("magmakammer på dypet", 110, 510, { color: BG.magmaLys, at: [KAMMER[0] - 60, KAMMER[1] + 10], badge: [110, 510] }),
    L("ioner beveger seg fritt", LC[0], 60, { color: BG.magmaLys, at: [LC[0] + 30, LC[1] - 40], badge: [LC[0] + 150, 90] }),
    LUPE_TITTEL("smelte: ingen krystaller ennå", BG.magmaLys),
  ],
  [
    L("magmaen kjøles", 110, 510, { color: BG.magmaLys, at: [KAMMER[0] - 60, KAMMER[1] + 10], badge: [110, 510] }),
    L("små klynger av ioner: kim", LC[0], 60, { color: BG.gul, at: KIM[1], badge: [LC[0] + 150, 90] }),
    LUPE_TITTEL("kimdannelse", BG.gul),
  ],
  [
    L("langsom avkjøling i dypet", 110, 510, { color: BG.kaldLys, at: [KAMMER[0] - 60, KAMMER[1] + 10], badge: [110, 510] }),
    L("få kim vokser lenge", LC[0], 60, { color: BG.tekst, at: [GROV[0].x, GROV[0].y], badge: [LC[0] + 150, 90] }),
    LUPE_TITTEL("grovkornet: granitt, gabbro, larvikitt", BG.magmatiskLys),
  ],
  [
    L("lava kjøles raskt i lufta", 210, 40, { color: BG.kaldLys, at: [LAVA[0] + 10, LAVA[1] + 6], badge: [560, 40] }),
    L("mange kim, ingen tid til å vokse", LC[0], 60, { color: BG.tekst, at: [LC[0] + 40, LC[1] - 30], badge: [LC[0] + 150, 90] }),
    LUPE_TITTEL("finkornet: basalt", BG.magmatiskLys),
  ],
  [
    L("svært rask avkjøling", 210, 40, { color: BG.kaldLys, at: [LAVA[0] + 10, LAVA[1] + 6], badge: [560, 40] }),
    L("ingen ordnet krystallstruktur", LC[0], 60, { color: BG.tekst, at: [LC[0] + 40, LC[1] - 30], badge: [LC[0] + 150, 90] }),
    LUPE_TITTEL("vulkansk glass: obsidian", BG.magmatiskLys),
  ],
  [
    L("1: krystaller vokser langsomt i dypet", 120, 510, { color: BG.magmaLys, at: [KAMMER[0] - 60, KAMMER[1] + 10], badge: [110, 510] }),
    L("2: resten størkner raskt på overflaten", 200, 40, { color: BG.kaldLys, at: [LAVA[0] + 10, LAVA[1] + 6], badge: [560, 40] }),
    L("store fenokrystaller", LC[0], 60, { color: BG.feltspat, at: [FENO[1].x, FENO[1].y], badge: [LC[0] + 150, 90] }),
    LUPE_TITTEL("porfyrisk tekstur: rombeporfyr", BG.magmatiskLys),
  ],
];

const def: Def<S> = {
  id: "bg-krystall",
  tekst: {
    heading: "Krystallisering: langsom og rask avkjøling",
    title:
      "Til venstre et snitt gjennom jordskorpa med et magmakammer på dypet, en gang som fører magma opp og en vulkan med en lavastrøm på overflaten. Til høyre en rund linse som viser kornene sterkt forstørret. Først er magmaen en smelte der ionene beveger seg fritt. Så dannes små kim. I magmakammeret kjøles magmaen langsomt, få kim vokser lenge, og bergarten blir grovkornet. I lavastrømmen kjøles den raskt, mange små krystaller dannes, og bergarten blir finkornet. Ved svært rask avkjøling blir det glass uten krystaller. Til slutt vises porfyrisk tekstur med store krystaller fra dypet i en finkornet grunnmasse, som i rombeporfyr.",
    caption: "",
  },
  faser: ["Smelte", "Kim dannes", "Langsomt i dypet", "Raskt på overflaten", "Glass", "To trinn: porfyr"],
  status: [
    "1. Magma er en smelte. Ionene av silisium, oksygen og metaller beveger seg fritt og sitter ikke i et fast mønster.",
    "2. Når magmaen kjøles, samler noen ioner seg i små klynger. Klyngene som blir store nok, holder seg og kalles kim. Det er kimdannelse.",
    "3. Dypt i jordskorpa kjøles magmaen langsomt. Det dannes få kim, men de rekker å vokse lenge. Resultatet er store krystaller og en grovkornet dypbergart.",
    "4. Lava på overflaten kjøles raskt. Det dannes mange kim samtidig, og ingen av dem rekker å vokse seg store. Bergarten blir finkornet, som basalt.",
    "5. Kjøles smelten svært raskt, rekker nesten ingen kim å dannes. Smelten størkner til glass uten ordnet krystallstruktur. Obsidian er derfor ikke et mineral.",
    "6. Noen krystaller vokser seg store i dypet før magmaen presses opp. Resten størkner raskt rundt dem. Det gir porfyrisk tekstur, som i rombeporfyr fra Oslofeltet.",
  ],
  bilder: [
    { smelte: 1, kim: 0, grov: 0, fin: 0, glass: 0, porf: 0, sted: 0 },
    { smelte: 1, kim: 0, grov: 0, fin: 0, glass: 0, porf: 0, sted: 0 },
    { smelte: 0.85, kim: 1, grov: 0, fin: 0, glass: 0, porf: 0, sted: 0 },
    { smelte: 0, kim: 0, grov: 1, fin: 0, glass: 0, porf: 0, sted: 0 },
    { smelte: 0, kim: 0, grov: 0, fin: 1, glass: 0, porf: 0, sted: 1 },
    { smelte: 0, kim: 0, grov: 0, fin: 0, glass: 1, porf: 0, sted: 1 },
    { smelte: 0, kim: 0, grov: 0, fin: 1, glass: 0, porf: 1, sted: 1 },
  ],
  etiketter,
  keys: [
    { text: "magma (varm)", color: BG.magma, kind: "fill" },
    { text: "kvarts", color: BG.kvarts, kind: "fill" },
    { text: "feltspat", color: BG.feltspat, kind: "fill" },
    { text: "mørke mineraler", color: "#2f2a30", kind: "fill" },
  ],
  notes: ["Snittet er skjematisk, og linsen viser kornene sterkt forstørret"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.25) % 1;
    const p: P = s.sted < 0.5 ? [r1(KAMMER[0] + (GANG[0] - KAMMER[0]) * s.sted * 2), r1(KAMMER[1] + (GANG[1] - KAMMER[1]) * s.sted * 2)] : [r1(GANG[0] + (LAVA[0] - GANG[0]) * (s.sted - 0.5) * 2), r1(GANG[1] + (LAVA[1] - GANG[1]) * (s.sted - 0.5) * 2)];
    const vekst = 0.25 + 0.75 * s.grov;
    return (
      <>
        <IndreDefs id={ID}>
          <clipPath id={`${ID}-lupe`}>
            <circle cx={LC[0]} cy={LC[1]} r={LR} />
          </clipPath>
          <radialGradient id={`${ID}-smelte`} cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#ffb347" />
            <stop offset="100%" stopColor="#c2410c" />
          </radialGradient>
          <linearGradient id={`${ID}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3a3f47" />
            <stop offset="55%" stopColor="#0f1115" />
            <stop offset="100%" stopColor="#1f242b" />
          </linearGradient>
          <linearGradient id={`${ID}-skorpe`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7a6a58" />
            <stop offset="100%" stopColor="#4b3f36" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill="#0f1a24" data-nocheck="" />
        <rect x={0} y={0} width={600} height={OVER} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={OVER} width={600} height={540 - OVER} fill={`url(#${ID}-skorpe)`} />
        {[190, 260, 340, 420, 500].map((y, i) => (
          <path key={y} d={`M0 ${y} Q 150 ${y - 8 + i * 2} 300 ${y} T 600 ${y}`} stroke="#3b3128" strokeWidth={1.2} fill="none" opacity={0.6} data-nocheck="" />
        ))}
        {/* magmakammer, gang og vulkan */}
        <ellipse cx={KAMMER[0]} cy={KAMMER[1]} rx={140} ry={52} fill={`url(#${ID}-glod)`} />
        <ellipse cx={KAMMER[0]} cy={KAMMER[1]} rx={122} ry={42} fill={BG.magma} opacity={op(0.35 + 0.65 * Math.max(s.smelte, s.kim, s.porf))} stroke="#7c2d12" strokeWidth={1.5} />
        <ellipse cx={KAMMER[0]} cy={KAMMER[1]} rx={122} ry={42} fill={BG.magmatisk} opacity={op(s.grov)} stroke="#4a1f14" strokeWidth={1.5} />
        <path d={`M${KAMMER[0] + 30} ${KAMMER[1] - 38} L ${GANG[0]} ${GANG[1]} L ${LAVA[0] - 72} ${OVER - 20}`} stroke={BG.magma} strokeWidth={10} fill="none" strokeLinejoin="round" />
        <Vulkan x={LAVA[0] - 70} y={OVER} h={70} w={210} aktiv={1} farge="#5b4a42" />
        <path d={`M${LAVA[0] - 64} ${OVER - 64} Q ${LAVA[0] - 20} ${OVER - 34} ${LAVA[0] + 10} ${OVER - 4} L ${LAVA[0] + 80} ${OVER - 2} L ${LAVA[0] + 84} ${OVER + 2} L ${LAVA[0] + 2} ${OVER + 3} Q ${LAVA[0] - 30} ${OVER - 28} ${LAVA[0] - 70} ${OVER - 60} Z`} fill={BG.magmaLys} opacity={op(s.sted)} stroke="#7c2d12" strokeWidth={1} />
        <Pil pts={[[KAMMER[0] + 60, KAMMER[1] - 70], [GANG[0] + 10, GANG[1] + 40]]} farge={BG.varm} w={4} opacity={op(s.sted)} />
        {/* avkjøling: blå piler ut fra lavastrømmen eller rundt kammeret */}
        <g opacity={op(Math.max(s.fin, s.glass) * 0.9)}>
          {[0, 1, 2].map((i) => (
            <Pil key={i} pts={[[LAVA[0] - 20 + i * 40, OVER - 14], [LAVA[0] - 20 + i * 40, OVER - 60 - ((fase * 20 + i * 7) % 20)]]} farge={BG.kald} w={3} />
          ))}
        </g>
        <g opacity={op(s.grov * 0.9)}>
          {[-1, 1].map((k) => (
            <Pil key={k} pts={[[KAMMER[0] + k * 128, KAMMER[1]], [KAMMER[0] + k * 168, KAMMER[1]]]} farge={BG.kald} w={3} />
          ))}
        </g>
        <path d={`M0 ${OVER} L600 ${OVER}`} stroke="#d4c4a8" strokeWidth={1.2} data-nocheck="" />
        {/* lederlinje til linsen */}
        <circle cx={p[0]} cy={p[1]} r={9} fill="none" stroke={BG.tekst} strokeWidth={2.5} />
        <path d={`M${p[0] + 9} ${p[1]} L ${LC[0] - LR} ${LC[1]}`} stroke={BG.tekst} strokeWidth={1.5} strokeDasharray="5 4" opacity={0.7} data-nocheck="" />
        {/* linsen */}
        <g clipPath={`url(#${ID}-lupe)`}>
          <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill="#2a2326" />
          <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill={`url(#${ID}-smelte)`} opacity={op(Math.max(s.smelte, s.kim * 0.9))} />
          <g opacity={op(Math.max(s.smelte, s.kim))}>
            {FIN.slice(0, 70).map((f, i) => {
              const a = fase * Math.PI * 2 + i;
              return <circle key={i} cx={r1(f.x + Math.cos(a) * 6)} cy={r1(f.y + Math.sin(a * 1.3) * 6)} r={2.2} fill="#fff3d6" opacity={0.75} data-nocheck="" />;
            })}
          </g>
          <g opacity={op(s.kim)}>
            {KIM.map(([x, y], i) => (
              <polygon key={i} points={polyFra(500 + i, x, y, 6 + (i % 3) * 2, 6, 0.2)} fill={BG.gul} stroke="#7c5a05" strokeWidth={1.2} />
            ))}
          </g>
          <g opacity={op(s.grov)}>
            {GROV_POLY.map((g, i) => (
              <polygon key={i} points={g.pts(vekst)} fill={g.farge} stroke="#1b1416" strokeWidth={1.4} />
            ))}
          </g>
          <g opacity={op(s.fin)}>
            <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill="#4a4045" />
            {FIN_POLY.map((f, i) => (
              <polygon key={i} points={f.pts} fill={f.farge} data-nocheck="" />
            ))}
          </g>
          <g opacity={op(s.porf)}>
            {FENO.map((f, i) => (
              <g key={i} transform={`rotate(${f.rot} ${r1(f.x)} ${r1(f.y)})`}>
                <polygon points={`${r1(f.x - 30)},${r1(f.y)} ${r1(f.x - 8)},${r1(f.y - 22)} ${r1(f.x + 30)},${r1(f.y)} ${r1(f.x + 8)},${r1(f.y + 22)}`} fill="#f2c9b4" stroke="#5a2c1c" strokeWidth={1.6} />
              </g>
            ))}
          </g>
          <g opacity={op(s.glass)}>
            <rect x={LC[0] - LR} y={LC[1] - LR} width={LR * 2} height={LR * 2} fill={`url(#${ID}-glass)`} />
            {[40, 70, 100].map((r, i) => (
              <path key={r} d={`M${LC[0] - r} ${LC[1] + 20 + i * 10} Q ${LC[0]} ${LC[1] - r} ${LC[0] + r} ${LC[1] + 10 + i * 6}`} stroke="#9aa6b2" strokeWidth={2} fill="none" opacity={0.45} data-nocheck="" />
            ))}
          </g>
        </g>
        <circle cx={LC[0]} cy={LC[1]} r={LR} fill="none" stroke="#e2e8f0" strokeWidth={4} />
      </>
    );
  },
};

export const BgKrystallFigur = lagFigur(def);
