/**
 * Figur 2.16 (Geofag 1, «Platetektonikk», «Norge i et platetektonisk lys»): fem hendelser som har formet Norge,
 * på en tidslinje fra 500 millioner år siden til i dag. Detaljene om bergartene står i kapitlet om Norges geologi.
 *
 * Følger kapitteltekstens kilder: Leka-ofiolitten ble dannet i Iapetushavet for ca. 497 millioner år siden
 * (Dunning og Pedersen, 1988). Baltika og Laurentia kolliderte for ca. 425–405 millioner år siden, og
 * Oslofeltet revnet for ca. 300 millioner år siden (NGU, u.å.-a). Norskehavet begynte å åpne seg for om lag
 * 55 millioner år siden (Ramberg mfl., 2008). Marin grense ligger opptil 220 moh. (NGU, u.å.-b).
 * Skjematiske snitt, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs, Vulkan } from "./indre-kit";
import { L, PT, baand, type P } from "./pt-geo";

const ID = "ptn";
const CX = 480;
const SJO = 250;
const TOPP = 240;
const KB = 300;
const LB = 360;
const T0 = 80;
const T1 = 900;
const tx = (ma: number) => T0 + ((500 - ma) / 500) * (T1 - T0);
const HENDELSER = [
  { ma: 497, tekst: "497" },
  { ma: 415, tekst: "425–405" },
  { ma: 300, tekst: "300" },
  { ma: 55, tekst: "55" },
  { ma: 0.02, tekst: "i dag" },
];

type S = { hav: number; fjell: number; rift: number; rygg: number; is: number; st: number };

const etiketter: Lab[][] = [
  [
    L("Laurentia", 130, 200, { color: PT.tekst }),
    L("Baltika («Norge»)", 830, 200, { color: PT.tekst }),
    L("Iapetushavet", CX, 150, { color: PT.vannLys, at: [CX, SJO + 12], badge: [CX, 150] }),
    L("havbunn som blir Leka-ofiolitten", 700, 330, { color: "#86efac", at: [CX + 60, SJO + 28], badge: [700, 330] }),
  ],
  [
    L("Laurentia", 130, 200, { color: PT.tekst }),
    L("Baltika", 830, 200, { color: PT.tekst }),
    L("kaledonsk fjellkjede", 250, 110, { color: PT.tekst, at: [CX - 20, TOPP - 70], badge: [250, 110] }),
    L("skyvedekker over Baltika", 760, 120, { color: PT.tekst, at: [CX + 130, TOPP - 24], badge: [760, 120] }),
  ],
  [
    L("fjellkjeden er slitt ned", 250, 150, { color: PT.dempet, at: [CX - 60, TOPP - 14], badge: [250, 150] }),
    L("Oslofeltet: riftdal med vulkaner", 700, 120, { color: PT.gul, at: [760, TOPP + 10], badge: [700, 120] }),
  ],
  [
    L("Grønland", 130, 200, { color: PT.tekst }),
    L("Norge", 830, 200, { color: PT.tekst }),
    L("Norskehavet åpner seg", CX, 150, { color: PT.vannLys, at: [CX, SJO + 12], badge: [CX, 150] }),
    L("midthavsrygg", 700, 330, { color: PT.oransjeLys, at: [CX, 286], badge: [700, 330] }),
  ],
  [
    L("innlandsisen presset skorpen ned", 640, 110, { color: PT.is, at: [740, TOPP - 34], badge: [640, 110] }),
    L("landet hever seg: marin grense opptil 220 moh.", 300, 340, { color: PT.bevegelse, at: [760, 330], badge: [300, 340] }),
    L("Den midtatlantiske ryggen i vest", 200, 150, { color: PT.oransjeLys, at: [120, 286], badge: [200, 150] }),
  ],
];

const def: Def<S> = {
  id: "pt-norge",
  tekst: {
    heading: "Norge i et platetektonisk lys: fem hendelser",
    title:
      "Tidslinje nederst fra 500 millioner år siden til i dag med fem markerte hendelser, og et skjematisk snitt over som endrer seg. 1: For ca. 497 millioner år siden lå Iapetushavet mellom Laurentia og Baltika, og havbunnen som i dag er Leka-ofiolitten, ble dannet. 2: For ca. 425–405 millioner år siden kolliderte kontinentene, og den kaledonske fjellkjeden med skyvedekker ble bygd. 3: For ca. 300 millioner år siden var fjellkjeden slitt ned, og Oslofeltet revnet i en riftdal med vulkaner. 4: For om lag 55 millioner år siden åpnet Norskehavet seg med en midthavsrygg mellom Grønland og Norge. 5: Under istidene presset innlandsisen skorpen ned, og etterpå har landet hevet seg.",
    caption: "",
  },
  faser: ["Iapetus", "Kaledonidene", "Oslofeltet", "Norskehavet", "Istid og landheving"],
  status: [
    "1. Ca. 497 millioner år siden: Iapetushavet ligger mellom Laurentia og Baltika. Havbunnen som i dag er Leka-ofiolitten, blir dannet.",
    "2. Ca. 425–405 millioner år siden: Iapetus er lukket, og Baltika kolliderer med Laurentia. Skyvedekker skyves inn over Baltika, og Kaledonidene bygges.",
    "3. Ca. 300 millioner år siden: Fjellkjeden er slitt ned. Skorpen revner i Oslofeltet, og det dannes en riftdal med forkastninger og vulkaner.",
    "4. Om lag 55 millioner år siden: Norskehavet åpner seg mellom Grønland og Norge. Siden da har Norge ligget på en passiv kontinentmargin.",
    "5. I dag: Norge ligger midt på den eurasiske platen. Innlandsisen presset skorpen ned, og etter istiden hever landet seg fortsatt (isostasi).",
  ],
  bilder: [
    { hav: 0.3, fjell: 0, rift: 0, rygg: 0, is: 0, st: 0 },
    { hav: 1, fjell: 0, rift: 0, rygg: 0, is: 0, st: 1 },
    { hav: 0, fjell: 1, rift: 0, rygg: 0, is: 0, st: 2 },
    { hav: 0, fjell: 0.25, rift: 1, rygg: 0, is: 0, st: 3 },
    { hav: 0.8, fjell: 0.15, rift: 0.3, rygg: 1, is: 0, st: 4 },
    { hav: 0.8, fjell: 0.15, rift: 0.3, rygg: 1, is: 1, st: 5 },
  ],
  etiketter,
  keys: [
    { text: "kontinentalskorpe", color: PT.kontinent, kind: "fill" },
    { text: "havbunn", color: PT.havbunn, kind: "fill" },
    { text: "ofiolitt", color: "#3f8f5a", kind: "fill" },
    { text: "magma", color: PT.magma, kind: "fill" },
  ],
  notes: ["Skjematiske snitt, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const w = 300 * s.hav;
    const xa = CX - w / 2;
    const xb = CX + w / 2;
    const fj = (x: number) => s.fjell * Math.exp(-((x - CX - 40) ** 2) / (2 * 110 * 110));
    const rg = (x: number) => s.rift * Math.exp(-((x - 760) ** 2) / (2 * 22 * 22));
    const isN = (x: number) => s.is * Math.exp(-((x - 760) ** 2) / (2 * 110 * 110));
    const topp = (x: number) => TOPP - 64 * fj(x) + 18 * rg(x) + 10 * isN(x);
    const kb = (x: number) => KB + 60 * fj(x) - 20 * rg(x) + 10 * isN(x);
    const XS = Array.from({ length: 97 }, (_, i) => i * 10);
    const A = XS.filter((x) => x <= xa).concat(w > 0 ? [xa] : []);
    const B = (w > 0 ? [xb] : []).concat(XS.filter((x) => x >= xb && (w > 0 || x > CX)));
    const kont = (xs: number[], i: number) => {
      const t: P[] = xs.map((x) => [x, topp(x)]);
      const k: P[] = xs.map((x) => [x, kb(x)]);
      const l: P[] = xs.map((x) => [x, LB + 20 * fj(x)]);
      return (
        <g key={i}>
          <path d={baand(k, l)} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1} />
          <path d={baand(t, k)} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.3} />
        </g>
      );
    };
    const isD = `M620 ${r1(topp(620) - 2)} Q 760 ${r1(topp(760) - 60)} 900 ${r1(topp(900) - 2)} Z`;
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={440} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={SJO} fill={`url(#${ID}-him)`} data-nocheck="" />
        {w > 0 && (
          <g>
            <rect x={xa} y={SJO} width={w} height={30} fill={`url(#${ID}-hav)`} />
            <rect x={xa} y={SJO + 30} width={w} height={10} fill={PT.havbunn} />
            <rect x={xa} y={SJO + 40} width={w} height={LB - SJO - 60} fill={`url(#${ID}-litm)`} />
          </g>
        )}
        {w > 0 ? [kont(A, 1), kont(B, 2)] : kont(XS, 0)}
        <g opacity={op(s.st < 1.5 ? s.hav : 0)}>
          <ellipse cx={CX + 60} cy={SJO + 35} rx={36} ry={6} fill="#3f8f5a" stroke="#14532d" strokeWidth={1.2} />
        </g>
        <g opacity={op(s.fjell >= 0.9 ? 1 : 0)}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${CX - 80 + i * 60} ${r1(kb(CX - 80 + i * 60) - 6)} Q ${CX + i * 60} ${r1(topp(CX + i * 60) + 34)} ${CX + 120 + i * 60} ${r1(topp(CX + 120 + i * 60) + 4)}`} stroke="#3b2a16" strokeWidth={2} fill="none" />
          ))}
          <Pil pts={[[100, TOPP - 20], [190, TOPP - 20]]} farge={PT.bevegelse} w={4} />
          <Pil pts={[[880, TOPP - 20], [790, TOPP - 20]]} farge={PT.bevegelse} w={4} />
        </g>
        <g opacity={op(s.rift >= 0.9 ? 1 : s.rift * 0.4)}>
          <Vulkan x={735} y={r1(topp(735) + 2)} h={24} w={50} aktiv={s.rift >= 0.9 ? 1 : 0} farge="#6f5b50" />
          <path d={`M748 ${r1(topp(748))} L742 ${r1(kb(742))}`} stroke="#1c1512" strokeWidth={2} />
          <path d={`M772 ${r1(topp(772))} L778 ${r1(kb(778))}`} stroke="#1c1512" strokeWidth={2} />
        </g>
        <g opacity={op(s.rygg)}>
          <path d={`M${CX} ${SJO + 30} L${CX} ${LB - 20}`} stroke={PT.magmaLys} strokeWidth={4} />
          <Pil pts={[[CX, 430], [CX, 330]]} farge={PT.varm} w={5} />
          <Pil pts={[[CX - 14, SJO + 20], [CX - 110, SJO + 20]]} farge={PT.bevegelse} w={4} />
          <Pil pts={[[CX + 14, SJO + 20], [CX + 110, SJO + 20]]} farge={PT.bevegelse} w={4} />
        </g>
        <g opacity={op(s.is)}>
          <path d={isD} fill={PT.is} stroke="#94a3b8" strokeWidth={1.2} />
          <Pil pts={[[760, 360], [760, 316]]} farge={PT.bevegelse} w={5} />
        </g>
        <path d={`M0 ${SJO} L960 ${SJO}`} stroke="#bfe3f7" strokeOpacity={0.4} strokeWidth={1} data-nocheck="" />
        {/* tidslinje */}
        <rect x={0} y={440} width={960} height={100} fill="#0f1b26" data-nocheck="" />
        <path d={`M${T0} 480 L${T1} 480`} stroke={PT.skala} strokeWidth={3} />
        {[500, 400, 300, 200, 100, 0].map((ma) => (
          <g key={ma}>
            <path d={`M${tx(ma)} 474 L${tx(ma)} 486`} stroke={PT.skala} strokeWidth={2} />
            <text x={tx(ma)} y={508} textAnchor="middle" fontSize={13} fontWeight={600} fill={PT.dempet}>{ma}</text>
          </g>
        ))}
        <text x={T1 + 4} y={528} textAnchor="end" fontSize={12} fill={PT.dempet}>millioner år siden</text>
        {HENDELSER.map((h, i) => {
          const aktiv = Math.round(s.st) === i + 1;
          return <circle key={h.tekst} cx={r1(tx(h.ma))} cy={480} r={aktiv ? 11 : 7} fill={aktiv ? PT.magmaLys : "#1f3347"} stroke={PT.skala} strokeWidth={2} />;
        })}
      </>
    );
  },
};

export const PtNorgeFigur = lagFigur(def);
