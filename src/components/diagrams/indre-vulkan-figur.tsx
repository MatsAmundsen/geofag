/**
 * Figur 2.10 (geografi kap. 2, «Vulkaner»): hvorfor noen vulkaner har rolige utbrudd og andre eksploderer.
 *
 * To vulkaner side om side: en skjoldvulkan som Kīlauea (Hawaii) og en stratovulkan som Mount St. Helens (USA).
 * Basalten på Kīlauea har om lag 52 prosent silika og om lag 0,5 prosent vann, mens dacitten fra Mount St. Helens
 * i 1980 hadde om lag 64 prosent silika og om lag 4 prosent vann. Silika danner kjeder som gjør magmaen seig, slik
 * at gassbobler blir fanget, vokser og river magmaen i stykker til aske (USGS HVO, 2003; USGS VHP, u.å.). Skjoldvulkaner er bygd
 * av lettflytende lavastrømmer, stratovulkaner av lag med lava og aske (USGS, u.å.-f). Ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { IK, IndreDefs, Draper } from "./indre-kit";

const ID = "ivu";
const BAKKE = 400;
const SK = { x: 245, w: 440, h: 92 };
const ST = { x: 712, w: 330, h: 210 };

type S = { stig: number; basalt: number; dacitt: number; eksplo: number; lag: number };

function kjegle(x: number, w: number, h: number, bratt: boolean) {
  const y = BAKKE;
  const k = w * (bratt ? 0.06 : 0.1);
  return bratt
    ? `M${r1(x - w / 2)} ${y} Q ${r1(x - w * 0.16)} ${r1(y - h * 0.3)} ${r1(x - k)} ${r1(y - h)} L${r1(x + k)} ${r1(y - h)} Q ${r1(x + w * 0.16)} ${r1(y - h * 0.3)} ${r1(x + w / 2)} ${y} Z`
    : `M${r1(x - w / 2)} ${y} Q ${r1(x - w * 0.3)} ${r1(y - h * 1.02)} ${r1(x - k)} ${r1(y - h)} L${r1(x + k)} ${r1(y - h)} Q ${r1(x + w * 0.3)} ${r1(y - h * 1.02)} ${r1(x + w / 2)} ${y} Z`;
}
/** Punkt på høyre flanke av skjoldet, t 0 (krater) til 1 (fot). */
function skjoldFlanke(t: number): P {
  const a: P = [SK.x + SK.w * 0.1, BAKKE - SK.h];
  const c: P = [SK.x + SK.w * 0.3, BAKKE - SK.h * 1.02];
  const b: P = [SK.x + SK.w / 2, BAKKE];
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}
function stratoFlanke(t: number): P {
  const a: P = [ST.x + ST.w * 0.06, BAKKE - ST.h];
  const c: P = [ST.x + ST.w * 0.16, BAKKE - ST.h * 0.3];
  const b: P = [ST.x + ST.w / 2, BAKKE];
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
}

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: IK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const NAVN = [
  L("skjoldvulkan, som Kīlauea (Hawaii)", SK.x, BAKKE + 24, { size: 13, color: "#f5e6cf", badge: [SK.x, BAKKE + 24] }),
  L("stratovulkan, som Mount St. Helens (USA)", ST.x, BAKKE + 24, { size: 13, color: "#f5e6cf", badge: [ST.x, BAKKE + 24] }),
];
const etiketter: Lab[][] = [
  [...NAVN, L("magmakammer", 110, 500, { color: IK.magmaLys, at: [SK.x - 50, 494], badge: [110, 500] }), L("magma stiger", 480, 470, { color: IK.magmaLys, at: [ST.x - 14, 440], badge: [480, 470] })],
  [...NAVN, L("basalt: ca. 52 prosent silika, lite gass", 245, 150, { color: IK.magmaLys, weight: 800, at: [SK.x, BAKKE - SK.h - 30], badge: [245, 150] }), L("lettflytende lava renner langt", 420, 330, { color: "#fed7aa", at: skjoldFlanke(0.62), badge: [420, 330] })],
  [...NAVN, L("dacitt: ca. 64 prosent silika, mer gass", 712, 92, { color: "#fecaca", weight: 800, at: [ST.x, BAKKE - ST.h - 6], badge: [712, 92] }), L("seig magma fanger gassboblene", 520, 250, { color: "#fecaca", at: [ST.x - 6, 290], badge: [520, 250] }), L("trykket bygges opp", 880, 250, { color: IK.varmLys, at: [ST.x + 26, 230], badge: [880, 250] })],
  [...NAVN, L("askesky", 540, 70, { color: IK.tekst, weight: 800, at: [ST.x - 60, 90], badge: [540, 70] }), L("pyroklastisk strøm", 880, 300, { color: "#e5e7eb", weight: 800, at: stratoFlanke(0.5), badge: [880, 300] }), L("gassen river magmaen i stykker", 480, 250, { color: "#fecaca", at: [ST.x - 6, 260], badge: [480, 250] })],
  [...NAVN, L("slake sider: mange lag med lettflytende lava", 245, 200, { color: "#fed7aa", weight: 800, at: [SK.x + 60, BAKKE - SK.h + 30], badge: [245, 200] }), L("bratte sider: lag med lava og aske", 712, 110, { color: "#e5e7eb", weight: 800, at: [ST.x + 30, BAKKE - ST.h + 60], badge: [712, 110] })],
];

