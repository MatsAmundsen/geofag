/**
 * Figur 6.11 (Naturfag, kapittel 6): fra sender til mottaker med bærebølge, AM og FM (stegfigur, 4 trinn).
 * Modulasjon etter «Modulasjon» (u.å.) og Stette (2025). Kurvene er konstruerte; ekte bærebølger har mange tusen
 * ganger høyere frekvens enn lydsignalet.
 * FD1-puss: senderen og mottakeren har enkle ikoner (mikrofon og antenne, antenne og høyttaler) over tekstene.
 */
import { NatStegFigur, Pil, T, type NatStegCtx } from "./nat-kit";
import { Panel } from "./nat-bolge-kit";
import { BK, kurveSti, r1, sinusSti } from "./nat-bolge-util";

const HEADING = "Figur 6.11 – Sender, bærebølge og mottaker: AM og FM";
const CAPTION =
  "Senderen legger signalet inn i en bærebølge med høy frekvens. Ved amplitudemodulasjon (AM) endres amplituden i takt med signalet, og ved frekvensmodulasjon (FM) endres frekvensen («Modulasjon», u.å.; Stette, 2025). Mottakeren trekker signalet ut igjen. Kurvene er konstruerte, og ekte bærebølger har mye høyere frekvens sammenliknet med signalet enn figuren viser.";
const TITLE =
  "Øverst en sender med mikrofon og antenne, radiobølger gjennom lufta og en mottaker med antenne og høyttaler. Under tre grafer: signalet, en langsom bølge; bærebølgen, en rask bølge med fast amplitude; og den modulerte bølgen. Ved AM varierer høyden på den raske bølgen i takt med signalet. Ved FM ligger svingningene tettere når signalet er høyt og glissere når det er lavt, mens høyden er den samme.";
const FASER = ["Signal", "Bærebølge", "AM", "FM"];
const STATUS = [
  "1. Mikrofonen gjør lyden om til et elektrisk signal. Signalet svinger langsomt sammenliknet med radiobølger.",
  "2. Senderen lager en bærebølge: en radiobølge med høy og fast frekvens og fast amplitude.",
  "3. AM: Amplituden til bærebølgen endres i takt med signalet. Formen på toppene følger signalet.",
  "4. FM: Frekvensen til bærebølgen endres i takt med signalet. Amplituden er den samme hele tiden.",
];
type S = { sig: number; bar: number; am: number; fm: number };
const BILDER: S[] = [
  { sig: 1, bar: 0, am: 0, fm: 0 },
  { sig: 1, bar: 0, am: 0, fm: 0 },
  { sig: 1, bar: 1, am: 0, fm: 0 },
  { sig: 1, bar: 1, am: 1, fm: 0 },
  { sig: 1, bar: 1, am: 0, fm: 1 },
];

type Geo = {
  W: number;
  H: number;
  fs: number;
  gx0: number;
  gx1: number;
  rader: number[];
  A: number;
  lamS: number;
  lamC: number;
  kjede: { y: number; h: number; sx: number; mx: number; bw: number };
};
const BRED: Geo = {
  W: 960,
  H: 620,
  fs: 18,
  gx0: 250,
  gx1: 930,
  rader: [264, 386, 520],
  A: 36,
  lamS: 340,
  lamC: 24,
  kjede: { y: 16, h: 170, sx: 24, mx: 736, bw: 200 },
};
const SMAL: Geo = {
  W: 360,
  H: 780,
  fs: 15,
  gx0: 20,
  gx1: 340,
  rader: [278, 448, 636],
  A: 34,
  lamS: 210,
  lamC: 15,
  kjede: { y: 8, h: 166, sx: 8, mx: 236, bw: 116 },
};

