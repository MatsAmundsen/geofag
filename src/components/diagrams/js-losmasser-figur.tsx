/**
 * Figur 1.2 (Geofag 1, «Jordsystemene», «Geosfæren: berggrunn, løsmasser og jord»): hvordan kryosfæren,
 * hydrosfæren og biosfæren har bygd løsmassene og jordsmonnet oppå berggrunnen på Østlandet.
 *
 * Tall fra teksten: siste istid (weichsel) ca. 117 000–11 700 år siden (Mangerud, 2025; Cohen mfl., 2025),
 * marin grense ca. 220 moh. rundt Oslo og ca. 175 moh. rundt Trondheim (Vorren mfl., 2013), løsmassetypene etter
 * NGU (u.å.-d). Jordsmonn etter Store norske leksikon (SNL, 2024). Snittet er konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Skog } from "./klima-modell-kit";
import { op, yPaa } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala, korn, tilfeldig, type P } from "./bg-geo";

const ID = "jsl";
type S = { ber: number; is: number; ned: number; mor: number; hav: number; opp: number; rav: number; jord: number };

/** Berggrunnen: høyt fjell til venstre, et lavland i midten og en lav rygg til høyre. */
const BERG: P[] = [[0, 150], [90, 160], [180, 205], [260, 262], [340, 318], [440, 352], [560, 366], [680, 360], [800, 342], [900, 318], [960, 306]];
const MOR = 9; // tykkelse på morenen
const LEIRE_TOPP = 318; // toppen av leira i lavlandet (før landhevingen)
const VANN = 236; // marin grense mens landet er presset ned
const DELTA: P[] = [[236, 238], [300, 240], [340, 262], [362, 300]];

const morTopp = (x: number) => yPaa(BERG, x) - MOR;
const leireTopp = (x: number) => (x > 330 && x < 900 ? Math.min(morTopp(x), LEIRE_TOPP + Math.abs(x - 620) * 0.03) : morTopp(x));
const flate = (x: number, delta: number) => {
  const d = x >= 236 && x <= 362 ? yPaa(DELTA, x) : 999;
  return Math.min(leireTopp(x), delta > 0.5 ? d : 999);
};

const rS = tilfeldig(11);
const STEIN = Array.from({ length: 34 }, () => ({ x: 20 + rS() * 920, r: 2 + rS() * 3.5, seed: Math.floor(rS() * 1000) }));

const etiketter: Lab[][] = [
  [
    L("berggrunn: fast fjell", 470, 470, { color: BG.magmatiskLys, at: [470, 420], badge: [470, 470] }),
    L("vann og is sliter berget ned", 250, 110, { color: BG.tekst, at: [150, 175], badge: [250, 110] }),
    Skala("harde bergarter blir stående høyest", 170, 70, { anchor: "middle" }),
  ],
  [
    L("innlandsis", 420, 120, { color: "#0b1620", halo: "#eef6fb", at: [420, 180], badge: [420, 120] }),
    L("isen presser landet ned", 650, 440, { color: BG.kaldLys, at: [650, 400], badge: [650, 440] }),
    L("morene: usortert stein, grus og leire", 700, 270, { color: BG.sedimentaerLys, size: 13, at: [760, 335], badge: [700, 270] }),
    Skala("siste istid: ca. 117 000–11 700 år siden", 480, 40),
  ],
  [
    L("marin grense: ca. 220 moh. ved Oslo", 640, 205, { color: BG.vann, at: [560, VANN + 36], badge: [640, 205] }),
    L("breelvdelta: sortert sand og grus", 190, 300, { color: BG.sand, size: 13, at: [300, 270], badge: [190, 300] }),
    L("marin leire på havbunnen", 640, 440, { color: "#c4b59c", at: [640, 360], badge: [640, 440] }),
    L("isfronten", 90, 90, { color: BG.is, at: [150, 160], badge: [90, 90] }),
  ],
  [
    L("landet hever seg", 830, 200, { color: BG.tekst, at: [860, 290], badge: [830, 200] }),
    L("den gamle havbunnen er tørt land", 560, 220, { color: "#c4b59c", at: [520, 314], badge: [560, 220] }),
    L("bekken graver en ravine", 640, 440, { color: BG.vann, at: [622, 330], badge: [640, 440] }),
    Skala("ferskt grunnvann vasker ut saltet", 400, 470),
  ],
  [
    L("jordsmonn: øverste, omdannede lag", 520, 220, { color: "#e7c9a0", at: [470, 312], badge: [520, 220] }),
    L("røtter, mark og mikrober", 250, 180, { color: "#a7d7a0", at: [300, 228], badge: [250, 180] }),
    L("løsmasser", 760, 420, { color: BG.sedimentaerLys, at: [760, 330], badge: [760, 420] }),
    L("berggrunn", 470, 480, { color: BG.magmatiskLys, at: [470, 420], badge: [470, 480] }),
  ],
];

