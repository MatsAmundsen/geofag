/**
 * Geofag 1, «Jordskjelv og jordas indre»: hvorfor grunnen avgjør hvor mye det rister.
 *
 * Tverrsnitt med fast fjell til venstre og et basseng med bløte masser til høyre. Bølgen går raskt i fjellet.
 * I de bløte massene går den saktere, og utslagene blir større. Bølgene kan bli fanget i laget og kastes fram og
 * tilbake, så bakken rister lenger. Bygninger som har samme svingefrekvens som bakken, kommer i resonans
 * (Mexico by 1985, EERI 1986). I vannmettet sand kan kornene miste kontakten, og grunnen blir flytende
 * (likvefaksjon, Christchurch 2011, GeoNet u.å.). Konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Bolge, Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { GK, Spor } from "./g1-fare-kit";
import { Hus } from "./naturfare-kit";

const ID = "g1gr";
const OVER = 300;
const BUNN = 470;
const KANT = 330;
const SAND0 = 420;
const SAND1 = 600;

type S = { fjell: number; blott: number; fanget: number; reson: number; likv: number };

/** Bassengbunnen: fra kanten ved overflaten ned til BUNN. */
const BASSENG: P[] = [[KANT, OVER], [380, 380], [450, 440], [560, BUNN], [960, BUNN]];

function Bygg({ x, etasjer, utslag, tilt = 0, synk = 0 }: { x: number; etasjer: number; utslag: number; tilt?: number; synk?: number }) {
  const h = etasjer * 9;
  const w = 34;
  const topp = utslag;
  const y0 = OVER + synk;
  const d = `M${x - w / 2} ${y0} L${r1(x - w / 2 + topp)} ${r1(y0 - h)} L${r1(x + w / 2 + topp)} ${r1(y0 - h)} L${x + w / 2} ${y0} Z`;
  return (
    <g aria-hidden="true" transform={tilt ? `rotate(${r1(tilt)} ${x} ${y0})` : undefined}>
      <path d={d} fill="#94a3b8" stroke="#1e293b" strokeWidth={1.6} />
      {Array.from({ length: Math.max(1, Math.floor(etasjer / 2)) }, (_, i) => {
        const f = (i * 2 + 1) / etasjer;
        const yy = y0 - h * f;
        const dx = topp * f;
        return <line key={i} x1={r1(x - w / 2 + dx + 4)} y1={r1(yy)} x2={r1(x + w / 2 + dx - 4)} y2={r1(yy)} stroke="#334155" strokeWidth={1.2} data-nocheck="" />;
      })}
    </g>
  );
}

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: GK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const FJ = L("fast fjell", 120, 500, { color: GK.fjellLys, at: [150, 440], badge: [110, 500] });
const BL = L("bløte masser (leire, sand)", 800, 500, { color: GK.blottLys, at: [760, 420], badge: [800, 500] });
const G_FJ = L("på fjell", 150, 34, { color: GK.dempet, size: 13, badge: [70, 34] });
const G_BL = L("på bløte masser", 640, 34, { color: GK.dempet, size: 13, badge: [560, 34] });

const etiketter: Lab[][] = [
  [FJ, BL, G_FJ, G_BL, L("raskt i fjellet, små utslag", 250, 200, { color: GK.sbolge, weight: 800, at: [200, 400], badge: [250, 200] })],
  [FJ, BL, G_FJ, G_BL, L("saktere: energien hoper seg opp, større utslag", 640, 200, { color: GK.sbolge, weight: 800, at: [470, 400], badge: [640, 200] })],
  [FJ, BL, G_FJ, G_BL, L("fanget i laget: bakken rister lenger", 640, 200, { color: GK.sbolge, weight: 800, at: [700, 400], badge: [640, 200] })],
  [FJ, BL, G_FJ, G_BL, L("resonans: svinger i takt med bakken", 660, 140, { color: "#fde68a", weight: 800, at: [690, OVER - 70], badge: [600, 140] })],
  [FJ, BL, G_FJ, G_BL, L("vannmettet sand blir flytende", 470, 520, { color: GK.vann, weight: 800, at: [500, 360], badge: [470, 520] }), L("sand og vann spruter opp", 300, 200, { color: GK.sand, size: 13, at: [452, OVER - 8], badge: [300, 200] }), L("bygningen synker og velter", 820, 200, { color: "#fecaca", size: 13, at: [510, OVER - 20], badge: [820, 200] })],
];

