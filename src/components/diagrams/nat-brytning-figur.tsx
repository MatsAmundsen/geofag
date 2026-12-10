/**
 * Figur 6.6 (Naturfag, kapittel 6): brytning når bølgefarten endres (stegfigur, 3 trinn).
 * Bølgefrontene kommer skrått inn med θ₁ = 40° mot innfallsloddet. I stoff 2 er farten 0,6 av farten i stoff 1, så
 * bølgelengden blir kortere og sin θ₂ = 0,6 · sin θ₁, θ₂ ≈ 23° (Holtsmark og Skaar, u.å.). Tallene er valgt for figuren.
 * FD1-puss: stoff 2 har i tillegg til den mørkere flaten et svakt prikkmønster, så forskjellen ikke bare vises med farge,
 * og bakgrunnen bak etikettene følger tekstlengden.
 */
import { useId } from "react";
import { figureFont } from "./isbre-kit";
import { NatStegFigur, Pil, T, type NatStegCtx } from "./nat-kit";
import { Panel } from "./nat-bolge-kit";
import { BK, r1 } from "./nat-bolge-util";

const HEADING = "Figur 6.6 – Brytning: bølgen endrer retning når farten endres";
const CAPTION =
  "Når bølgefronten kommer skrått inn i et stoff der farten er lavere, bremses den delen som kommer først inn. Bølgelengden blir kortere, og bølgen svinger inn mot innfallsloddet (Holtsmark og Skaar, u.å.). Slik brytes lys som går fra luft til glass, og havbølger som kommer inn på grunt vann. Tallene er valgt for figuren.";
const TITLE =
  "Et vannrett skille deler figuren i stoff 1 øverst, der bølgefarten er høy, og stoff 2 nederst, der farten er lavere. Rette bølgefronter kommer skrått inn ovenfra. I stoff 2 ligger frontene tettere, altså kortere bølgelengde, og de har en annen retning. En stråle vinkelrett på frontene viser retningen: 40 grader mot innfallsloddet i stoff 1 og omtrent 23 grader i stoff 2.";
const FASER = ["Skrått inn", "Kortere bølgelengde", "Ny retning"];
const STATUS = [
  "1. Bølgefrontene kommer skrått inn mot grenseflaten. Strålen viser retningen bølgen går i, vinkelrett på frontene.",
  "2. I stoff 2 er farten lavere. Frekvensen er den samme, så bølgelengden blir kortere, og frontene ligger tettere.",
  "3. Den delen av fronten som kommer først inn, bremses først. Bølgen svinger inn mot innfallsloddet, og vinkelen blir mindre: Bølgen er brutt.",
];
type S = { inn: number; ut: number; retning: number };
const BILDER: S[] = [
  { inn: 1, ut: 0, retning: 0 },
  { inn: 1, ut: 0, retning: 0 },
  { inn: 1, ut: 1, retning: 0 },
  { inn: 1, ut: 1, retning: 1 },
];
const TH1 = (40 * Math.PI) / 180;
const FORHOLD = 0.6;
const TH2 = Math.asin(FORHOLD * Math.sin(TH1));

type Geo = { W: number; H: number; fs: number; X0: number; B: number; lam: number; top: number; bunn: number };
const BRED: Geo = { W: 960, H: 520, fs: 18, X0: 470, B: 270, lam: 70, top: 16, bunn: 504 };
const SMAL: Geo = { W: 360, H: 620, fs: 15, X0: 170, B: 320, lam: 48, top: 8, bunn: 612 };

function Fronter({ g, th, lam, t, fra, til }: { g: Geo; th: number; lam: number; t: number; fra: number; til: number }) {
  const d = { x: Math.sin(th), y: Math.cos(th) };
  const e = { x: Math.cos(th), y: -Math.sin(th) };
  const linjer: string[] = [];
  const frac = t - Math.floor(t);
  for (let k = fra; k <= til; k++) {
    const sPos = lam * (k + frac);
    const p = { x: g.X0 + d.x * sPos, y: g.B + d.y * sPos };
    linjer.push("M" + r1(p.x - e.x * 1400) + " " + r1(p.y - e.y * 1400) + " L" + r1(p.x + e.x * 1400) + " " + r1(p.y + e.y * 1400));
  }
  return <path d={linjer.join(" ")} stroke={BK.bolge} strokeWidth={3} fill="none" />;
}

