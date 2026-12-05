/**
 * Figur 6.12 (Geofag 1, «Bergarter og det geologiske kretsløpet», «Hva er bergartssyklusen?»):
 * bergartenes kretsløp i et snitt gjennom jordskorpa, med én prosess per trinn og norske eksempler.
 *
 * Følger kapitteltekstens kilder: forvitring og erosjon, diagenese (Askheim, 2025), metamorfose i fast fase
 * (Raade og Fossen, 2025c), delvis smelting og migmatitt (Bryhni og Fossen, 2025; Fossen, 2025), størkning i
 * dypet og på overflaten (NGU, u.å.-k), og heving som bringer dypbergart og metamorf bergart fram i dagen
 * (Corner, u.å.; Fossen, 2024). Gneis eldre enn 900 millioner år er fortsatt metamorf (NGU, u.å.-d), og
 * grønnstein er omdannet gabbro eller basalt (NGU, u.å.-e). Snittet er skjematisk og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { bue, op } from "./klima-modell-geo";
import { IndreDefs, Vulkan } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "bgc";
const OVER = 150;
const HAV = 160;

type S = { a: number; b: number; c: number; d: number; e: number; f: number; g: number };

/** Stasjonene (sentrum for pilene). */
const ST = {
  fjell: [150, 110] as P,
  sediment: [700, 196] as P,
  sedberg: [720, 270] as P,
  metamorf: [600, 380] as P,
  magma: [400, 470] as P,
  dyp: [200, 360] as P,
  dag: [420, 92] as P,
};

const PILER: { k: keyof S; pts: P[] }[] = [
  { k: "a", pts: bue([210, 90], [440, 30], [660, 176]) },
  { k: "b", pts: [[730, 212], [736, 252]] },
  { k: "c", pts: bue([700, 290], [690, 340], [640, 366]) },
  { k: "d", pts: bue([560, 400], [500, 440], [450, 458]) },
  { k: "e", pts: bue([360, 450], [250, 440], [210, 392]) },
  { k: "e", pts: [[410, 440], [418, 128]] },
  { k: "f", pts: bue([170, 330], [110, 240], [140, 150]) },
];

const etiketter: Lab[][] = [
  [
    L("forvitring og erosjon", 440, 34, { color: BG.tekst, at: [440, 58], badge: [440, 30] }),
    L("granitt blir til sand og leire", 300, 200, { color: BG.sedimentaerLys, size: 13, at: [230, 140], badge: [300, 205] }),
    L("sediment", 840, 186, { color: BG.sedimentaerLys, at: [760, 190], badge: [860, 186] }),
  ],
  [
    L("avsetning og diagenese", 860, 240, { color: BG.tekst, at: [738, 236], badge: [870, 240] }),
    L("sand → sandstein, kalkslam → kalkstein", 640, 140, { color: BG.sedimentaerLys, size: 13, badge: [640, 130] }),
    L("sedimentær bergart", 860, 290, { color: BG.sedimentaerLys, at: [780, 276], badge: [880, 290] }),
  ],
  [
    L("metamorfose i fast fase", 830, 360, { color: BG.tekst, at: [680, 340], badge: [840, 360] }),
    L("leirskifer → fyllitt → gneis, kalkstein → marmor", 640, 520, { color: BG.metamorfLys, size: 13, badge: [640, 520] }),
    L("metamorf bergart", 760, 410, { color: BG.metamorfLys, at: [640, 392], badge: [780, 420] }),
  ],
  [
    L("delvis smelting", 640, 470, { color: BG.magmaLys, at: [500, 440], badge: [650, 470] }),
    L("migmatitt: grensen mot smelte", 640, 500, { color: BG.magmaLys, size: 13, badge: [650, 505] }),
    L("magma", 300, 515, { color: BG.magmaLys, at: [370, 480], badge: [300, 515] }),
  ],
  [
    L("størkning i dypet: dypbergart", 120, 470, { color: BG.magmatiskLys, at: [220, 400], badge: [110, 470] }),
    L("larvikitt, granitt, gabbro", 120, 495, { color: BG.magmatiskLys, size: 13, badge: [110, 500] }),
    L("størkning på overflaten: basalt, rombeporfyr", 600, 70, { color: BG.magmatiskLys, size: 13, at: [432, 100], badge: [610, 70] }),
  ],
  [
    L("heving og erosjon", 70, 300, { color: BG.tekst, at: [120, 240], badge: [60, 300] }),
    L("dypbergart og gneis kommer fram i dagen", 360, 220, { color: BG.dempet, size: 13, at: [160, 140], badge: [360, 225] }),
  ],
  [
    L("snarvei: gabbro → grønnstein", 330, 300, { color: BG.metamorfLys, size: 13, at: [380, 372], badge: [330, 300] }),
    L("snarvei: gneis forvitrer direkte", 360, 34, { color: BG.metamorfLys, size: 13, at: [560, 140], badge: [360, 30] }),
    L("gneis: metamorf i over 900 millioner år", 820, 470, { color: BG.dempet, size: 13, at: [640, 392], badge: [820, 480] }),
  ],
];

