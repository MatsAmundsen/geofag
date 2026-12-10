/**
 * Figur 6.5 (Naturfag, kapittel 6): refleksjonsloven (stegfigur, 3 trinn). Innfallslodd, innfallsvinkel og
 * refleksjonsvinkel på en blank flate, og diffus refleksjon (spredning) på en matt flate (Holtebekk, u.å.-b).
 */
import { NatStegFigur, Pil, T, type NatStegCtx } from "./nat-kit";
import { Panel } from "./nat-bolge-kit";
import { BK, r1 } from "./nat-bolge-util";

const HEADING = "Figur 6.5 – Refleksjonsloven: innfallsvinkel er lik refleksjonsvinkel";
const CAPTION =
  "Vinklene måles fra innfallsloddet, linjen som står vinkelrett på flaten. På en blank flate er innfallsvinkelen i lik refleksjonsvinkelen r. På en matt flate treffer strålene små ujevnheter med ulike vinkler og spres i mange retninger, men hver stråle følger likevel loven (Holtebekk, u.å.-b).";
const TITLE =
  "Til venstre en blank speilflate. En stiplet loddrett linje, innfallsloddet, står vinkelrett på flaten i treffpunktet. En stråle kommer inn ovenfra til venstre med innfallsvinkel 40 grader og reflekteres opp til høyre med refleksjonsvinkel 40 grader. Til høyre en matt, ujevn flate der tre parallelle stråler kommer inn og reflekteres i ulike retninger.";
const FASER = ["Innfallslodd", "Refleksjonsloven", "Matt flate"];
const STATUS = [
  "1. Innfallsloddet står vinkelrett på flaten der strålen treffer. Innfallsvinkelen i er vinkelen mellom den innkommende strålen og innfallsloddet.",
  "2. Strålen reflekteres slik at refleksjonsvinkelen r er like stor som innfallsvinkelen: i = r. Begge vinklene måles fra innfallsloddet.",
  "3. En matt flate er ujevn i liten skala. Strålene treffer med ulike vinkler og spres i mange retninger. Det kaller vi diffus refleksjon eller spredning.",
];
type S = { innf: number; refl: number; matt: number };
const BILDER: S[] = [
  { innf: 0, refl: 0, matt: 0 },
  { innf: 1, refl: 0, matt: 0 },
  { innf: 1, refl: 1, matt: 0 },
  { innf: 1, refl: 1, matt: 1 },
];
const VINKEL = 40;

type Geo = {
  W: number;
  H: number;
  fs: number;
  speil: { x: number; y: number; w: number; h: number; px: number; py: number; L: number; bue: number };
  matt: { x: number; y: number; w: number; h: number };
};
const BRED: Geo = {
  W: 960,
  H: 470,
  fs: 18,
  speil: { x: 16, y: 16, w: 560, h: 438, px: 296, py: 380, L: 290, bue: 74 },
  matt: { x: 592, y: 16, w: 352, h: 438 },
};
const SMAL: Geo = {
  W: 360,
  H: 800,
  fs: 15,
  speil: { x: 8, y: 8, w: 344, h: 420, px: 180, py: 356, L: 210, bue: 56 },
  matt: { x: 8, y: 440, w: 344, h: 352 },
};

function bueSti(cx: number, cy: number, r: number, fra: number, til: number): string {
  // vinkler i grader målt fra loddrett opp, positiv mot høyre
  const p = (v: number) => [cx + r * Math.sin((v * Math.PI) / 180), cy - r * Math.cos((v * Math.PI) / 180)];
  const [x1, y1] = p(fra);
  const [x2, y2] = p(til);
  return "M" + r1(x1) + " " + r1(y1) + " A" + r + " " + r + " 0 0 " + (til > fra ? 1 : 0) + " " + r1(x2) + " " + r1(y2);
}

