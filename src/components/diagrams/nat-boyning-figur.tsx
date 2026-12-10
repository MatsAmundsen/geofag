/**
 * Figur 6.7 (Naturfag, kapittel 6): bøyning (diffraksjon) gjennom en åpning (stegfigur, 2 trinn).
 * Når åpningen er liten sammenliknet med bølgelengden, brer bølgen seg ut nesten som en sirkelbølge bak åpningen
 * (Diffraksjon, u.å.). Figuren er forenklet og viser ikke interferensmønsteret bak åpningen.
 * FD1-puss: λ-markering ved den smale åpningen i bred utforming, og etikettene «plane bølger inn» og «vegg» har
 * en mørk bakgrunn så bølgefrontene ikke går gjennom teksten.
 */
import { useId } from "react";
import { figureFont } from "./isbre-kit";
import { NatStegFigur, T, type NatStegCtx } from "./nat-kit";
import { Maal, Panel } from "./nat-bolge-kit";
import { BK, r1 } from "./nat-bolge-util";

const HEADING = "Figur 6.7 – Bøyning: bølger brer seg ut bak en åpning";
const CAPTION =
  "Bak en bred åpning går bølgen nesten rett fram og bøyes bare litt rundt kantene. Når åpningen er omtrent like stor som bølgelengden eller mindre, brer bølgen seg ut til alle sider bak åpningen (Diffraksjon, u.å.). Figuren er forenklet.";
const TITLE =
  "Rette, parallelle bølgefronter kommer fra venstre mot en vegg med en åpning. I første trinn er åpningen bred, og bølgen fortsetter nesten rett fram med litt bøyde kanter. I andre trinn er åpningen smal, og bølgen brer seg ut i halvsirkler bak veggen.";
const FASER = ["Bred åpning", "Smal åpning"];
const STATUS = [
  "1. Åpningen er mye bredere enn bølgelengden. Bølgen går nesten rett fram, og bare kantene bøyes litt inn bak veggen.",
  "2. Åpningen er omtrent like bred som bølgelengden. Bølgen brer seg ut til alle sider bak åpningen. Det er bøyning, eller diffraksjon.",
];
type S = { smal: number };
const BILDER: S[] = [{ smal: 0 }, { smal: 0 }, { smal: 1 }];

type Geo = { W: number; H: number; fs: number; vx: number; cy: number; lam: number; bred: number; smal: number; top: number; bunn: number };
const BRED: Geo = { W: 960, H: 470, fs: 18, vx: 400, cy: 225, lam: 52, bred: 130, smal: 22, top: 16, bunn: 434 };
const SMAL: Geo = { W: 360, H: 560, fs: 15, vx: 120, cy: 240, lam: 30, bred: 84, smal: 14, top: 8, bunn: 470 };

