/**
 * Figur 7.4 (Geofag 1, «Geologisk tid og datering», «Diskordans»): slik blir en vinkeldiskordans til, trinn for trinn.
 * Lag avsettes vannrett, skråstilles, heves og eroderes, og nye lag avsettes oppå. Til slutt vises tiden som mangler.
 *
 * Følger Earle (2019a) og Panchuk (u.å.): opprinnelig horisontalitet og vinkeldiskordans. De norske
 * eksemplene i siste trinn er fra kapitteltekstens kilder (Fossen, 2026; Bryhni, 2024). Konstruert snitt, ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { GT, L, blandFarge, type P } from "./gt-geo";

const X0 = 60;
const X1 = 640;
const BUNN = 470;
const HAV = 150;
const GAMLE = [GT.skifer, GT.sandstein, GT.kalkstein, GT.skifer, GT.sandstein, GT.kalkstein];
const NYE = [GT.konglomerat, GT.sandstein, GT.kalkstein];
const LAGH = 34;
const ERO = 300;
const CX = (X0 + X1) / 2;

type S = { avs: number; tilt: number; ero: number; nye: number; tid: number };

/** Roterer et punkt rundt midten av snittet. */
function rot(p: P, grader: number): P {
  const a = (grader * Math.PI) / 180;
  const c: P = [CX, BUNN];
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
}

/** Tidssøylen til høyre. */
const TX = 760;
const TW = 60;

const etiketter: Lab[][] = [
  [
    L("lagene avsettes vannrett i havet", CX, 120, { color: GT.vann, size: 14, at: [CX, HAV + 8], badge: [CX, 120] }),
    L("eldst nederst", 210, 506, { color: GT.tekst, size: 13, at: [200, BUNN - 14], badge: [150, 506] }),
  ],
  [
    L("fjellkjede: lagene presses og skråstilles", CX, 70, { color: GT.tekst, size: 14, badge: [CX, 70] }),
    L("sammenpressing", 120, 120, { color: GT.bevegelse, size: 13, at: [80, 300], badge: [100, 120] }),
  ],
  [
    L("erosjon slipte toppen flat", CX, 230, { color: GT.gul, size: 14, at: [CX, ERO], badge: [CX, 230] }),
    L("lag som er borte", 520, 150, { color: GT.dempet, size: 13, at: [540, 250], badge: [560, 150] }),
  ],
  [
    L("nye lag avsettes vannrett oppå", CX, 120, { color: GT.vann, size: 14, at: [CX, ERO - 3 * LAGH + 10], badge: [CX, 120] }),
    L("vinkeldiskordans", 520, 506, { color: GT.gul, size: 15, at: [560, ERO], badge: [520, 506] }),
  ],
  [
    L("tid som mangler", TX + TW + 10, 255, { color: GT.gul, size: 14, anchor: "start", at: [TX + TW, 284], badge: [TX + TW + 30, 284] }),
    L("Norge: kritt over skråstilte lag fra jura på sokkelen", CX, 70, { color: GT.tekst, size: 13, badge: [CX, 70] }),
  ],
];

