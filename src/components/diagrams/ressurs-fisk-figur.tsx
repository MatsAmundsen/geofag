/**
 * Figur 6.3 (geografi kap. 6, «Fiskebestanden må få grunnlag for nye generasjoner»): gytebestand, rekruttering og uttak.
 *
 * Et snitt gjennom havet. Kjønnsmoden fisk (gytebestanden) gyter, egg og larver driver med strømmen, og noen av dem
 * vokser opp og blir rekruttert til bestanden. Fiskefartøyet tar ut fisk. Så lenge uttaket ikke svekker gytebestanden,
 * kommer det nye generasjoner. Ved overfiske synker gytebestanden under en tiltaksgrense og rekrutteringen svikter.
 * Til slutt vises at forskerne gir kvoteråd, mens myndighetene vedtar kvoten (Nagelsen, 2018; Nærings- og
 * fiskeridepartementet, 2025). Kvalitativt, ingen mengder eller virkelige grenseverdier.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur } from "./steg-kit";
import { KlimaDefs, Maalere, Pil } from "./klima-modell-kit";
import { K, op } from "./klima-modell-geo";
import { Fisk } from "./ressurs-kit";

const ID = "rfi";
const HAV = 96;
const GRENSE = 0.4;
const MALER = { x: 900, topp: 130, bunn: 430 };

type S = { gyte: number; larver: number; unge: number; uttak: number; raad: number; sykl: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: K.tekst, weight: 700, size: 14, halo: "#0f2a44", ...extra });
const GYTE = L("kjønnsmoden fisk", 690, 452, { color: "#fde68a", weight: 800, badge: [690, 452] });
const MAAL = L("gytebestand", MALER.x, 118, { color: "#fde68a", size: 12, badge: [MALER.x, 118] });
const GRENSEL = L("tiltaksgrense", 874, 302, { color: "#fca5a5", size: 12, anchor: "end", badge: [850, 300] });

const etiketter: Lab[][] = [
  [GYTE, MAAL, GRENSEL, L("gyting: egg og larver driver med strømmen", 210, 128, { color: "#fef3c7", weight: 800, at: [210, 200], badge: [210, 128] })],
  [GYTE, MAAL, GRENSEL, L("rekruttering: ny fisk vokser inn i bestanden", 360, 452, { color: K.gronn, weight: 800, at: [420, 352], badge: [360, 452] })],
  [GYTE, MAAL, GRENSEL, L("uttak", 600, 128, { color: K.varm, weight: 800, at: [668, 150], badge: [600, 128] }), L("over tiltaksgrensen", 820, 470, { color: K.gronn, size: 13, badge: [820, 470] })],
  [GYTE, MAAL, GRENSEL, L("for stort uttak", 600, 128, { color: K.varmSterk, weight: 800, at: [668, 150], badge: [600, 128] }), L("under tiltaksgrensen", 820, 470, { color: "#fca5a5", size: 13, badge: [820, 470] }), L("få larver: rekrutteringen svikter", 210, 128, { color: "#fca5a5", weight: 800, at: [210, 220], badge: [210, 128] })],
  [
    GYTE, MAAL, GRENSEL,
    L("forskere: kvoteråd", 175, 34, { color: K.kald, weight: 800, badge: [175, 34] }),
    L("myndigheter: vedtar kvote", 420, 34, { color: K.teal, weight: 800, badge: [420, 34] }),
    L("over tiltaksgrensen", 820, 470, { color: K.gronn, size: 13, badge: [820, 470] }),
  ],
];

const VOKSNE: [number, number][] = [[600, 230], [650, 210], [700, 240], [750, 220], [800, 250], [620, 290], [680, 300], [740, 280], [800, 334], [640, 360], [710, 370], [770, 350], [820, 380], [600, 400]];
const UNGE: [number, number][] = [[350, 300], [390, 280], [430, 320], [470, 295], [510, 330], [370, 360], [420, 380], [470, 360], [520, 390], [450, 410]];
const LARVER: [number, number][] = Array.from({ length: 22 }, (_, i) => [110 + ((i * 47) % 200), 170 + ((i * 31) % 120)]);

const def: Def<S> = {
  id: "ressurs-fisk",
  tekst: {
    heading: "Gytebestand, rekruttering og uttak",
    title:
      "Snitt gjennom havet med et fiskefartøy på overflaten. Til høyre svømmer store, kjønnsmodne fisk: gytebestanden. De gyter egg som driver som larver med strømmen til venstre. Noen larver vokser opp til ungfisk i midten og blir rekruttert til bestanden. En måler til høyre viser gytebestanden med en stiplet tiltaksgrense. Fartøyet tar ut fisk. Ved moderat uttak holder gytebestanden seg over tiltaksgrensen. Ved for stort uttak synker den under, og det blir få larver. Til slutt viser to bokser at forskere gir kvoteråd og myndighetene vedtar kvoten. Ingen mengder.",
    caption: "",
  },
  faser: ["Gyting", "Rekruttering", "Uttak", "Overfiske", "Kvoteråd og kvote"],
  status: [
    "1. Gytebestanden er den kjønnsmodne delen av bestanden. Fisken gyter egg, og egg og larver driver med havstrømmene.",
    "2. Bare en liten del av larvene overlever og vokser opp. Tilsiget av ny fisk til bestanden kalles rekruttering.",
    "3. Fisket tar ut en del av bestanden. Så lenge gytebestanden holder seg over tiltaksgrensen, er det med høy sannsynlighet grunnlag for god rekruttering.",
    "4. Blir uttaket for stort over tid, synker gytebestanden under tiltaksgrensen. Da øker risikoen for at det kommer for lite ny fisk.",
    "5. Forskerne undersøker bestanden og gir kvoteråd. Myndighetene vedtar kvoten, og ved delte bestander forhandler landene. Rådet og vedtaket er ikke det samme.",
  ],
  bilder: [
    { gyte: 0.8, larver: 0, unge: 0.3, uttak: 0, raad: 0, sykl: 0 },
    { gyte: 0.85, larver: 1, unge: 0.3, uttak: 0, raad: 0, sykl: 0.5 },
    { gyte: 0.85, larver: 0.8, unge: 1, uttak: 0, raad: 0, sykl: 1 },
    { gyte: 0.72, larver: 0.8, unge: 0.9, uttak: 0.5, raad: 0, sykl: 1 },
    { gyte: 0.22, larver: 0.2, unge: 0.25, uttak: 1, raad: 0, sykl: 0.45 },
    { gyte: 0.68, larver: 0.75, unge: 0.8, uttak: 0.35, raad: 1, sykl: 1 },
  ],
  etiketter,
  keys: [
    { text: "gytebestand", color: "#fde68a", kind: "fill" },
    { text: "egg og larver", color: "#fef3c7", kind: "fill" },
    { text: "ungfisk og rekruttering", color: K.gronn, kind: "line" },
    { text: "uttak", color: K.varm, kind: "line" },
    { text: "tiltaksgrense", color: "#f87171", kind: "dash" },
  ],
  notes: ["Prinsippmodell, ikke i målestokk", "Ingen mengder eller virkelige grenseverdier"],
  viewBox: "0 0 960 500",
  under: (s) => (
    <Maalere
      rader={[
        { navn: "Gytebestand", verdi: s.gyte, farge: "linear-gradient(90deg,#f87171,#fde68a)", tekst: s.gyte > GRENSE ? "over tiltaksgrensen" : "under tiltaksgrensen" },
        { navn: "Uttak", verdi: s.uttak, farge: "linear-gradient(90deg,#fdba74,#ea580c)", tekst: s.uttak > 0.8 ? "for stort" : s.uttak > 0.1 ? "innenfor rådet" : "ikke fiske" },
      ]}
    />
  ),
  tegn: (s, { sek }) => {
    const nivaa = MALER.bunn - (MALER.bunn - MALER.topp) * s.gyte;
    const gy = MALER.bunn - (MALER.bunn - MALER.topp) * GRENSE;
    const under = s.gyte < GRENSE;
    return (
      <>
        <KlimaDefs id={ID}>
          <linearGradient id={`${ID}-hav`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d6fa5" />
            <stop offset="100%" stopColor="#0b2a47" />
          </linearGradient>
        </KlimaDefs>
        <rect x={0} y={0} width={960} height={500} fill="#2c4a66" data-nocheck="" />
        <rect x={0} y={HAV} width={960} height={404} fill={`url(#${ID}-hav)`} data-nocheck="" />
        <path d={`M0 ${HAV} ${Array.from({ length: 25 }, (_, i) => `Q ${i * 40 + 20} ${HAV - 4} ${i * 40 + 40} ${HAV}`).join(" ")}`} stroke="#93c5fd" strokeWidth={2} fill="none" data-nocheck="" />
        <path d="M0 470 Q 240 450 480 466 T 960 462 L960 500 L0 500 Z" fill="#3b2f22" data-nocheck="" />
        {/* fiskefartøy med trål */}
        <g data-nocheck="">
          <path d={`M630 ${HAV - 2} L740 ${HAV - 2} L726 ${HAV + 14} L640 ${HAV + 14} Z`} fill="#e5e7eb" stroke="#334155" />
          <rect x={660} y={HAV - 22} width={34} height={20} fill="#f97316" stroke="#334155" />
          <line x1={700} y1={HAV - 2} x2={700} y2={HAV - 40} stroke="#cbd5e1" strokeWidth={2} />
        </g>
        <g opacity={op(s.uttak * 3)}>
          <path d={`M640 ${HAV + 10} L600 ${HAV + 100} M720 ${HAV + 10} L780 ${HAV + 100}`} stroke="#cbd5e1" strokeWidth={1.4} strokeDasharray="4 4" />
          <path d={`M600 ${HAV + 100} Q 690 ${HAV + 150} 780 ${HAV + 100}`} stroke="#cbd5e1" strokeWidth={1.4} fill="none" strokeDasharray="4 4" />
          <Pil pts={[[690, 250], [690, HAV + 26]]} farge={under ? K.varmSterk : K.varm} w={3 + 8 * s.uttak} />
        </g>
        {/* larver */}
        {LARVER.map(([x, y], i) => (
          <circle key={i} cx={x + Math.sin(sek * 0.6 + i) * 6} cy={y + Math.cos(sek * 0.5 + i) * 4} r={3} fill="#fef3c7" opacity={op((i / LARVER.length < s.larver ? 0.9 : 0))} data-nocheck="" />
        ))}
        {/* ungfisk og gytebestand */}
        {UNGE.map(([x, y], i) => (
          <Fisk key={i} x={x + Math.sin(sek * 0.7 + i) * 5} y={y} l={14} farge="#86efac" retning={i % 3 ? 1 : -1} opacity={i / UNGE.length < s.unge ? 1 : 0} />
        ))}
        {VOKSNE.map(([x, y], i) => (
          <Fisk key={i} x={x + Math.sin(sek * 0.5 + i) * 6} y={y} l={30} farge="#fde68a" retning={i % 4 ? -1 : 1} opacity={i / VOKSNE.length < s.gyte ? 1 : 0} />
        ))}
        {/* livssyklus */}
        <g opacity={op(s.sykl)}>
          <Pil pts={[[590, 420], [420, 440], [260, 420], [200, 320]]} farge="#fef3c7" w={3} dash="8 6" />
          <Pil pts={[[250, 240], [330, 270]]} farge={K.gronn} w={4} />
          <Pil pts={[[530, 330], [585, 320]]} farge={K.gronn} w={4} />
        </g>
        {/* måler for gytebestanden */}
        <g data-nocheck="">
          <rect x={MALER.x - 16} y={MALER.topp} width={32} height={MALER.bunn - MALER.topp} rx={6} fill="#0b1520" stroke="#94a3b8" />
          <rect x={MALER.x - 12} y={nivaa} width={24} height={MALER.bunn - nivaa - 2} rx={4} fill={under ? "#f87171" : "#fde68a"} />
          <line x1={MALER.x - 26} y1={gy} x2={MALER.x + 26} y2={gy} stroke="#f87171" strokeWidth={2.5} strokeDasharray="6 4" />
        </g>
        {/* kvoteråd og kvote */}
        <g opacity={op(s.raad)}>
          <rect x={70} y={14} width={210} height={40} rx={8} fill="#0f2a44" stroke={K.kald} strokeWidth={2} />
          <rect x={300} y={14} width={240} height={40} rx={8} fill="#0f2a44" stroke={K.teal} strokeWidth={2} />
          <Pil pts={[[280, 34], [298, 34]]} farge={K.kald} w={3} />
          <Pil pts={[[540, 34], [620, 34], [650, HAV - 26]]} farge={K.teal} w={3} />
        </g>
      </>
    );
  },
};

export const RessursFiskFigur = lagFigur(def);
