/**
 * Figur 7.2 (Geofag 1, «Geologisk tid og datering»): jordas historie på et døgn. Hele tiden fra solsystemet ble
 * dannet for 4567 millioner år siden (Cohen mfl., 2026) er presset sammen til 24 timer.
 *
 * Omregning: 4567 millioner år = 86 400 sekunder, altså ca. 52 900 år per sekund og ca. 190 millioner år per time.
 * Klokkeslettene er regnet ut fra aldrene i kapitlet: jorda ca. 4540 og eldste zirkon ca. 4400 (Newman, 1997),
 * eldste sikre fossiler ca. 3500 og slekten Homo ca. 2,8 millioner år (Earle, 2019b), grunnfjellet i Norge
 * ca. 3000–900, kaledonsk fjellkjede ca. 495–405, Oslo-riften ca. 300–250 og Norskehavet ca. 55 millioner år
 * (kapitteltabellen), og grensene fra ICS-kartet (Cohen mfl., 2026).
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { GT, ICS, L, type P } from "./gt-geo";

const C: P = [262, 290];
const R = 196;
const N = 4567;
/** Sekunder etter midnatt for en alder i millioner år. */
const sek = (ma: number) => ((N - ma) / N) * 86400;
const vinkel = (ma: number) => (sek(ma) / 86400) * 360 - 90;
const pol = (r: number, a: number): P => [C[0] + Math.cos((a * Math.PI) / 180) * r, C[1] + Math.sin((a * Math.PI) / 180) * r];
const pk = (ma: number, r = R) => pol(r, vinkel(ma));

function bue(fra: number, til: number, r0: number, r1v: number) {
  const a0 = vinkel(fra);
  const a1 = vinkel(til);
  const stor = a1 - a0 > 180 ? 1 : 0;
  const p0 = pol(r1v, a0);
  const p1 = pol(r1v, a1);
  const q1 = pol(r0, a1);
  const q0 = pol(r0, a0);
  return `M${r1(p0[0])} ${r1(p0[1])} A${r1v} ${r1v} 0 ${stor} 1 ${r1(p1[0])} ${r1(p1[1])} L${r1(q1[0])} ${r1(q1[1])} A${r0} ${r0} 0 ${stor} 0 ${r1(q0[0])} ${r1(q0[1])} Z`;
}

/** Panelene til høyre: siste time (23:00–24:00) og siste minutt (23:59–24:00). */
const PX0 = 520;
const PX1 = 930;
const TY = 150;
const MY = 380;
const timeX = (ma: number) => PX0 + ((PX1 - PX0) * (sek(ma) - 82800)) / 3600;
const minX = (ma: number) => PX0 + ((PX1 - PX0) * (sek(ma) - 86340)) / 60;

const EONER = [
  { fra: 4567, til: 4031, farge: ICS.hadeikum },
  { fra: 4031, til: 2500, farge: ICS.arkeikum },
  { fra: 2500, til: 538.8, farge: ICS.proterozoikum },
  { fra: 538.8, til: 0.0001, farge: ICS.fanerozoikum },
];

type S = { ring: number; morgen: number; kveld: number; time: number; minutt: number };

const mrk = (ma: number, r = R + 12): P => pk(ma, r);

