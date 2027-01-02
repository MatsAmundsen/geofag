/**
 * Figur 1.7 (Geofag 1, «Jordsystemene», «Hvilken tidsskala?»): vekselvirkningene ordnet på en logaritmisk
 * tidsakse fra minutter til hundrevis av millioner år. Spennene følger tabellen i kapitlet: Pinatubo-kjølingen
 * ca. tre år (Newhall mfl., 1997), den trege sløyfen i balanse etter noen hundre tusen år (Kump mfl., 2000) og
 * karbon gjennom den trege sløyfen på 100–200 millioner år (NASA, 2011), det raske kretsløpet på dager til noen tusen år (Vestgarden og Aarnes, 2026). Istidssyklusene og de andre spennene
 * er omtrentlige.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { op } from "./klima-modell-geo";
import { IndreDefs } from "./indre-kit";
import { BG, L, Skala } from "./bg-geo";

const ID = "jst";
const MIN = 60;
const TIME = 3600;
const DOGN = 86400;
const AAR = 3.156e7;
const X0 = 60;
const X1 = 920;
const lg0 = Math.log10(MIN) - 0.2;
const lg1 = Math.log10(3e8 * AAR);
const xT = (sek: number) => r1(X0 + ((Math.log10(sek) - lg0) / (lg1 - lg0)) * (X1 - X0));

const SFARE = { geo: "#c8a97e", hydro: BG.vann, atmo: "#c4b5fd", kryo: BG.is, bio: "#86efac" } as const;
type Sf = keyof typeof SFARE;

const RADER: { steg: number; fra: number; til: number; y: number; sf: Sf; navn: string }[] = [
  { steg: 1, fra: MIN, til: TIME, y: 110, sf: "geo", navn: "skred" },
  { steg: 1, fra: 3 * TIME, til: 4 * DOGN, y: 150, sf: "hydro", navn: "flomtopp" },
  { steg: 2, fra: 2 * DOGN, til: 2000 * AAR, y: 190, sf: "bio", navn: "det raske karbonkretsløpet" },
  { steg: 2, fra: 1 * AAR, til: 3 * AAR, y: 226, sf: "atmo", navn: "SO₂-kjøling etter Pinatubo" },
  { steg: 2, fra: 2 * AAR, til: 50 * AAR, y: 260, sf: "kryo", navn: "brefront" },
  { steg: 2, fra: 2 * AAR, til: 50 * AAR, y: 294, sf: "hydro", navn: "elveløp" },
  { steg: 3, fra: 200 * AAR, til: 8000 * AAR, y: 328, sf: "hydro", navn: "raviner og innsjø som fylles" },
  { steg: 4, fra: 1e4 * AAR, til: 1e5 * AAR, y: 364, sf: "kryo", navn: "innlandsis fram og tilbake" },
  { steg: 5, fra: 2e5 * AAR, til: 6e5 * AAR, y: 402, sf: "atmo", navn: "treg sløyfe i balanse" },
  { steg: 5, fra: 1e8 * AAR, til: 2e8 * AAR, y: 440, sf: "geo", navn: "karbon gjennom treg sløyfe" },
];

const AKSE: [number, string][] = [
  [MIN, "minutt"], [TIME, "time"], [DOGN, "døgn"], [AAR, "år"], [100 * AAR, "100 år"], [1e4 * AAR, "10 000 år"], [1e6 * AAR, "1 mill. år"], [1e8 * AAR, "100 mill. år"],
];

const lab = (r: (typeof RADER)[number], tekst: string, venstre = false): Lab => {
  const xa = xT(r.fra);
  const xb = xT(r.til);
  const midt = (xa + xb) / 2;
  const tx = venstre ? xa - 12 : xb + 12;
  return L(tekst, tx, r.y + 5, { anchor: venstre ? "end" : "start", color: SFARE[r.sf], size: 13, at: [r1(xb - xa > 150 ? xb - 10 : midt), r.y], badge: [r1(Math.max(30, Math.min(930, midt))), r.y - 18] });
};

const etiketter: Lab[][] = [1, 2, 3, 4, 5].map((k) =>
  RADER.filter((r) => r.steg <= k).map((r) => lab(r, r.navn, r.steg >= 5)),
);
etiketter[0].push(Skala("logaritmisk akse: lik avstand betyr like mange ganger lengre tid", 480, 30));

const def: Def<S> = {
  id: "js-tidsskala",
  tekst: {
    heading: "Fra minutter til millioner av år",
    title:
      "En logaritmisk tidsakse fra ett minutt til 300 millioner år. Steg for steg kommer det til stolper for vekselvirkninger med ulik tidsskala: skred og flomtopp på minutter til døgn, det raske karbonkretsløpet på dager til noen tusen år, SO₂-kjøling etter Pinatubo i ca. tre år, brefront og elveløp på år til tiår, raviner og innsjøer som fylles på århundrer til årtusener, innlandsis fram og tilbake på 10 000–100 000 år, den trege karbonsløyfen i balanse etter noen hundre tusen år og karbon gjennom den trege sløyfen på 100–200 millioner år. Fargen viser hvilken sfære som driver endringen.",
    caption: "",
  },
  faser: ["Minutter til døgn", "Måneder til tiår", "Århundrer og årtusener", "Istidene", "Den trege sløyfen"],
  status: [
    "1. Noen vekselvirkninger skjer svært raskt. Et skred går på minutter, og en flomtopp passerer på timer til dager.",
    "2. Planter tar opp og gir fra seg karbon gjennom året, men noe karbon blir i trær og jord i tiår eller lenger. Kjølingen etter Pinatubo varte i ca. tre år, og brefronter og elveløp endrer seg over år til tiår.",
    "3. Raviner graves ut, og innsjøer fylles med sediment over århundrer til årtusener.",
    "4. Innlandsisene har vokst og smeltet igjen gjennom kvartær. Én runde tar titusener av år.",
    "5. Den trege karbonsløyfen trenger noen hundre tusen år på å komme i balanse etter en endring. Karbonet bruker 100–200 millioner år på hele veien gjennom sløyfen.",
  ],
  bilder: [
    { a: 0, b: 0, c: 0, d: 0, e: 0 },
    { a: 1, b: 0, c: 0, d: 0, e: 0 },
    { a: 1, b: 1, c: 0, d: 0, e: 0 },
    { a: 1, b: 1, c: 1, d: 0, e: 0 },
    { a: 1, b: 1, c: 1, d: 1, e: 0 },
    { a: 1, b: 1, c: 1, d: 1, e: 1 },
  ],
  etiketter,
  keys: [
    { text: "geosfæren", color: SFARE.geo, kind: "fill" },
    { text: "hydrosfæren", color: SFARE.hydro, kind: "fill" },
    { text: "atmosfæren", color: SFARE.atmo, kind: "fill" },
    { text: "kryosfæren", color: SFARE.kryo, kind: "fill" },
    { text: "biosfæren", color: SFARE.bio, kind: "fill" },
  ],
  notes: ["Logaritmisk tidsakse. Spennene er omtrentlige"],
  viewBox: "0 0 960 540",
  tegn: (s) => {
    const vis = [s.a, s.b, s.c, s.d, s.e];
    return (
      <>
        <IndreDefs id={ID} />
        <rect x={0} y={0} width={960} height={540} fill="#0f1d2b" data-nocheck="" />
        {AKSE.map(([t, navn]) => (
          <g key={navn} data-nocheck="">
            <path d={"M" + xT(t) + " 70 L" + xT(t) + " 470"} stroke={BG.skala} strokeOpacity={0.18} strokeWidth={1} />
            <path d={"M" + xT(t) + " 470 L" + xT(t) + " 480"} stroke={BG.skala} strokeWidth={1.4} />
            <text x={xT(t)} y={500} fontSize={13} fill={BG.skala} textAnchor="middle">{navn}</text>
          </g>
        ))}
        <path d={"M" + X0 + " 470 L" + X1 + " 470"} stroke={BG.skala} strokeWidth={2} />
        {RADER.map((r, i) => {
          const v = vis[r.steg - 1];
          const xa = xT(r.fra);
          const xb = xa + (xT(r.til) - xa) * Math.max(0.02, v);
          return <rect key={i} x={xa} y={r.y - 9} width={r1(Math.max(6, xb - xa))} height={18} rx={9} fill={SFARE[r.sf]} opacity={op(v)} />;
        })}
      </>
    );
  },
};
type S = { a: number; b: number; c: number; d: number; e: number };

export const JsTidsskalaFigur = lagFigur(def);
