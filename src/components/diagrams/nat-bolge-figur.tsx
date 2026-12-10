/**
 * Figur 6.1 (Naturfag, kapittel 6 Bølger og trådløs kommunikasjon): fra svingning til bølge (stegfigur, 4 trinn).
 * Kula svinger med amplitude A og periode T. Utslag mot tid gir perioden. Tauet viser bølgelengden λ, og en bølgetopp
 * flytter seg én bølgelengde på én periode, så v = f · λ (Ormestad og Hofstad, 2024; Grøn, u.å.). Skjematisk, ikke i målestokk.
 */
import { NatStegFigur, T, type NatStegCtx } from "./nat-kit";
import { Maal, Panel } from "./nat-bolge-kit";
import { BK, r1, sinusSti } from "./nat-bolge-util";

const HEADING = "Figur 6.1 – Fra svingning til bølge";
const CAPTION =
  "En svingning har amplitude A og periode T. Når svingningen brer seg langs et tau, blir den en bølge med bølgelengde λ. På én periode flytter bølgen seg én bølgelengde, og derfor er v = f · λ (Ormestad og Hofstad, 2024; Grøn, u.å.). Tegningen er skjematisk.";
const TITLE =
  "Øverst til venstre henger en kule i en fjær og svinger opp og ned rundt en stiplet likevektsstilling. Amplituden A er avstanden fra likevektsstillingen til ytterstillingen. Øverst til høyre er utslaget tegnet mot tiden som en bølgeform, og perioden T er avstanden mellom to topper. Nederst rister en hånd et tau, og bølgen brer seg mot høyre. Bølgelengden λ er avstanden mellom to topper. Et merket punkt på tauet beveger seg bare opp og ned. I siste trinn følger en markør en bølgetopp som flytter seg én bølgelengde på én periode: v = λ / T = f · λ.";
const FASER = ["Svingning", "Periode", "Bølge", "Bølgefart"];
const STATUS = [
  "1. Kula svinger opp og ned rundt likevektsstillingen. Det største utslaget fra likevektsstillingen er amplituden A.",
  "2. Tegner vi utslaget mot tiden, får vi en bølgeform. Tiden for én hel svingning er perioden T, og frekvensen er f = 1/T.",
  "3. Hånden setter tauet i svingning, og bølgen brer seg bortover. Hvert punkt på tauet svinger bare opp og ned. Avstanden mellom to topper er bølgelengden λ.",
  "4. På én periode T flytter en bølgetopp seg nøyaktig én bølgelengde λ. Bølgefarten er derfor v = λ / T = f · λ.",
];
type S = { tid: number; tau: number; fart: number };
const BILDER: S[] = [
  { tid: 0, tau: 0, fart: 0 },
  { tid: 0, tau: 0, fart: 0 },
  { tid: 1, tau: 0, fart: 0 },
  { tid: 1, tau: 1, fart: 0 },
  { tid: 1, tau: 1, fart: 1 },
];
/** Perioden i animasjonen, i sekunder. */
const TP = 2.4;

type Geo = {
  W: number;
  H: number;
  fs: number;
  a: { x: number; y: number; w: number; h: number; kx: number; y0: number; A: number };
  b: { x: number; y: number; w: number; h: number; t0: number; t1: number; y0: number; A: number; per: number };
  c: { x: number; y: number; w: number; h: number; x0: number; x1: number; y0: number; A: number; lam: number; punkt: number };
};
const BRED: Geo = {
  W: 960,
  H: 580,
  fs: 18,
  a: { x: 16, y: 16, w: 300, h: 270, kx: 120, y0: 170, A: 62 },
  b: { x: 332, y: 16, w: 612, h: 270, t0: 380, t1: 920, y0: 160, A: 62, per: 210 },
  c: { x: 16, y: 302, w: 928, h: 262, x0: 70, x1: 920, y0: 440, A: 52, lam: 290, punkt: 640 },
};
const SMAL: Geo = {
  W: 360,
  H: 900,
  fs: 15,
  a: { x: 8, y: 8, w: 344, h: 250, kx: 90, y0: 150, A: 52 },
  b: { x: 8, y: 270, w: 344, h: 250, t0: 50, t1: 340, y0: 400, A: 52, per: 118 },
  c: { x: 8, y: 532, w: 344, h: 360, x0: 40, x1: 344, y0: 700, A: 42, lam: 150, punkt: 250 },
};

