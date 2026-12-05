/**
 * Figur 2.15 (Geofag 1, «Platetektonikk», «Wilsonsyklusen»): havbassengenes liv og død i seks stadier, fra
 * riftdal til ny fjellkjede.
 *
 * Stadiene følger kapitlet og Wilson (1966): embryonisk (Øst-Afrika), ungt (Rødehavet), modent (Atlanterhavet),
 * avtagende (Stillehavet), sluttstadium (Middelhavet) og sutur (Himalaya). En full syklus går fra kontinental
 * rifting via havbasseng, subduksjon og fjellkjededannelse tilbake til rifting (Fossen, 2025). Superkontinentet
 * Rodinia fantes for 1300–700 millioner år siden (Askheim, 2026) og Pangea for 300–200 millioner år siden
 * (Askheim, 2025). Konstruert snitt, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs, Vulkan } from "./indre-kit";
import { L, PT, baand, type P } from "./pt-geo";

const ID = "ptw";
const CX = 480;
const SJO = 236;
const TOPP = 226;
const KB = 280;
const LB = 330;
const HB = 268;
const STADIER = ["Embryonisk", "Ungt", "Modent", "Avtagende", "Sluttstadium", "Sutur"];

type S = { w: number; rift: number; rygg: number; sub: number; fjell: number; st: number };

const dag = (t: string) => L(t, CX, 96, { color: PT.dempet, size: 13, weight: 600 });

const etiketter: Lab[][] = [
  [
    L("kontinentet revner: riftdal", 250, 150, { color: PT.tekst, at: [CX, TOPP + 14], badge: [250, 150] }),
    L("varm mantel stiger", 760, 470, { color: PT.varmLys, at: [CX + 10, 420], badge: [760, 470] }),
    dag("i dag: Den østafrikanske riftdalen"),
  ],
  [
    L("smalt hav med ny havbunn", 250, 150, { color: PT.vannLys, at: [CX - 20, SJO + 14], badge: [250, 150] }),
    L("midthavsrygg", 760, 150, { color: PT.oransjeLys, at: [CX, HB - 4], badge: [760, 150] }),
    dag("i dag: Rødehavet"),
  ],
  [
    L("passiv kontinentmargin", 130, 150, { color: PT.tekst, at: [CX - 262, TOPP + 20], badge: [130, 150] }),
    L("vidt hav, rygg i midten", 760, 150, { color: PT.vannLys, at: [CX + 120, SJO + 16], badge: [760, 150] }),
    dag("i dag: Atlanterhavet"),
  ],
  [
    L("subduksjonssone tar opp havbunn", 760, 470, { color: PT.kaldLys, at: [CX + 260, 330], badge: [760, 470] }),
    L("vulkanbue", 820, 150, { color: PT.gul, at: [CX + 300, TOPP - 30], badge: [820, 150] }),
    dag("i dag: Stillehavet"),
  ],
  [
    L("havet blir smalere", 250, 150, { color: PT.vannLys, at: [CX - 20, SJO + 14], badge: [250, 150] }),
    L("kontinentene nærmer seg", 760, 150, { color: PT.bevegelse, at: [CX + 170, TOPP - 14], badge: [760, 150] }),
    dag("i dag: Middelhavet"),
  ],
  [
    L("fjellkjede der havet var: sutur", 250, 150, { color: PT.tekst, at: [CX - 20, TOPP - 50], badge: [250, 150] }),
    L("nytt superkontinent, syklusen starter igjen", 700, 470, { color: PT.dempet, size: 13, weight: 600, badge: [700, 470] }),
    L("Rodinia: 1300–700 millioner år siden", 200, 470, { color: PT.oransjeLys, size: 13, badge: [200, 470], narrowHide: true }),
    L("Pangea: 300–200 millioner år siden", 200, 496, { color: PT.oransjeLys, size: 13, badge: [200, 496], narrowHide: true }),
    dag("i dag: Himalaya, i fortiden Kaledonidene"),
  ],
];

const def: Def<S> = {
  id: "pt-wilson",
  tekst: {
    heading: "Wilsonsyklusen: et hav åpnes og lukkes",
    title:
      "Seks tverrsnitt av det samme området over flere hundre millioner år. Øverst viser en rad med seks nummererte sirkler hvilket stadium vi ser. 1: Et kontinent revner i en riftdal over varm mantel. 2: Et smalt hav med en ung midthavsrygg. 3: Et vidt hav med rygg i midten og passive kontinentmarginer. Havbunnen er rød og ung ved ryggen og blå og gammel ved kontinentene. 4: Gammel havbunn synker i en subduksjonssone, og en vulkanbue dannes. 5: Havet blir smalt, og kontinentene nærmer seg. 6: Kontinentene kolliderer og danner en fjellkjede, og et nytt superkontinent er dannet.",
    caption: "",
  },
  faser: STADIER.map((n, i) => `${i + 1}. ${n}`),
  status: [
    "1. Embryonisk stadium: Varm mantel under et superkontinent får skorpen til å bule opp og revne. Det dannes en riftdal med vulkaner.",
    "2. Ungt stadium: Riftdalen synker under havnivå, og havet strømmer inn. En ung midthavsrygg lager ny havbunn.",
    "3. Modent stadium: Havet er vidt og har en rygg i midten. Kystene er passive kontinentmarginer uten subduksjon, som Norskekysten.",
    "4. Avtagende stadium: Den gamle, kalde havbunnen ved kanten er blitt så tung at den synker i en subduksjonssone. Havet tar opp mer havbunn enn ryggen lager.",
    "5. Sluttstadium: Havet er smalt, og kontinentene nærmer seg hverandre. Ryggen kan også bli trukket ned.",
    "6. Sutur: Kontinentene kolliderer, og det dannes en fjellkjede. Et nytt superkontinent er dannet, og syklusen kan begynne på nytt.",
  ],
  bilder: [
    { w: 0, rift: 0, rygg: 0, sub: 0, fjell: 0, st: 0 },
    { w: 0, rift: 1, rygg: 0, sub: 0, fjell: 0, st: 1 },
    { w: 120, rift: 0.3, rygg: 1, sub: 0, fjell: 0, st: 2 },
    { w: 520, rift: 0, rygg: 1, sub: 0, fjell: 0, st: 3 },
    { w: 430, rift: 0, rygg: 1, sub: 1, fjell: 0, st: 4 },
    { w: 150, rift: 0, rygg: 0.4, sub: 1, fjell: 0, st: 5 },
    { w: 0, rift: 0, rygg: 0, sub: 0.3, fjell: 1, st: 6 },
  ],
  etiketter,
  keys: [
    { text: "ung, varm havbunn", color: "#e2553a", kind: "fill" },
    { text: "gammel, kald havbunn", color: "#2f5f8f", kind: "fill" },
    { text: "kontinentalskorpe", color: PT.kontinent, kind: "fill" },
    { text: "varm mantel som stiger", color: PT.varm, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.16) % 1;
    const xa = CX - s.w / 2;
    const xb = CX + s.w / 2;
    const fj = (x: number) => s.fjell * Math.exp(-((x - CX) ** 2) / (2 * 90 * 90));
    const g = (x: number) => s.rift * Math.exp(-((x - CX) ** 2) / (2 * 30 * 30));
    const topp = (x: number) => TOPP - 70 * fj(x) + 20 * g(x) - 10 * s.rift * Math.exp(-((x - CX) ** 2) / (2 * 140 * 140));
    const kb = (x: number) => KB + 80 * fj(x) - 24 * g(x);
    const XS = Array.from({ length: 97 }, (_, i) => i * 10);
    const A = XS.filter((x) => x <= xa).concat(s.w > 0 ? [xa] : []);
    const B = (s.w > 0 ? [xb] : []).concat(XS.filter((x) => x >= xb && (s.w > 0 || x > CX)));
    const hel = s.w <= 0;
    const kontinent = (xs: number[], i: number) => {
      const t: P[] = xs.map((x) => [x, topp(x)]);
      const k: P[] = xs.map((x) => [x, kb(x)]);
      const l: P[] = xs.map((x) => [x, LB + 30 * fj(x)]);
      return (
        <g key={i}>
          <path d={baand(k, l)} fill={`url(#${ID}-litm)`} stroke="#2a1d18" strokeWidth={1} />
          <path d={baand(t, k)} fill={`url(#${ID}-kont)`} stroke="#3b2a16" strokeWidth={1.3} />
        </g>
      );
    };
    const slab = (t: number): P => [xb + 10 + 220 * t, HB + 10 + 40 * t + 200 * t * t];
    const TS = Array.from({ length: 21 }, (_, i) => i / 20);
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={`${ID}-alder`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2f5f8f" />
            <stop offset="50%" stopColor="#e2553a" />
            <stop offset="100%" stopColor="#2f5f8f" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={SJO} fill={`url(#${ID}-him)`} data-nocheck="" />
        {/* stadieindikator */}
        <g aria-hidden="true">
          {STADIER.map((_, i) => {
            const x = 255 + i * 90;
            const aktiv = Math.round(s.st) === i + 1;
            return (
              <g key={i}>
                {i < 5 && <path d={`M${x + 16} 40 L${x + 74} 40`} stroke={PT.skala} strokeOpacity={0.5} strokeWidth={2} />}
                <circle cx={x} cy={40} r={aktiv ? 17 : 13} fill={aktiv ? PT.magmaLys : "#1f3347"} stroke={PT.skala} strokeWidth={2} />
                <text x={x} y={45} textAnchor="middle" fontSize={14} fontWeight={800} fill={aktiv ? "#1c1512" : PT.tekst}>{i + 1}</text>
              </g>
            );
          })}
        </g>
        {/* hav og havbunn */}
        {!hel && (
          <g>
            <rect x={xa} y={SJO} width={s.w} height={HB - SJO} fill={`url(#${ID}-hav)`} />
            <rect x={xa} y={HB} width={s.w} height={10} fill={`url(#${ID}-alder)`} />
            <rect x={xa} y={HB + 10} width={s.w} height={LB - HB - 30} fill={`url(#${ID}-litm)`} />
          </g>
        )}
        {/* synkende plate */}
        <g opacity={op(s.sub)}>
          <path d={baand(TS.map(slab), TS.map((t) => [slab(t)[0] - 24, slab(t)[1] + 30] as P))} fill="#3f5f86" stroke="#1e3a5f" strokeWidth={1.2} />
          <Pil pts={[slab(0.35), slab(0.8)]} farge={PT.kald} w={5} />
        </g>
        {hel ? kontinent(XS, 0) : [kontinent(A, 1), kontinent(B, 2)]}
        {/* rygg og mantel */}
        <g opacity={op(Math.max(s.rygg, s.rift))}>
          <Pil pts={[[CX, 530], [CX, 420]]} farge={PT.varm} w={6} />
          <Pil pts={[[CX - 80, 530], [CX - 50, 440]]} farge={PT.varm} w={4} />
          <Pil pts={[[CX + 80, 530], [CX + 50, 440]]} farge={PT.varm} w={4} />
          <Strom pts={[[CX, 540], [CX, 400]]} farge={PT.magmaLys} antall={4} fase={fase} r={4} />
        </g>
        <g opacity={op(s.rygg)}>
          <path d={`M${CX} ${HB} L${CX} ${LB - 10}`} stroke={PT.magmaLys} strokeWidth={4} />
          {s.w > 60 && (
            <>
              <Pil pts={[[CX - 14, HB - 10], [CX - Math.min(140, s.w / 2 - 10), HB - 10]]} farge={PT.bevegelse} w={4} />
              <Pil pts={[[CX + 14, HB - 10], [CX + Math.min(140, s.w / 2 - 10), HB - 10]]} farge={PT.bevegelse} w={4} />
            </>
          )}
        </g>
        <g opacity={op(s.rift)}>
          <Vulkan x={CX - 60} y={r1(topp(CX - 60) + 2)} h={28} w={64} aktiv={1} farge="#6f5b50" />
        </g>
        <g opacity={op(s.sub * (1 - s.fjell))}>
          <Vulkan x={xb + 90} y={r1(topp(xb + 90) + 2)} h={40} w={84} aktiv={1} farge="#6f5b50" />
        </g>
        <g opacity={op(s.st >= 4.5 && s.st < 5.5 ? 1 : 0)}>
          <Pil pts={[[100, TOPP - 14], [180, TOPP - 14]]} farge={PT.bevegelse} w={4} />
          <Pil pts={[[880, TOPP - 14], [800, TOPP - 14]]} farge={PT.bevegelse} w={4} />
        </g>
        <path d={`M0 ${SJO} L960 ${SJO}`} stroke="#bfe3f7" strokeOpacity={0.4} strokeWidth={1} data-nocheck="" />
      </>
    );
  },
};

export const PtWilsonFigur = lagFigur(def);
