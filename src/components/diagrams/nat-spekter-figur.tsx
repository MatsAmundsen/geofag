/**
 * Figur 6.9 (Naturfag, kapittel 6): det elektromagnetiske spekteret (statisk, logaritmisk akse).
 * Grenser etter tabellen i 6.4: radiobølger 1 mm–20 km («Radiobølger», u.å.), mikrobølger 1 mm–30 cm (Grøn, 2025),
 * infrarød 0,7 µm–1 mm (Holtebekk mfl., u.å.), synlig ca. 400–750 nm (Grøn, u.å.), UV ca. 4–400 nm (Holtebekk, u.å.-c),
 * røntgen 0,01–10 nm og gamma under ca. 0,01 nm (Holtebekk og Linder, u.å.). Frekvens f = c / λ (Linder og Skaar, 2026).
 * Grensen for ionisering er tegnet mellom UV og røntgen slik DSA (2023a) deler inn; NASA (2010) regner også noe UV som ioniserende.
 * FD1-puss: den stiplede ioniseringslinjen er brutt bak etiketten «10 nm» i bred utforming, og etikettene i den smale
 * utformingen har litt mer luft mellom linjene.
 */
import { useId } from "react";
import { NatFigur, T, type NatCtx } from "./nat-kit";
import { figureFont } from "./isbre-kit";
import { BK, r1 } from "./nat-bolge-util";

const HEADING = "Figur 6.9 – Det elektromagnetiske spekteret";
const CAPTION =
  "Elektromagnetiske bølger ordnet etter bølgelengde og frekvens. Aksen er logaritmisk: Hvert hovedmerke betyr hundre ganger kortere bølgelengde. Grensene mellom typene er omtrentlige. Den stiplede linjen viser grensen for ioniserende stråling slik Direktoratet for strålevern og atomsikkerhet deler inn (DSA, 2023a). Kilder: se tabellen i 6.4 og NASA (2010).";
const TITLE =
  "Et bånd delt i felt fra lange radiobølger til venstre (eller øverst på mobil) til korte gammastråler til høyre (nederst). Rekkefølgen er radiobølger med mikrobølger som en del, infrarød stråling, et smalt felt med synlig lys i regnbuefarger, ultrafiolett stråling, røntgenstråling og gammastråling. Under båndet en akse for bølgelengde fra 10 km til 1 pikometer og en akse for frekvens. En stiplet linje mellom UV og røntgen markerer grensen mellom ikke-ioniserende og ioniserende stråling.";

const L0 = 4.5; // log10(λ / m) lengst til venstre
const L1 = -12.5;
type Band = { navn: string; fra: number; til: number; farge: string; eksempel: string[] };
// fra/til er log10(λ / m), fra lang til kort bølgelengde
const BAND: Band[] = [
  { navn: "Radiobølger", fra: Math.log10(2e4), til: -3, farge: "#1e5a7a", eksempel: ["radio, TV, mobil, wifi"] },
  { navn: "Infrarød", fra: -3, til: Math.log10(7.5e-7), farge: "#7a2e2e", eksempel: ["varmestråling"] },
  { navn: "Synlig lys", fra: Math.log10(7.5e-7), til: Math.log10(4e-7), farge: "url(#REGNBUE)", eksempel: [] },
  { navn: "UV", fra: Math.log10(4e-7), til: -8, farge: "#5b3b8c", eksempel: ["sollys, solarium"] },
  { navn: "Røntgen", fra: -8, til: -11, farge: "#3f4d5e", eksempel: ["røntgenbilder"] },
  { navn: "Gamma", fra: -11, til: L1, farge: "#5a4a1e", eksempel: ["radioaktive stoffer"] },
];
const LAMBDA_MERKER: [number, string][] = [
  [4, "10 km"],
  [2, "100 m"],
  [0, "1 m"],
  [-2, "1 cm"],
  [-4, "0,1 mm"],
  [-6, "1 µm"],
  [-8, "10 nm"],
  [-10, "0,1 nm"],
  [-12, "1 pm"],
];
// Eksponenten tegnes med <tspan> i stedet for Unicode-hevet skrift, så alle eksponentene får samme skrift og vekt.
// Eksponenten er minst 12 CSS-piksler: figureFont løfter størrelsen når figuren er smal, og ellers er den 0,7 av grunnfonten.
const potens = (n: number, fs: number, scale: number) => (
  <>
    10
    <tspan baselineShift="super" fontSize={figureFont(fs * 0.7, scale)}>
      {n}
    </tspan>
  </>
);
const F_MERKER = [4, 6, 8, 10, 12, 14, 16, 18, 20];
const LOG_C = Math.log10(2.998e8);
const IONGRENSE = -8;
const REGNBUE = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#6366f1", "#8b5cf6"];

