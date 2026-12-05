/**
 * Geofag 1, «Jordskjelv og jordas indre»: de fire bølgetypene i en blokk av berggrunnen, med én markert
 * partikkel og banen den følger.
 *
 * P-bølgen presser sammen og strekker i bølgeretningen. S-bølgen rister på tvers. Love-bølgen rister bakken
 * sidelengs langs overflaten. Rayleigh-bølgen får partiklene til å gå i ellipser som blir mindre nedover, og
 * øverst går de mot bølgeretningen (bakoverrullende). Seismogrammet under viser rekkefølgen: P først, så S og
 * til slutt overflatebølgene med størst utslag (USGS, u.å.-a). Konstruert og ikke i målestokk.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { linjeD, op, type P } from "./klima-modell-geo";
import { GK, Spor, sus } from "./g1-fare-kit";

const X0 = 90;
const Y0 = 190;
const LX = 520;
const LZ = 220;
const BX = 140;
const BY = -100;
const LAMBDA = 0.34;
const MARK = { x: 0.56, y: 0, z: 0.1 };

type S = { p: number; s: number; l: number; r: number; gram: number };

function forskyv(x: number, y: number, z: number, s: S, t: number): [number, number, number] {
  const f = 2 * Math.PI * (x / LAMBDA - t);
  const ux = 0.04 * s.p * Math.sin(f) + 0.034 * s.r * Math.sin(f) * Math.exp(-z * 2.6);
  const uy = 0.1 * s.l * Math.sin(f) * Math.exp(-z * 3);
  const uz = 0.045 * s.s * Math.sin(f) - 0.048 * s.r * Math.cos(f) * Math.exp(-z * 2.6);
  return [ux, uy, uz];
}

function proj(x: number, y: number, z: number): P {
  return [r1(X0 + x * LX + y * BX), r1(Y0 + z * LZ + y * BY)];
}

function punkt(x: number, y: number, z: number, s: S, t: number): P {
  const [ux, uy, uz] = forskyv(x, y, z, s, t);
  return proj(x + ux, y + uy, z + uz);
}

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: GK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const RETNING = L("bølgen går denne veien", 410, 34, { color: GK.dempet, size: 13, badge: [300, 34] });
const MP = proj(MARK.x, MARK.y, MARK.z);
const markLab = (text: string, color: string) => L(text, 762, 300, { color, weight: 800, size: 13, at: [MP[0] + 16, MP[1] + 4], badge: [MP[0] + 46, MP[1] + 40], anchor: "start" });

const etiketter: Lab[][] = [
  [RETNING, L("P-bølge: presser sammen og strekker", 250, 140, { color: GK.pbolge, weight: 800, badge: [150, 140] }), markLab("partikkelen: fram og tilbake", GK.pbolge)],
  [RETNING, L("S-bølge: rister på tvers", 250, 140, { color: GK.sbolge, weight: 800, badge: [150, 140] }), markLab("partikkelen: opp og ned", GK.sbolge)],
  [RETNING, L("Love-bølge: rister bakken sidelengs", 250, 140, { color: GK.overflate, weight: 800, badge: [150, 140] }), markLab("partikkelen: til siden", GK.overflate)],
  [RETNING, L("Rayleigh-bølge: ruller som havbølger", 250, 140, { color: GK.overflate, weight: 800, badge: [150, 140] }), markLab("partikkelen: i en ellipse", GK.overflate), L("bevegelsen avtar nedover", 762, 380, { color: GK.overflateLys, size: 13, at: [proj(0.9, 0, 0.8)[0], proj(0.9, 0, 0.8)[1]], badge: [690, 400], anchor: "start" })],
  [RETNING, L("P først", 210, 525, { color: GK.pbolge, weight: 800, at: [220, 485], badge: [210, 525] }), L("S etter", 420, 525, { color: GK.sbolge, weight: 800, at: [420, 485], badge: [420, 525] }), L("overflatebølger: størst utslag", 720, 525, { color: GK.overflate, weight: 800, at: [700, 470], badge: [720, 525] })],
];

/** Seismogrammet: P (ravgult), S (lilla) og overflatebølger (rosa). Utslagene er bare relative. */
function gram(t: number) {
  const tp = 0.14;
  const ts = 0.36;
  const to = 0.58;
  let a = 0.6 * sus(t, 1.3);
  if (t > tp) a += 6 * Math.exp(-(t - tp) * 12) * Math.sin(t * 380) + 1.6 * Math.sin(t * 300);
  if (t > ts) a += 13 * Math.exp(-(t - ts) * 9) * Math.sin(t * 240);
  if (t > to) a += 24 * Math.exp(-(t - to) * 5) * Math.sin(t * 120);
  return a;
}