const def: Def<S> = {
  id: "bg-kretslop",
  tekst: {
    heading: "Bergartenes kretsløp: stasjoner og prosesser",
    title:
      "Et snitt gjennom jordskorpa med et fjell av granitt til venstre, en vulkan i midten og et hav med sediment til høyre. Under havet ligger sedimentære lag, dypere ned en sone med metamorfe bergarter, og nederst et magmakammer. Piler viser prosessene én etter én: Forvitring og erosjon fører materiale fra fjellet ut i havet. Diagenese gjør sedimentet til sedimentær bergart. Metamorfose omdanner den til metamorf bergart. Delvis smelting gir magma. Magma størkner til dypbergart i jordskorpa eller til dagbergart på overflaten. Heving og erosjon bringer dypbergart og gneis opp i dagen igjen. Til slutt vises snarveier: gabbro kan omdannes til grønnstein, og gneis kan forvitre uten å gå innom de andre stasjonene.",
    caption: "",
  },
  faser: ["Forvitring og erosjon", "Diagenese", "Metamorfose", "Smelting", "Størkning", "Heving", "Snarveier"],
  status: [
    "1. Fjellet brytes ned på stedet ved forvitring. Vann, is og tyngdekraft flytter bitene ut i havet. Granitt blir til sand av kvarts og til leire.",
    "2. Sedimentene legger seg lag på lag og blir begravd. Ved diagenese, under ca. 200 °C, blir sand til sandstein og kalkslam til kalkstein.",
    "3. Presses den sedimentære bergarten dypere ned, blir mineralene ustabile og omdannes i fast fase. Leirskifer blir til fyllitt og gneis, og kalkstein blir til marmor.",
    "4. Blir det varmt nok, begynner berget å smelte delvis. Migmatitt markerer grensen. Smelten samler seg som magma.",
    "5. Magma som størkner langsomt i jordskorpa, blir dypbergart, som larvikitt. Magma som når overflaten, blir dagbergart, som basalt og rombeporfyr.",
    "6. Når jordskorpa heves og lagene over eroderes bort, kommer dypbergart og metamorf bergart fram i dagen. Der kan de forvitre, og kretsløpet går videre.",
    "7. Ingen bergart må innom alle stasjonene. Gabbro kan omdannes til grønnstein uten å bli sediment først, og gneis i grunnfjellet kan forvitre direkte.",
  ],
  bilder: [
    { a: 0, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0 },
    { a: 1, b: 0, c: 0, d: 0, e: 0, f: 0, g: 0 },
    { a: 1, b: 1, c: 0, d: 0, e: 0, f: 0, g: 0 },
    { a: 1, b: 1, c: 1, d: 0, e: 0, f: 0, g: 0 },
    { a: 1, b: 1, c: 1, d: 1, e: 0, f: 0, g: 0 },
    { a: 1, b: 1, c: 1, d: 1, e: 1, f: 0, g: 0 },
    { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 0 },
    { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1 },
  ],
  etiketter,
  keys: [
    { text: "magmatisk bergart", color: BG.magmatisk, kind: "fill" },
    { text: "sediment og sedimentær bergart", color: BG.sedimentaer, kind: "fill" },
    { text: "metamorf bergart", color: BG.metamorf, kind: "fill" },
    { text: "magma", color: BG.magma, kind: "fill" },
  ],
  notes: ["Skjematisk snitt, ikke i målestokk. Hvit pil: prosessen i dette trinnet"],
  viewBox: "0 0 960 540",
  tegn: (s, { fase }) => {
    const aktiv = (k: keyof S) => ["a", "b", "c", "d", "e", "f", "g"].indexOf(k) === fase - 1;
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-dyp`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6b5a4a" />
            <stop offset="100%" stopColor="#5a2a1e" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-dyp)`} />
        <rect x={0} y={0} width={960} height={OVER} fill={`url(#${ID}-him)`} data-nocheck="" />
        {/* hav */}
        <path d={`M560 ${OVER} L960 ${OVER} L960 ${HAV + 60} L600 ${HAV + 20} Z`} fill={`url(#${ID}-hav)`} />
        {/* sediment på havbunnen */}
        <path d={`M600 ${HAV + 20} L960 ${HAV + 60} L960 ${HAV + 78} L590 ${HAV + 32} Z`} fill={BG.sand} stroke="#5b4a2f" strokeWidth={1} />
        {/* sedimentære lag */}
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M560 ${HAV + 40 + i * 18} L960 ${HAV + 84 + i * 18} L960 ${HAV + 102 + i * 18} L540 ${HAV + 58 + i * 18} Z`} fill={i % 2 ? BG.sedimentaer : "#c9b27a"} stroke="#5b4a2f" strokeWidth={0.8} />
        ))}
        {/* metamorf sone med foliasjon */}
        <path d="M470 330 Q 620 300 960 360 L960 450 Q 700 430 520 430 Z" fill={BG.metamorf} stroke="#3b2f55" strokeWidth={1.2} />
        {[345, 365, 385, 405, 422].map((y, i) => (
          <path key={y} d={`M${520 + i * 6} ${y} q 40 -10 80 0 t 80 0 t 80 0 t 80 0 t 80 0`} stroke="#3b2f55" strokeWidth={1.4} fill="none" opacity={0.7} data-nocheck="" />
        ))}
        {/* magmakammer og dypbergart */}
        <ellipse cx={ST.magma[0]} cy={ST.magma[1]} rx={130} ry={46} fill={`url(#${ID}-glod)`} />
        <ellipse cx={ST.magma[0]} cy={ST.magma[1]} rx={110} ry={36} fill={BG.magma} stroke="#7c2d12" strokeWidth={1.5} />
        <path d={`M${ST.dyp[0] - 70} ${ST.dyp[1] + 30} Q ${ST.dyp[0] - 60} ${ST.dyp[1] - 40} ${ST.dyp[0]} ${ST.dyp[1] - 46} Q ${ST.dyp[0] + 70} ${ST.dyp[1] - 30} ${ST.dyp[0] + 64} ${ST.dyp[1] + 30} Z`} fill={BG.magmatisk} stroke="#4a1f14" strokeWidth={1.5} />
        {/* fjell av granitt som er hevet */}
        <path d={`M0 ${OVER} L0 70 L60 50 L130 64 L190 104 L260 ${OVER} Z`} fill={BG.magmatisk} stroke="#4a1f14" strokeWidth={1.5} />
        {Array.from({ length: 22 }, (_, i) => (
          <circle key={i} cx={14 + ((i * 47) % 220)} cy={r1(90 + ((i * 29) % 56))} r={2.4} fill={i % 3 ? "#f3e7e0" : "#2f2a30"} opacity={0.7} data-nocheck="" />
        ))}
        {/* vulkan */}
        <path d={`M412 ${OVER} L418 128`} stroke={BG.magma} strokeWidth={8} />
        <Vulkan x={420} y={OVER} h={58} w={170} aktiv={1} farge="#5b4a42" />
        <path d={`M0 ${OVER} L560 ${OVER}`} stroke="#d4c4a8" strokeWidth={1.2} data-nocheck="" />
        {/* piler: grå når ferdig, hvit når aktiv */}
        {PILER.map((p, i) => {
          const v = s[p.k];
          if (v <= 0.01) return null;
          const n = Math.max(2, Math.round(p.pts.length * Math.min(1, v)));
          return <Pil key={i} pts={p.pts.slice(0, n)} farge={aktiv(p.k) ? BG.bevegelse : "#94a3b8"} w={aktiv(p.k) ? 6 : 4} opacity={aktiv(p.k) ? 1 : 0.7} />;
        })}
        {/* snarveier */}
        <g opacity={op(s.g)}>
          <Pil pts={bue([280, 360], [420, 300], [540, 360])} farge={BG.metamorfLys} w={5} dash="10 7" />
          <Pil pts={bue([600, 330], [600, 230], [520, 160])} farge={BG.metamorfLys} w={5} dash="10 7" />
        </g>
      </>
    );
  },
};

export const BgKretslopFigur = lagFigur(def);
