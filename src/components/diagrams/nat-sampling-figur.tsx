/**
 * Figur 6.12 (Naturfag, kapittel 6): fra analogt signal til biter og pakker (stegfigur, 4 trinn).
 * Sampling og avrunding til faste trinn (Øverby, 2026c), binære tall med 3 biter og datapakker med adresse,
 * nummer og kontrollinformasjon (Øverby, u.å.-b; Øverby, 2026b). Signalet og tallene er konstruerte.
 */
import { NatStegFigur, T, type NatStegCtx } from "./nat-kit";
import { Panel } from "./nat-bolge-kit";
import { BK, kurveSti, r1 } from "./nat-bolge-util";

const HEADING = "Figur 6.12 – Fra analogt signal til biter og pakker";
const CAPTION =
  "Signalet måles med jevne mellomrom (sampling), og hver måling avrundes til et av åtte trinn. Trinnene skrives som binære tall med tre biter. Bitene deles i pakker som får adresse, nummer og kontrollinformasjon (Øverby, 2026b, 2026c; Øverby, u.å.-b). Signalet og tallene er konstruerte.";
const TITLE =
  "Et koordinatsystem med åtte trinn fra 0 til 7. En jevn kurve viser det analoge signalet. I neste trinn er signalet målt med jevne mellomrom, og hver måling er avrundet til nærmeste trinn og vist som en prikk. Deretter står hvert trinn som et binært tall med tre biter under grafen. Til slutt er bitene samlet i to datapakker med feltene adresse, nummer, data og kontroll.";
const FASER = ["Analogt signal", "Sampling", "Binære tall", "Pakker"];
const STATUS = [
  "1. Et analogt signal endrer seg jevnt og kan ha alle verdier, for eksempel spenningen fra en mikrofon.",
  "2. Vi måler signalet med jevne mellomrom (sampling) og avrunder hver måling til nærmeste av åtte trinn.",
  "3. Hvert trinn skrives som et binært tall. Med tre biter får vi åtte kombinasjoner, fra 000 (0) til 111 (7).",
  "4. Bitene deles i pakker. Hver pakke får adressen til mottakeren, et nummer og kontrollinformasjon, slik at mottakeren kan sette dem sammen og oppdage feil.",
];
type S = { sampl: number; bin: number; pakke: number };
const BILDER: S[] = [
  { sampl: 0, bin: 0, pakke: 0 },
  { sampl: 0, bin: 0, pakke: 0 },
  { sampl: 1, bin: 0, pakke: 0 },
  { sampl: 1, bin: 1, pakke: 0 },
  { sampl: 1, bin: 1, pakke: 1 },
];

const signal = (u: number) => 3.6 + 2.5 * Math.sin(2 * Math.PI * u * 1.2) + 0.7 * Math.sin(2 * Math.PI * u * 3.1 + 1);
const bin3 = (n: number) => n.toString(2).padStart(3, "0");

type Geo = {
  W: number;
  H: number;
  fs: number;
  gx0: number;
  gx1: number;
  gy0: number;
  trinn: number;
  n: number;
  binY: number;
  pakker: { x: number; y: number; w: number; h: number; dy: number; dx: number };
  panelV: { x: number; y: number; w: number; h: number };
};
const BRED: Geo = {
  W: 960,
  H: 500,
  fs: 18,
  gx0: 96,
  gx1: 590,
  gy0: 370,
  trinn: 40,
  n: 10,
  binY: 420,
  pakker: { x: 628, y: 76, w: 304, h: 148, dy: 176, dx: 0 },
  panelV: { x: 8, y: 16, w: 600, h: 468 },
};
const SMAL: Geo = {
  W: 360,
  H: 820,
  fs: 15,
  gx0: 56,
  gx1: 344,
  gy0: 330,
  trinn: 36,
  n: 8,
  binY: 380,
  pakker: { x: 16, y: 470, w: 328, h: 140, dy: 160, dx: 0 },
  panelV: { x: 8, y: 8, w: 344, h: 426 },
};

