/**
 * Figur 5.1 (Geofag 1, «Tsunami», «Hva er en tsunami?»): forskjellen på en vindbølge og en tsunami.
 * Vindbølger berører først og fremst det øverste vannlaget (NOAA, u.å.-a). En tsunami går gjennom hele
 * vannsøylen, bølgelengden kan bli flere hundre kilometer, og ute på havet er den sjelden mer enn om lag én
 * meter høy (NOAA, u.å.-b). En tsunami er en serie bølger, og den første er ikke alltid den største (NOAA, u.å.-a, u.å.-c). Vannsøylen er ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala } from "./bg-geo";

const ID = "tsb";
const OVER = 150; // havflaten i ro
const BUNN = 470;
type S = { vind: number; loft: number; lang: number; serie: number };

const etiketter: Lab[][] = [
  [
    L("vindbølge: korte bølger i overflaten", 300, 80, { color: BG.tekst, at: [300, OVER - 8], badge: [300, 80] }),
    L("bare det øverste laget beveger seg", 640, 230, { color: BG.vann, at: [520, OVER + 30], badge: [640, 230] }),
    L("stille vann i dypet", 480, 400, { color: BG.dempet, at: [480, 380], badge: [480, 400] }),
  ],
  [
    L("havbunnen løftes brått", 480, 510, { color: BG.varmLys, at: [480, BUNN - 14], badge: [480, 510] }),
    L("hele vannsøylen flyttes", 700, 300, { color: BG.vann, at: [560, 300], badge: [700, 300] }),
    L("vannflaten løftes over kilden", 480, 70, { color: BG.tekst, at: [480, OVER - 14], badge: [480, 70] }),
  ],
  [
    L("bølgelengde: flere hundre km", 480, 60, { color: BG.tekst, at: [480, 92], badge: [480, 60] }),
    L("ute på havet: sjelden over ca. 1 m høy", 300, 250, { color: BG.vann, at: [250, OVER - 6], badge: [300, 250] }),
    L("skipet merker knapt bølgen", 760, 250, { color: BG.dempet, at: [720, OVER - 10], badge: [760, 250] }),
  ],
  [
    L("en serie bølger, ikke én", 480, 60, { color: BG.tekst, at: [480, OVER - 10], badge: [480, 60] }),
    L("bølgene brer seg ut til begge sider", 480, 330, { color: BG.vann, at: [480, 290], badge: [480, 330] }),
    Skala("den første bølgen er ikke alltid den største", 480, 420),
  ],
];

const def: Def<S> = {
  id: "ts-bolgetyper",
  tekst: {
    heading: "Vindbølge og tsunami",
    title:
      "Et snitt gjennom havet fra overflaten til bunnen. Først blåser vinden opp korte bølger, og bare det øverste vannlaget beveger seg i små sirkler. Så løftes havbunnen brått, og hele vannsøylen flyttes, fra bunnen til overflaten. Ute på havet blir tsunamien en svært lang og lav bølge, med bølgelengde på flere hundre kilometer og sjelden mer enn ca. én meter høy, så et skip merker den knapt. Til slutt brer en serie bølger seg ut til begge sider.",
    caption: "",
  },
  faser: ["Vindbølge", "Havbunnen løftes", "Lang og lav", "En serie bølger"],
  status: [
    "1. Vinden drar i overflaten og lager korte bølger. Vannet beveger seg i små sirkler som blir mindre nedover. Noen titalls meter ned er vannet nesten i ro.",
    "2. Når havbunnen løftes brått, flyttes hele vannsøylen over bruddet. Det er vannet selv som blir flyttet, fra bunnen til overflaten.",
    "3. Ute på havet blir tsunamien svært lang og lav. Bølgelengden kan være flere hundre kilometer, og bølgen er sjelden mer enn ca. én meter høy. Folk om bord merker den vanligvis ikke.",
    "4. Tsunamien er en serie bølger som brer seg ut fra kilden. Den første bølgen er ikke alltid den største.",
  ],
  bilder: [
    { vind: 0, loft: 0, lang: 0, serie: 0 },
    { vind: 1, loft: 0, lang: 0, serie: 0 },
    { vind: 0.2, loft: 1, lang: 0, serie: 0 },
    { vind: 0.2, loft: 1, lang: 1, serie: 0 },
    { vind: 0.2, loft: 1, lang: 1, serie: 1 },
  ],
  etiketter,
  keys: [
    { text: "vannets bevegelse", color: BG.vann, kind: "line" },
    { text: "havbunnen", color: "#8a6d4a", kind: "fill" },
  ],
  notes: ["Ikke i målestokk. Bølgehøyden er sterkt forstørret"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const f = (sek * 0.35) % 1;
    const xs = Array.from({ length: 121 }, (_, i) => i * 8);
    const tsu = (x: number) => {
      const smal = Math.exp(-(((x - 480) / 90) ** 2));
      const bred = Math.exp(-(((x - 480) / 200) ** 2));
      const enkel = 30 * smal * (1 - s.lang) + 34 * bred * s.lang;
      const d = 150 + 200 * f;
      const rekke = [0, 1, 2].reduce((sum, k) => sum + Math.exp(-(((Math.abs(x - 480) - d + k * 110) / 40) ** 2)) * (1 - k * 0.25), 0) * 14;
      return s.loft * (enkel * (1 - s.serie) + rekke * s.serie);
    };
    const yF = (x: number) => OVER - tsu(x) + 7 * s.vind * Math.sin((x / 70 + f) * Math.PI * 2);
    const flate = xs.map((x) => x + " " + r1(yF(x))).join(" L");
    const loftH = 16 * s.loft;
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill={"url(#" + ID + "-him)"} data-nocheck="" />
        <path d={"M" + flate + " L960 " + BUNN + " L0 " + BUNN + " Z"} fill={"url(#" + ID + "-hav)"} />
        <path d={"M" + flate} stroke="#bfe3f7" strokeWidth={2} fill="none" />
        <path d={"M0 " + BUNN + " L400 " + BUNN + " L420 " + (BUNN - loftH) + " L540 " + (BUNN - loftH) + " L560 " + BUNN + " L960 " + BUNN + " L960 540 L0 540 Z"} fill="#8a6d4a" stroke="#3b2a20" strokeWidth={1.5} />
        <g opacity={op(s.vind)}>
          {[0, 1, 2, 3].map((k) =>
            [120, 300, 660, 840].map((x) => {
              const r = 9 * Math.exp(-k * 0.9);
              const y = OVER + 14 + k * 26;
              const a = (f + x / 70) * Math.PI * 2;
              return (
                <g key={k + "-" + x} data-nocheck="">
                  <circle cx={x} cy={y} r={r1(r)} stroke={BG.vann} strokeWidth={1.2} fill="none" opacity={0.7} />
                  <circle cx={r1(x + r * Math.cos(a))} cy={r1(y + r * Math.sin(a))} r={2.4} fill="#f8fafc" />
                </g>
              );
            }),
          )}
        </g>
        <g opacity={op(s.loft * (1 - s.serie))}>
          {[200, 260, 320, 380, 440].map((y) =>
            [420, 540].map((x, i) => <Pil key={x + "-" + y} pts={i ? [[x, y], [x + 50, y]] : [[x, y], [x - 50, y]]} farge={BG.vann} w={3} />),
          )}
          <Pil pts={[[480, BUNN - 20], [480, BUNN - 60]]} farge={BG.varmLys} w={4} />
        </g>
        <g opacity={op(s.lang * (1 - s.serie))}>
          <path d="M150 92 L810 92" stroke={BG.tekst} strokeWidth={1.6} strokeDasharray="6 5" />
          <path d="M150 84 L150 100 M810 84 L810 100" stroke={BG.tekst} strokeWidth={1.6} />
          <g transform={"translate(720 " + r1(yF(720) - 14) + ")"}>
            <path d="M-30 0 L30 0 L22 12 L-22 12 Z" fill="#e5e7eb" stroke="#0b1620" strokeWidth={1} />
            <rect x={-8} y={-14} width={14} height={14} fill="#cbd5e1" />
          </g>
        </g>
        <g opacity={op(s.serie)}>
          <Pil pts={[[560, 290], [700, 290]]} farge={BG.vann} w={4} />
          <Pil pts={[[400, 290], [260, 290]]} farge={BG.vann} w={4} />
        </g>
      </>
    );
  },
};

export const TsBolgetyperFigur = lagFigur(def);