const def: Def<S> = {
  id: "g1-skjelv-grunn",
  tekst: {
    heading: "Grunnen avgjør hvor mye det rister",
    title:
      "Tverrsnitt med fast fjell til venstre og et basseng med bløte masser til høyre. Over hvert område er det et lite seismogram. Først går en bølge gjennom fjellet med små utslag. Så går bølgen inn i de bløte massene, blir langsommere og får større utslag. Deretter kastes bølgene fram og tilbake inne i laget, og seismogrammet over de bløte massene blir lengre. Så svinger tre bygninger: den middels høye svinger mest fordi den er i resonans med bakken. Til slutt blir vannmettet sand nær overflaten flytende, sand og vann spruter opp, og den lave bygningen synker og velter.",
    caption: "",
  },
  faser: ["Fast fjell", "Bløte masser", "Fanget i laget", "Resonans", "Likvefaksjon"],
  status: [
    "1. I fast fjell går jordskjelvbølgene raskt, og utslagene er forholdsvis små. Hus på fjell rister derfor mindre.",
    "2. I bløte masser går bølgene mye saktere. Energien forsvinner ikke, men hoper seg opp, så bakken må bevege seg mer. Utslagene blir større.",
    "3. Bølgene kan bli fanget i det bløte laget og kastes fram og tilbake mellom fjellet under og overflaten. Da rister bakken lenger. Lagtykkelse, frekvens og demping virker sammen.",
    "4. Hver bygning har sin egen svingefrekvens. Når bakken svinger i takt med den, blir svingningene større og større. Det kaller vi resonans. I Mexico by i 1985 kollapset særlig bygninger på ca. 6–15 etasjer.",
    "5. I vannmettet sand øker vanntrykket i porene når grunnen rister, og kornene mister kontakten med hverandre. Grunnen oppfører seg som en tykk væske. Det kaller vi likvefaksjon. Det ga store skader i Christchurch i 2011.",
  ],
  bilder: [
    { fjell: 0, blott: 0, fanget: 0, reson: 0, likv: 0 },
    { fjell: 1, blott: 0, fanget: 0, reson: 0, likv: 0 },
    { fjell: 1, blott: 1, fanget: 0, reson: 0, likv: 0 },
    { fjell: 1, blott: 1, fanget: 1, reson: 0, likv: 0 },
    { fjell: 0.5, blott: 1, fanget: 0.6, reson: 1, likv: 0 },
    { fjell: 0.5, blott: 1, fanget: 0.3, reson: 0.3, likv: 1 },
  ],
  etiketter,
  keys: [
    { text: "jordskjelvbølge", color: GK.sbolge, kind: "fill" },
    { text: "fast fjell", color: GK.fjell, kind: "fill" },
    { text: "bløte masser", color: GK.blott, kind: "fill" },
    { text: "vannmettet sand", color: GK.sand, kind: "fill" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk", "Utslagene er overdrevet"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.8) % 1;
    const vSmall = Math.sin(sek * 18) * 1.2 * s.fjell;
    const vStor = Math.sin(sek * 9) * 6 * s.blott * (1 - 0.6 * s.likv);
    // svaiing: middels høy bygning i resonans
    const sv = Math.sin(sek * 6);
    const aLav = sv * (2 + 2 * s.reson);
    const aMid = sv * (3 + 16 * s.reson);
    const aHoy = Math.sin(sek * 3.5) * (3 + 4 * s.reson);
    const gramFjell = (t: number) => (t > 0.2 ? 5 * Math.exp(-(t - 0.2) * 9) * Math.sin(t * 160) : 0) * s.fjell;
    const gramBlott = (t: number) => (t > 0.25 ? (16 * Math.exp(-(t - 0.25) * (7 - 5 * s.fanget)) * Math.sin(t * 90)) : 0) * s.blott;
    return (
      <>
        <defs>
          <linearGradient id={`${ID}-him`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1d3550" />
            <stop offset="100%" stopColor="#4d7697" />
          </linearGradient>
          <pattern id={`${ID}-sand`} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill={GK.sand} />
            <circle cx="3" cy="3" r="1.6" fill="#b89b5e" />
            <circle cx="9" cy="8" r="1.6" fill="#b89b5e" />
          </pattern>
        </defs>
        <rect x={0} y={0} width={960} height={OVER} fill={`url(#${ID}-him)`} data-nocheck="" />
        {/* fjell og basseng */}
        <rect x={0} y={OVER} width={960} height={540 - OVER} fill={GK.fjell} data-nocheck="" />
        <path d={`${linjeD(BASSENG)} L960 ${OVER} Z`} fill={GK.blott} stroke="#3f2d17" strokeWidth={2} />
        <path d={`M${SAND0} ${OVER} L${SAND0 + 10} ${OVER + 46} L${SAND1 - 10} ${OVER + 46} L${SAND1} ${OVER} Z`} fill={`url(#${ID}-sand)`} opacity={op(0.35 + 0.65 * s.likv)} />
        <line x1={0} y1={OVER} x2={960} y2={OVER} stroke="#4d7c3a" strokeWidth={5} />
        {/* bølger */}
        <Bolge a={[40, 520]} b={[300, 330]} farge={GK.sbolge} amp={5} lambda={34} fase={f} w={3.5} opacity={op(s.fjell)} />
        <Bolge a={[330, 470]} b={[560, 340]} farge={GK.sbolge} amp={15} lambda={20} fase={f} w={3.5} opacity={op(s.blott)} />
        <g opacity={op(s.fanget)}>
          <Pil pts={[[560, 460], [620, 312], [680, 460], [740, 312], [800, 460], [860, 312]]} farge={GK.sbolge} w={3} dash="8 6" />
        </g>
        {/* hus på fjell */}
        <g transform={`translate(${r1(vSmall)} 0)`}>
          <Hus x={120} y={OVER} w={34} />
        </g>
        {/* bygninger på bløte masser */}
        <g transform={`translate(${r1(vStor)} 0)`}>
          <Bygg x={510} etasjer={3} utslag={aLav} tilt={14 * s.likv} synk={14 * s.likv} />
          <Bygg x={690} etasjer={12} utslag={aMid} />
          <Bygg x={850} etasjer={26} utslag={aHoy} />
        </g>
        {/* sandvulkaner */}
        <g opacity={op(s.likv)}>
          {[452, 568].map((x, i) => (
            <g key={x}>
              <path d={`M${x - 16} ${OVER} Q ${x} ${OVER - 14} ${x + 16} ${OVER} Z`} fill={GK.sand} stroke="#7c5c2a" strokeWidth={1.2} />
              {[-6, 0, 6].map((o, j) => (
                <path key={j} d={`M${x + o * 0.3} ${OVER - 10} q ${o} ${-14 - ((sek * 3 + i + j) % 1) * 18} ${o * 2} -4`} fill="none" stroke={GK.vann} strokeWidth={2.2} strokeLinecap="round" />
              ))}
            </g>
          ))}
          {/* utsnitt: korn i vann */}
          <circle cx={500} cy={410} r={46} fill="#1e3a5f" stroke={GK.vann} strokeWidth={2} />
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const rr = 12 + (i % 3) * 10;
            const flyt = 4 * Math.sin(sek * 2 + i);
            return <circle key={i} cx={r1(500 + Math.cos(a) * rr + flyt)} cy={r1(410 + Math.sin(a) * rr * 0.9)} r={6} fill={GK.sand} stroke="#7c5c2a" strokeWidth={1} />;
          })}
          <line x1={500} y1={364} x2={500} y2={OVER + 46} stroke={GK.vann} strokeWidth={1.5} strokeDasharray="4 3" />
        </g>
        {/* seismogrammer */}
        <Spor x={40} y={46} w={240} h={70} amp={gramFjell} />
        <Spor x={440} y={46} w={360} h={70} amp={gramBlott} />
      </>
    );
  },
};

export const G1SkjelvGrunnFigur = lagFigur(def);