const etiketter: Lab[][] = [
  [
    L("00.00: solsystemet dannes", 340, 54, { color: GT.tekst, size: 13, anchor: "start", at: mrk(4567, R + 4), badge: [340, 54] }),
    L("00.08: jorda er dannet", 340, 78, { color: GT.tekst, size: 13, anchor: "start", at: mrk(4540, R + 4), badge: [380, 80] }),
  ],
  [
    L("00.53: eldste mineralkorn (zirkon)", 470, 150, { color: GT.tekst, size: 13, anchor: "start", at: mrk(4400, R + 4), badge: [478, 130] }),
    L("05.36: eldste sikre fossiler", 470, 330, { color: GT.tekst, size: 13, anchor: "start", at: mrk(3500, R + 4), badge: [478, 330] }),
    L("08.14: eldste grunnfjell i Norge", 300, 520, { color: GT.tekst, size: 13, at: mrk(3000, R + 4), badge: [300, 520] }),
    L("10.52: proterozoikum begynner", 40, 470, { color: GT.tekst, size: 13, anchor: "start", at: mrk(2500, R + 4), badge: [40, 470] }),
  ],
  [
    L("21.10: kambrium, mange fossiler", 470, 44, { color: ICS.fanerozoikum, size: 13, anchor: "start", at: mrk(538.8, R + 4), badge: [470, 44] }),
    L("21.24–21.52: den kaledonske fjellkjeden", 470, 72, { color: GT.tekst, size: 13, anchor: "start", at: mrk(450, R + 4), badge: [520, 72] }),
    L("22.25: Oslo-riften", 470, 100, { color: GT.varmLys, size: 13, anchor: "start", at: mrk(300, R + 4), badge: [570, 100] }),
    L("22.41: største masseutryddelse", 470, 128, { color: GT.hvit, size: 13, anchor: "start", at: mrk(251.9, R + 4), badge: [620, 128] }),
  ],
  [
    L("23.39: dinosaurene dør ut", timeX(66), TY - 44, { color: GT.hvit, size: 13, at: [timeX(66), TY - 8], badge: [timeX(66), TY - 44] }),
    L("23.43: Norskehavet åpner seg", timeX(55) + 30, TY + 62, { color: GT.kaldLys, size: 13, anchor: "start", at: [timeX(55), TY + 22], badge: [timeX(55) + 30, TY + 62] }),
    L("siste time av døgnet", (PX0 + PX1) / 2, TY - 78, { color: GT.skala, size: 13, badge: [(PX0 + PX1) / 2, TY - 78] }),
  ],
  [
    L("23.59.07: slekten Homo", minX(2.8) + 6, MY - 40, { color: GT.tekst, size: 13, anchor: "start", at: [minX(2.8), MY - 8], badge: [minX(2.8) + 20, MY - 44] }),
    L("23.59.11: kvartær og istidene", minX(2.58) + 10, MY + 62, { color: ICS.kvartaer, size: 13, anchor: "start", at: [minX(2.0), MY + 22], badge: [minX(2.58) + 20, MY + 62] }),
    L("holocen: de siste 0,2 sekundene", PX1, MY + 92, { color: GT.tekst, size: 13, anchor: "end", at: [PX1 - 1, MY + 22], badge: [PX1, MY + 92] }),
    L("siste minutt av døgnet", (PX0 + PX1) / 2, MY - 78, { color: GT.skala, size: 13, badge: [(PX0 + PX1) / 2, MY - 78] }),
  ],
];

