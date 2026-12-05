/**
 * Figur 2.11 (Geofag 1, «Platetektonikk», «Kontinent mot kontinent»): et hav lukkes, kontinentene kolliderer, og
 * fjellkjeden får en dyp rot som senere eroderes.
 *
 * Følger kapitteltekstens kilder: kontinentalskorpe er for lett til å synke, skorpen foldes og stables i
 * skyvedekker, og roten kan nå 70–80 km dyp. India begynte å kollidere med Asia for 40–50 millioner år siden
 * (Kious og Tilling, 1996). Kaledonidene ble til da Baltika kolliderte med Laurentia for ca. 425–405 millioner år siden, og
 * fjellene i Norge i dag er den eroderte roten av den kjeden (NGU, u.å.-a). Dybden er tegnet med 2 piksler per km,
 * høydene er overdrevet.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs, Vulkan } from "./indre-kit";
import { L, PT, Skala, baand, type P } from "./pt-geo";

const ID = "ptk";
const CX = 520;
const TOPP = 150;
const SJO = 158;
const SKORPE = 70;
const LIT = 230;
const km = (d: number) => TOPP + d * 2;
const gauss = (x: number) => Math.exp(-((x - CX) ** 2) / (2 * 120 * 120));

type S = { lukk: number; fortyk: number; ero: number; bue: number };

const SKALA = [0, 20, 40, 60, 80].map((d) => Skala(`${d} km`, 16, km(d) + 4, { anchor: "start" }));

const etiketter: Lab[][] = [
  [
    L("hav mellom to kontinenter", 270, 70, { color: PT.vannLys, at: [300, SJO + 8], badge: [270, 70] }),
    L("havbunnen synker", 760, 470, { color: PT.kaldLys, at: [CX + 110, km(70)], badge: [760, 470] }),
    L("vulkanbue", CX + 130, 60, { color: PT.gul, at: [CX + 130, 120], badge: [CX + 130, 60] }),
    ...SKALA,
  ],
  [
    L("kontinentene møtes", CX, 60, { color: PT.tekst, at: [CX, TOPP - 4], badge: [CX, 60] }),
    L("for lett til å synke", 200, 480, { color: "#f3dfbf", at: [CX - 40, km(25)], badge: [200, 480] }),
    L("havet er borte, vulkanene slukner", 780, 60, { color: PT.dempet, size: 13, weight: 600, badge: [780, 60] }),
    ...SKALA,
  ],
  [
    L("skyvedekker stables", 230, 60, { color: PT.tekst, at: [CX - 70, TOPP - 50], badge: [230, 60] }),
    L("bergartene foldes", 790, 60, { color: PT.tekst, at: [CX + 90, TOPP - 20], badge: [790, 60] }),
    L("rester av havbunn: ofiolitt", 790, 480, { color: "#86efac", at: [CX + 6, km(14)], badge: [790, 480] }),
    ...SKALA,
  ],
  [
    L("høy fjellkjede", 280, 50, { color: PT.tekst, at: [CX - 30, TOPP - 76], badge: [280, 50] }),
    L("fjellrot ned til 70–80 km", 780, 470, { color: "#f3dfbf", at: [CX, km(74)], badge: [780, 470] }),
    L("i dag: Himalaya, kollisjon i 40–50 millioner år", 760, 50, { color: PT.dempet, size: 13, weight: 600, badge: [760, 50] }),
    ...SKALA,
  ],
  [
    L("erosjon tar bort toppen", 520, 50, { color: PT.tekst, at: [CX + 40, TOPP - 36], badge: [520, 50] }),
    L("landet hever seg: isostasi", 790, 470, { color: PT.bevegelse, at: [CX + 120, km(56)], badge: [790, 470] }),
    L("gneis fra dypet kommer fram", 250, 110, { color: "#f9a8d4", at: [CX - 10, TOPP - 12], badge: [250, 110] }),
    L("i dag: Kaledonidene i Norge", 760, 50, { color: PT.dempet, size: 13, weight: 600, badge: [760, 50] }),
    ...SKALA,
  ],
];

const def: Def<S> = {
  id: "pt-kollisjon",
  tekst: {
    heading: "Kontinentkollisjon: fjellkjede og fjellrot",
    title:
      "Tverrsnitt med dybdeskala fra 0 til 80 km. Først ligger et hav mellom to kontinenter, og havbunnen synker under det høyre kontinentet med en vulkanbue over. Så møtes kontinentene. Kontinentalskorpen er for lett til å synke, så den presses sammen, foldes og stables i skyvedekker, og en grønn linse av gammel havbunn, en ofiolitt, blir klemt inn mellom dem. Skorpen blir dobbelt så tykk: Fjellkjeden blir høy, og roten stikker ned til 70–80 km. Til slutt eroderes toppen, landet hever seg, og gneis fra dypet kommer fram i dagen, slik som i Kaledonidene i Norge.",
    caption: "",
  },
  faser: ["Havet lukkes", "Kontinentene møtes", "Skyvedekker", "Fjellrot", "Erosjon og isostasi"],
  status: [
    "1. Havbunnen mellom to kontinenter synker under det ene kontinentet. Det gir en dyphavsgrop og en vulkanbue, og havet blir smalere.",
    "2. Når havet er borte, møtes kontinentene. Kontinentalskorpen er for lett til å synke ned i mantelen, så platene kiler seg fast.",
    "3. Skorpen presses sammen. Bergartene foldes, og store bergflak skyves over hverandre som skyvedekker. Biter av gammel havbunn kan bli klemt inn som ofiolitter.",
    "4. Skorpen blir om lag dobbelt så tykk. Fjellkjeden vokser oppover, men den får også en rot av lett skorpe som når 70–80 km ned (isostasi).",
    "5. Over millioner av år eroderes fjellene. Når vekt fjernes, hever landet seg, og bergarter som var dypt nede, som gneis, kommer fram i dagen.",
  ],
  bilder: [
    { lukk: 0, fortyk: 0, ero: 0, bue: 0 },
    { lukk: 0.15, fortyk: 0, ero: 0, bue: 1 },
    { lukk: 1, fortyk: 0.12, ero: 0, bue: 0 },
    { lukk: 1, fortyk: 0.6, ero: 0, bue: 0 },
    { lukk: 1, fortyk: 1, ero: 0, bue: 0 },
    { lukk: 1, fortyk: 1, ero: 1, bue: 0 },
  ],
  etiketter,
  keys: [
    { text: "kontinentalskorpe", color: PT.kontinent, kind: "fill" },
    { text: "nedre skorpe og gneis", color: "#c98aa6", kind: "fill" },
    { text: "havbunn som synker", color: PT.kald, kind: "fill" },
    { text: "ofiolitt", color: "#3f8f5a", kind: "fill" },
  ],
  notes: ["Dybde: 2 piksler per km, høyder overdrevet"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const gap = (1 - s.lukk) * 260;
    const XS = Array.from({ length: 97 }, (_, i) => i * 10);
    const rOrig = (x: number) => 80 * s.fortyk * gauss(x);
    const rot = (x: number) => rOrig(x) * (1 - 0.7 * s.ero);
    const topp = (x: number) => TOPP - 0.9 * rot(x);
    const bunn = (x: number) => TOPP + SKORPE + rot(x);
    const grense = (x: number) => topp(x) + 30 + 0.4 * rOrig(x) - 0.75 * rOrig(x) * s.ero;
    const litB = (x: number) => TOPP + LIT + 0.5 * rot(x);
    // venstre kontinent (A) er forskjøvet mot venstre så lenge havet er åpent
    const xa = XS.filter((x) => x <= CX - gap);
    const xb = XS.filter((x) => x >= CX);
    const kant = (xs: number[], f: (x: number) => number, sh = 0): P[] => xs.map((x) => [x, f(x + sh)]);
    const slab = (t: number): P => [CX + 300 * t, SJO + 18 + 40 * t + 300 * t * t];
    const TS = Array.from({ length: 21 }, (_, i) => i / 20);
    const slabTopp = TS.map(slab);
    const slabBunn = TS.map((t) => [slab(t)[0] - 40, slab(t)[1] + 34] as P);
    const havbunn: P[] = [[CX - gap, SJO + 18], [CX, SJO + 18]];
    const ia = xa.length ? [xa, xb] : [xb];
    const deler = s.lukk >= 0.999 ? [XS] : ia;
    const sutur = `M${CX} ${r1(topp(CX) + 4)} Q ${CX - 10} ${r1(TOPP + 60)} ${CX - 30} ${r1(bunn(CX - 30))}`;
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-gneis`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c98aa6" />
            <stop offset="100%" stopColor="#8f5a72" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={SJO} fill={`url(#${ID}-him)`} data-nocheck="" />
        {[20, 40, 60, 80].map((d) => (
          <path key={d} d={`M62 ${km(d)} L960 ${km(d)}`} stroke="#fde2d4" strokeOpacity={0.2} strokeDasharray="4 6" />
        ))}
        {/* hav og synkende havbunn */}
        <g opacity={op(1 - s.lukk * 0.4)}>
          <path d={baand(slabTopp, slabBunn)} fill={PT.eklogitt} stroke="#1e3a5f" strokeWidth={1.2} />
          <Pil pts={[[CX + 100, km(40)], [CX + 190, km(80)]]} farge={PT.kald} w={5} />
        </g>
        <g opacity={op(1 - s.lukk)}>
          <rect x={CX - gap} y={SJO} width={gap} height={30} fill={`url(#${ID}-hav)`} />
          <path d={baand(havbunn, havbunn.map(([x, y]) => [x, y + 40] as P))} fill="#4b6a8f" stroke="#1e3a5f" strokeWidth={1} />
          <path d={baand(havbunn, havbunn.map(([x, y]) => [x, y + 8] as P))} fill={PT.havbunn} />
        </g>
        {/* kontinentene */}
        {deler.map((xs, i) => {
          const sh = s.lukk < 0.999 && i === 0 && xs !== xb ? gap : 0;
          const t = kant(xs, topp, sh);
          const g = xs.map((x) => [x, Math.max(topp(x + sh), grense(x + sh))] as P);
          const b = kant(xs, bunn, sh);
          const l = xs.map((x) => [x, x >= CX && s.lukk < 0.999 ? Math.max(bunn(x), Math.min(litB(x), slab((x - CX) / 300)[1])) : litB(x + sh)] as P);
          return (
            <g key={i}>
              <path d={baand(b, l)} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1} />
              <path d={baand(g, b)} fill={`url(#${ID}-gneis)`} />
              <path d={baand(t, g)} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.2} />
              <path d={baand(t, t.map(([x, y]) => [x, y] as P))} fill="none" stroke="#3b2a16" strokeWidth={1.4} />
            </g>
          );
        })}
        {/* skyvedekker, folder og ofiolitt */}
        <g opacity={op(Math.min(1, s.fortyk * 3))}>
          {[-90, -40, 20].map((dx, i) => (
            <path key={i} d={`M${CX + dx - 120} ${r1(bunn(CX + dx - 120) - 10)} Q ${CX + dx - 30} ${r1(topp(CX + dx) + 50)} ${CX + dx + 60} ${r1(topp(CX + dx + 60) + 4)}`} stroke="#3b2a16" strokeWidth={2} fill="none" />
          ))}
          {[0, 1, 2].map((i) => {
            const x0 = CX + 60 + i * 24;
            const y0 = topp(x0) + 16 + i * 8;
            return <path key={`f${i}`} d={`M${x0 - 40} ${r1(y0)} q 10 -14 20 0 t 20 0 t 20 0 t 20 0`} stroke="#5b4326" strokeWidth={1.6} fill="none" opacity={op(1 - s.ero)} />;
          })}
          <path d={sutur} stroke="#1f2937" strokeWidth={2} strokeDasharray="6 4" fill="none" />
          <ellipse cx={CX - 4} cy={r1(TOPP + 26)} rx={24} ry={7} fill="#3f8f5a" stroke="#14532d" strokeWidth={1.2} transform={`rotate(-58 ${CX - 4} ${TOPP + 26})`} />
        </g>
        {/* vulkanbue før kollisjonen */}
        <g opacity={op(s.bue * (1 - s.lukk))}>
          <Vulkan x={CX + 130} y={TOPP + 2} h={40} w={90} aktiv={1} farge="#6f5b50" />
        </g>
        {/* bevegelse */}
        <g opacity={op(1 - s.ero)}>
          <Pil pts={[[CX - gap - 220, TOPP - 22], [CX - gap - 110, TOPP - 22]]} farge={PT.bevegelse} w={5} />
          <Pil pts={[[940, TOPP - 22], [880, TOPP - 22]]} farge={PT.bevegelse} w={4} opacity={op(s.lukk)} />
        </g>
        <g opacity={op(s.ero)}>
          <Pil pts={[[CX + 120, km(70)], [CX + 120, km(44)]]} farge={PT.bevegelse} w={5} />
          <Pil pts={[[CX - 120, km(70)], [CX - 120, km(44)]]} farge={PT.bevegelse} w={5} />
          {[-60, -20, 20, 60].map((dx) => (
            <path key={dx} d={`M${CX + dx} ${r1(topp(CX + dx) - 30)} l 0 14`} stroke={PT.vann} strokeWidth={2} strokeDasharray="3 3" />
          ))}
        </g>
      </>
    );
  },
};

export const PtKollisjonFigur = lagFigur(def);