function Pakke({ x, y, w, h, nr, data, fs, scale }: { x: number; y: number; w: number; h: number; nr: number; data: string; fs: number; scale: number }) {
  const rad = h / 4;
  const felt = [
    { t: "adresse: til mottakeren", f: BK.bolge },
    { t: "nummer: " + nr, f: BK.bolge2 },
    { t: "data: " + data, f: BK.sum },
    { t: "kontroll: oppdager feil", f: BK.gronn },
  ];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={BK.flate2} stroke={BK.gul} strokeWidth={2} />
      {felt.map((f, i) => (
        <g key={f.t}>
          {i > 0 ? <line x1={x} y1={y + rad * i} x2={x + w} y2={y + rad * i} stroke={BK.kant} strokeWidth={1.5} /> : null}
          <T x={x + 14} y={y + rad * i + rad / 2 + fs * 0.35} size={fs} scale={scale} fill={f.f}>
            {f.t}
          </T>
        </g>
      ))}
    </g>
  );
}

function Tegning({ ctx, g }: { ctx: NatStegCtx<S>; g: Geo }) {
  const { scale, s, small } = ctx;
  const fs = g.fs;
  const Yv = (v: number) => g.gy0 - v * g.trinn;
  const Xu = (u: number) => g.gx0 + u * (g.gx1 - g.gx0);
  const prover = Array.from({ length: g.n }, (_, i) => {
    const u = (i + 0.5) / g.n;
    const v = signal(u);
    const nivå = Math.max(0, Math.min(7, Math.round(v)));
    return { u, v, nivå };
  });
  const halv = Math.ceil(g.n / 2);
  const data1 = prover.slice(0, halv).map((p) => bin3(p.nivå)).join(" ");
  const data2 = prover.slice(halv).map((p) => bin3(p.nivå)).join(" ");
  const p = g.pakker;
  return (
    <>
      <Panel x={g.panelV.x} y={g.panelV.y} w={g.panelV.w} h={g.panelV.h} />
      {/* trinn */}
      {Array.from({ length: 8 }, (_, v) => (
        <g key={v}>
          <line x1={g.gx0} y1={Yv(v)} x2={g.gx1} y2={Yv(v)} stroke={BK.kant} strokeWidth={1.2} />
          <T x={g.gx0 - 10} y={Yv(v) + 6} size={fs} scale={scale} fill={BK.dempet} anchor="end">
            {s.bin > 0.5 ? bin3(v) : String(v)}
          </T>
        </g>
      ))}
      <T x={g.gx0 - 10} y={Yv(7) - 26} size={fs} scale={scale} fill={BK.dempet} anchor="end">
        trinn
      </T>
      <T x={g.gx1} y={g.gy0 + 28} size={fs} scale={scale} fill={BK.dempet} anchor="end">
        tid →
      </T>
      <path
        d={kurveSti(g.gx0, g.gx1, (x) => Yv(signal((x - g.gx0) / (g.gx1 - g.gx0))), 2)}
        stroke={BK.bolge}
        strokeWidth={4}
        fill="none"
        opacity={r1(1 - 0.6 * s.sampl)}
      />
      <g opacity={r1(s.sampl)}>
        {prover.map((pr) => (
          <g key={pr.u}>
            <line x1={r1(Xu(pr.u))} y1={g.gy0} x2={r1(Xu(pr.u))} y2={r1(Yv(pr.nivå))} stroke={BK.gul} strokeWidth={2} strokeDasharray="3 4" />
            <circle cx={r1(Xu(pr.u))} cy={r1(Yv(pr.nivå))} r={small ? 6 : 8} fill={BK.gul} />
          </g>
        ))}
      </g>
      <g opacity={r1(s.bin)}>
        {prover.map((pr) => (
          <T key={pr.u} x={r1(Xu(pr.u))} y={g.binY} size={fs} scale={scale} fill={BK.gul} anchor="middle" weight={700}>
            {bin3(pr.nivå)}
          </T>
        ))}
        <T x={g.gx0 - 10} y={g.binY} size={fs} scale={scale} fill={BK.dempet} anchor="end">
          biter
        </T>
      </g>
      <g opacity={r1(Math.max(0.12, s.pakke))}>
        {!small ? (
          <T x={p.x} y={p.y - 26} size={fs + 1} scale={scale} fill={BK.sum} weight={700}>
            Datapakker
          </T>
        ) : (
          <T x={p.x} y={p.y - 14} size={fs + 1} scale={scale} fill={BK.sum} weight={700}>
            Datapakker
          </T>
        )}
        <Pakke x={p.x} y={p.y} w={p.w} h={p.h} nr={1} data={data1} fs={fs} scale={scale} />
        <Pakke x={p.x + p.dx} y={p.y + p.dy} w={p.w} h={p.h} nr={2} data={data2} fs={fs} scale={scale} />
      </g>
    </>
  );
}

export function NatSamplingFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  return (
    <NatStegFigur
      id="nat-sampling"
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