/** Enkle strekikoner for kjeden (u = høyde i enheter, top = øverste kant). */
type Ikon = { cx: number; top: number; u: number; sw: number };
function Mikrofon({ cx, top, u, sw }: Ikon) {
  return (
    <g stroke={BK.sum} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x={r1(cx - 0.17 * u)} y={top} width={r1(0.34 * u)} height={r1(0.56 * u)} rx={r1(0.17 * u)} />
      <path d={"M" + r1(cx - 0.3 * u) + " " + r1(top + 0.36 * u) + " a" + r1(0.3 * u) + " " + r1(0.3 * u) + " 0 0 0 " + r1(0.6 * u) + " 0"} />
      <line x1={cx} y1={r1(top + 0.66 * u)} x2={cx} y2={r1(top + 0.92 * u)} />
      <line x1={r1(cx - 0.2 * u)} y1={r1(top + 0.95 * u)} x2={r1(cx + 0.2 * u)} y2={r1(top + 0.95 * u)} />
    </g>
  );
}
function Antenne({ cx, top, u, sw }: Ikon) {
  const ty = top + 0.14 * u;
  return (
    <g stroke={BK.sum} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={"M" + r1(cx - 0.22 * u) + " " + r1(top + u) + " L" + cx + " " + r1(ty) + " L" + r1(cx + 0.22 * u) + " " + r1(top + u)} />
      <path d={"M" + r1(cx - 0.13 * u) + " " + r1(top + 0.6 * u) + " H" + r1(cx + 0.13 * u) + " M" + r1(cx - 0.17 * u) + " " + r1(top + 0.8 * u) + " H" + r1(cx + 0.17 * u)} />
      {[0.16, 0.3].map((r) => (
        <path
          key={r}
          d={
            "M" + r1(cx - r * u * 0.7) + " " + r1(ty - r * u * 0.7) + " a" + r1(r * u) + " " + r1(r * u) + " 0 0 0 0 " + r1(r * u * 1.4) +
            " M" + r1(cx + r * u * 0.7) + " " + r1(ty - r * u * 0.7) + " a" + r1(r * u) + " " + r1(r * u) + " 0 0 1 0 " + r1(r * u * 1.4)
          }
          stroke={BK.bolge}
        />
      ))}
      <circle cx={cx} cy={r1(ty)} r={r1(0.06 * u)} fill={BK.gul} stroke="none" />
    </g>
  );
}
function Hoyttaler({ cx, top, u, sw }: Ikon) {
  const x0 = cx - 0.3 * u;
  return (
    <g stroke={BK.sum} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <rect x={r1(x0)} y={r1(top + 0.36 * u)} width={r1(0.16 * u)} height={r1(0.28 * u)} />
      <path d={"M" + r1(x0 + 0.16 * u) + " " + r1(top + 0.36 * u) + " L" + r1(x0 + 0.4 * u) + " " + r1(top + 0.12 * u) + " V" + r1(top + 0.88 * u) + " L" + r1(x0 + 0.16 * u) + " " + r1(top + 0.64 * u)} />
      {[0.14, 0.27].map((r) => (
        <path key={r} d={"M" + r1(x0 + 0.5 * u) + " " + r1(top + 0.5 * u - r * u) + " a" + r1(r * u) + " " + r1(r * u) + " 0 0 1 0 " + r1(2 * r * u)} stroke={BK.bolge2} />
      ))}
    </g>
  );
}

