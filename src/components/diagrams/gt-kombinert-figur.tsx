/**
 * Figur 7.7 (Geofag 1, «Geologisk tid og datering», «Relativ og absolutt datering sammen»): to daterte lavalag og en
 * datert gang avgrenser alderen på sedimentære lag som ikke kan dateres direkte.
 *
 * Arbeidsmåten følger kapitteltekstens kilder (Mangerud og Spjeldnæs, 2025; Earle, 2019b). Aldrene 300, 290 og
 * 280 millioner år er et konstruert regneeksempel, ikke målinger fra et bestemt sted.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { GT, L, poly } from "./gt-geo";

const X0 = 60;
const X1 = 560;
/** Lagene nedenfra: y0 er underkant, y1 overkant. */
const LAG = [
  { id: "s1", y0: 470, y1: 410, farge: GT.skifer, navn: "skifer" },
  { id: "lav1", y0: 410, y1: 382, farge: GT.lava, navn: "lava 1" },
  { id: "s2", y0: 382, y1: 300, farge: GT.sandstein, navn: "sandstein" },
  { id: "lav2", y0: 300, y1: 272, farge: GT.lava, navn: "lava 2" },
  { id: "s3", y0: 272, y1: 190, farge: GT.kalkstein, navn: "kalkstein" },
] as const;
const GANG = poly([
  [418, 470],
  [452, 470],
  [432, 190],
  [400, 190],
]);

/** Tidslinja til høyre: 310 (nede) til 270 millioner år (oppe). */
const TX = 760;
const ty = (ma: number) => 470 - ((310 - ma) / 40) * 340;

type S = { rel: number; lava: number; mellom: number; gang: number; linje: number };

const etiketter: Lab[][] = [
  [
    L("rekkefølgen er kjent, men ikke alderen i år", 310, 160, { color: GT.tekst, size: 14, badge: [310, 160] }),
    L("sandstein: hvor gammel?", 250, 345, { color: GT.tekst, size: 14, at: [250, 341], badge: [40, 341] }),
  ],
  [
    L("lava 1: 300 millioner år", 180, 506, { color: GT.varmLys, size: 14, at: [180, 396], badge: [180, 506] }),
    L("lava 2: 290 millioner år", 640, 286, { color: GT.varmLys, size: 14, anchor: "start", at: [X1, 286], badge: [640, 286] }),
  ],
  [L("sandsteinen: mellom 300 og 290 millioner år", 640, 341, { color: GT.gul, size: 14, anchor: "start", at: [X1, 341], badge: [640, 341] })],
  [
    L("gang: 280 millioner år", 440, 160, { color: GT.varmLys, size: 14, at: [420, 210], badge: [440, 160] }),
    L("kalkstein: mellom 290 og 280 millioner år", 640, 231, { color: GT.gul, size: 14, anchor: "start", at: [X1, 231], badge: [640, 231] }),
  ],
  [L("tidslinje i millioner år", TX, 90, { color: GT.skala, size: 13, badge: [TX, 90] })],
];