const def: Def<S> = {
  id: "indre-vulkan",
  tekst: {
    heading: "Rolige og eksplosive vulkanutbrudd",
    title:
      "To vulkaner side om side i tverrsnitt. Til venstre en slak skjoldvulkan som Kīlauea på Hawaii, til høyre en bratt stratovulkan som Mount St. Helens i USA. Under begge ligger et magmakammer, og magma stiger opp i en kanal. Basalten i skjoldvulkanen er lettflytende, gassen slipper lett ut, og lava renner langt nedover sidene. Dacitten i stratovulkanen er seig. Gassbobler blir fanget, trykket bygges opp, og til slutt eksploderer vulkanen med en askesky og en pyroklastisk strøm. Det siste steget viser at skjoldvulkanen er bygd av mange lavastrømmer og stratovulkanen av lag med lava og aske.",
    caption: "",
  },
  faser: ["Magma stiger", "Lettflytende basalt", "Seig dacitt", "Eksplosjon", "Ulike vulkaner"],
  status: [
    "1. Magma samler seg i et magmakammer under vulkanen. Derfra stiger magmaen opp gjennom sprekker og kanaler mot overflaten.",
    "2. Basalt har lite silika, om lag 52 prosent på Kīlauea, og lite gass. Magmaen er lettflytende, så gassboblene slipper lett ut. Lava renner rolig og langt nedover sidene.",
    "3. Dacitt har mer silika, om lag 64 prosent i Mount St. Helens i 1980, og mer vann som blir til gass. Silika danner kjeder som gjør magmaen seig. Gassboblene blir fanget, og trykket øker.",
    "4. Når trykket blir for stort, utvider boblene seg brått og river magmaen i stykker. Det blir aske. En askesky stiger høyt, og en pyroklastisk strøm av varm gass, aske og steinblokker raser nedover sidene.",
    "5. Rolige utbrudd bygger slake skjoldvulkaner av lag på lag med lava. Eksplosive utbrudd bygger bratte stratovulkaner av vekslende lag med lava og aske.",
  ],
  bilder: [
    { stig: 0, basalt: 0, dacitt: 0, eksplo: 0, lag: 0 },
    { stig: 1, basalt: 0, dacitt: 0, eksplo: 0, lag: 0 },
    { stig: 1, basalt: 1, dacitt: 0, eksplo: 0, lag: 0 },
    { stig: 1, basalt: 1, dacitt: 1, eksplo: 0, lag: 0 },
    { stig: 1, basalt: 1, dacitt: 1, eksplo: 1, lag: 0 },
    { stig: 0.5, basalt: 0, dacitt: 0, eksplo: 0, lag: 1 },
  ],
  etiketter,
  keys: [
    { text: "magma og lava", color: IK.magma, kind: "fill" },
    { text: "gass", color: "#f8fafc", kind: "fill" },
    { text: "aske", color: "#9ca3af", kind: "fill" },
    { text: "trykk", color: IK.varmLys, kind: "line" },
  ],
  notes: ["Konstruert snitt, ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.35) % 1;
    const kSk = kjegle(SK.x, SK.w, SK.h, false);
    const kSt = kjegle(ST.x, ST.w, ST.h, true);
    const lavaT = Math.max(0.15, s.basalt);
    const lavaPts = Array.from({ length: 21 }, (_, i): P => { const p = skjoldFlanke((i / 20) * 0.95 * lavaT); return [p[0] - 2, p[1] + 5]; });
    const askeH = s.eksplo;
    const pyroPts = Array.from({ length: 21 }, (_, i): P => { const p = stratoFlanke((i / 20) * 0.98 * s.eksplo); return [p[0] - 6, p[1] + 8]; });
    const bobleR = 2 + 5 * s.dacitt;
    return (
      <>
        <IndreDefs id={ID}>
          <clipPath id={`${ID}-sk`}>
            <path d={kSk} />
          </clipPath>
          <clipPath id={`${ID}-st`}>
            <path d={kSt} />
          </clipPath>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={BAKKE} width={960} height={140} fill="#6b5546" data-nocheck="" />
        {[430, 462, 500].map((y) => (
          <line key={y} x1={0} y1={y} x2={960} y2={y} stroke="#86705e" strokeWidth={1.5} opacity={0.5} data-nocheck="" />
        ))}
        {/* magmakamre og kanaler */}
        <ellipse cx={SK.x} cy={494} rx={90} ry={26} fill={IK.magma} stroke="#7c2d12" strokeWidth={2} />
        <ellipse cx={ST.x} cy={494} rx={70} ry={24} fill="#e0603a" stroke="#7c2d12" strokeWidth={2} />
        <path d={kSk} fill="#5b4a44" stroke="#2a211d" strokeWidth={1.5} />
        <path d={kSt} fill="#6f625b" stroke="#2a211d" strokeWidth={1.5} />
        {/* lagdeling */}
        <g opacity={op(s.lag)}>
          <g clipPath={`url(#${ID}-sk)`}>
            {[0.25, 0.45, 0.65, 0.85].map((k) => (
              <path key={k} d={`M${SK.x - SK.w / 2} ${BAKKE} Q ${SK.x} ${r1(BAKKE - SK.h * 2 * k)} ${SK.x + SK.w / 2} ${BAKKE}`} fill="none" stroke="#c2410c" strokeWidth={4} opacity={0.75} />
            ))}
          </g>
          <g clipPath={`url(#${ID}-st)`}>
            {[0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((k, i) => (
              <path key={k} d={`M${ST.x - ST.w / 2} ${BAKKE} Q ${ST.x} ${r1(BAKKE - ST.h * 2 * k)} ${ST.x + ST.w / 2} ${BAKKE}`} fill="none" stroke={i % 2 ? "#c2410c" : "#b8b2a8"} strokeWidth={7} opacity={0.8} />
            ))}
          </g>
        </g>
        <rect x={SK.x - 8} y={BAKKE - SK.h} width={16} height={494 - (BAKKE - SK.h) - 20} fill={IK.magma} stroke="#7c2d12" strokeWidth={1.5} opacity={op(0.35 + 0.65 * s.stig)} />
        <rect x={ST.x - 8} y={BAKKE - ST.h} width={16} height={494 - (BAKKE - ST.h) - 20} fill="#e0603a" stroke="#7c2d12" strokeWidth={1.5} opacity={op(0.35 + 0.65 * s.stig)} />
        <Draper pts={[[SK.x, 478], [SK.x, BAKKE - SK.h + 6]]} farge={IK.magmaLys} antall={4} fase={f} r={4} opacity={s.stig} />
        <Draper pts={[[ST.x, 478], [ST.x, BAKKE - ST.h + 6]]} farge={IK.magmaLys} antall={5} fase={f} r={4} opacity={s.stig * (1 - s.dacitt)} />
        {/* basalt: gass slipper ut og lava renner */}
        <g opacity={op(s.basalt)}>
          <path d={linjeD(lavaPts)} stroke={IK.magma} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d={linjeD(lavaPts)} stroke={IK.magmaLys} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Strom pts={lavaPts} farge="#fff1c1" antall={5} fase={f} r={2.6} />
          <path d={`M${SK.x - 10} ${BAKKE - SK.h} q 4 -26 10 -34 q 6 8 10 34 Z`} fill={IK.magmaLys} stroke={IK.magma} strokeWidth={1.5} />
          <Draper pts={[[SK.x, BAKKE - SK.h - 30], [SK.x - 26, BAKKE - SK.h - 110]]} farge="#f8fafc" kant="#475569" antall={4} fase={(sek * 0.5) % 1} r={4} />
        </g>
        {/* dacitt: bobler fanget, trykk */}
        <g opacity={op(s.dacitt * (1 - s.eksplo))}>
          {[230, 268, 306, 344, 382, 420, 455].map((y, i) => (
            <circle key={y} cx={ST.x + (i % 2 ? 3 : -3)} cy={y} r={r1(bobleR * (0.7 + 0.3 * ((i * 7) % 3)) * 0.6)} fill="#f8fafc" stroke="#475569" strokeWidth={1} />
          ))}
          <Pil pts={[[ST.x + 12, 240], [ST.x + 44, 228]]} farge={IK.varmLys} w={3} />
          <Pil pts={[[ST.x - 12, 240], [ST.x - 44, 228]]} farge={IK.varmLys} w={3} />
          <Pil pts={[[ST.x, BAKKE - ST.h - 2], [ST.x, BAKKE - ST.h - 34]]} farge={IK.varmLys} w={3} />
        </g>
        {/* eksplosjon */}
        <g opacity={op(s.eksplo)}>
          {Array.from({ length: 9 }, (_, i) => {
            const t = i / 8;
            const y = BAKKE - ST.h - 10 - t * 128 * askeH;
            const r = (16 + t * 46) * (0.5 + 0.5 * askeH);
            return <circle key={i} cx={r1(ST.x - t * 40 + Math.sin(i * 1.7 + sek) * 4)} cy={r1(y)} r={r1(r)} fill={i % 2 ? "#6b7280" : "#9ca3af"} stroke="#374151" strokeWidth={1} opacity={0.92} />;
          })}
          {Array.from({ length: 14 }, (_, i) => (
            <circle key={i} cx={r1(ST.x - 60 - ((i * 37) % 160))} cy={r1(70 + ((i * 53 + sek * 30) % 120))} r={2} fill="#d1d5db" data-nocheck="" />
          ))}
          <path d={linjeD(pyroPts)} stroke="#9ca3af" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.95} />
          <path d={linjeD(pyroPts)} stroke="#d1d5db" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      </>
    );
  },
};

export const IndreVulkanFigur = lagFigur(def);