function Tegning({ ctx, g, uid }: { ctx: NatStegCtx<S>; g: Geo; uid: string }) {
  const { scale, s, sek, small } = ctx;
  const fs = g.fs;
  const t = sek / 1.6;
  const lam2 = g.lam * FORHOLD;
  const L1 = (g.B - g.top - 40) / Math.cos(TH1);
  const L2 = (g.bunn - g.B - 40) / Math.cos(TH2);
  const A = { x: g.X0 - Math.sin(TH1) * L1, y: g.B - Math.cos(TH1) * L1 };
  const C = { x: g.X0 + Math.sin(TH2) * L2, y: g.B + Math.cos(TH2) * L2 };
  const kf = small ? 0.62 : 0.8;
  const Cgammel = { x: g.X0 + Math.sin(TH1) * L2 * kf, y: g.B + Math.cos(TH1) * L2 * kf };
  const bue = (r: number, th: number, ned: boolean) => {
    const sx = g.X0;
    const sy = ned ? g.B + r : g.B - r;
    const ex = ned ? g.X0 + r * Math.sin(th) : g.X0 - r * Math.sin(th);
    const ey = ned ? g.B + r * Math.cos(th) : g.B - r * Math.cos(th);
    return "M" + r1(sx) + " " + r1(sy) + " A" + r + " " + r + " 0 0 " + (ned ? 0 : 0) + " " + r1(ex) + " " + r1(ey);
  };
  // Bakgrunnen bak etiketten følger tekstlengden (omtrent 0,44 em per tegn i halvfet tekst, med figureFont-minstestørrelsen).
  // figureFont gir fs når skalaen er 0 (serverrendring), så bakgrunnsrektanglene ikke får ±Infinity.
  const fsEff = figureFont(fs, scale);
  const etikett = (x: number, y: number, tekst: string, farge: string, anchor: "start" | "end" = "start", _w = 0) => {
    const w = Math.ceil(tekst.length * fsEff * 0.44);
    return (
    <g>
      <rect x={anchor === "start" ? x - 8 : x - w - 8} y={y - fs - 4} width={w + 16} height={fs + 14} rx={6} fill={BK.flate} opacity={0.9} />
      <T x={x} y={y} size={fs} scale={scale} fill={farge} anchor={anchor} weight={700}>
        {tekst}
      </T>
    </g>
    );
  };
  return (
    <>
      <defs>
        <clipPath id={uid + "-1"}>
          <rect x={16} y={g.top} width={g.W - 32} height={g.B - g.top} />
        </clipPath>
        <clipPath id={uid + "-2"}>
          <rect x={16} y={g.B} width={g.W - 32} height={g.bunn - g.B} />
        </clipPath>
        <pattern id={uid + "-prikk"} width={14} height={14} patternUnits="userSpaceOnUse">
          <circle cx={3.5} cy={3.5} r={1.6} fill={BK.sum} opacity={0.3} />
          <circle cx={10.5} cy={10.5} r={1.6} fill={BK.sum} opacity={0.3} />
        </pattern>
      </defs>
      <Panel x={8} y={g.top} w={g.W - 16} h={g.B - g.top} />
      <rect x={8} y={g.B} width={g.W - 16} height={g.bunn - g.B} rx={12} fill="#1d3140" stroke={BK.kant} strokeWidth={1.5} />
      {/* svakt prikkmønster i stoff 2: forskjellen vises ikke bare med farge */}
      <rect x={9} y={g.B + 1} width={g.W - 18} height={g.bunn - g.B - 2} rx={11} fill={"url(#" + uid + "-prikk)"} />
      <g clipPath={"url(#" + uid + "-1)"} opacity={r1(s.inn)}>
        <Fronter g={g} th={TH1} lam={g.lam} t={t} fra={-14} til={-1} />
      </g>
      <g clipPath={"url(#" + uid + "-2)"} opacity={r1(Math.max(0.1, s.ut))}>
        <Fronter g={g} th={TH2} lam={lam2} t={t} fra={0} til={22} />
      </g>
      <line x1={8} y1={g.B} x2={g.W - 8} y2={g.B} stroke={BK.sum} strokeWidth={2.5} />
      {/* innfallslodd og stråler */}
      <line x1={g.X0} y1={g.top + 24} x2={g.X0} y2={g.bunn - 16} stroke={BK.sum} strokeWidth={2} strokeDasharray="8 7" />
      <Pil x1={A.x} y1={A.y} x2={g.X0} y2={g.B} farge={BK.gul} bredde={4} spiss={16} />
      <g opacity={r1(s.retning)}>
        <line x1={g.X0} y1={g.B} x2={Cgammel.x} y2={Cgammel.y} stroke={BK.gul} strokeWidth={2} strokeDasharray="5 7" opacity={0.7} />
        <Pil x1={g.X0} y1={g.B} x2={C.x} y2={C.y} farge={BK.gul} bredde={4} spiss={16} />
        <path d={bue(small ? 52 : 70, TH1, false)} fill="none" stroke={BK.gul} strokeWidth={2.5} />
        <path d={bue(small ? 60 : 84, TH2, true)} fill="none" stroke={BK.gul} strokeWidth={2.5} />
        {etikett(g.X0 - (small ? 18 : 26), g.B - (small ? 60 : 80), "40°", BK.gul, "end", small ? 30 : 36)}
        {etikett(g.X0 + (small ? 12 : 18), g.B + (small ? 82 : 110), small ? "ca. 23°" : "ca. 23°", BK.gul, "start", small ? 58 : 70)}
        {small ? (
          <>
            {etikett(Cgammel.x + 8, Cgammel.y - 4, "uten", BK.dempet, "start", 36)}
            {etikett(Cgammel.x + 8, Cgammel.y + 18, "brytning", BK.dempet, "start", 66)}
          </>
        ) : (
          etikett(Cgammel.x + 10, Cgammel.y - 6, "uten brytning", BK.dempet, "start", 128)
        )}
      </g>
      {etikett(small ? 22 : 30, g.top + (small ? 28 : 36), small ? "Stoff 1: høy fart" : "Stoff 1: høy bølgefart (luft, dypt vann)", BK.sum, "start", small ? 136 : 360)}
      {etikett(small ? 22 : 30, g.bunn - (small ? 16 : 20), small ? "Stoff 2: lav fart" : "Stoff 2: lav bølgefart (glass, grunt vann)", BK.sum, "start", small ? 132 : 366)}
      <g opacity={r1(s.ut)}>
        {etikett(g.W - (small ? 22 : 30), g.top + (small ? 28 : 36), small ? "lang λ" : "lang bølgelengde", BK.bolge, "end", small ? 58 : 150)}
        {etikett(g.W - (small ? 22 : 30), g.bunn - (small ? 16 : 20), small ? "kortere λ" : "kortere bølgelengde", BK.bolge, "end", small ? 80 : 172)}
      </g>
      {!small ? etikett(g.X0 + 12, g.top + 36, "innfallslodd", BK.sum, "start", 110) : null}
    </>
  );
}

export function NatBrytningFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <NatStegFigur
      id="nat-brytning"
      heading={heading}
      caption={caption}
      title={TITLE}
      faser={FASER}
      status={STATUS}
      bilder={BILDER}
      bred={"0 0 " + BRED.W + " " + BRED.H}
      smal={"0 0 " + SMAL.W + " " + SMAL.H}
    >
      {(ctx) => <Tegning ctx={ctx} g={ctx.small ? SMAL : BRED} uid={uid} />}
    </NatStegFigur>
  );
}
