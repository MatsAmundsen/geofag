/**
 * Figur 9.10 (Geofag 1, «Landformer», «Elver som blir forbygd»): en buktende elv rettes ut og forbygges,
 * vannet renner fortere, og erosjonen kan øke lenger ned i vassdraget. NVE anbefaler å beholde mest mulig av
 * elvas naturlige form når elva sikres mot erosjon.
 *
 * Følger teksten: En rett elv renner fortere enn en buktende elv og kan derfor erodere mer lenger ned.
 * Masseuttak og utretting kan sette i gang ny erosjon (NVE, u.å.-a, u.å.-b). Elva er konstruert og sett
 * ovenfra, ikke et bestemt vassdrag.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { BG, L, type P } from "./bg-geo";

type S = { rett: number; fart: number; ero: number; sikr: number };

const MIDT = 250;
const AMP = 82;
const FRA = 150;
const TIL = 610;

/** 1 på strekningen som rettes ut, med myke overganger. */
const maske = (x: number) => {
  const a = Math.min(1, Math.max(0, (x - FRA + 50) / 80));
  const b = Math.min(1, Math.max(0, (TIL + 50 - x) / 80));
  return Math.min(a, b);
};
const yElv = (x: number, rett: number) =>
  MIDT + (1 - rett * maske(x)) * AMP * Math.sin((x - 40) / 74);
const linje = (rett: number, dy = 0): P[] =>
  Array.from({ length: 97 }, (_, i) => [i * 10, r1(yElv(i * 10, rett) + dy)]);
const d = (pts: P[]) => "M" + pts.map((p) => p.join(" ")).join(" L");

const etiketter: Lab[][] = [
  [
    L("buktende elv med svinger", 300, 60, {
      color: BG.vann,
      at: [300, yElv(300, 0)],
      badge: [300, 60],
    }),
    L("dyrka mark og hus på elvesletta", 760, 470, {
      color: "#bef264",
      at: [520, 420],
      badge: [760, 470],
    }),
  ],
  [
    L("elva rettes ut og kanaliseres", 380, 120, {
      color: BG.vann,
      at: [380, MIDT - 14],
      badge: [380, 120],
    }),
    L("voller og steinfyllinger langs breddene", 380, 400, {
      color: "#cbd5e1",
      at: [380, MIDT + 22],
      badge: [380, 400],
    }),
  ],
  [
    L("kortere løp og større fall: vannet renner fortere", 380, 120, {
      color: BG.gul,
      size: 13,
      at: [380, MIDT],
      badge: [380, 120],
    }),
  ],
  [
    L("mer erosjon lenger ned i vassdraget", 800, 90, {
      color: "#fca5a5",
      at: [853, yElv(853, 0) - 26],
      badge: [800, 90],
    }),
  ],
  [
    L("elva beholder svingene", 300, 60, {
      color: BG.vann,
      at: [300, yElv(300, 0)],
      badge: [300, 60],
    }),
    L("stein bare i yttersvingene", 560, 470, {
      color: "#cbd5e1",
      at: [389, yElv(389, 0) - 20],
      badge: [560, 470],
    }),
  ],
];