const def: Def<S> = {
  id: "js-losmasser",
  tekst: {
    heading: "Fra berggrunn til jordsmonn",
    title:
      "Et konstruert snitt gjennom et lavland på Østlandet. Først ser vi bare fast fjell. Så dekker en innlandsis landet, presser det ned og legger igjen usortert morene. Når isen smelter, står havet opp til marin grense. Foran isfronten bygger breelva et delta av sand og grus, og på havbunnen avsettes leire. Etterpå hever landet seg, havbunnen blir tørt land, og en bekk graver en ravine i leira. Til slutt danner planter, mark og mikrober et tynt jordsmonn øverst i løsmassene.",
    caption: "",
  },
  faser: ["Berggrunn", "Innlandsisen", "Isen smelter", "Landet hever seg", "Jordsmonn"],
  status: [
    "1. Nederst ligger berggrunnen, det faste fjellet. Vann og is sliter det ned over millioner av år. Harde bergarter blir stående igjen høyest, mens svakere berg blir til daler og lavland.",
    "2. Under siste istid dekker en innlandsis landet. Den tunge isen presser jordskorpa ned. Under isen blir stein, grus og leire skjøvet sammen og lagt igjen som usortert morene.",
    "3. Isen smelter og trekker seg tilbake. Landet er fortsatt presset ned, så havet står høyt, opp til marin grense. Breelva sorterer sand og grus i et delta, og fine korn synker og blir marin leire.",
    "4. Uten isen hever landet seg sakte. Den gamle havbunnen kommer opp på land. Ferskt grunnvann vasker ut salt fra leira, og bekker graver raviner i de løse massene.",
    "5. Øverst virker vann, planter, mark og mikrober sammen. Det tynne laget de omdanner, kaller vi jordsmonn. Biosfæren har dermed endret den øverste delen av geosfæren.",
  ],
  bilder: [
    { ber: 0, is: 0, ned: 0, mor: 0, hav: 0, opp: 0, rav: 0, jord: 0 },
    { ber: 1, is: 0, ned: 0, mor: 0, hav: 0, opp: 0, rav: 0, jord: 0 },
    { ber: 1, is: 1, ned: 1, mor: 1, hav: 0, opp: 0, rav: 0, jord: 0 },
    { ber: 1, is: 0.17, ned: 1, mor: 1, hav: 1, opp: 0, rav: 0, jord: 0 },
    { ber: 1, is: 0, ned: 0, mor: 1, hav: 0, opp: 1, rav: 1, jord: 0 },
    { ber: 1, is: 0, ned: 0, mor: 1, hav: 0, opp: 1, rav: 1, jord: 1 },
  ],
  etiketter,
  keys: [
    { text: "berggrunn", color: "#a8786a", kind: "fill" },
    { text: "morene", color: "#9b8a74", kind: "fill" },
    { text: "sand og grus", color: BG.sand, kind: "fill" },
    { text: "marin leire", color: BG.leire, kind: "fill" },
    { text: "jordsmonn", color: "#5a3d26", kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk. Høydene er sterkt overdrevet"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const dy = 34 * s.ned;
    const fram = 60 + 900 * s.is; // isfronten
    const harLeire = Math.max(s.hav, s.opp);
    const harDelta = harLeire > 0.02 ? 1 : 0;
    const xs = Array.from({ length: 97 }, (_, i) => i * 10);
    const sti = (f: (x: number) => number) => xs.map((x) => [x, r1(f(x) + dy)] as P);
    const bergD = "M" + sti((x) => yPaa(BERG, x)).map((p) => p.join(" ")).join(" L") + " L960 540 L0 540 Z";
    const lag = (topp: (x: number) => number, bunn: (x: number) => number) => {
      const t = sti(topp);
      const b = sti(bunn).reverse();
      return "M" + [...t, ...b].map((p) => p.join(" ")).join(" L") + " Z";
    };
    const overflate = sti((x) => flate(x, harDelta));
    const isTopp = (x: number) => Math.min(yPaa(BERG, x) + dy - 6, 120 + ((x - 60) / 900) ** 2 * 60 + (x > fram - 80 ? (x - fram + 80) * 1.8 : 0));
    const isPts: P[] = xs.filter((x) => x <= fram).map((x) => [x, r1(isTopp(x))]);
    const isD = isPts.length > 1 ? "M" + isPts.map((p) => p.join(" ")).join(" L") + " " + [...isPts].reverse().map(([x]) => "L" + x + " " + r1(yPaa(BERG, x) + dy - MOR)).join(" ") + " Z" : "";
    const vannD = lag(() => VANN, (x) => Math.max(VANN, flate(x, harDelta)));
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <g>
          <path d={bergD} fill="#a8786a" stroke="#3b2a20" strokeWidth={1.5} />
          {[[120, 300, 200, 420], [420, 430, 520, 500], [760, 400, 860, 470]].map(([a, b, c, d], i) => (
            <path key={i} d={"M" + a + " " + (b + dy) + " Q" + (a + c) / 2 + " " + (b + d) / 2 + " " + c + " " + (d + dy)} stroke="#7d5547" strokeWidth={2} fill="none" opacity={0.6} data-nocheck="" />
          ))}
          <g opacity={op(s.mor)}>
            <path d={lag(morTopp, (x) => yPaa(BERG, x))} fill="#9b8a74" stroke="#3b2a20" strokeWidth={0.8} />
            {STEIN.map((st, i) => (
              <polygon key={i} points={korn(st.x, yPaa(BERG, st.x) + dy - MOR / 2, st.r, 5, tilfeldig(st.seed), 0.5)} fill="#d8cbb5" data-nocheck="" />
            ))}
          </g>
          <g opacity={op(harLeire)}>
            <path d={lag(leireTopp, morTopp)} fill={BG.leire} stroke="#3b2a20" strokeWidth={0.8} />
            {[0.35, 0.7].map((f) => (
              <path key={f} d={"M" + sti((x) => morTopp(x) - (morTopp(x) - leireTopp(x)) * f).filter(([x]) => x > 380 && x < 880).map((p) => p.join(" ")).join(" L")} stroke="#5d5244" strokeWidth={1} fill="none" data-nocheck="" />
            ))}
            <path d={lag((x) => (x >= 236 && x <= 362 ? Math.min(yPaa(DELTA, x), leireTopp(x)) : leireTopp(x)), leireTopp)} fill={BG.sand} stroke="#3b2a20" strokeWidth={0.8} />
          </g>
          <path d={vannD} fill={"url(#" + ID + "-hav)"} opacity={op(s.hav * 0.85)} />
          <path d={"M200 " + (VANN + dy) + " L960 " + (VANN + dy)} stroke={BG.vann} strokeWidth={2} strokeDasharray="8 6" opacity={op(s.hav)} />
          <path d={"M300 " + VANN + " L960 " + VANN} stroke={BG.vann} strokeWidth={1.4} strokeDasharray="3 6" opacity={op(s.opp * 0.7)} data-nocheck="" />
          <g opacity={op(s.rav)}>
            <path d={"M590 " + r1(flate(590, 1)) + " L614 " + r1(flate(614, 1) + 26) + " L630 " + r1(flate(630, 1) + 26) + " L656 " + r1(flate(656, 1)) + " Z"} fill="#1e2a33" />
            <path d={"M616 " + r1(flate(616, 1) + 22) + " L628 " + r1(flate(628, 1) + 22)} stroke={BG.vann} strokeWidth={4} />
          </g>
          <g opacity={op(s.jord)}>
            <path d={"M" + overflate.map((p) => p.join(" ")).join(" L")} stroke="#5a3d26" strokeWidth={7} fill="none" strokeLinejoin="round" />
            <Skog pr={overflate} fra={170} til={580} tett={22} h={30} />
            <Skog pr={overflate} fra={670} til={950} tett={24} h={28} seed={8} />
          </g>
          <path d={isD} fill="#eef6fb" stroke="#bfdbfe" strokeWidth={2} opacity={op(Math.min(1, s.is * 8))} />
        </g>
        <g opacity={op(s.ned * (1 - s.hav) * (1 - s.opp))}>
          {[300, 560, 820].map((x) => (
            <Pil key={x} pts={[[x, 230], [x, 290]]} farge={BG.kaldLys} w={4} />
          ))}
        </g>
        <g opacity={op(s.opp * (1 - s.jord))}>
          {[760, 880].map((x) => (
            <Pil key={x} pts={[[x, 470], [x, 400]]} farge={BG.bevegelse} w={4} />
          ))}
        </g>
      </>
    );
  },
};

export const JsLosmasserFigur = lagFigur(def);