function Tegning({ ctx, g, uid }: { ctx: NatStegCtx<S>; g: Geo; uid: string }) {
  const { scale, s, sek, small } = ctx;
  const fs = g.fs;
  const frac = ((sek / 1.2) % 1 + 1) % 1;
  const halv = g.bred + (g.smal - g.bred) * s.smal;
  const plan: string[] = [];
  for (let k = 0; k < 20; k++) {
    const x = g.vx - g.lam * (k + 1 - frac);
    if (x < 20) break;
    plan.push("M" + r1(x) + " " + (g.top + 10) + " L" + r1(x) + " " + (g.bunn - 10));
  }
  const maxR = g.W - g.vx;
  const bredeFronter: { d: string; o: number }[] = [];
  const smaleFronter: { d: string; o: number }[] = [];
  for (let k = 0; k < 30; k++) {
    const r = g.lam * (k + frac);
    if (r > maxR) break;
    const x = g.vx + r;
    const o = Math.max(0, 1 - r / maxR);
    // bred: rett midtparti og kvartsirkler rundt kantene
    const ytop = g.cy - g.bred;
    const ybunn = g.cy + g.bred;
    bredeFronter.push({
      d:
        "M" + r1(g.vx) + " " + r1(ytop - r) + " A" + r1(r) + " " + r1(r) + " 0 0 1 " + r1(x) + " " + r1(ytop) +
        " L" + r1(x) + " " + r1(ybunn) + " A" + r1(r) + " " + r1(r) + " 0 0 1 " + r1(g.vx) + " " + r1(ybunn + r),
      o,
    });
    smaleFronter.push({
      d: "M" + r1(g.vx) + " " + r1(g.cy - r) + " A" + r1(r) + " " + r1(r) + " 0 0 1 " + r1(g.vx) + " " + r1(g.cy + r),
      o,
    });
  }
  const tekstX = small ? 16 : g.vx + 24;
  // Mørk bakgrunn bak korte etiketter (omtrent 0,44 em per tegn, med figureFont-minstestørrelsen).
  // figureFont gir fs når skalaen er 0 (serverrendring), så bakgrunnsrektanglene ikke får ±Infinity.
  const fsEff = figureFont(fs, scale);
  const bakgrunn = (x: number, y: number, tekst: string, anchor: "start" | "end", ekstraVenstre = 0) => {
    const w = Math.ceil(tekst.length * fsEff * 0.44) + 12 + ekstraVenstre;
    return <rect x={anchor === "start" ? x - 6 : x - w + 6} y={y - fsEff - 2} width={w} height={fsEff + 10} rx={5} fill={BK.flate} opacity={0.92} />;
  };
  // λ-markering mellom de to planfrontene nærmest veggen (følger frontene når de beveger seg)
  const lamA = g.vx - g.lam * (2 - frac);
  const lamB = g.vx - g.lam * (1 - frac);
  const lamY = g.cy + 4;
  return (
    <>
      <defs>
        <clipPath id={uid}>
          <rect x={g.vx} y={g.top} width={g.W - g.vx - 8} height={g.bunn - g.top} />
        </clipPath>
      </defs>
      <Panel x={8} y={g.top} w={g.W - 16} h={g.bunn - g.top} />
      <path d={plan.join(" ")} stroke={BK.bolge} strokeWidth={3} fill="none" />
      <g clipPath={"url(#" + uid + ")"}>
        <g opacity={r1(1 - s.smal)}>
          {bredeFronter.map((f, i) => (
            <path key={i} d={f.d} stroke={BK.bolge} strokeWidth={3} fill="none" opacity={r1(0.25 + 0.75 * f.o)} />
          ))}
        </g>
        <g opacity={r1(s.smal)}>
          {smaleFronter.map((f, i) => (
            <path key={i} d={f.d} stroke={BK.bolge} strokeWidth={3} fill="none" opacity={r1(0.25 + 0.75 * f.o)} />
          ))}
        </g>
      </g>
      {/* veggen */}
      <rect x={g.vx - 9} y={g.top} width={18} height={r1(g.cy - halv - g.top)} fill="#64748b" />
      <rect x={g.vx - 9} y={r1(g.cy + halv)} width={18} height={r1(g.bunn - g.cy - halv)} fill="#64748b" />
      {bakgrunn(small ? 16 : 30, g.top + (small ? 26 : 36), "plane bølger inn", "start")}
      <T x={small ? 16 : 30} y={g.top + (small ? 26 : 36)} size={fs} scale={scale} fill={BK.sum} weight={700}>
        plane bølger inn
      </T>
      {/* Bred utforming: bakgrunnen er utvidet mot venstre, så den venstre kanten av bakgrunnen (og bølgefronten over)
          har god klaring til «vegg» ved 768 px. */}
      {bakgrunn(g.vx - 16, g.bunn - (small ? 12 : 16), "vegg", "end", small ? 0 : 14)}
      <T x={g.vx - 16} y={g.bunn - (small ? 12 : 16)} size={fs} scale={scale} fill={BK.dempet} anchor="end">
        vegg
      </T>
      {!small ? (
        <g opacity={r1(s.smal)}>
          <rect x={r1(lamA + 6)} y={lamY - 34} width={r1(lamB - lamA - 12)} height={46} rx={5} fill={BK.flate} opacity={0.92} />
          <Maal x1={r1(lamA)} y1={lamY} x2={r1(lamB)} y2={lamY} farge={BK.gul} tekst="λ" scale={scale} size={fs} tx={r1((lamA + lamB) / 2)} ty={lamY - 12} />
        </g>
      ) : null}
      {/* forklaring under/ved figuren */}
      <g opacity={r1(1 - s.smal)}>
        <T x={tekstX} y={small ? g.bunn + 34 : g.H - 8} size={fs} scale={scale} fill={BK.gul} weight={700}>
          {small ? "Bred åpning: bølgen går" : "Bred åpning: bølgen går nesten rett fram"}
        </T>
        {small ? (
          <T x={tekstX} y={g.bunn + 56} size={fs} scale={scale} fill={BK.gul} weight={700}>
            nesten rett fram.
          </T>
        ) : null}
      </g>
      <g opacity={r1(s.smal)}>
        <T x={tekstX} y={small ? g.bunn + 34 : g.H - 8} size={fs} scale={scale} fill={BK.gul} weight={700}>
          {small ? "Smal åpning: bølgen brer" : "Smal åpning: bølgen brer seg ut til alle sider"}
        </T>
        {small ? (
          <T x={tekstX} y={g.bunn + 56} size={fs} scale={scale} fill={BK.gul} weight={700}>
            seg ut til alle sider.
          </T>
        ) : null}
      </g>
      {!small ? (
        <T x={30} y={g.H - 8} size={fs} scale={scale} fill={BK.dempet}>
          {"bølgelengde λ = avstanden mellom frontene"}
        </T>
      ) : (
        <T x={16} y={g.bunn + 80} size={fs} scale={scale} fill={BK.dempet}>
          λ = avstanden mellom frontene
        </T>
      )}
    </>
  );
}

export function NatBoyningFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  const uid = useId().replace(/:/g, "");
  return (
    <NatStegFigur
      id="nat-boyning"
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
