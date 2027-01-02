/**
 * Figur 1.4 (Geofag 1, «Jordsystemene», «Vulkaner på kort sikt»): vulkanen på to klokker. Aske faller ut på
 * dager til uker, SO₂ blir til sulfataerosoler som kjøler overflaten i noen år, og CO₂ blir værende.
 *
 * Tall fra teksten: Pinatubo 15. juni 1991, 20 millioner tonn SO₂ til ca. 32 km høyde, ca. 0,5 °C kjøligere i
 * ca. tre år (Newhall mfl., 1997; USGS, u.å.). Vulkansk CO₂ 0,13–0,44 gigatonn per år (USGS, u.å.) mot
 * 37,8 gigatonn CO₂ fra fossilt brensel i 2024 (Friedlingstein mfl., 2026). Høydeaksen er i målestokk,
 * men vulkanen er forstørret, og bredden er ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil, Sol } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs, Vulkan } from "./indre-kit";
import { BG, L, Skala, tilfeldig } from "./bg-geo";

const ID = "jsv";
const BAKKE = 480;
const KM = 8.8; // piksler per km
const y = (km: number) => r1(BAKKE - km * KM);

type S = { utb: number; aske: number; so2: number; sol: number; co2: number };

const rA = tilfeldig(3);
const ASKE = Array.from({ length: 40 }, () => ({ x: 150 + rA() * 120, h: 6 + rA() * 26, r: 1.4 + rA() * 2.2 }));
const AERO = Array.from({ length: 90 }, () => ({ x: rA() * 960, km: 18 + rA() * 9, r: 1.2 + rA() * 1.6 }));
// CO₂ blandes i hele lufta. Punktene ligger på et forskjøvet rutenett, fri fra etiketten og stolpediagrammet.
const VH = 30; // vulkanens tegnede høyde i piksler
const CO2 = Array.from({ length: 24 }, (_, i) => ({ x: 90 + (i % 6) * 108 + (Math.floor(i / 6) % 2) * 40 + rA() * 30, km: [4, 22, 31, 41][Math.floor(i / 6)] + rA() * 4 })).concat([0, 1, 2, 3].map((i) => ({ x: 300 + i * 115 + rA() * 30, km: 9 + rA() * 2 })));

const etiketter: Lab[][] = [
  [
    L("Pinatubo, 15. juni 1991", 200, 150, { color: BG.varmLys, at: [200, y(31)], badge: [200, 150] }),
    L("utbruddssøylen når ca. 32 km", 420, 185, { color: BG.tekst, size: 13, at: [214, y(30)], badge: [420, 185] }),
    Skala("tropopausen, ca. 10–15 km", 840, y(13) - 8),
    Skala("stratosfæren", 840, y(30)),
    Skala("troposfæren", 840, y(5)),
  ],
  [
    L("askekornene er tunge", 420, y(16), { color: "#d6d3d1", at: [230, y(14)], badge: [420, y(16)] }),
    L("asken faller ut på dager til uker", 420, y(9), { color: "#d6d3d1", size: 13, at: [250, y(6)], badge: [420, y(9)] }),
    Skala("tropopausen, ca. 10–15 km", 840, y(13) - 8),
  ],
  [
    L("20 millioner tonn SO₂", 480, y(33), { color: BG.gul, at: [400, y(24)], badge: [480, y(33)] }),
    L("SO₂ blir til sulfataerosoler", 620, y(16), { color: BG.gul, at: [620, y(21)], badge: [620, y(16)] }),
    Skala("aerosolene spres rundt hele jorda", 480, 30),
  ],
  [
    L("aerosolene reflekterer sollys", 560, 60, { color: BG.gul, at: [700, y(24)], badge: [560, 60] }),
    L("ca. 0,5 °C kjøligere i ca. tre år", 520, 440, { color: BG.kaldLys, at: [520, BAKKE - 6], badge: [520, 440] }),
  ],
  [
    L("CO₂ blandes i hele lufta og blir værende", 420, y(16), { color: BG.varmLys, at: [420, y(11)], badge: [420, y(16)] }),
    L("drivhusgass: virker oppvarmende over lang tid", 480, 516, { color: BG.varmLys, size: 13, at: [470, BAKKE - 6], badge: [470, 516] }),
    Skala("gigatonn CO₂ per år", 860, 120),
  ],
];

const def: Def<S> = {
  id: "js-vulkan",
  tekst: {
    heading: "Vulkanen på to klokker: aske, SO₂ og CO₂",
    title:
      "En søyle av atmosfæren fra bakken til 50 km høyde, med troposfæren nederst og stratosfæren over. Vulkanen Pinatubo får et utbrudd 15. juni 1991, og søylen når ca. 32 km. Asken faller ut i løpet av dager til uker. SO₂ blir til sulfataerosoler som spres rundt jorda. Aerosolene reflekterer sollys, og overflaten blir ca. 0,5 °C kjøligere i ca. tre år. CO₂ blir værende i lufta. Til slutt sammenligner to stolper vulkanenes CO₂-utslipp per år med utslippene fra fossilt brensel i 2024.",
    caption: "",
  },
  faser: ["Utbruddet", "Asken faller ut", "SO₂ blir til aerosoler", "Mindre sollys", "CO₂ blir værende"],
  status: [
    "1. Pinatubo på Filippinene får et stort utbrudd 15. juni 1991. Utbruddssøylen med aske og gass når ca. 32 km opp, langt inn i stratosfæren.",
    "2. Askekornene er tunge. De faller ut i løpet av dager til uker, så asken har liten virkning på klimaet.",
    "3. SO₂ blir omdannet til sulfataerosoler, svært små dråper som svever. I stratosfæren blir det nesten ikke dannet regn, så aerosolene blir hengende og spres rundt hele jorda.",
    "4. Aerosolene reflekterer en del av sollyset tilbake mot verdensrommet. Mindre sollys når bakken, og overflaten blir ca. 0,5 °C kjøligere i ca. tre år.",
    "5. CO₂ er en drivhusgass som blandes i hele lufta og blir værende lenge. Vulkanene slipper likevel ut lite CO₂ sammenlignet med fossilt brensel, som stolpene viser.",
  ],
  bilder: [
    { utb: 0, aske: 0, so2: 0, sol: 0, co2: 0 },
    { utb: 1, aske: 0, so2: 0, sol: 0, co2: 0 },
    { utb: 0.4, aske: 1, so2: 0, sol: 0, co2: 0 },
    { utb: 0, aske: 0.2, so2: 1, sol: 0, co2: 0 },
    { utb: 0, aske: 0, so2: 1, sol: 1, co2: 0 },
    { utb: 0, aske: 0, so2: 0, sol: 0, co2: 1 },
  ],
  etiketter,
  keys: [
    { text: "aske", color: "#a8a29e", kind: "dot" },
    { text: "sulfataerosoler", color: BG.gul, kind: "dot" },
    { text: "CO₂", color: BG.varmLys, kind: "dot" },
  ],
  notes: ["Høydeaksen er i målestokk. Vulkanen er forstørret, og bredden er ikke i målestokk"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const fase = (sek * 0.3) % 1;
    const spredning = 0.25 + 0.75 * s.so2;
    const maks = 40; // gigatonn per år, full stolpe
    return (
      <>
        <IndreDefs id={ID}>
          <linearGradient id={ID + "-atm"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0b1830" />
            <stop offset="70%" stopColor="#1d3550" />
            <stop offset="100%" stopColor="#4d7697" />
          </linearGradient>
        </IndreDefs>
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-atm)"} data-nocheck="" />
        <path d={"M0 " + y(13) + " L960 " + y(13)} stroke={BG.skala} strokeDasharray="6 6" strokeWidth={1.2} opacity={0.6} data-nocheck="" />
        {[10, 20, 30, 40, 50].map((km) => (
          <g key={km} data-nocheck="">
            <path d={"M0 " + y(km) + " L14 " + y(km)} stroke={BG.skala} strokeWidth={1.2} />
            <text x={18} y={y(km) + 4} fontSize={11} fill={BG.skala}>{km + " km"}</text>
          </g>
        ))}
        <rect x={0} y={BAKKE} width={960} height={60} fill="#5c4a3d" data-nocheck="" />
        <rect x={0} y={BAKKE} width={960} height={6} fill="#3f6b45" data-nocheck="" />
        <Vulkan x={200} y={BAKKE} h={VH} w={130} aktiv={s.utb} />
        <g opacity={op(s.utb)}>
          <path d={"M193 " + (BAKKE - VH + 2) + " C170 " + y(12) + " 150 " + y(22) + " 160 " + y(30) + " Q200 " + y(34) + " 240 " + y(30) + " C250 " + y(22) + " 230 " + y(12) + " 207 " + (BAKKE - VH + 2) + " Z"} fill="#78716c" opacity={0.85} />
          <path d={"M200 " + (BAKKE - VH) + " L200 " + y(28)} stroke={BG.magmaLys} strokeWidth={3} opacity={0.5} data-nocheck="" />
        </g>
        <g opacity={op(s.aske)}>
          {ASKE.map((a, i) => (
            <circle key={i} cx={r1(a.x + 60 * s.aske)} cy={y(((a.h - 30 * s.aske * ((i % 3) + 1) / 3 - fase * 2) % 32 + 32) % 32)} r={a.r} fill="#a8a29e" data-nocheck="" />
          ))}
        </g>
        <g opacity={op(s.so2)}>
          {AERO.map((a, i) => {
            const x = 200 + (a.x - 200) * spredning;
            return <circle key={i} cx={r1(x)} cy={y(a.km)} r={a.r} fill={BG.gul} opacity={0.85} data-nocheck="" />;
          })}
        </g>
        <g opacity={op(s.sol)}>
          <Sol x={880} y={40} r={22} id={ID} />
          {[520, 640, 760].map((x, i) => (
            <g key={x}>
              <Pil pts={[[x + 120, 40], [x, y(22)]]} farge={BG.gul} w={3} />
              <Pil pts={[[x, y(22)], [x - 50, 40]]} farge={BG.gul} w={2.5} dash="5 5" />
              {i === 1 && <Pil pts={[[x, y(22)], [x - 70, BAKKE - 8]]} farge={BG.gul} w={1.6} opacity={0.6} />}
            </g>
          ))}
          <rect x={500} y={BAKKE - 2} width={40} height={0} data-nocheck="" />
        </g>
        <g opacity={op(s.co2)}>
          {CO2.map((c, i) => (
            <text key={i} x={r1(c.x + 8 * Math.sin(fase * 6.28 + i))} y={y(c.km)} fontSize={13} fontWeight={700} fill={BG.varmLys} data-nocheck="">
              CO₂
            </text>
          ))}
          <rect x={770} y={140} width={176} height={250} rx={10} fill="#0b1620" opacity={0.8} stroke={BG.skala} strokeWidth={1} />
          {[
            { navn: "vulkaner", verdi: 0.44, farge: BG.magmaLys, x: 800, tekst: "0,13–0,44" },
            { navn: "fossilt", verdi: 37.8, farge: BG.varmLys, x: 880, tekst: "37,8" },
          ].map((b) => {
            const h = Math.max(2, (b.verdi / maks) * 180);
            return (
              <g key={b.navn}>
                <rect x={b.x} y={r1(360 - h)} width={40} height={r1(h)} fill={b.farge} />
                <text x={b.x + 20} y={r1(352 - h)} fontSize={12} fontWeight={700} fill={BG.tekst} textAnchor="middle">{b.tekst}</text>
                <text x={b.x + 20} y={378} fontSize={12} fill={BG.skala} textAnchor="middle">{b.navn}</text>
              </g>
            );
          })}
        </g>
      </>
    );
  },
};

export const JsVulkanFigur = lagFigur(def);
