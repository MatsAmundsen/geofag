/**
 * Figur 6.4 (Naturfag, kapittel 6): den inverse kvadratloven (stegfigur, 3 trinn).
 * Den samme energien fra en punktkilde går gjennom 1, 4 og 9 ruter ved 1, 2 og 3 m, så intensiteten blir I, I/4 og I/9
 * (Nave, u.å.). Tegningen er skjematisk.
 */
import { NatStegFigur, Pil, T, type NatStegCtx } from "./nat-kit";
import { Panel } from "./nat-bolge-kit";
import { BK, r1 } from "./nat-bolge-util";

const HEADING = "Figur 6.4 – Intensiteten avtar med kvadratet av avstanden";
const CAPTION =
  "Energien fra en punktkilde fordeler seg på et stadig større areal. Ved dobbel avstand fordeles den samme energien på fire ganger så stort areal, og ved tredobbel avstand på ni ganger så stort areal. Intensiteten blir derfor I, I/4 og I/9 (Nave, u.å.). Tegningen er skjematisk.";
const TITLE =
  "En lyskilde til venstre sender stråler som sprer seg mot høyre. Ved 1 m går strålene gjennom én rute, ved 2 m gjennom en flate på 2 ganger 2, altså 4 ruter, og ved 3 m gjennom 3 ganger 3, altså 9 ruter. Et søylediagram viser intensiteten per rute: I ved 1 m, I/4 ved 2 m og I/9 ved 3 m.";
const FASER = ["1 m", "2 m", "3 m"];
const STATUS = [
  "1. Ved 1 m går all energien i strålebunten gjennom én rute. Intensiteten der kaller vi I.",
  "2. Ved 2 m er den samme energien fordelt på 2 · 2 = 4 ruter. Hver rute får en firedel: I/4.",
  "3. Ved 3 m er energien fordelt på 3 · 3 = 9 ruter. Hver rute får en nidel: I/9. Intensiteten avtar med kvadratet av avstanden.",
];
type S = { r1: number; r2: number; r3: number };
const BILDER: S[] = [
  { r1: 0, r2: 0, r3: 0 },
  { r1: 1, r2: 0, r3: 0 },
  { r1: 1, r2: 1, r3: 0 },
  { r1: 1, r2: 1, r3: 1 },
];

type Geo = { W: number; H: number; fs: number; kx: number; ky: number; d: number; rute: number; skr: number; bx: number; by: number; bw: number; bh: number };
const BRED: Geo = { W: 960, H: 500, fs: 18, kx: 60, ky: 230, d: 170, rute: 46, skr: 0.45, bx: 640, by: 60, bw: 300, bh: 360 };
const SMAL: Geo = { W: 360, H: 640, fs: 15, kx: 26, ky: 170, d: 92, rute: 28, skr: 0.45, bx: 30, by: 360, bw: 300, bh: 240 };

/** Rutenett n × n i perspektiv (skrå flate) med midtpunkt (cx, cy). */
function Rutenett({ cx, cy, n, rute, skr, farge, opacity }: { cx: number; cy: number; n: number; rute: number; skr: number; farge: string; opacity: number }) {
  const h = n * rute;
  const w = n * rute * skr;
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  const linjer: string[] = [];
  for (let i = 0; i <= n; i++) {
    // vannrette linjer (skrå i perspektiv)
    linjer.push("M" + r1(x0) + " " + r1(y0 + i * rute) + " L" + r1(x0 + w) + " " + r1(y0 + i * rute - w * 0.35));
    linjer.push("M" + r1(x0 + (i * w) / n) + " " + r1(y0 - (i * w * 0.35) / n) + " L" + r1(x0 + (i * w) / n) + " " + r1(y0 + h - (i * w * 0.35) / n));
  }
  return (
    <g opacity={r1(opacity)}>
      <path
        d={"M" + r1(x0) + " " + r1(y0) + " L" + r1(x0 + w) + " " + r1(y0 - w * 0.35) + " L" + r1(x0 + w) + " " + r1(y0 + h - w * 0.35) + " L" + r1(x0) + " " + r1(y0 + h) + " Z"}
        fill={farge}
        fillOpacity={0.14}
      />
      <path d={linjer.join(" ")} stroke={farge} strokeWidth={2} fill="none" />
    </g>
  );
}