const def: Def<S> = {
  id: "gt-kombinert",
  tekst: {
    heading: "Relativ og absolutt datering sammen",
    title:
      "Et snitt med fem lag nedenfra: skifer, et rødt lavalag, sandstein, et nytt rødt lavalag og kalkstein. En rød gang skjærer gjennom alle lagene. I eksemplet er nedre lava datert til 300 millioner år, øvre lava til 290 millioner år og gangen til 280 millioner år. Sandsteinen ligger mellom de to lavalagene og må være mellom 300 og 290 millioner år gammel. Kalksteinen ligger over øvre lava, men gangen skjærer gjennom den, så den er mellom 290 og 280 millioner år. En tidslinje til høyre viser de to tidsrommene som gule felt.",
    caption: "",
  },
  faser: ["Relativ rekkefølge", "Daterte lavalag", "Laget imellom", "Datert gang", "Tidslinje"],
  status: [
    "1. Med relativ datering vet vi rekkefølgen: skifer nederst, så lava, sandstein, lava og kalkstein. Sandstein og kalkstein kan ikke dateres direkte.",
    "2. Lavalagene inneholder mineraler som kan dateres radiometrisk. I eksemplet er nedre lava 300 og øvre lava 290 millioner år.",
    "3. Sandsteinen ligger mellom lavalagene. Den er yngre enn lava 1 og eldre enn lava 2, altså mellom 300 og 290 millioner år.",
    "4. Gangen skjærer gjennom kalksteinen og er datert til 280 millioner år. Kalksteinen er derfor mellom 290 og 280 millioner år.",
    "5. På tidslinja ser vi hvordan noen få daterte bergarter gir aldersgrenser for alle lagene.",
  ],
  bilder: [
    { rel: 0.4, lava: 0, mellom: 0, gang: 0, linje: 0 },
    { rel: 1, lava: 0, mellom: 0, gang: 0, linje: 0 },
    { rel: 1, lava: 1, mellom: 0, gang: 0, linje: 0 },
    { rel: 1, lava: 1, mellom: 1, gang: 0, linje: 0 },
    { rel: 1, lava: 1, mellom: 1, gang: 1, linje: 0 },
    { rel: 1, lava: 1, mellom: 1, gang: 1, linje: 1 },
  ],
  etiketter,
  keys: [
    { text: "lava og gang (magma)", color: GT.varm, kind: "fill" },
    { text: "aldersintervall", color: GT.gul, kind: "fill" },
  ],
  notes: ["Aldrene er et konstruert regneeksempel"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const glod = 0.6 + 0.4 * Math.sin(sek * 2.5);
    const intervall = (a: number, b: number, o: number) => (
      <rect x={TX - 18} y={r1(ty(b))} width={36} height={r1(ty(a) - ty(b))} fill={GT.gul} opacity={op(0.75 * o)} stroke="#a16207" strokeWidth={1.5} />
    );
    return (
      <>
        <rect x={0} y={0} width={960} height={540} fill={GT.bakgrunn} data-nocheck="" />
        <g opacity={op(s.rel)}>
          {LAG.map((l) => (
            <rect key={l.id} x={X0} y={l.y1} width={X1 - X0} height={l.y0 - l.y1} fill={l.farge} stroke="#0b1620" strokeWidth={1.5} />
          ))}
          <rect x={X0} y={190} width={X1 - X0} height={280} fill="none" stroke={GT.skala} strokeWidth={2} />
        </g>
        {/* daterte lavalag lyser */}
        <g opacity={op(s.lava)}>
          {[LAG[1], LAG[3]].map((l) => (
            <rect key={l.id} x={X0} y={l.y1} width={X1 - X0} height={l.y0 - l.y1} fill={GT.varm} opacity={op(glod * (1 - 0.5 * s.mellom))} />
          ))}
        </g>
        <g opacity={op(s.mellom)}>
          <rect x={X0} y={300} width={X1 - X0} height={82} fill="none" stroke={GT.gul} strokeWidth={4} />
        </g>
        <g opacity={op(s.gang)}>
          <path d={GANG} fill={GT.varm} stroke="#7f1d1d" strokeWidth={2} />
          <rect x={X0} y={190} width={X1 - X0} height={82} fill="none" stroke={GT.gul} strokeWidth={4} />
        </g>
        {/* tidslinja */}
        <g opacity={op(Math.max(s.linje, 0))}>
          <line x1={TX} x2={TX} y1={ty(310)} y2={ty(270) - 10} stroke={GT.skala} strokeWidth={3} />
          {[310, 300, 290, 280, 270].map((ma) => (
            <g key={ma}>
              <line x1={TX - 10} x2={TX + 10} y1={r1(ty(ma))} y2={r1(ty(ma))} stroke={GT.skala} strokeWidth={2} />
              <text x={TX + 30} y={r1(ty(ma) + 7)} fontSize={20} fontWeight={800} fill={GT.tekst}>
                {ma}
              </text>
            </g>
          ))}
          {intervall(300, 290, 1)}
          {intervall(290, 280, 1)}
          {[300, 290, 280].map((ma) => (
            <circle key={ma} cx={TX} cy={r1(ty(ma))} r={8} fill={GT.varm} stroke="#7f1d1d" strokeWidth={2} />
          ))}
          <text x={TX - 34} y={r1((ty(300) + ty(290)) / 2 + 6)} textAnchor="end" fontSize={16} fontWeight={700} fill={GT.sandstein}>
            sandstein
          </text>
          <text x={TX - 34} y={r1((ty(290) + ty(280)) / 2 + 6)} textAnchor="end" fontSize={16} fontWeight={700} fill={GT.kalkstein}>
            kalkstein
          </text>
        </g>
      </>
    );
  },
};

export const GtKombinertFigur = lagFigur(def);
