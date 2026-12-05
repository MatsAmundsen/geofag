/**
 * Figur 6.13 (Geofag 1, «Bergarter og det geologiske kretsløpet», «Kretsløpet og platetektonikken»):
 * hvor de tre bergartsgruppene dannes langs plategrensene.
 *
 * Følger kapitteltekstens kilder: magma dannes ved midthavsrygger, over subduksjonssoner og der litosfæren
 * strekkes (Bryhni og Fossen, 2025). Langs plategrensene avsettes sedimenter som presses sammen og foldes,
 * og i fjellkjeder er det regional metamorfose (Fossen, 2024; SNL, 2025e). Eklogitt dannes ved svært høyt
 * trykk i subduksjons- og kollisjonssoner (Raade og Fossen, 2024; Raade, Bryhni mfl., 2025). Osloriften ga
 * larvikitt, rombeporfyr og hornfels (NGU, u.å.-i, u.å.-l; Bryhni, 2025b). Snittet er skjematisk, og
 * høydene er overdrevet.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Strom } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { Draper, IndreDefs, Vulkan } from "./indre-kit";
import { BG, L, type P } from "./bg-geo";

const ID = "bgp";
const HAV = 130;
const BUNN = 182;
const RYGG = 120;
const GROP = 470;
const LAND = 120;

type S = { rygg: number; sed: number; sub: number; bue: number; fjell: number; rift: number };

const slab = (t: number): P => [GROP + 300 * t, BUNN + 10 + 60 * t + 260 * t * t];
const TS = Array.from({ length: 21 }, (_, i) => i / 20);

const etiketter: Lab[][] = [
  [
    L("midthavsrygg: mantelen smelter", 140, 40, { color: BG.magmaLys, at: [RYGG, BUNN + 10], badge: [140, 40] }),
    L("basalt og gabbro: ny havbunn", 300, 250, { color: BG.magmatiskLys, at: [260, BUNN + 6], badge: [300, 250] }),
  ],
  [
    L("leire og kalkslam synker til bunns", 300, 90, { color: BG.sedimentaerLys, at: [330, BUNN - 6], badge: [300, 90] }),
    L("sedimentære lag på havbunnen", 260, 270, { color: BG.sedimentaerLys, size: 13, at: [400, BUNN - 3], badge: [260, 275] }),
  ],
  [
    L("platen synker: høyt trykk, lav temperatur", 330, 440, { color: BG.kaldLys, at: slab(0.55), badge: [320, 445] }),
    L("eklogitt", 650, 500, { color: "#fca5a5", at: slab(0.8), badge: [640, 505] }),
    L("vann frigjøres", 560, 300, { color: BG.vann, at: [600, 270], badge: [540, 300] }),
  ],
  [
    L("vann senker smeltepunktet: magma", 820, 330, { color: BG.magmaLys, at: [640, 250], badge: [830, 330] }),
    L("vulkaner og dypbergarter som granitt", 640, 40, { color: BG.magmatiskLys, at: [620, 66], badge: [640, 36] }),
  ],
  [
    L("fjellkjede: lagene foldes", 560, 40, { color: BG.tekst, at: [580, 90], badge: [560, 36] }),
    L("regional metamorfose: gneis", 820, 280, { color: BG.metamorfLys, at: [660, 200], badge: [830, 280] }),
    L("erosjon gir nye sedimenter", 380, 70, { color: BG.sedimentaerLys, size: 13, at: [500, 116], badge: [380, 66] }),
  ],
  [
    L("rift: jordskorpa strekkes", 860, 40, { color: BG.tekst, at: [870, 108], badge: [860, 36] }),
    L("larvikitt og rombeporfyr", 860, 290, { color: BG.magmatiskLys, at: [870, 190], badge: [860, 290] }),
    L("hornfels rundt magmaen", 860, 320, { color: BG.metamorfLys, size: 13, at: [900, 175], badge: [860, 322] }),
    L("i Norge: Oslofeltet", 860, 350, { color: BG.dempet, size: 13, badge: [860, 352] }),
  ],
];

const def: Def<S> = {
  id: "bg-plater",
  tekst: {
    heading: "Bergartene og platetektonikken",
    title:
      "Et skjematisk snitt fra en midthavsrygg til venstre, over en havbunnsplate, til en subduksjonssone under et kontinent og videre til en riftdal inne på kontinentet til høyre. Ved midthavsryggen smelter mantelen, og det dannes basalt og gabbro. På havbunnen legger det seg leire og kalkslam. I subduksjonssonen synker platen ned til høyt trykk, og basalten blir til eklogitt. Vann fra platen gir smelte som stiger opp og danner vulkaner og dypbergarter. Over subduksjonssonen dannes en fjellkjede der lagene foldes og omdannes til gneis, og erosjonen gir nye sedimenter. I riftdalen strekkes jordskorpa, og det dannes larvikitt, rombeporfyr og hornfels som i Oslofeltet.",
    caption: "",
  },
  faser: ["Midthavsrygg", "Havbunn", "Subduksjon", "Vulkanbue", "Fjellkjede", "Rift"],
  status: [
    "1. Ved midthavsryggen stiger varm mantel, trykket synker, og mantelen smelter delvis. Magmaen størkner til basalt på havbunnen og gabbro under. Det er magmatiske bergarter.",
    "2. Mens platen beveger seg bort fra ryggen, synker leire og skall av kalkorganismer ned på havbunnen. Lag på lag dannes det sedimenter som senere kan bli sedimentære bergarter.",
    "3. Ved dyphavsgropen synker den kalde platen ned i mantelen. Trykket øker raskere enn temperaturen, og basalt og gabbro blir omdannet til eklogitt. Det er en metamorf bergart.",
    "4. Vann fra platen som synker, senker smeltepunktet i mantelen over. Smelten stiger, bygger vulkaner og størkner i dypet til dypbergarter som granitt.",
    "5. Der platene presses sammen, foldes lagene, og jordskorpa blir tykk. Dypt i fjellkjeden blir bergartene omdannet til gneis ved regional metamorfose. Erosjonen fører nye sedimenter ut i havet.",
    "6. Der et kontinent strekkes, blir litosfæren tynnere, og mantelen smelter. I Osloriften dannet magmaen larvikitt i dypet og rombeporfyr på overflaten, og varmen omdannet berget rundt til hornfels.",
  ],
  bilder: [
    { rygg: 0, sed: 0, sub: 0, bue: 0, fjell: 0, rift: 0 },
    { rygg: 1, sed: 0, sub: 0, bue: 0, fjell: 0, rift: 0 },
    { rygg: 1, sed: 1, sub: 0, bue: 0, fjell: 0, rift: 0 },
    { rygg: 1, sed: 1, sub: 1, bue: 0, fjell: 0, rift: 0 },
    { rygg: 1, sed: 1, sub: 1, bue: 1, fjell: 0, rift: 0 },
    { rygg: 1, sed: 1, sub: 1, bue: 1, fjell: 1, rift: 0 },
    { rygg: 1, sed: 1, sub: 1, bue: 1, fjell: 1, rift: 1 },
  ],
  etiketter,
  keys: [
    { text: "magma og varm mantel", color: BG.magma, kind: "fill" },
    { text: "kald plate som synker", color: BG.kald, kind: "fill" },
    { text: "sediment", color: BG.sedimentaer, kind: "fill" },
    { text: "metamorf bergart", color: BG.metamorf, kind: "fill" },
  ],
  notes: ["Skjematisk snitt, høyder overdrevet"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.2) % 1;
    const sTopp = TS.map(slab);
    const sBunn = TS.map((t) => [slab(t)[0] - 46, slab(t)[1] + 30] as P);
    const slabD = `M${sTopp.map((p) => `${r1(p[0])} ${r1(p[1])}`).join(" L")} L${sBunn.slice().reverse().map((p) => `${r1(p[0])} ${r1(p[1])}`).join(" L")} Z`;
    const fjellH = 70 * s.fjell;
    const kont = `M${GROP} ${LAND + 20} L${GROP + 60} ${LAND} L540 ${r1(LAND - fjellH * 0.6)} L600 ${r1(LAND - fjellH)} L680 ${r1(LAND - fjellH * 0.7)} L760 ${LAND} L830 ${LAND} L850 ${r1(LAND + 22 * s.rift)} L890 ${r1(LAND + 22 * s.rift)} L910 ${LAND} L960 ${LAND} L960 ${r1(250 - 30 * s.rift)} L900 ${r1(250 - 40 * s.rift)} L820 250 L700 ${r1(260 + 50 * s.fjell)} L600 ${r1(250 + 60 * s.fjell)} L520 230 Z`;
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={`url(#${ID}-asteno)`} data-nocheck="" />
        <rect x={0} y={0} width={960} height={HAV} fill={`url(#${ID}-him)`} data-nocheck="" />
        <rect x={0} y={HAV} width={GROP + 40} height={BUNN - HAV} fill={`url(#${ID}-hav)`} data-nocheck="" />
        {/* havbunnsplate */}
        <path d={`M0 ${BUNN} L${GROP} ${BUNN + 10} L${GROP} ${BUNN + 70} L0 ${BUNN + 60} Z`} fill={BG.havbunn} />
        <path d={`M0 ${BUNN} L${GROP} ${BUNN + 10} L${GROP} ${BUNN + 22} L0 ${BUNN + 12} Z`} fill={BG.magmatisk} opacity={op(s.rygg)} />
        <path d={slabD} fill={BG.kald} opacity={0.85} stroke="#1e3a5f" strokeWidth={1.2} />
        {/* rygg: magma stiger */}
        <g opacity={op(s.rygg)}>
          <path d={`M${RYGG - 60} 540 Q ${RYGG} 300 ${RYGG} ${BUNN + 4} Q ${RYGG} 300 ${RYGG + 60} 540 Z`} fill={BG.varm} opacity={0.5} />
          <Draper pts={[[RYGG, 420], [RYGG, BUNN + 2]]} farge={BG.magma} antall={4} fase={fase} r={5} />
          <Pil pts={[[RYGG + 40, BUNN - 16], [RYGG + 130, BUNN - 13]]} farge={BG.bevegelse} w={4} />
          <Pil pts={[[RYGG - 40, BUNN - 16], [RYGG - 110, BUNN - 18]]} farge={BG.bevegelse} w={4} />
        </g>
        {/* sedimenter */}
        <g opacity={op(s.sed)}>
          <path d={`M${RYGG + 60} ${BUNN + 1} L${GROP} ${BUNN + 10} L${GROP} ${BUNN} L${RYGG + 60} ${BUNN - 2} Z`} fill={BG.sedimentaer} stroke="#5b4a2f" strokeWidth={0.8} />
          {[200, 260, 320, 380, 430].map((x, i) => (
            <circle key={x} cx={x} cy={r1(HAV + 10 + ((fase * 40 + i * 9) % 40))} r={2.2} fill={BG.sedimentaerLys} data-nocheck="" />
          ))}
        </g>
        {/* kontinent */}
        <path d={kont} fill={BG.kontinent} stroke="#5a4630" strokeWidth={1.5} />
        {/* metamorf rot i fjellkjeden */}
        <path d={`M540 ${r1(200 + 20 * s.fjell)} Q 600 ${r1(170 + 10 * s.fjell)} 720 ${r1(205 + 20 * s.fjell)} L700 ${r1(255 + 50 * s.fjell)} L600 ${r1(245 + 60 * s.fjell)} Z`} fill={BG.metamorf} opacity={op(s.fjell)} stroke="#3b2f55" strokeWidth={1.2} />
        <g opacity={op(s.fjell)}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${530 + i * 10} ${r1(LAND - 10 - i * 8)} q 15 -16 30 0 t 30 0 t 30 0 t 30 0`} stroke="#5a4630" strokeWidth={2} fill="none" />
          ))}
          <Pil pts={[[560, LAND - 70], [480, LAND - 4]]} farge={BG.sedimentaerLys} w={3} dash="6 5" />
        </g>
        {/* eklogitt i platen */}
        <g opacity={op(s.sub)}>
          {[0.72, 0.8, 0.88].map((t) => {
            const p = slab(t);
            return <circle key={t} cx={r1(p[0] - 20)} cy={r1(p[1] + 14)} r={8} fill="#b91c1c" stroke="#450a0a" strokeWidth={1.2} />;
          })}
          <Pil pts={[slab(0.15), slab(0.45)]} farge={BG.kald} w={5} />
          <Strom pts={[[560, 300], [600, 270], [630, 250]]} farge={BG.vann} antall={4} fase={fase} r={3.5} />
        </g>
        {/* vulkanbue */}
        <g opacity={op(s.bue)}>
          <path d={`M600 280 Q 640 230 ${620} ${r1(LAND - fjellH - 2)}`} stroke={BG.magma} strokeWidth={6} fill="none" />
          <Draper pts={[[640, 260], [630, 200], [622, 130]]} farge={BG.magma} antall={3} fase={fase} r={5} />
          <ellipse cx={630} cy={210} rx={26} ry={14} fill={BG.magmatisk} stroke="#4a1f14" strokeWidth={1.2} />
          <Vulkan x={620} y={r1(LAND - fjellH + 4)} h={40} w={80} aktiv={1} farge="#5b4a42" />
        </g>
        {/* rift */}
        <g opacity={op(s.rift)}>
          <path d="M870 260 Q 868 210 870 150" stroke={BG.magma} strokeWidth={6} fill="none" />
          <ellipse cx={870} cy={190} rx={28} ry={16} fill={BG.magmatisk} stroke="#4a1f14" strokeWidth={1.2} />
          <ellipse cx={870} cy={190} rx={40} ry={26} fill="none" stroke={BG.metamorfLys} strokeWidth={3} strokeDasharray="5 4" />
          <Vulkan x={870} y={LAND + 22} h={20} w={40} aktiv={1} farge="#5b4a42" />
          <Pil pts={[[820, LAND - 24], [770, LAND - 24]]} farge={BG.bevegelse} w={4} />
          <Pil pts={[[920, LAND - 24], [955, LAND - 24]]} farge={BG.bevegelse} w={4} />
        </g>
        <path d={`M0 ${HAV} L${GROP + 40} ${HAV}`} stroke="#bfe3f7" strokeOpacity={0.6} strokeWidth={1.2} data-nocheck="" />
      </>
    );
  },
};

export const BgPlaterFigur = lagFigur(def);
