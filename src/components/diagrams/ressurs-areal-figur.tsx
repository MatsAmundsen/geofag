/**
 * Figur 6.8 (geografi kap. 6, «Jordvern og nedbygging»): mange ønsker for det samme arealet.
 *
 * Et konstruert kart over en kommune: tettsted, dyrket mark, skog, elv og fjell med reinbeite og trekklei. Tettstedet
 * vokser ut over dyrket mark, en ny vei og et næringsområde tar mer jord, og vindkraft og hytter kommer inn i
 * beiteområdet i fjellet. Til slutt viser figuren hvordan kommuneplanens arealdel kan styre veksten: fortetting i
 * tettstedet, landbruks-, natur- og friluftsområder (LNFR) og en hensynssone for reindrift
 * (Kommunal- og distriktsdepartementet, 2026; Landbruksdirektoratet, 2026). Kvalitativt, ingen mengder.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { Maalere, Pil } from "./klima-modell-kit";
import { K, glatt, op, type P } from "./klima-modell-geo";
import { HusOppe, Vindturbin } from "./ressurs-kit";

const ELV: P[] = [[640, 0], [652, 120], [690, 220], [684, 300], [730, 400], [800, 500]];
const elvX = (y: number) => {
  for (let i = 1; i < ELV.length; i++) if (y <= ELV[i][1]) {
    const [x0, y0] = ELV[i - 1];
    const [x1, y1] = ELV[i];
    return x0 + (x1 - x0) * ((y - y0) / (y1 - y0));
  }
  return ELV[ELV.length - 1][0];
};
const BY: P = [480, 382];
const BYRUTE = { x0: 400, x1: 560, y0: 332, y1: 432 };

type Rute = { x: number; y: number; w: number; h: number; fase: 0 | 1 | 2 };
const RUTER: Rute[] = [];
for (let y = 262; y < 470; y += 52) {
  for (let x = 40; x < 920; x += 70) {
    const cx = x + 31;
    const cy = y + 22;
    if (cx > BYRUTE.x0 - 10 && cx < BYRUTE.x1 + 10 && cy > BYRUTE.y0 - 10 && cy < BYRUTE.y1 + 10) continue;
    if (Math.abs(cx - elvX(cy)) < 52) continue;
    const d = Math.hypot(cx - BY[0], (cy - BY[1]) * 1.4);
    const fase: 0 | 1 | 2 = d < 150 ? 1 : cx > 160 && cx < 340 && cy > 370 ? 2 : 0;
    RUTER.push({ x, y, w: 62, h: 44, fase });
  }
}
const BYHUS: P[] = [];
for (let y = BYRUTE.y0 + 12; y < BYRUTE.y1; y += 18) for (let x = BYRUTE.x0 + 12; x < BYRUTE.x1; x += 20) BYHUS.push([x, y]);

type S = { by: number; ind: number; vind: number; hytte: number; plan: number; jord: number; beite: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#1a2a1a", ...extra });
const TETT = L("tettsted", 480, 322, { color: "#fde68a", weight: 800, badge: [480, 322] });
const REIN = L("reinbeite og trekklei", 190, 28, { color: "#fcd9b6", weight: 800, at: [170, 70], badge: [190, 28] });
const GRUNN = [TETT, REIN, L("dyrket mark", 110, 486, { color: "#fef08a", size: 13, badge: [110, 486] }), L("skog", 70, 200, { color: "#bbf7d0", size: 13, badge: [70, 200] }), L("elv", 736, 250, { color: K.kald, size: 13, badge: [736, 250] })];

const etiketter: Lab[][] = [
  GRUNN,
  [...GRUNN.slice(0, 2), L("nye boligfelt på dyrket mark", 480, 486, { color: K.varm, weight: 800, at: [470, 452], badge: [480, 486] })],
  [...GRUNN.slice(0, 2), L("ny vei og næringsområde", 250, 486, { color: "#e5e7eb", weight: 800, at: [250, 440], badge: [250, 486] })],
  [...GRUNN.slice(0, 2), L("vindkraft og hytter i beiteområdet", 640, 28, { color: "#fca5a5", weight: 800, at: [580, 90], badge: [640, 28] })],
  [
    TETT, REIN,
    L("fortetting innenfor tettstedet", 480, 486, { color: "#fde68a", weight: 800, at: [480, 420], badge: [480, 486] }),
    L("LNFR: dyrket mark holdes utenfor byggeområdene", 230, 236, { color: K.gronn, weight: 800, at: [190, 290], badge: [230, 236] }),
    L("hensynssone reindrift", 820, 150, { color: "#fcd9b6", weight: 800, at: [800, 100], badge: [820, 150] }),
  ],
];

const def: Def<S> = {
  id: "ressurs-areal",
  tekst: {
    heading: "Mange ønsker for det samme arealet",
    title:
      "Konstruert kart over en kommune sett ovenfra. Nederst ligger et tettsted omgitt av gule og grønne jorder, i midten skog, og øverst fjell med reinbeite og en stiplet trekklei. En elv renner gjennom kartet. Først vokser tettstedet med nye boligfelt på jordene rundt. Så kommer en ny vei og et næringsområde på mer dyrket mark. Deretter bygges vindturbiner og hytter i beiteområdet, og trekkleien blir brutt. Til slutt viser planfarger hvordan kommunen kan styre veksten med fortetting i tettstedet, LNFR-områder rundt jordene og en hensynssone for reindrift. Ingen mengder.",
    caption: "",
  },
  faser: ["Utgangspunkt", "Tettstedet vokser", "Vei og næring", "Vindkraft og hytter", "Arealplan"],
  status: [
    "1. Kommunen har et tettsted, dyrket mark, skog og fjell. Det samme området gir mat, tømmer, beite for rein, friluftsliv og plass til å bo.",
    "2. Tettstedet vokser ut over jordene rundt. Dyrket mark som blir bygd ned, er i praksis tapt for matproduksjon.",
    "3. En ny vei og et næringsområde gir arbeidsplasser og bedre transport, men tar mer dyrket mark.",
    "4. Vindkraft og hytter i fjellet kan bryte opp beiteområder og trekkleier. Hvert inngrep kan være lite, men den samlede belastningen kan bli stor.",
    "5. Kommuneplanens arealdel kan styre veksten: fortetting innenfor tettstedet, LNFR-områder der jordene holdes utenfor byggeområdene, og en hensynssone for reindrift.",
  ],
  bilder: [
    { by: 0, ind: 0, vind: 0, hytte: 0, plan: 0, jord: 1, beite: 1 },
    { by: 0, ind: 0, vind: 0, hytte: 0, plan: 0, jord: 1, beite: 1 },
    { by: 1, ind: 0, vind: 0, hytte: 0, plan: 0, jord: 0.78, beite: 1 },
    { by: 1, ind: 1, vind: 0, hytte: 0, plan: 0, jord: 0.62, beite: 1 },
    { by: 1, ind: 1, vind: 1, hytte: 1, plan: 0, jord: 0.62, beite: 0.5 },
    { by: 1, ind: 1, vind: 1, hytte: 1, plan: 1, jord: 0.62, beite: 0.62 },
  ],
  etiketter,
  keys: [
    { text: "dyrket mark", color: "#d9c55a", kind: "fill" },
    { text: "bebyggelse og vei", color: K.varm, kind: "fill" },
    { text: "reinbeite og trekklei", color: "#fcd9b6", kind: "dash" },
    { text: "LNFR i planen", color: K.gronn, kind: "dash" },
  ],
  notes: ["Konstruert kart, ikke en bestemt kommune", "Kvalitativt: ingen arealtall"],
  viewBox: "0 0 960 500",
  under: (s) => (
    <Maalere
      rader={[
        { navn: "Dyrket mark igjen", verdi: s.jord, farge: "linear-gradient(90deg,#f97316,#d9c55a)", tekst: s.jord > 0.95 ? "urørt" : "noe er bygd ned" },
        { navn: "Sammenhengende beiteområde", verdi: s.beite, farge: "linear-gradient(90deg,#f87171,#fcd9b6)", tekst: s.beite > 0.95 ? "sammenhengende" : s.beite > 0.55 ? "sikret i planen" : "brutt opp" },
      ]}
    />
  ),
  tegn: (s, { sek }) => (
    <>
      <rect x={0} y={0} width={960} height={500} fill="#3f6b3a" data-nocheck="" />
      {/* fjell og utmark */}
      <path d="M0 0 L960 0 L960 150 Q 800 132 640 150 T 320 140 T 0 150 Z" fill="#8a9a7b" data-nocheck="" />
      {[40, 80, 115].map((y, i) => <path key={y} d={`M0 ${y + 10} Q 240 ${y - 8} 480 ${y + 6} T 960 ${y}`} stroke="#6b7a5c" strokeWidth={1.2} fill="none" opacity={0.7 - i * 0.15} data-nocheck="" />)}
      {/* skog */}
      {Array.from({ length: 70 }, (_, i) => {
        const x = 10 + ((i * 97) % 940);
        const y = 160 + ((i * 37) % 90);
        return <circle key={i} cx={x} cy={y} r={7 + (i % 3)} fill={i % 2 ? "#2f5d2c" : "#264f25"} data-nocheck="" />;
      })}
      {/* jorder */}
      {RUTER.map((r, i) => {
        const bort = r.fase === 1 ? s.by : r.fase === 2 ? s.ind : 0;
        return (
          <g key={i}>
            <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={i % 3 ? "#d9c55a" : "#9cbf5a"} stroke="#5b6b2a" strokeWidth={1} opacity={op(1 - bort)} data-nocheck="" />
            {[0.25, 0.5, 0.75].map((k) => <line key={k} x1={r.x + 3} y1={r.y + r.h * k} x2={r.x + r.w - 3} y2={r.y + r.h * k} stroke="#8a7a2a" strokeWidth={0.8} opacity={op(0.6 * (1 - bort))} data-nocheck="" />)}
            {r.fase === 1 ? (
              <g opacity={op(s.by)}>
                <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#b8a48c" data-nocheck="" />
                {[[0.2, 0.3], [0.5, 0.3], [0.8, 0.3], [0.2, 0.72], [0.5, 0.72], [0.8, 0.72]].map(([a, b], k) => <HusOppe key={k} x={r.x + r.w * a} y={r.y + r.h * b} s={9} />)}
              </g>
            ) : null}
            {r.fase === 2 ? (
              <g opacity={op(s.ind)}>
                <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="#9ca3af" data-nocheck="" />
                <rect x={r.x + 8} y={r.y + 8} width={r.w - 16} height={r.h - 16} fill="#d1d5db" stroke="#475569" data-nocheck="" />
              </g>
            ) : null}
          </g>
        );
      })}
      {/* elv */}
      <path d={glatt(ELV)} stroke="#2563eb" strokeWidth={14} fill="none" data-nocheck="" />
      <path d={glatt(ELV)} stroke="#60a5fa" strokeWidth={6} fill="none" opacity={0.6} data-nocheck="" />
      {/* tettstedet og hovedveien */}
      <path d={`M0 470 Q 240 440 ${BY[0]} ${BY[1]} T 960 330`} stroke="#e5e7eb" strokeWidth={6} fill="none" data-nocheck="" />
      <rect x={BYRUTE.x0} y={BYRUTE.y0} width={BYRUTE.x1 - BYRUTE.x0} height={BYRUTE.y1 - BYRUTE.y0} rx={8} fill="#b8a48c" data-nocheck="" />
      {BYHUS.map(([x, y], i) => <HusOppe key={i} x={x} y={y} s={11} farge={i % 4 ? "#e7c9a5" : "#cbd5e1"} />)}
      <g opacity={op(s.plan)}>
        {BYHUS.filter((_, i) => i % 3 === 0).map(([x, y], i) => <rect key={i} x={x - 7} y={y - 7} width={14} height={14} fill="#f59e0b" stroke="#78350f" data-nocheck="" />)}
      </g>
      {/* ny vei */}
      <path d={`M150 420 Q 260 380 ${BYRUTE.x0} ${BY[1] - 10}`} stroke="#f8fafc" strokeWidth={5} fill="none" opacity={op(s.ind)} data-nocheck="" />
      {/* reinbeite og trekklei */}
      <Pil pts={[[40, 96], [240, 70], [480, 92], [720, 70], [920, 88]]} farge="#fcd9b6" w={3} dash="10 7" opacity={1 - 0.5 * s.vind * (1 - s.plan)} />
      <g opacity={op(s.vind)}>
        {[[530, 110], [580, 92], [722, 108], [772, 92]].map(([x, y], i) => <Vindturbin key={i} x={x} y={y} h={46} vinkel={sek * 50 + i * 30} />)}
        <ellipse cx={650} cy={86} rx={160} ry={44} fill="none" stroke="#f87171" strokeWidth={3} strokeDasharray="8 6" opacity={op(1 - s.plan * 0.6)} />
      </g>
      <g opacity={op(s.hytte)}>
        {[[250, 122], [272, 116], [294, 124], [316, 114], [338, 122], [262, 136], [306, 138]].map(([x, y], i) => <HusOppe key={i} x={x} y={y} s={9} farge="#a16207" />)}
      </g>
      {/* arealplanen */}
      <g opacity={op(s.plan)}>
        {RUTER.filter((r) => r.fase === 0).map((r, i) => (
          <rect key={i} x={r.x - 3} y={r.y - 3} width={r.w + 6} height={r.h + 6} rx={3} fill="none" stroke={K.gronn} strokeWidth={2.5} strokeDasharray="7 5" data-nocheck="" />
        ))}
        <path d="M0 52 Q 240 30 480 50 T 960 44 L960 126 Q 720 110 480 130 T 0 132 Z" fill="#fcd9b6" fillOpacity={0.14} stroke="#fcd9b6" strokeWidth={2} strokeDasharray="6 5" />
      </g>
    </>
  ),
};

export const RessursArealFigur = lagFigur(def);