const def: Def<S> = {
  id: "gt-dogn",
  tekst: {
    heading: "Jordas historie på et døgn",
    title:
      "En urskive for et døgn på 24 timer, der midnatt øverst er da solsystemet ble dannet for 4567 millioner år siden, og midnatt neste natt er i dag. Ringen er farget etter de fire eonene. Hadeikum og arkeikum fyller natten og morgenen, proterozoikum varer til ca. klokka 21.10, og fanerozoikum er bare de siste snaue tre timene. Til høyre er den siste timen og det siste minuttet forstørret. Dinosaurene dør ut klokka 23.39, slekten Homo kommer klokka 23.59.07, og holocen er de siste 0,2 sekundene.",
    caption: "",
  },
  faser: ["Midnatt", "Natt og dag", "Kveld", "Siste time", "Siste minutt"],
  status: [
    "1. Tenk deg at hele jordas historie er ett døgn. Da tilsvarer ett sekund ca. 52 900 år, og én time ca. 190 millioner år.",
    "2. Natten og hele dagen går med til prekambrium. De eldste sikre fossilene er fra ca. 05.36, men de er bittesmå.",
    "3. Kambrium, med mange fossiler, begynner først ca. 21.10. Den kaledonske fjellkjeden og Oslo-riften kommer mot slutten av kvelden.",
    "4. I den siste timen dør dinosaurene ut, og Norskehavet åpner seg.",
    "5. Det siste minuttet: slekten Homo dukker opp, og istidene begynner. Holocen, tiden etter siste istid, er bare de siste 0,2 sekundene.",
  ],
  bilder: [
    { ring: 0.3, morgen: 0, kveld: 0, time: 0, minutt: 0 },
    { ring: 1, morgen: 0, kveld: 0, time: 0, minutt: 0 },
    { ring: 1, morgen: 1, kveld: 0, time: 0, minutt: 0 },
    { ring: 1, morgen: 0.5, kveld: 1, time: 0, minutt: 0 },
    { ring: 1, morgen: 0.4, kveld: 0.5, time: 1, minutt: 0 },
    { ring: 1, morgen: 0.4, kveld: 0.5, time: 0.6, minutt: 1 },
  ],
  etiketter,
  keys: [
    { text: "hadeikum", color: ICS.hadeikum, kind: "fill" },
    { text: "arkeikum", color: ICS.arkeikum, kind: "fill" },
    { text: "proterozoikum", color: ICS.proterozoikum, kind: "fill" },
    { text: "fanerozoikum", color: ICS.fanerozoikum, kind: "fill" },
  ],
  notes: ["Klokkeslettene er regnet om fra årstallene i kapitlet"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek: tid }) => {
    const viser = (tid * 600) % 86400;
    const visA = (viser / 86400) * 360 - 90;
    const ring = op(s.ring);
    const hendelse = (ma: number, o: number, farge: string = GT.hvit) =>
      o > 0.01 ? (
        <g key={ma} opacity={op(o)}>
          <line x1={r1(pk(ma, R - 34)[0])} y1={r1(pk(ma, R - 34)[1])} x2={r1(pk(ma, R + 6)[0])} y2={r1(pk(ma, R + 6)[1])} stroke={GT.halo} strokeWidth={6} />
          <line x1={r1(pk(ma, R - 34)[0])} y1={r1(pk(ma, R - 34)[1])} x2={r1(pk(ma, R + 6)[0])} y2={r1(pk(ma, R + 6)[1])} stroke={farge} strokeWidth={3} />
        </g>
      ) : null;
    const ram = (y: number, a: number, merker: { x: number; t: string }[]) => (
      <g opacity={op(a)}>
        <rect x={PX0} y={y - 8} width={PX1 - PX0} height={30} rx={4} fill="#0b1620" stroke={GT.skala} strokeWidth={1.6} />
        {merker.map((m) => (
          <g key={m.t}>
            <line x1={r1(m.x)} x2={r1(m.x)} y1={y + 22} y2={y + 30} stroke={GT.skala} strokeWidth={1.6} />
            <text x={r1(m.x)} y={y + 48} textAnchor="middle" fontSize={15} fontWeight={700} fill={GT.skala}>
              {m.t}
            </text>
          </g>
        ))}
      </g>
    );
    return (
      <>
        <rect x={0} y={0} width={960} height={540} fill={GT.bakgrunn} data-nocheck="" />
        {/* urskiven */}
        <circle cx={C[0]} cy={C[1]} r={R + 4} fill="#0b1620" stroke={GT.skala} strokeWidth={2} />
        <g opacity={ring}>
          {EONER.map((e) => (
            <path key={e.fra} d={bue(e.fra, e.til, R - 30, R)} fill={e.farge} stroke="#0b1620" strokeWidth={1} />
          ))}
        </g>
        {Array.from({ length: 24 }, (_, h) => {
          const a = h * 15 - 90;
          const p0 = pol(R - 44, a);
          const p1 = pol(R - 34, a);
          const pt = pol(R - 62, a);
          return (
            <g key={h} aria-hidden="true">
              <line x1={r1(p0[0])} y1={r1(p0[1])} x2={r1(p1[0])} y2={r1(p1[1])} stroke={GT.skala} strokeWidth={h % 6 ? 1.5 : 3} />
              {h % 3 === 0 ? (
                <text x={r1(pt[0])} y={r1(pt[1] + 6)} textAnchor="middle" fontSize={18} fontWeight={800} fill={GT.tekst}>
                  {String(h).padStart(2, "0")}
                </text>
              ) : null}
            </g>
          );
        })}
        {/* viser som går rundt */}
        <line x1={C[0]} y1={C[1]} x2={r1(pol(R - 70, visA)[0])} y2={r1(pol(R - 70, visA)[1])} stroke={GT.oransjeLys} strokeWidth={3} opacity={op(0.5 * ring)} />
        <circle cx={C[0]} cy={C[1]} r={6} fill={GT.oransjeLys} />
        {hendelse(4567, s.ring)}
        {hendelse(4540, s.ring)}
        {[4400, 3500, 3000, 2500].map((m) => hendelse(m, s.morgen))}
        {hendelse(538.8, s.kveld, ICS.fanerozoikum)}
        {hendelse(450, s.kveld)}
        {hendelse(300, s.kveld, GT.varm)}
        {hendelse(251.9, s.kveld)}
        {/* forstørrelse av siste time og siste minutt */}
        <g opacity={op(s.time)}>
          <path d={`M${r1(pk(190.3, R + 4)[0])} ${r1(pk(190.3, R + 4)[1])} L${PX0} ${TY - 8} M${r1(pk(0.0001, R + 4)[0])} ${r1(pk(0.0001, R + 4)[1])} L${PX0} ${TY + 22}`} stroke={GT.skala} strokeWidth={1.4} strokeDasharray="5 5" />
        </g>
        {ram(TY, s.time, [
          { x: PX0, t: "23.00" },
          { x: (PX0 + PX1) / 2, t: "23.30" },
          { x: PX1, t: "24.00" },
        ])}
        <g opacity={op(s.time)}>
          <rect x={PX0} y={TY - 8} width={r1(timeX(66) - PX0)} height={30} fill={ICS.mesozoikum} opacity={0.85} />
          <rect x={r1(timeX(66))} y={TY - 8} width={r1(PX1 - timeX(66))} height={30} fill={ICS.kenozoikum} opacity={0.9} />
          <line x1={r1(timeX(66))} x2={r1(timeX(66))} y1={TY - 14} y2={TY + 28} stroke={GT.hvit} strokeWidth={3} />
          <line x1={r1(timeX(55))} x2={r1(timeX(55))} y1={TY - 8} y2={TY + 22} stroke={GT.kald} strokeWidth={3} />
        </g>
        {ram(MY, s.minutt, [
          { x: PX0, t: "23.59.00" },
          { x: (PX0 + PX1) / 2, t: "23.59.30" },
          { x: PX1, t: "24.00" },
        ])}
        <g opacity={op(s.minutt)}>
          <path d={`M${r1(minX(3.17))} ${TY + 22} L${PX0} ${MY - 8} M${PX1} ${TY + 22} L${PX1} ${MY - 8}`} stroke={GT.skala} strokeWidth={1.4} strokeDasharray="5 5" />
          <rect x={PX0} y={MY - 8} width={r1(minX(2.58) - PX0)} height={30} fill={ICS.neogen} opacity={0.9} />
          <rect x={r1(minX(2.58))} y={MY - 8} width={r1(PX1 - minX(2.58))} height={30} fill={ICS.kvartaer} opacity={0.95} />
          <line x1={r1(minX(2.8))} x2={r1(minX(2.8))} y1={MY - 14} y2={MY + 28} stroke={GT.halo} strokeWidth={3} />
          <rect x={PX1 - 3} y={MY - 8} width={3} height={30} fill={ICS.holocen} stroke={GT.halo} strokeWidth={0.8} />
        </g>
      </>
    );
  },
};

export const GtDognFigur = lagFigur(def);