const def: Def<S> = {
  id: "lf-elveforbygning",
  tekst: {
    heading: "Når en elv rettes ut",
    title:
      "En elv sett ovenfra, med dyrka mark og hus på elvesletta. Først har elva mange svinger. Så rettes en del av elva ut, og det bygges voller og steinfyllinger langs breddene. Vannet renner fortere i den rette kanalen, og lenger ned graver elva mer i breddene. Til slutt vises alternativet: Elva beholder svingene og sikres bare med stein i yttersvingene.",
    caption: "",
  },
  faser: ["Naturlig elv", "Utretting", "Raskere vann", "Erosjon lenger ned", "Naturlig form"],
  status: [
    "1. En naturlig elv på en elveslette har mange svinger. Svingene gjør løpet langt, så fallet per meter blir lite.",
    "2. For å verne hus og dyrka mark mot flom og erosjon blir elva rettet ut og kanalisert, og det bygges voller og steinfyllinger langs breddene. Det kaller vi elveforbygning.",
    "3. Den rette kanalen er kortere enn det buktende løpet, men høydeforskjellen er den samme. Fallet blir større, og vannet renner fortere.",
    "4. Raskere vann kan rive løs og frakte mer materiale. Lenger ned i vassdraget, der elva ikke er sikret, kan erosjonen derfor øke.",
    "5. NVE anbefaler at mest mulig av elvas naturlige form beholdes når en elv sikres mot erosjon. Her er svingene beholdt, og det er lagt stein bare i yttersvingene, der erosjonen er størst.",
  ],
  bilder: [
    { rett: 0, fart: 0.3, ero: 0, sikr: 0 },
    { rett: 0, fart: 0.3, ero: 0, sikr: 0 },
    { rett: 1, fart: 0.3, ero: 0, sikr: 0 },
    { rett: 1, fart: 1, ero: 0, sikr: 0 },
    { rett: 1, fart: 1, ero: 1, sikr: 0 },
    { rett: 0, fart: 0.3, ero: 0, sikr: 1 },
  ],
  etiketter,
  keys: [
    { text: "elv", color: BG.vann, kind: "fill" },
    { text: "voll og steinfylling", color: "#94a3b8", kind: "fill" },
    { text: "dyrka mark", color: "#5f7d3a", kind: "fill" },
  ],
  notes: ["Konstruert elv sett ovenfra, ikke et bestemt vassdrag"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const rett = s.rett;
    const midt = linje(rett);
    const fase = (k.sek * (0.08 + 0.22 * s.fart)) % 1;
    const sikret = rett > 0.05;
    const steinX = [156, 389, 621];
    return (
      <>
        <rect x={0} y={0} width={960} height={540} fill="#3f5a2e" />
        {Array.from({ length: 6 }, (_, i) => (
          <rect
            key={i}
            x={40 + i * 150}
            y={i % 2 ? 400 : 410}
            width={120}
            height={100}
            fill="#5f7d3a"
            stroke="#2f4420"
            strokeWidth={1.5}
            data-nocheck=""
          />
        ))}
        {[
          [520, 440],
          [560, 452],
          [180, 430],
        ].map(([x, y]) => (
          <g key={x}>
            <rect x={x - 9} y={y - 7} width={18} height={14} fill="#e5e7eb" />
            <path
              d={
                "M" +
                (x - 11) +
                " " +
                (y - 7) +
                " L" +
                x +
                " " +
                (y - 16) +
                " L" +
                (x + 11) +
                " " +
                (y - 7) +
                " Z"
              }
              fill="#b45309"
            />
          </g>
        ))}
        <path
          d={d(midt)}
          stroke="#c8b98a"
          strokeWidth={40}
          fill="none"
          strokeLinejoin="round"
          opacity={0.5}
        />
        <path d={d(midt)} stroke={BG.vann} strokeWidth={22} fill="none" strokeLinejoin="round" />
        <g opacity={op(sikret ? Math.min(1, rett) : 0)}>
          {[-17, 17].map((dy) => (
            <path
              key={dy}
              d={d(linje(rett, dy).filter(([x]) => x >= FRA - 20 && x <= TIL + 20))}
              stroke="#94a3b8"
              strokeWidth={6}
              strokeDasharray="10 4"
              fill="none"
            />
          ))}
        </g>
        <g opacity={op(s.sikr)}>
          {steinX.map((x) => {
            const opp = Math.sign(Math.sin((x - 40) / 74));
            const pts = Array.from({ length: 9 }, (_, i) => {
              const xx = x - 40 + i * 10;
              return [xx, r1(yElv(xx, 0) + opp * 17)] as P;
            });
            return (
              <path
                key={x}
                d={d(pts)}
                stroke="#94a3b8"
                strokeWidth={7}
                strokeDasharray="10 4"
                fill="none"
              />
            );
          })}
        </g>
        <g opacity={op(s.ero)}>
          {[826, 853, 880].map((x, i) => (
            <path
              key={x}
              d={"M" + (x - 10) + " " + r1(yElv(x, 0) - 14 - i) + " q10 -12 20 0"}
              stroke="#fca5a5"
              strokeWidth={3}
              fill="none"
            />
          ))}
          <path
            d={d(linje(0, -14).filter(([x]) => x >= 800 && x <= 910))}
            stroke="#7c2d12"
            strokeWidth={5}
            fill="none"
          />
        </g>
        <Strom pts={midt} farge="#e0f2fe" antall={14} fase={fase} r={3.6} />
      </>
    );
  },
};

export const LfElveforbygningFigur = lagFigur(def);