function Tegning({ ctx, g }: { ctx: NatStegCtx<S>; g: Geo }) {
  const { scale, s, small } = ctx;
  const fs = g.fs;
  const synlig = [s.r1, s.r2, s.r3];
  const farger = [BK.gul, BK.bolge2, BK.rod];
  // ytterkantene til strålebunten (gjennom hjørnene på den største flaten)
  const n3 = 3;
  const xs = [1, 2, 3].map((n) => g.kx + n * g.d);
  const halv = (n: number) => (n * g.rute) / 2;
  const maks = Math.max(...synlig.map((v, i) => (v > 0.02 ? i + 1 : 0)), 1);
  const xm = xs[maks - 1];
  const hm = halv(maks);
  const wm = maks * g.rute * g.skr;
  return (
    <>
      <Panel x={8} y={8} w={g.W - 16} h={g.H - 16} />
      {/* strålebunten */}
      <path
        d={"M" + g.kx + " " + g.ky + " L" + r1(xm - wm / 2) + " " + r1(g.ky - hm) + " L" + r1(xm - wm / 2) + " " + r1(g.ky + hm) + " Z"}
        fill={BK.gul}
        fillOpacity={0.08}
        stroke={BK.gul}
        strokeOpacity={0.5}
        strokeWidth={1.5}
      />
      <line x1={g.kx} y1={g.ky} x2={r1(xm + wm / 2)} y2={r1(g.ky - hm - wm * 0.35)} stroke={BK.gul} strokeOpacity={0.4} strokeWidth={1.5} />
      <line x1={g.kx} y1={g.ky} x2={r1(xm + wm / 2)} y2={r1(g.ky + hm - wm * 0.35)} stroke={BK.gul} strokeOpacity={0.4} strokeWidth={1.5} />
      <circle cx={g.kx} cy={g.ky} r={small ? 10 : 14} fill="#fff7d6" stroke={BK.gul} strokeWidth={3} />
      <T x={g.kx - (small ? 8 : 10)} y={g.ky + (small ? 36 : 44)} size={fs} scale={scale} fill={BK.gul} weight={700}>
        kilde
      </T>
      {[1, 2, 3].map((n, i) => (
        <g key={n}>
          <Rutenett cx={xs[i]} cy={g.ky} n={n} rute={g.rute} skr={g.skr} farge={farger[i]} opacity={Math.max(0.12, synlig[i])} />
          <T x={xs[i]} y={g.ky + halv(n3) + (small ? 26 : 34)} size={fs} scale={scale} anchor="middle" fill={farger[i]} weight={700} opacity={Math.max(0.35, synlig[i])}>
            {n + " m"}
          </T>
          {!small ? (
            <T x={xs[i]} y={g.ky - halv(n3) - 30} size={fs} scale={scale} anchor="middle" fill={farger[i]} opacity={Math.max(0.35, synlig[i])}>
              {n === 1 ? "1 rute" : n * n + " ruter"}
            </T>
          ) : null}
        </g>
      ))}
      <Pil x1={g.kx + 20} y1={g.ky + halv(n3) + (small ? 50 : 62)} x2={xs[2] + 20} y2={g.ky + halv(n3) + (small ? 50 : 62)} farge={BK.dempet} bredde={2} spiss={10} />
      <T x={(g.kx + xs[2]) / 2} y={g.ky + halv(n3) + (small ? 72 : 90)} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
        avstand fra kilden
      </T>
      {/* søyler */}
      <T x={g.bx} y={g.by} size={fs} scale={scale} weight={700}>
        Intensitet per rute
      </T>
      <line x1={g.bx} y1={g.by + g.bh} x2={g.bx + g.bw} y2={g.by + g.bh} stroke={BK.akse} strokeWidth={2} />
      {[1, 2, 3].map((n, i) => {
        const hBar = ((g.bh - 70) * 1) / (n * n);
        const bw = g.bw / 5;
        const x = g.bx + 20 + i * (bw + 30);
        const y = g.by + g.bh - hBar * synlig[i];
        return (
          <g key={n} opacity={r1(Math.max(0.2, synlig[i]))}>
            <rect x={r1(x)} y={r1(y)} width={r1(bw)} height={r1(hBar * synlig[i])} fill={farger[i]} rx={4} />
            <T x={r1(x + bw / 2)} y={r1(y - 10)} size={fs} scale={scale} anchor="middle" fill={farger[i]} weight={700}>
              {n === 1 ? "I" : "I/" + n * n}
            </T>
            <T x={r1(x + bw / 2)} y={g.by + g.bh + (small ? 24 : 30)} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
              {n + " m"}
            </T>
          </g>
        );
      })}
    </>
  );
}

export function NatIntensitetFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  return (
    <NatStegFigur
      id="nat-intensitet"
      heading={heading}
      caption={caption}
      title={TITLE}
      faser={FASER}
      status={STATUS}
      bilder={BILDER}
      bred={"0 0 " + BRED.W + " " + BRED.H}
      smal={"0 0 " + SMAL.W + " " + SMAL.H}
    >
      {(ctx) => <Tegning ctx={ctx} g={ctx.small ? SMAL : BRED} />}
    </NatStegFigur>
  );
}