function Tegning({ ctx, g }: { ctx: NatStegCtx<S>; g: Geo }) {
  const { scale, s, sek, small } = ctx;
  const fs = g.fs;
  const drift = sek / 6;
  const sig = (x: number) => Math.sin(2 * Math.PI * ((x - g.gx0) / g.lamS - drift));
  const k = g.kjede;
  // AM
  const amSti = kurveSti(
    g.gx0,
    g.gx1,
    (x) => g.rader[2] - g.A * (0.6 + 0.4 * sig(x)) * Math.sin((2 * Math.PI * (x - g.gx0)) / g.lamC),
    1,
  );
  // FM: fasen er integralet av den lokale frekvensen
  const fmDeler: string[] = [];
  let fase = 0;
  for (let x = g.gx0; x <= g.gx1 + 0.01; x += 1) {
    fase += (2 * Math.PI) / g.lamC * (1 + 0.5 * sig(x));
    const y = g.rader[2] - g.A * Math.sin(fase);
    fmDeler.push((fmDeler.length ? "L" : "M") + r1(x) + " " + r1(y));
  }
  const navnMod = s.fm > 0.5 ? "FM-bølge" : "AM-bølge";
  const radNavn = [
    { t: "Signal (lyd)", f: BK.bolge2, o: s.sig },
    { t: "Bærebølge", f: BK.bolge, o: Math.max(0.15, s.bar) },
    { t: s.am + s.fm > 0.2 ? navnMod : "Modulert bølge", f: BK.gul, o: Math.max(0.15, s.am + s.fm) },
  ];
  const under = [
    "langsom svingning",
    "høy, fast frekvens",
    s.fm > 0.5 ? "frekvensen endres" : "amplituden endres",
  ];
  const radH = small ? 132 : 110;
  const midtX = (k.sx + k.bw + k.mx) / 2;
  const bueR = small ? [16, 30, 44] : [24, 48, 72];
  // plassering av tittel, ikoner og tekstlinjer i boksene for sender og mottaker
  const ty = small ? { tittel: 34, l1: 114, l2: 136 } : { tittel: 42, l1: 124, l2: 148 };
  const ik = small ? { top: 46, u: 40, dx: 24, sw: 2 } : { top: 54, u: 46, dx: 34, sw: 2.5 };
  return (
    <>
      {/* kjeden sender – informasjonsbærer – mottaker */}
      <Panel x={8} y={k.y} w={g.W - 16} h={k.h} />
      <rect x={k.sx + 6} y={k.y + 14} width={k.bw - 12} height={k.h - 28} rx={10} fill={BK.flate2} stroke={BK.kant} />
      <rect x={k.mx + 6} y={k.y + 14} width={k.bw - 12} height={k.h - 28} rx={10} fill={BK.flate2} stroke={BK.kant} />
      <T x={k.sx + k.bw / 2} y={k.y + ty.tittel} size={fs + 1} scale={scale} anchor="middle" weight={700}>
        Sender
      </T>
      <Mikrofon cx={k.sx + k.bw / 2 - ik.dx} top={k.y + ik.top} u={ik.u} sw={ik.sw} />
      <Antenne cx={k.sx + k.bw / 2 + ik.dx} top={k.y + ik.top} u={ik.u} sw={ik.sw} />
      <T x={k.sx + k.bw / 2} y={k.y + ty.l1} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
        mikrofon
      </T>
      <T x={k.sx + k.bw / 2} y={k.y + ty.l2} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
        og antenne
      </T>
      <T x={k.mx + k.bw / 2} y={k.y + ty.tittel} size={fs + 1} scale={scale} anchor="middle" weight={700}>
        Mottaker
      </T>
      <Antenne cx={k.mx + k.bw / 2 - ik.dx} top={k.y + ik.top} u={ik.u} sw={ik.sw} />
      <Hoyttaler cx={k.mx + k.bw / 2 + ik.dx} top={k.y + ik.top} u={ik.u} sw={ik.sw} />
      <T x={k.mx + k.bw / 2} y={k.y + ty.l1} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
        antenne og
      </T>
      <T x={k.mx + k.bw / 2} y={k.y + ty.l2} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
        høyttaler
      </T>
      {/* bølgebuer */}
      {bueR.map((r, i) => (
        <path
          key={r}
          d={"M" + r1(k.sx + k.bw + 4) + " " + r1(k.y + k.h / 2 - r * 0.9) + " q" + r1(r * 0.6) + " " + r1(r * 0.9) + " 0 " + r1(r * 1.8)}
          stroke={BK.bolge}
          strokeWidth={3}
          fill="none"
          opacity={r1((((sek * 0.8 + i / 3) % 1) * 0.6 + 0.4) * Math.max(0.3, s.bar))}
        />
      ))}
      <Pil x1={k.sx + k.bw + (small ? 28 : 84)} y1={k.y + k.h / 2} x2={k.mx - 8} y2={k.y + k.h / 2} farge={BK.bolge} bredde={3} spiss={14} />
      {small ? (
        <>
          <T x={midtX} y={k.y + k.h / 2 - 16} size={fs} scale={scale} anchor="middle" fill={BK.bolge}>
            radio-
          </T>
          <T x={midtX} y={k.y + k.h / 2 + 30} size={fs} scale={scale} anchor="middle" fill={BK.bolge}>
            bølger
          </T>
        </>
      ) : (
        <>
          <T x={midtX + 30} y={k.y + k.h / 2 - 16} size={fs} scale={scale} anchor="middle" fill={BK.bolge}>
            radiobølger gjennom lufta
          </T>
          <T x={midtX + 30} y={k.y + k.h / 2 + 34} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
            informasjonsbæreren
          </T>
        </>
      )}

      {g.rader.map((y0, i) => (
        <g key={i} opacity={r1(radNavn[i].o)}>
          <Panel x={8} y={y0 - radH / 2 - (small ? 26 : 0)} w={g.W - 16} h={radH + (small ? 26 : 0)} fill={i === 2 ? BK.flate2 : BK.flate} />
          <line x1={g.gx0} y1={y0} x2={g.gx1} y2={y0} stroke={BK.akse} strokeWidth={1.2} strokeDasharray="4 6" />
          {small ? (
            <T x={g.gx0} y={y0 - radH / 2 - 4} size={fs} scale={scale} fill={radNavn[i].f} weight={700}>
              {radNavn[i].t + ": " + under[i]}
            </T>
          ) : (
            <>
              <T x={30} y={y0 - 4} size={fs + 1} scale={scale} fill={radNavn[i].f} weight={700}>
                {radNavn[i].t}
              </T>
              <T x={30} y={y0 + 22} size={fs} scale={scale} fill={BK.dempet}>
                {under[i]}
              </T>
            </>
          )}
        </g>
      ))}
      <path d={sinusSti({ x0: g.gx0, x1: g.gx1, y0: g.rader[0], A: g.A, lambda: g.lamS, fase: drift, steg: 3 })} stroke={BK.bolge2} strokeWidth={4} fill="none" opacity={r1(s.sig)} />
      <path d={sinusSti({ x0: g.gx0, x1: g.gx1, y0: g.rader[1], A: g.A * 0.8, lambda: g.lamC, steg: 1 })} stroke={BK.bolge} strokeWidth={2.5} fill="none" opacity={r1(s.bar)} />
      <path d={amSti} stroke={BK.gul} strokeWidth={2.5} fill="none" opacity={r1(s.am)} />
      <path d={fmDeler.join(" ")} stroke={BK.gul} strokeWidth={2.5} fill="none" opacity={r1(s.fm)} />
      {/* omhylning for AM */}
      <path
        d={kurveSti(g.gx0, g.gx1, (x) => g.rader[2] - g.A * (0.6 + 0.4 * sig(x)), 3)}
        stroke={BK.bolge2}
        strokeWidth={2}
        strokeDasharray="6 6"
        fill="none"
        opacity={r1(s.am * 0.9)}
      />
    </>
  );
}

export function NatKommunikasjonFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  return (
    <NatStegFigur
      id="nat-kommunikasjon"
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
