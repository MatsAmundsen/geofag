/**
 * Figur 6.8 (Naturfag, kapittel 6): interferens (stegfigur, 3 trinn). To bølger med lik bølgelengde og amplitude legges
 * sammen punkt for punkt: i fase dobles amplituden, i motfase blir summen null (Holtebekk, u.å.-a). Trinn 3 viser samme idé
 * i støydempende hodetelefoner (Gjestland, 2026a). Kurvene er konstruerte.
 */
import { NatStegFigur, T, type NatStegCtx } from "./nat-kit";
import { Panel } from "./nat-bolge-kit";
import { BK, sinusSti } from "./nat-bolge-util";

const HEADING = "Figur 6.8 – Interferens: bølger som møtes, legges sammen";
const CAPTION =
  "Når to bølger møtes, er utslaget summen av utslagene til hver bølge. Er bølgene i fase, blir utslaget større (konstruktiv interferens). Er de i motfase, slokker de hverandre (destruktiv interferens) (Holtebekk, u.å.-a). Støydempende hodetelefoner lager en lydbølge i motfase til støyen (Gjestland, 2026a). Kurvene er konstruerte.";
const TITLE =
  "Tre grafer under hverandre: bølge 1, bølge 2 og summen. I første trinn er bølgene i fase, og summen har dobbel amplitude. I andre trinn er bølge 2 forskjøvet en halv bølgelengde, og summen er en flat linje. I tredje trinn heter bølgene støy og antistøy, og summen er det du hører: nesten stille.";
const FASER = ["I fase", "I motfase", "Støydemping"];
const STATUS = [
  "1. Bølgene er i fase: Toppene møter topper og bunnene møter bunner. Summen får dobbel amplitude. Det er konstruktiv interferens.",
  "2. Bølge 2 er forskjøvet en halv bølgelengde. Nå møter toppene bunner, og bølgene slokker hverandre. Det er destruktiv interferens.",
  "3. Støydempende hodetelefoner har en mikrofon som fanger opp støyen. Elektronikken lager en lydbølge i motfase, antistøy. Sammen gir de mye svakere lyd.",
];
type S = { mot: number; stoy: number };
const BILDER: S[] = [
  { mot: 0, stoy: 0 },
  { mot: 0, stoy: 0 },
  { mot: 1, stoy: 0 },
  { mot: 1, stoy: 1 },
];

type Geo = { W: number; H: number; fs: number; gx0: number; gx1: number; rader: number[]; A: number; lam: number; lx: number; tittelOver: boolean };
const BRED: Geo = { W: 960, H: 540, fs: 18, gx0: 270, gx1: 930, rader: [96, 250, 420], A: 40, lam: 165, lx: 34, tittelOver: false };
// y-intervaller for hjelpelinjen i smal utforming: linjen stopper over etiketten i panel 2 og 3 og fortsetter under.
const SMAL_BRUDD: [number, number][] = [
  [47, 201],
  [237, 401],
  [437, 569],
];
const SMAL: Geo = { W: 360, H: 640, fs: 15, gx0: 28, gx1: 336, rader: [112, 300, 500], A: 36, lam: 102, lx: 20, tittelOver: true };

function Tegning({ ctx, g }: { ctx: NatStegCtx<S>; g: Geo }) {
  const { scale, s, sek, small } = ctx;
  const fs = g.fs;
  const fase = sek / 2;
  const skift = 0.5 * s.mot;
  const sumAmp = 2 * g.A * Math.abs(Math.cos(Math.PI * skift));
  const sumFase = fase + skift / 2;
  const navn = s.stoy > 0.5 ? ["Støy", "Antistøy", "Det du hører"] : ["Bølge 1", "Bølge 2", "Summen"];
  const farger = [BK.bolge, BK.bolge2, BK.sum];
  const forklaring =
    s.stoy > 0.5
      ? "nesten stille"
      : s.mot > 0.5
        ? "destruktiv: amplituden blir null"
        : "konstruktiv: dobbel amplitude";
  const radH = small ? 150 : 140;
  return (
    <>
      {g.rader.map((y0, i) => (
        <g key={i}>
          <Panel x={8} y={y0 - radH / 2 - (small ? 22 : 0)} w={g.W - 16} h={radH + (small ? 22 : 0)} fill={i === 2 ? BK.flate2 : BK.flate} />
          <line x1={g.gx0} y1={y0} x2={g.gx1} y2={y0} stroke={BK.akse} strokeWidth={1.5} strokeDasharray="4 6" />
          {small ? (
            <T x={g.lx} y={y0 - radH / 2 + (i === 2 ? -6 : 2)} size={fs} scale={scale} fill={farger[i]} weight={700}>
              {navn[i]}
              {i === 2 ? ": " + forklaring : ""}
            </T>
          ) : (
            <>
              <T x={g.lx} y={y0 + 6} size={fs + 2} scale={scale} fill={farger[i]} weight={700}>
                {navn[i]}
              </T>
              {i === 2 ? (
                <T x={g.lx} y={y0 + 34} size={fs} scale={scale} fill={BK.gul}>
                  {forklaring}
                </T>
              ) : null}
              {i === 1 ? (
                <T x={g.lx} y={y0 + 34} size={fs} scale={scale} fill={BK.dempet}>
                  {s.mot > 0.5 ? "forskjøvet λ/2" : "i fase med bølge 1"}
                </T>
              ) : null}
            </>
          )}
        </g>
      ))}
      <path d={sinusSti({ x0: g.gx0, x1: g.gx1, y0: g.rader[0], A: g.A, lambda: g.lam, fase })} stroke={farger[0]} strokeWidth={4} fill="none" />
      <path d={sinusSti({ x0: g.gx0, x1: g.gx1, y0: g.rader[1], A: g.A, lambda: g.lam, fase: fase + skift })} stroke={farger[1]} strokeWidth={4} fill="none" />
      <path
        d={sinusSti({ x0: g.gx0, x1: g.gx1, y0: g.rader[2], A: sumAmp < 0.5 ? 0 : sumAmp, lambda: g.lam, fase: sumFase })}
        stroke={farger[2]}
        strokeWidth={4}
        fill="none"
      />
      {/* stiplet hjelpelinje som viser at punktene legges sammen */}
      {/* I smal utforming er hjelpelinjen brutt ved panelettikettene i panel 2 og 3, så den ikke går gjennom teksten. */}
      {(small ? SMAL_BRUDD : [[g.rader[0] - radH / 2 + 6, g.rader[2] + radH / 2 - 6]]).map(([ya, yb], i) => (
        <line
          key={i}
          x1={g.gx0 + g.lam * 0.25}
          y1={ya}
          x2={g.gx0 + g.lam * 0.25}
          y2={yb}
          stroke={BK.gul}
          strokeWidth={1.5}
          strokeDasharray="3 6"
          opacity={0.8}
        />
      ))}
      <T x={small ? g.W / 2 : g.lx} y={small ? g.H - 10 : g.rader[0] + 34} size={fs} scale={scale} fill={BK.dempet} anchor={small ? "middle" : "start"}>
        {small ? "summen = bølge 1 + bølge 2 i hvert punkt" : "legg sammen punkt for punkt"}
      </T>
    </>
  );
}

export function NatInterferensFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  return (
    <NatStegFigur
      id="nat-interferens"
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