function Bred({ ctx, rid }: { ctx: NatCtx; rid: string }) {
  const { scale } = ctx;
  const fs = 18;
  const x0 = 40;
  const x1 = 920;
  const pxd = (x1 - x0) / (L0 - L1);
  const X = (l: number) => r1(x0 + (L0 - l) * pxd);
  const by = 170;
  const bh = 60;
  const visA = X(Math.log10(7.5e-7));
  const visB = X(Math.log10(4e-7));
  const zoom = { x: 500, y: 92, w: 190, h: 26 };
  const aksY = by + bh + 34;
  const fY = aksY + 74;
  return (
    <>
      <defs>
        <linearGradient id={rid} x1="0" x2="1" y1="0" y2="0">
          {REGNBUE.map((c, i) => (
            <stop key={c} offset={i / (REGNBUE.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <T x={x0} y={34} size={fs} scale={scale} fill={BK.dempet}>
        ← lang bølgelengde, lav frekvens
      </T>
      <T x={x1} y={34} size={fs} scale={scale} fill={BK.dempet} anchor="end">
        kort bølgelengde, høy frekvens →
      </T>
      {/* forstørret synlig lys */}
      <rect x={zoom.x} y={zoom.y} width={zoom.w} height={zoom.h} fill={"url(#" + rid + ")"} rx={4} />
      <path d={"M" + zoom.x + " " + (zoom.y + zoom.h) + " L" + visA + " " + by + " M" + (zoom.x + zoom.w) + " " + (zoom.y + zoom.h) + " L" + visB + " " + by} stroke={BK.dempet} strokeWidth={1.5} />
      <T x={zoom.x + zoom.w / 2} y={zoom.y - 12} size={fs} scale={scale} fill={BK.sum} anchor="middle" weight={700}>
        Synlig lys
      </T>
      <T x={zoom.x - 8} y={zoom.y + 20} size={fs} scale={scale} fill={BK.dempet} anchor="end">
        750 nm
      </T>
      <T x={zoom.x + zoom.w + 8} y={zoom.y + 20} size={fs} scale={scale} fill={BK.dempet}>
        400 nm
      </T>
      {/* mikrobølger som del av radioområdet */}
      <path d={"M" + X(Math.log10(0.3)) + " " + (by - 8) + " v-12 H" + X(-3) + " v12"} stroke={BK.bolge} strokeWidth={2} fill="none" />
      <T x={(X(Math.log10(0.3)) + X(-3)) / 2} y={by - 30} size={fs} scale={scale} fill={BK.bolge} anchor="middle">
        mikrobølger
      </T>
      {/* båndet */}
      {BAND.map((b) => (
        <rect key={b.navn} x={X(b.fra)} y={by} width={r1(X(b.til) - X(b.fra))} height={bh} fill={b.farge.replace("REGNBUE", rid)} />
      ))}
      <rect x={x0} y={by} width={x1 - x0} height={bh} fill="none" stroke={BK.kant} strokeWidth={1.5} />
      {BAND.filter((b) => b.navn !== "Synlig lys").map((b) => (
        <T key={b.navn} x={(X(b.fra) + X(b.til)) / 2} y={by + bh / 2 + 7} size={fs} scale={scale} fill={BK.sum} anchor="middle" weight={700}>
          {b.navn}
        </T>
      ))}
      {/* bølgelengdeakse */}
      <line x1={x0} y1={aksY - 14} x2={x1} y2={aksY - 14} stroke={BK.akse} strokeWidth={1.5} />
      {Array.from({ length: 17 }, (_, i) => 4 - i).map((l) => (
        <line key={l} x1={X(l)} y1={aksY - 14} x2={X(l)} y2={aksY - (l % 2 === 0 ? 24 : 20)} stroke={BK.akse} strokeWidth={1.5} />
      ))}
      {LAMBDA_MERKER.map(([l, t]) => (
        <T key={l} x={X(l)} y={aksY + 10} size={fs} scale={scale} fill={BK.sum} anchor="middle">
          {t}
        </T>
      ))}
      <T x={x0} y={aksY + 36} size={fs} scale={scale} fill={BK.dempet}>
        bølgelengde λ
      </T>
      {/* frekvensakse */}
      <line x1={x0} y1={fY - 14} x2={x1} y2={fY - 14} stroke={BK.akse} strokeWidth={1.5} />
      {F_MERKER.map((n) => {
        const x = X(LOG_C - n);
        return (
          <g key={n}>
            <line x1={x} y1={fY - 14} x2={x} y2={fY - 24} stroke={BK.akse} strokeWidth={1.5} />
            <T x={x} y={fY + 10} size={fs} scale={scale} fill={BK.gul} anchor="middle">
              {potens(n, fs, scale)}
            </T>
          </g>
        );
      })}
      <T x={x0} y={fY + 36} size={fs} scale={scale} fill={BK.dempet}>
        frekvens f i hertz (Hz)
      </T>
      {/* ioniseringsgrense */}
      {/* linjen er brutt bak etiketten «10 nm» på bølgelengdeaksen */}
      <line x1={X(IONGRENSE)} y1={by - 16} x2={X(IONGRENSE)} y2={aksY - 12} stroke={BK.rod} strokeWidth={2.5} strokeDasharray="8 6" />
      <line x1={X(IONGRENSE)} y1={aksY + 20} x2={X(IONGRENSE)} y2={fY + 66} stroke={BK.rod} strokeWidth={2.5} strokeDasharray="8 6" />
      <T x={X(IONGRENSE) - 10} y={fY + 62} size={fs} scale={scale} fill={BK.rod} anchor="end" weight={700}>
        ikke-ioniserende
      </T>
      <T x={X(IONGRENSE) + 10} y={fY + 62} size={fs} scale={scale} fill={BK.rod} weight={700}>
        ioniserende
      </T>
      {/* eksempler */}
      {BAND.filter((b) => b.eksempel.length).map((b) => {
        const mid = (X(b.fra) + X(b.til)) / 2;
        const gamma = b.navn === "Gamma";
                return (
          <T
            key={b.navn}
            x={gamma ? x1 + 20 : mid}
            y={by + bh + 216 + (b.navn === "UV" || gamma ? 28 : 0)}
            size={fs}
            scale={scale}
            fill={BK.sum}
            anchor={gamma ? "end" : "middle"}
          >
            {b.eksempel[0]}
          </T>
        );
      })}
      <T x={x0} y={524} size={fs} scale={scale} fill={BK.dempet}>
        Grensene mellom typene er omtrentlige. NASA regner også noe UV som ioniserende.
      </T>
    </>
  );
}

function Smal({ ctx, rid }: { ctx: NatCtx; rid: string }) {
  const { scale } = ctx;
  const fs = 15;
  const y0 = 64;
  const pyd = 44;
  const Y = (l: number) => r1(y0 + (L0 - l) * pyd);
  const bx = 132;
  const bw = 40;
  const hx = bx + bw + 12;
  const vis = (Y(Math.log10(7.5e-7)) + Y(Math.log10(4e-7))) / 2;
  const tekster: { y: number; t: string; farge: string; vekt?: number }[] = [
    { y: Y(2.4), t: "Radiobølger", farge: BK.sum, vekt: 700 },
    { y: Y(2.4) + 22, t: "radio, TV,", farge: BK.dempet },
    { y: Y(2.4) + 44, t: "mobil, wifi", farge: BK.dempet },
    { y: Y(-1.6) + 5, t: "mikrobølger", farge: BK.bolge },
    { y: Y(-4.6), t: "Infrarød", farge: BK.sum, vekt: 700 },
    { y: Y(-4.6) + 22, t: "varmestråling", farge: BK.dempet },
    { y: vis + 3, t: "Synlig lys", farge: BK.sum, vekt: 700 },
    { y: Y(-6.85) + 2, t: "UV", farge: BK.sum, vekt: 700 },
    { y: Y(-6.85) + 22, t: "sollys, solarium", farge: BK.dempet },
    { y: Y(-9.3), t: "Røntgen", farge: BK.sum, vekt: 700 },
    { y: Y(-9.3) + 22, t: "røntgenbilder", farge: BK.dempet },
    { y: Y(-11.5), t: "Gamma", farge: BK.sum, vekt: 700 },
    { y: Y(-11.5) + 22, t: "radioaktive stoffer", farge: BK.dempet },
  ];
  return (
    <>
      <defs>
        <linearGradient id={rid} x1="0" x2="0" y1="0" y2="1">
          {REGNBUE.map((c, i) => (
            <stop key={c} offset={i / (REGNBUE.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <T x={8} y={22} size={fs} scale={scale} fill={BK.dempet}>
        ↑ lang bølgelengde, lav frekvens
      </T>
      {BAND.map((b) => (
        <rect key={b.navn} x={bx} y={Y(b.fra)} width={bw} height={r1(Y(b.til) - Y(b.fra))} fill={b.farge.replace("REGNBUE", rid)} />
      ))}
      <rect x={bx} y={y0} width={bw} height={r1(Y(L1) - y0)} fill="none" stroke={BK.kant} strokeWidth={1.5} />
      <path d={"M" + (bx + bw + 4) + " " + Y(Math.log10(0.3)) + " h6 V" + Y(-3) + " h-6"} stroke={BK.bolge} strokeWidth={2} fill="none" />
      <line x1={bx - 4} y1={y0} x2={bx - 4} y2={Y(L1)} stroke={BK.akse} strokeWidth={1.5} />
      {Array.from({ length: 17 }, (_, i) => 4 - i).map((l) => (
        <line key={l} x1={bx - 4} y1={Y(l)} x2={bx - (l % 2 === 0 ? 14 : 10)} y2={Y(l)} stroke={BK.akse} strokeWidth={1.5} />
      ))}
      {LAMBDA_MERKER.map(([l, t]) => (
        <T key={l} x={bx - 20} y={Y(l) + 5} size={fs} scale={scale} fill={BK.sum} anchor="end">
          {t}
        </T>
      ))}
      <T x={8} y={y0 + 2} size={fs} scale={scale} fill={BK.dempet}>
        λ
      </T>
      {tekster.map((t) => (
        <T key={t.t} x={hx} y={t.y} size={fs} scale={scale} fill={t.farge} weight={t.vekt ?? 600}>
          {t.t}
        </T>
      ))}
      <line x1={bx - 2} y1={Y(IONGRENSE)} x2={352} y2={Y(IONGRENSE)} stroke={BK.rod} strokeWidth={2.5} strokeDasharray="8 6" />
      <T x={352} y={Y(IONGRENSE) - 10} size={fs} scale={scale} fill={BK.rod} anchor="end" weight={700}>
        ikke-ioniserende ↑
      </T>
      <T x={352} y={Y(IONGRENSE) + 22} size={fs} scale={scale} fill={BK.rod} anchor="end" weight={700}>
        ioniserende ↓
      </T>
      <T x={8} y={Y(L1) + 30} size={fs} scale={scale} fill={BK.dempet}>
        ↓ kort bølgelengde, høy frekvens
      </T>
      <T x={8} y={Y(L1) + 62} size={fs} scale={scale} fill={BK.dempet}>
        Grensene er omtrentlige. NASA regner
      </T>
      <T x={8} y={Y(L1) + 82} size={fs} scale={scale} fill={BK.dempet}>
        også noe UV som ioniserende.
      </T>
    </>
  );
}

export function NatSpekterFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  const rid = "regnbue" + useId().replace(/:/g, "");
  return (
    <NatFigur id="nat-spekter" heading={heading} caption={caption} title={TITLE} bred="0 0 960 540" smal="0 0 360 940">
      {(ctx) => (ctx.small ? <Smal ctx={ctx} rid={rid} /> : <Bred ctx={ctx} rid={rid} />)}
    </NatFigur>
  );
}