function Tegning({ ctx, g }: { ctx: NatStegCtx<S>; g: Geo }) {
  const { scale, s, sek, small } = ctx;
  const fs = g.fs;
  const sp = g.speil;
  const rad = (VINKEL * Math.PI) / 180;
  const A = { x: sp.px - sp.L * Math.sin(rad), y: sp.py - sp.L * Math.cos(rad) };
  const B = { x: sp.px + sp.L * Math.sin(rad), y: sp.py - sp.L * Math.cos(rad) };
  // lyspuls som går A → P → B
  const u = ((sek / 3) % 1 + 1) % 1;
  const puls = u < 0.5 ? { x: A.x + (sp.px - A.x) * u * 2, y: A.y + (sp.py - A.y) * u * 2 } : { x: sp.px + (B.x - sp.px) * (u - 0.5) * 2, y: sp.py + (B.y - sp.py) * (u - 0.5) * 2 };
  const visPuls = sek > 0 && (u < 0.5 ? s.innf > 0.5 : s.refl > 0.5);
  const m = g.matt;
  const flateY = m.y + m.h - 70;
  const takk = small ? 12 : 13;
  const ujevn: string[] = [];
  for (let i = 0, x = m.x + 20; x < m.x + m.w - 20; i++, x += takk) {
    ujevn.push((i === 0 ? "M" : "L") + r1(x) + " " + r1(flateY - (i % 2 ? 9 : 0)));
  }
  const strXs = small ? [m.x + 90, m.x + 172, m.x + 254] : [m.x + 90, m.x + 176, m.x + 262];
  return (
    <>
      <Panel x={sp.x} y={sp.y} w={sp.w} h={sp.h} />
      <T x={sp.x + 14} y={sp.y + 30} size={fs} scale={scale} weight={700}>
        Blank flate (speil)
      </T>
      {/* speilet */}
      <rect x={sp.x + 30} y={sp.py} width={sp.w - 60} height={10} fill="#cfe3f0" />
      <path
        d={Array.from({ length: Math.floor((sp.w - 60) / 18) }, (_, i) => "M" + (sp.x + 34 + i * 18) + " " + (sp.py + 26) + " l14 -16").join(" ")}
        stroke={BK.akse}
        strokeWidth={2}
      />
      {/* innfallslodd */}
      <line x1={sp.px} y1={sp.py} x2={sp.px} y2={sp.py - sp.L - 20} stroke={BK.sum} strokeWidth={2} strokeDasharray="8 7" />
      <T x={sp.px + 10} y={sp.py - sp.L - 4} size={fs} scale={scale} fill={BK.sum} weight={700}>
        innfallslodd
      </T>
      <g opacity={r1(Math.max(0.12, s.innf))}>
        <Pil x1={A.x} y1={A.y} x2={sp.px} y2={sp.py} farge={BK.gul} bredde={4} spiss={16} />
        <path d={bueSti(sp.px, sp.py, sp.bue, -VINKEL, 0)} fill="none" stroke={BK.gul} strokeWidth={3} />
        <T x={sp.px - sp.bue * 0.42} y={sp.py - sp.bue - 10} size={fs} scale={scale} fill={BK.gul} anchor="middle" weight={700}>
          i
        </T>
        {small ? (
          <>
            <T x={sp.x + 14} y={sp.py - 76} size={fs} scale={scale} fill={BK.gul}>
              innfallsvinkel
            </T>
            <T x={sp.x + 14} y={sp.py - 56} size={fs} scale={scale} fill={BK.gul} weight={700}>
              i = 40°
            </T>
          </>
        ) : (
          <T x={A.x - 6} y={A.y - 16} size={fs} scale={scale} fill={BK.gul}>
            innkommende stråle
          </T>
        )}
      </g>
      <g opacity={r1(s.refl)}>
        <Pil x1={sp.px} y1={sp.py} x2={B.x} y2={B.y} farge={BK.bolge} bredde={4} spiss={16} />
        <path d={bueSti(sp.px, sp.py, sp.bue + 10, 0, VINKEL)} fill="none" stroke={BK.bolge} strokeWidth={3} />
        <T x={sp.px + (sp.bue + 10) * 0.42} y={sp.py - sp.bue - 18} size={fs} scale={scale} fill={BK.bolge} anchor="middle" weight={700}>
          r
        </T>
        {small ? (
          <>
            <T x={sp.x + sp.w - 14} y={sp.py - 76} size={fs} scale={scale} fill={BK.bolge} anchor="end">
              refleksjonsvinkel
            </T>
            <T x={sp.x + sp.w - 14} y={sp.py - 56} size={fs} scale={scale} fill={BK.bolge} anchor="end" weight={700}>
              r = 40°
            </T>
          </>
        ) : (
          <T x={B.x + 6} y={B.y - 16} size={fs} scale={scale} fill={BK.bolge} anchor="end">
            reflektert stråle
          </T>
        )}
        <T x={sp.x + sp.w / 2} y={sp.y + sp.h - 14} size={fs + 2} scale={scale} fill={BK.sum} anchor="middle" weight={700}>
          i = r
        </T>
      </g>
      {!small ? (
        <>
          <T x={sp.px - sp.bue - 14} y={sp.py - 20} size={fs} scale={scale} fill={BK.gul} anchor="end" opacity={Math.max(0.12, s.innf)}>
            innfallsvinkel i = 40°
          </T>
          <T x={sp.px + sp.bue + 24} y={sp.py - 20} size={fs} scale={scale} fill={BK.bolge} opacity={s.refl}>
            refleksjonsvinkel r = 40°
          </T>
        </>
      ) : null}
      {visPuls ? <circle cx={r1(puls.x)} cy={r1(puls.y)} r={8} fill="#fff7d6" /> : null}

      {/* matt flate */}
      <g opacity={r1(Math.max(0.12, s.matt))}>
        <Panel x={m.x} y={m.y} w={m.w} h={m.h} />
        <T x={m.x + 14} y={m.y + 30} size={fs} scale={scale} weight={700}>
          Matt flate: spredning
        </T>
        <path d={ujevn.join(" ")} fill="none" stroke="#cfe3f0" strokeWidth={3} strokeLinejoin="round" />
        {strXs.map((x, i) => {
          const ut = [-44, 10, 40][i];
          const urad = (ut * Math.PI) / 180;
          const lengde = small ? 96 : 110;
          return (
            <g key={x}>
              <Pil x1={x - 70} y1={m.y + 64} x2={x} y2={flateY - 4} farge={BK.gul} bredde={3} spiss={12} />
              <Pil x1={x} y1={flateY - 4} x2={r1(x + lengde * Math.sin(urad))} y2={r1(flateY - 4 - lengde * Math.cos(urad))} farge={BK.bolge} bredde={3} spiss={12} />
            </g>
          );
        })}
        <T x={m.x + 14} y={m.y + m.h - 36} size={fs} scale={scale} fill={BK.dempet}>
          {small ? "Hver stråle følger likevel" : "Hver stråle følger likevel"}
        </T>
        <T x={m.x + 14} y={m.y + m.h - 14} size={fs} scale={scale} fill={BK.dempet}>
          refleksjonsloven.
        </T>
      </g>
    </>
  );
}

export function NatRefleksjonFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  return (
    <NatStegFigur
      id="nat-refleksjon"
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