const def: Def<S> = {
  id: "g1-skjelv-bolger",
  tekst: {
    heading: "Fire bølgetyper i berggrunnen",
    title:
      "En blokk av berggrunnen tegnet skrått ovenfra, med et rutenett og én markert partikkel. Under blokken er et seismogram. Først går en P-bølge gjennom blokken: rutene presses sammen og strekkes i bølgeretningen, og partikkelen går fram og tilbake. Så kommer en S-bølge: rutene forskyves opp og ned på tvers av bølgeretningen. Deretter en Love-bølge, som rister overflaten sidelengs. Så en Rayleigh-bølge, der partikkelen går i en ellipse og bevegelsen avtar nedover. Til slutt viser seismogrammet at P-bølgen kommer først, S-bølgen etter og overflatebølgene sist med størst utslag.",
    caption: "",
  },
  faser: ["P-bølge", "S-bølge", "Love-bølge", "Rayleigh-bølge", "Seismogram"],
  status: [
    "1. P-bølgen er en kompresjonsbølge. Berget presses sammen og strekkes i samme retning som bølgen går, og partikkelen går fram og tilbake. P-bølger går gjennom både fast stoff og væske, i jordskorpa med ca. 6 km i sekundet.",
    "2. S-bølgen er en skjærbølge. Berget forskyves på tvers av bølgeretningen, her opp og ned. S-bølger går bare gjennom fast stoff, med ca. 3,5 km i sekundet i jordskorpa.",
    "3. Love-bølgen er en overflatebølge. Bakken rister sidelengs, på tvers av bølgeretningen, og bevegelsen er størst øverst. Slike sidelengse rystelser er særlig harde for bygninger.",
    "4. Rayleigh-bølgen ruller langs overflaten omtrent som en havbølge. Partikkelen går i en ellipse, og øverst går den mot bølgeretningen. Bevegelsen avtar med dybden.",
    "5. På seismogrammet kommer P-bølgen først og S-bølgen etter. Overflatebølgene kommer sist, men har størst utslag og varer lengst. Derfor er det de som rister husene mest.",
  ],
  bilder: [
    { p: 0, s: 0, l: 0, r: 0, gram: 0 },
    { p: 1, s: 0, l: 0, r: 0, gram: 0.26 },
    { p: 0, s: 1, l: 0, r: 0, gram: 0.5 },
    { p: 0, s: 0, l: 1, r: 0, gram: 0.78 },
    { p: 0, s: 0, l: 0, r: 1, gram: 1 },
    { p: 0, s: 0, l: 0, r: 0, gram: 1 },
  ],
  etiketter,
  keys: [
    { text: "P-bølge", color: GK.pbolge, kind: "fill" },
    { text: "S-bølge", color: GK.sbolge, kind: "fill" },
    { text: "overflatebølger (Love og Rayleigh)", color: GK.overflate, kind: "fill" },
    { text: "banen til den markerte partikkelen", color: GK.tekst, kind: "dash" },
  ],
  notes: ["Konstruert blokk, bevegelsene er sterkt overdrevet", "Seismogrammet viser bare relative utslag"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const t = sek * 0.45;
    const farge = s.p > 0.5 ? GK.pbolge : s.s > 0.5 ? GK.sbolge : GK.overflate;
    const aktiv = Math.min(1, s.p + s.s + s.l + s.r);
    const NX = 22;
    const NZ = 6;
    const NY = 4;
    // forsiden (y = 0): linjer langs x og langs z
    const front: string[] = [];
    for (let j = 0; j <= NZ; j++) {
      const z = j / NZ;
      const pts: P[] = [];
      for (let i = 0; i <= 60; i++) pts.push(punkt(i / 60, 0, z, s, t));
      front.push(linjeD(pts));
    }
    for (let i = 0; i <= NX; i++) {
      const x = i / NX;
      const pts: P[] = [];
      for (let j = 0; j <= 12; j++) pts.push(punkt(x, 0, j / 12, s, t));
      front.push(linjeD(pts));
    }
    // toppflaten (z = 0)
    const topp: string[] = [];
    for (let j = 0; j <= NY; j++) {
      const y = j / NY;
      const pts: P[] = [];
      for (let i = 0; i <= 60; i++) pts.push(punkt(i / 60, y, 0, s, t));
      topp.push(linjeD(pts));
    }
    for (let i = 0; i <= NX; i++) {
      const x = i / NX;
      const pts: P[] = [];
      for (let j = 0; j <= 6; j++) pts.push(punkt(x, j / 6, 0, s, t));
      topp.push(linjeD(pts));
    }
    // flater som polygon (omriss)
    const omrissFront: P[] = [];
    for (let i = 0; i <= 60; i++) omrissFront.push(punkt(i / 60, 0, 0, s, t));
    for (let j = 0; j <= 12; j++) omrissFront.push(punkt(1, 0, j / 12, s, t));
    for (let i = 60; i >= 0; i--) omrissFront.push(punkt(i / 60, 0, 1, s, t));
    for (let j = 12; j >= 0; j--) omrissFront.push(punkt(0, 0, j / 12, s, t));
    const omrissTopp: P[] = [];
    for (let i = 0; i <= 60; i++) omrissTopp.push(punkt(i / 60, 0, 0, s, t));
    for (let j = 0; j <= 6; j++) omrissTopp.push(punkt(1, j / 6, 0, s, t));
    for (let i = 60; i >= 0; i--) omrissTopp.push(punkt(i / 60, 1, 0, s, t));
    for (let j = 6; j >= 0; j--) omrissTopp.push(punkt(0, j / 6, 0, s, t));
    const side: P[] = [];
    for (let j = 0; j <= 12; j++) side.push(punkt(1, 0, j / 12, s, t));
    for (let j = 0; j <= 6; j++) side.push(punkt(1, j / 6, 1, s, t));
    for (let j = 12; j >= 0; j--) side.push(punkt(1, 1, j / 12, s, t));
    for (let j = 6; j >= 0; j--) side.push(punkt(1, j / 6, 0, s, t));
    // banen til den markerte partikkelen
    const bane: P[] = [];
    for (let i = 0; i <= 48; i++) {
      const tt = i / 48;
      const [ux, uy, uz] = forskyv(MARK.x, MARK.y, MARK.z, s, tt);
      bane.push(proj(MARK.x + ux, MARK.y + uy, MARK.z + uz));
    }
    const m = punkt(MARK.x, MARK.y, MARK.z, s, t);
    return (
      <>
        <rect x={0} y={0} width={960} height={540} fill="#0f1c29" data-nocheck="" />
        <Pil pts={[[300, 58], [540, 58]]} farge={GK.dempet} w={4} />
        <path d={`${linjeD(side)} Z`} fill="#4a3d33" stroke="#1c140f" strokeWidth={1.2} />
        <path d={`${linjeD(omrissFront)} Z`} fill="#6b5a4a" stroke="#1c140f" strokeWidth={1.2} />
        <path d={`${linjeD(omrissTopp)} Z`} fill="#5f7a4e" stroke="#1c140f" strokeWidth={1.2} />
        <g stroke="#e7cf9f" strokeWidth={1.3} fill="none" opacity={0.75}>
          {front.map((d, i) => (
            <path key={`f${i}`} d={d} />
          ))}
        </g>
        <g stroke="#d9f99d" strokeWidth={1.2} fill="none" opacity={0.6}>
          {topp.map((d, i) => (
            <path key={`t${i}`} d={d} />
          ))}
        </g>
        {/* den markerte partikkelen og banen */}
        <g opacity={op(aktiv)}>
          <path d={`${linjeD(bane)} Z`} fill="none" stroke={GK.tekst} strokeWidth={2.6} strokeDasharray="5 3" />
          <circle cx={m[0]} cy={m[1]} r={8} fill={farge} stroke="#0b1620" strokeWidth={2} />
        </g>
        {/* seismogram */}
        <Spor x={90} y={440} w={780} h={64} amp={gram} slutt={s.gram} />
        <g opacity={op(s.gram * 2)}>
          <line x1={100 + 0.14 * 760} y1={444} x2={100 + 0.14 * 760} y2={500} stroke="#b45309" strokeWidth={2} strokeDasharray="4 3" />
          <line x1={100 + 0.36 * 760} y1={444} x2={100 + 0.36 * 760} y2={500} stroke="#7e22ce" strokeWidth={2} strokeDasharray="4 3" opacity={op((s.gram - 0.36) * 8)} />
          <line x1={100 + 0.58 * 760} y1={444} x2={100 + 0.58 * 760} y2={500} stroke="#be123c" strokeWidth={2} strokeDasharray="4 3" opacity={op((s.gram - 0.58) * 8)} />
        </g>
      </>
    );
  },
};

export const G1SkjelvBolgerFigur = lagFigur(def);
