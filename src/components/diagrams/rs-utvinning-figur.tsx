/**
 * Figur 13.5 (Geofag 1, «Geologiske ressurser», «Hvordan utvinnes malm?»): fra malm i berget til konsentrat
 * og avgang.
 *
 * Følger teksten: malmen bores og sprenges løs i dagbrudd eller under jorda, og jo dypere dagbruddet blir,
 * desto mer gråberg må fjernes (Bjørlykke, 2026). Oppredningen knuser og maler malmen trinnvis fra blokker på
 * opptil en meter til korn på noen tidels millimeter (Kleiv, 2026). Ved flotasjon fester luftbobler seg til
 * vannavstøtende malmkorn og løfter dem opp, mens resten synker (Hofstad, 2026). Det verdifulle blir et
 * konsentrat, og resten er avgang som må deponeres (Kleiv, 2026). Anlegget er skjematisk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, korn, tilfeldig, type P } from "./bg-geo";

const ID = "rsu";
type S = { brudd: number; knus: number; flot: number; ut: number };

const BERG = "#6b5b53";
const GRA = "#9ca3af";
const MALM = "#d4a72c";

const etiketter: Lab[][] = [
  [
    L("dagbrudd: mer gråberg må fjernes jo dypere det går", 170, 70, {
      color: BG.gul,
      size: 13,
      at: [120, 250],
      badge: [170, 70],
    }),
    L("malm", 160, 430, { color: MALM }),
  ],
  [
    L("opptil 1 m", 335, 338, { color: BG.tekst, size: 12 }),
    L("noen titalls mm", 432, 338, { color: BG.tekst, size: 12 }),
    L("noen tidels mm", 530, 338, { color: BG.tekst, size: 12 }),
  ],
  [
    L("luftbobler løfter malmkornene opp", 690, 110, {
      color: BG.gul,
      size: 13,
      at: [690, 236],
      badge: [690, 110],
    }),
  ],
  [
    L("konsentrat til videre foredling", 860, 200, {
      color: MALM,
      size: 13,
      at: [860, 262],
      badge: [860, 200],
    }),
    L("avgang til deponi", 860, 480, { color: GRA, size: 13, at: [860, 432], badge: [860, 480] }),
  ],
];

const def: Def<S> = {
  id: "rs-utvinning",
  tekst: {
    heading: "Fra malm til konsentrat og avgang",
    title:
      "En skjematisk framstilling av gruvedrift og oppredning fra venstre mot høyre. Først sprenges malmen løs i et dagbrudd, og gråberg må fjernes for å komme til malmen. Så knuses og males malmen i tre trinn, fra store blokker til fine korn. Deretter skilles kornene i en flotasjonstank der luftbobler løfter malmkornene opp, mens gråberget synker. Til slutt går konsentratet videre til foredling, og avgangen legges i et deponi.",
    caption: "",
  },
  faser: ["Bryte malmen", "Knuse og male", "Flotasjon", "Konsentrat og avgang"],
  status: [
    "1. Malmen bores og sprenges løs i et dagbrudd eller i en gruve under jorda. Jo dypere dagbruddet blir, desto mer gråberg må fjernes.",
    "2. Malmen knuses og males i flere trinn, til mineralkornene ligger fritt. Det krever ofte korn på noen tidels millimeter.",
    "3. I flotasjonstanken gjør kjemikalier malmkornene vannavstøtende. Luftbobler fester seg til dem og løfter dem opp, mens resten synker.",
    "4. Malmkornene blir et konsentrat som kan foredles videre. Det som blir igjen, er avgangen, som må legges i et deponi.",
  ],
  bilder: [
    { brudd: 0, knus: 0, flot: 0, ut: 0 },
    { brudd: 1, knus: 0, flot: 0, ut: 0 },
    { brudd: 1, knus: 1, flot: 0, ut: 0 },
    { brudd: 1, knus: 1, flot: 1, ut: 0 },
    { brudd: 1, knus: 1, flot: 1, ut: 1 },
  ],
  etiketter,
  keys: [
    { text: "malm og malmkorn", color: MALM, kind: "fill" },
    { text: "gråberg og avgang", color: GRA, kind: "fill" },
  ],
  notes: ["Skjematisk, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, k) => {
    const fase = (k.sek * 0.25) % 1;
    const rnd = tilfeldig(13);
    const blokker: P[] = [
      [320, 280],
      [345, 300],
      [315, 315],
    ];
    const smaa: P[] = Array.from({ length: 9 }, (_, i) => [
      410 + (i % 3) * 16,
      280 + Math.floor(i / 3) * 16,
    ]);
    const fint: P[] = Array.from({ length: 24 }, (_, i) => [
      508 + (i % 6) * 8,
      280 + Math.floor(i / 6) * 9,
    ]);
    const bobler = Array.from({ length: 8 }, (_, i) => {
      const t = (fase + i / 8) % 1;
      return [640 + (i % 4) * 30, 400 - t * 150] as P;
    });
    const synk = Array.from({ length: 5 }, (_, i) => {
      const t = (fase + i / 5) % 1;
      return [650 + i * 22, 300 + t * 120] as P;
    });
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        {/* Berg og dagbrudd */}
        <path d="M0 220 L270 220 L270 540 L0 540 Z" fill={BERG} stroke="#2b211c" />
        <path
          d="M110 360 Q160 330 220 360 Q240 470 160 500 Q90 470 110 360 Z"
          fill={MALM}
          stroke="#78350f"
        />
        <g opacity={op(s.brudd)}>
          <path
            d="M20 220 L40 250 L70 250 L90 290 L120 290 L135 330 L195 330 L210 290 L235 290 L250 250 L262 250 L270 220 Z"
            fill="#1e293b"
            stroke="#cbd5e1"
          />
          <path
            d="M20 220 L40 250 L70 250 L90 290 L120 290 L135 330 L195 330 L210 290 L235 290 L250 250 L262 250 L270 220"
            stroke="#cbd5e1"
            strokeDasharray="4 4"
            fill="none"
          />
        </g>
        {/* Knusing og maling */}
        <g opacity={op(s.knus)}>
          <rect x={290} y={250} width={300} height={100} rx={10} fill="#1f2937" stroke="#64748b" />
          {blokker.map(([x, y], i) => (
            <polygon
              key={"b" + i}
              points={korn(x, y, 14, 7, rnd)}
              fill={i === 1 ? MALM : GRA}
              stroke="#111"
            />
          ))}
          {smaa.map(([x, y], i) => (
            <polygon
              key={"s" + i}
              points={korn(x, y, 6, 6, rnd)}
              fill={i % 3 === 0 ? MALM : GRA}
              stroke="#111"
              strokeWidth={0.8}
            />
          ))}
          {fint.map(([x, y], i) => (
            <circle key={"f" + i} cx={x} cy={y} r={2.5} fill={i % 4 === 0 ? MALM : GRA} />
          ))}
          <Pil
            pts={[
              [360, 360],
              [390, 360],
            ]}
            farge={BG.tekst}
            w={2}
          />
          <Pil
            pts={[
              [460, 360],
              [490, 360],
            ]}
            farge={BG.tekst}
            w={2}
          />
        </g>
        {/* Flotasjon */}
        <g opacity={op(s.flot)}>
          <rect
            x={620}
            y={240}
            width={140}
            height={190}
            fill="#1e5a7a"
            stroke="#cbd5e1"
            strokeWidth={2}
          />
          <rect x={620} y={236} width={140} height={20} fill="#e5e7eb" opacity={0.85} />
          {bobler.map(([x, y], i) => (
            <g key={i}>
              <circle cx={r1(x)} cy={r1(y)} r={7} fill="none" stroke="#e0f2fe" strokeWidth={1.5} />
              <circle cx={r1(x + 5)} cy={r1(y - 4)} r={2.5} fill={MALM} />
            </g>
          ))}
          {synk.map(([x, y], i) => (
            <circle key={"g" + i} cx={r1(x)} cy={r1(y)} r={3} fill={GRA} />
          ))}
          <Pil
            pts={[
              [595, 300],
              [615, 300],
            ]}
            farge={BG.tekst}
            w={2}
          />
        </g>
        {/* Konsentrat og avgang */}
        <g opacity={op(s.ut)}>
          <Strom
            pts={[
              [760, 246],
              [820, 262],
              [860, 262],
            ]}
            farge={MALM}
            antall={4}
            fase={fase}
            r={4}
          />
          <path d="M830 262 L890 262 L880 290 L840 290 Z" fill={MALM} stroke="#78350f" />
          <Strom
            pts={[
              [760, 420],
              [820, 432],
              [860, 432],
            ]}
            farge={GRA}
            antall={4}
            fase={fase}
            r={4}
          />
          <path d="M800 450 Q860 420 930 450 Z" fill={GRA} stroke="#4b5563" />
        </g>
      </>
    );
  },
};

export const RsUtvinningFigur = lagFigur(def);