const def: Def<S> = {
  id: "gt-diskordans",
  tekst: {
    heading: "Slik blir en vinkeldiskordans til",
    title:
      "Et snitt gjennom berggrunnen i fem trinn. Først avsettes seks vannrette lag i et hav. Så presses lagene sammen i en fjellkjede og blir skråstilt. Deretter heves området, og erosjon sliper toppen flat, slik at de øverste delene av de skrå lagene forsvinner. Så synker området, og tre nye vannrette lag avsettes oppå den skrå flaten. Grenseflaten mellom de skrå og de vannrette lagene er en vinkeldiskordans. En tidssøyle til høyre viser at grenseflaten tilsvarer en lang tid uten lag.",
    caption: "",
  },
  faser: ["Avsetning", "Skråstilling", "Erosjon", "Nye lag", "Tiden som mangler"],
  status: [
    "1. Sedimenter avsettes nesten vannrett, lag på lag. Det nederste laget er eldst.",
    "2. Når en fjellkjede dannes, presses lagene sammen og blir skråstilt eller foldet.",
    "3. Området heves og eroderes i millioner av år. Toppen av de skrå lagene slipes bort, og den tiden blir ikke liggende igjen som lag.",
    "4. Området synker, og nye lag avsettes vannrett oppå de skrå lagene. Grensen mellom dem kalles en vinkeldiskordans.",
    "5. Diskordansen er et hull i tidsserien. Skråstillingen, hevingen og erosjonen skjedde alle i denne tiden.",
  ],
  bilder: [
    { avs: 0.3, tilt: 0, ero: 0, nye: 0, tid: 0 },
    { avs: 1, tilt: 0, ero: 0, nye: 0, tid: 0 },
    { avs: 1, tilt: 1, ero: 0, nye: 0, tid: 0 },
    { avs: 1, tilt: 1, ero: 1, nye: 0, tid: 0 },
    { avs: 1, tilt: 1, ero: 1, nye: 1, tid: 0 },
    { avs: 1, tilt: 1, ero: 1, nye: 1, tid: 1 },
  ],
  etiketter,
  keys: [
    { text: "skifer", color: GT.skifer, kind: "fill" },
    { text: "sandstein", color: GT.sandstein, kind: "fill" },
    { text: "kalkstein", color: GT.kalkstein, kind: "fill" },
    { text: "konglomerat", color: GT.konglomerat, kind: "fill" },
    { text: "diskordans", color: GT.gul, kind: "line" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const vinkel = -22 * s.tilt;
    const antall = Math.min(GAMLE.length, Math.ceil(s.avs * GAMLE.length + 0.001));
    const klippY = BUNN - (BUNN - ERO) * 1 - (1 - s.ero) * 200;
    const hav = s.tilt < 0.5 || s.nye > 0.05;
    const gamleLag = (
      <>
        {Array.from({ length: GAMLE.length + 5 }, (_, j) => {
          const i = j - 5;
          if (i >= antall) return null;
          const farge = GAMLE[(i + 6) % 6];
          const y0 = BUNN - i * LAGH * 1.6;
          const y1 = y0 - LAGH * 1.6;
          const hjorner: P[] = [
            [X0 - 300, y0],
            [X1 + 300, y0],
            [X1 + 300, y1],
            [X0 - 300, y1],
          ].map((p) => rot(p as P, vinkel));
          const siste = i === antall - 1 ? op((s.avs * GAMLE.length) % 1 || 1) : 1;
          return <path key={j} d={`M${hjorner.map((p) => `${r1(p[0])} ${r1(p[1])}`).join(" L")} Z`} fill={farge} stroke="#0b1620" strokeWidth={1.4} opacity={siste} />;
        })}
      </>
    );
    return (
      <>
        <defs>
          <clipPath id="gtd-klipp">
            <rect x={X0} y={r1(klippY)} width={X1 - X0} height={r1(BUNN - klippY)} />
          </clipPath>
          <clipPath id="gtd-borte">
            <rect x={X0} y={40} width={X1 - X0} height={ERO - 40} />
          </clipPath>
          <clipPath id="gtd-snitt">
            <rect x={X0} y={40} width={X1 - X0} height={BUNN - 40} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={960} height={540} fill={GT.bakgrunn} data-nocheck="" />
        <rect x={X0} y={HAV} width={X1 - X0} height={BUNN - HAV} fill="#1f4f74" opacity={op(hav ? 0.7 : 0.15)} />
        {/* de gamle lagene: roteres om midten og klippes av erosjonen */}
        <g clipPath="url(#gtd-snitt)">
          <g clipPath="url(#gtd-klipp)">
            {gamleLag}
          </g>
        </g>
        {/* lagene som er erodert bort, som skygger */}
        <g clipPath="url(#gtd-snitt)" opacity={op(0.28 * s.ero * (1 - s.nye))}>
          <g clipPath="url(#gtd-borte)">{gamleLag}</g>
        </g>
        {/* erosjonsflaten */}
        <path d={`M${X0} ${ERO} L${X1} ${ERO}`} stroke={GT.gul} strokeWidth={4} opacity={op(s.ero)} />
        {/* de nye lagene */}
        {NYE.map((farge, i) => {
          const a = op(s.nye * 3 - i);
          return <rect key={i} x={X0} y={ERO - (i + 1) * LAGH} width={X1 - X0} height={LAGH} fill={farge} stroke="#0b1620" strokeWidth={1.4} opacity={a} />;
        })}
        <path d={`M${X0} ${ERO} L${X1} ${ERO}`} stroke={GT.gul} strokeWidth={4} opacity={op(s.nye)} />
        {/* sammenpressing */}
        <g opacity={op(s.tilt * (1 - s.ero))}>
          <Pil pts={[[X0 - 40, 300], [X0 + 30, 300]]} farge={GT.bevegelse} w={5} />
          <Pil pts={[[X1 + 40, 300], [X1 - 30, 300]]} farge={GT.bevegelse} w={5} />
        </g>
        <rect x={X0} y={40} width={X1 - X0} height={BUNN - 40} fill="none" stroke={GT.skala} strokeWidth={2} />
        {/* tidssøylen */}
        <g opacity={op(s.tid)}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={`g${i}`} x={TX} y={460 - i * 22} width={TW} height={22} fill={GAMLE[i]} stroke="#0b1620" />
          ))}
          <rect x={TX} y={218} width={TW} height={132} fill={blandFarge(GT.gul, "#16222e", 0.55)} stroke={GT.gul} strokeWidth={2.5} strokeDasharray="6 4" />
          {[0, 1, 2].map((i) => (
            <rect key={`n${i}`} x={TX} y={196 - i * 22} width={TW} height={22} fill={NYE[i]} stroke="#0b1620" />
          ))}
          <text x={TX + TW / 2} y={95} textAnchor="middle" fontSize={16} fontWeight={800} fill={GT.skala}>
            yngst
          </text>
          <text x={TX + TW / 2} y={505} textAnchor="middle" fontSize={16} fontWeight={800} fill={GT.skala}>
            eldst
          </text>
        </g>
      </>
    );
  },
};

export const GtDiskordansFigur = lagFigur(def);