function Fjaer({ x, y1, y2 }: { x: number; y1: number; y2: number }) {
  const n = 12;
  const pts: string[] = ["M" + x + " " + r1(y1)];
  for (let i = 1; i < n; i++) {
    const y = y1 + ((y2 - y1) * i) / n;
    pts.push("L" + r1(x + (i % 2 ? 14 : -14)) + " " + r1(y));
  }
  pts.push("L" + x + " " + r1(y2));
  return <path d={pts.join(" ")} fill="none" stroke={BK.dempet} strokeWidth={3} strokeLinejoin="round" />;
}

function Tegning({ ctx, g }: { ctx: NatStegCtx<S>; g: Geo }) {
  const { scale, s, sek, small } = ctx;
  const fs = g.fs;
  const t = sek / TP;
  const utslag = Math.sin(2 * Math.PI * t);
  const { a, b, c } = g;
  const kuleY = a.y0 - a.A * utslag;
  const toppY = a.y + 46;
  // tidsgraf: utslag mot tid, med en penn som følger tiden
  const tidSti = sinusSti({ x0: b.t0, x1: b.t1, y0: b.y0, A: b.A, lambda: b.per });
  const penX = b.t0 + ((t % ((b.t1 - b.t0) / b.per)) * b.per);
  const penY = b.y0 - b.A * Math.sin(2 * Math.PI * ((penX - b.t0) / b.per));
  // tauet: bølgen går mot høyre
  const tauSti = sinusSti({ x0: c.x0, x1: c.x1, y0: c.y0, A: c.A, lambda: c.lam, fase: t });
  const yPaaTau = (x: number) => c.y0 - c.A * Math.sin(2 * Math.PI * ((x - c.x0) / c.lam - t));
  // en bølgetopp: (x − x0)/λ − t = 1/4 + k
  const frac = t - Math.floor(t);
  const topp0 = c.x0 + c.lam * (0.25 + frac);
  return (
    <>
      {/* A: svingning */}
      <Panel x={a.x} y={a.y} w={a.w} h={a.h} />
      <T x={a.x + 14} y={a.y + 28} size={fs} scale={scale} weight={700}>
        Én svingning
      </T>
      <line x1={a.kx - 40} y1={toppY} x2={a.kx + 40} y2={toppY} stroke={BK.akse} strokeWidth={4} />
      <Fjaer x={a.kx} y1={toppY} y2={kuleY - 18} />
      <line x1={a.x + 14} y1={a.y0} x2={a.x + a.w - 14} y2={a.y0} stroke={BK.dempet} strokeWidth={1.5} strokeDasharray="6 6" />
      <circle cx={a.kx} cy={r1(kuleY)} r={18} fill={BK.bolge2} stroke="#0b1620" strokeWidth={2} />
      <Maal
        x1={a.kx + 52}
        y1={a.y0}
        x2={a.kx + 52}
        y2={a.y0 - a.A}
        farge={BK.gul}
        tekst="A"
        scale={scale}
        size={fs}
        tx={a.kx + 66}
        ty={a.y0 - a.A / 2 + 6}
        anchor="start"
      />
      <T x={a.kx + 90} y={a.y0 - a.A / 2 + 6} size={fs} scale={scale} fill={BK.gul} weight={600}>
        amplitude
      </T>
      <T x={a.x + a.w - 14} y={a.y0 + 30} size={fs - 2} scale={scale} fill={BK.dempet} anchor="end" weight={600}>
        likevektsstilling
      </T>

      {/* B: utslag mot tid */}
      <g opacity={r1(0.25 + 0.75 * s.tid)}>
        <Panel x={b.x} y={b.y} w={b.w} h={b.h} />
        <T x={b.x + 14} y={b.y + 28} size={fs} scale={scale} weight={700}>
          {small ? "Utslag mot tid" : "Utslaget tegnet mot tiden"}
        </T>
        <line x1={b.t0} y1={b.y0} x2={b.t1} y2={b.y0} stroke={BK.akse} strokeWidth={2} />
        <line x1={b.t0} y1={b.y0 - b.A - 22} x2={b.t0} y2={b.y0 + b.A + 12} stroke={BK.akse} strokeWidth={2} />
        <T x={b.t1} y={b.y0 + b.A + 34} size={fs - 2} scale={scale} fill={BK.dempet} anchor="end">
          tid →
        </T>
        <path d={tidSti} fill="none" stroke={BK.bolge2} strokeWidth={3} opacity={r1(s.tid)} />
        {s.tid > 0.5 ? <circle cx={r1(penX)} cy={r1(penY)} r={7} fill={BK.sum} /> : null}
        <g opacity={r1(s.tid)}>
          <Maal
            x1={b.t0 + b.per * 0.25}
            y1={b.y0 - b.A - 16}
            x2={b.t0 + b.per * 1.25}
            y2={b.y0 - b.A - 16}
            farge={BK.gul}
            tekst={small ? "T" : "T = periode"}
            scale={scale}
            size={fs}
            tx={b.t0 + b.per * 0.75}
            ty={b.y0 - b.A - 26}
          />
          <T x={b.t0 + (small ? 6 : 10)} y={b.y + b.h - 14} size={fs - 2} scale={scale} fill={BK.dempet}>
            {small ? "f = 1/T" : "frekvens: f = 1/T svingninger per sekund"}
          </T>
        </g>
      </g>

      {/* C: bølge på et tau */}
      <g opacity={r1(0.25 + 0.75 * s.tau)}>
        <Panel x={c.x} y={c.y} w={c.w} h={c.h} />
        <T x={c.x + 14} y={c.y + 28} size={fs} scale={scale} weight={700}>
          {small ? "Bølge på et tau" : "Svingningen brer seg langs et tau: en bølge"}
        </T>
        <path d={tauSti} fill="none" stroke={BK.bolge} strokeWidth={4} strokeLinecap="round" opacity={r1(Math.max(0.15, s.tau))} />
        {/* hånden */}
        <rect x={c.x0 - 26} y={r1(yPaaTau(c.x0) - 16)} width={26} height={32} rx={9} fill="#e7b48c" stroke="#0b1620" strokeWidth={2} />
        <g opacity={r1(s.tau)}>
          <Maal
            x1={c.x0 + c.lam * 0.25}
            y1={c.y0 - c.A - 22}
            x2={c.x0 + c.lam * 1.25}
            y2={c.y0 - c.A - 22}
            farge={BK.gul}
            tekst={small ? "λ" : "λ = bølgelengde"}
            scale={scale}
            size={fs}
            tx={c.x0 + c.lam * 0.75}
            ty={c.y0 - c.A - 32}
          />
          <line x1={c.punkt} y1={c.y0 - c.A - 4} x2={c.punkt} y2={c.y0 + c.A + 4} stroke={BK.rod} strokeWidth={1.5} strokeDasharray="4 5" />
          <circle cx={c.punkt} cy={r1(yPaaTau(c.punkt))} r={9} fill={BK.rod} stroke="#0b1620" strokeWidth={2} />
          {small ? (
            <>
              <T x={c.x + 14} y={c.y0 + c.A + 44} size={fs} scale={scale} fill={BK.rod}>
                Det røde punktet svinger
              </T>
              <T x={c.x + 14} y={c.y0 + c.A + 64} size={fs} scale={scale} fill={BK.rod}>
                bare opp og ned.
              </T>
            </>
          ) : (
            <>
              <T x={c.punkt + 18} y={c.y + 52} size={fs} scale={scale} fill={BK.rod}>
                punktet på tauet svinger
              </T>
              <T x={c.punkt + 18} y={c.y + 74} size={fs} scale={scale} fill={BK.rod}>
                bare opp og ned
              </T>
            </>
          )}
        </g>
        {/* bølgefart */}
        <g opacity={r1(s.fart)}>
          <path
            d={"M" + r1(topp0 - 10) + " " + r1(c.y0 - c.A - 4) + " L" + r1(topp0 + 10) + " " + r1(c.y0 - c.A - 4) + " L" + r1(topp0) + " " + r1(c.y0 - c.A + 10) + " Z"}
            fill={BK.gronn}
          />
          {small ? (
            <>
              <T x={c.x + 14} y={c.y0 + c.A + 100} size={fs} scale={scale} fill={BK.gronn} weight={700}>
                På én periode T flytter
              </T>
              <T x={c.x + 14} y={c.y0 + c.A + 120} size={fs} scale={scale} fill={BK.gronn} weight={700}>
                toppen seg én bølgelengde λ.
              </T>
              <T x={c.x + 14} y={c.y0 + c.A + 150} size={fs + 2} scale={scale} fill={BK.sum} weight={700}>
                v = λ / T = f · λ
              </T>
            </>
          ) : (
            <>
              <T x={c.x + 14} y={c.y + c.h - 16} size={fs} scale={scale} fill={BK.gronn} weight={700}>
                På én periode T flytter toppen seg én bølgelengde λ.
              </T>
              <T x={c.x + c.w - 16} y={c.y + c.h - 16} size={fs + 4} scale={scale} fill={BK.sum} weight={700} anchor="end">
                v = λ / T = f · λ
              </T>
            </>
          )}
        </g>
      </g>
    </>
  );
}

export function NatBolgeFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  return (
    <NatStegFigur
      id="nat-bolge"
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
