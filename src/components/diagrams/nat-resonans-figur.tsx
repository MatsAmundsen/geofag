/**
 * Figur 6.3 (Naturfag, kapittel 6): resonans. Skjematisk kurve over utslaget til et system som dyttes med ulike
 * frekvenser. Utslaget blir størst når dyttene kommer i takt med egenfrekvensen f₀ («Resonans», u.å.).
 * Kurven er konstruert (lett dempet svinger) og har ingen tall.
 */
import { NAT, NatFigur, T, type NatCtx } from "./nat-kit";
import { Panel } from "./nat-bolge-kit";
import { BK, kurveSti, r1 } from "./nat-bolge-util";

const HEADING = "Figur 6.3 – Resonans: dytt i takt med egenfrekvensen";
const CAPTION =
  "Når noe dyttes med en frekvens nær egenfrekvensen f₀, tar det opp energi fra hvert dytt, og utslaget blir stort. Dytt som kommer for sjelden eller for ofte, gir lite utslag («Resonans», u.å.). Kurven er skjematisk og uten tall.";
const TITLE =
  "Graf med frekvensen til dyttene langs den vannrette aksen og utslaget langs den loddrette aksen. Kurven er lav ved lave og høye frekvenser og har en skarp topp ved egenfrekvensen f₀. Tre huskeikoner viser lite utslag når dyttene kommer for sjelden, stort utslag i takt med egenfrekvensen, og lite utslag når dyttene kommer for ofte.";

/** Utslag for en lett dempet svinger, normert til 1 i toppen. */
function respons(r: number): number {
  const z = 0.09;
  const a = 1 / Math.sqrt((1 - r * r) ** 2 + (2 * z * r) ** 2);
  return a / (1 / (2 * z * Math.sqrt(1 - z * z)));
}

function Huske({ x, y, vinkel, farge, scale }: { x: number; y: number; vinkel: number; farge: string; scale: number }) {
  const L = 52;
  const rad = (vinkel * Math.PI) / 180;
  const bx = x + L * Math.sin(rad);
  const by = y + L * Math.cos(rad);
  void scale;
  return (
    <g>
      <line x1={x - 26} y1={y} x2={x + 26} y2={y} stroke={BK.akse} strokeWidth={4} />
      <path
        d={"M" + x + " " + y + " A" + L + " " + L + " 0 0 0 " + r1(x - L * Math.sin(rad)) + " " + r1(by)}
        fill="none"
        stroke={farge}
        strokeWidth={1.5}
        strokeDasharray="4 5"
        opacity={0.8}
      />
      <line x1={x} y1={y} x2={r1(bx)} y2={r1(by)} stroke={BK.dempet} strokeWidth={2.5} />
      <rect x={r1(bx - 12)} y={r1(by - 3)} width={24} height={7} rx={3} fill={farge} />
    </g>
  );
}

function Tegning({ ctx }: { ctx: NatCtx }) {
  const { scale, small } = ctx;
  const W = small ? 360 : 960;
  const fs = small ? 15 : 18;
  const gx0 = small ? 56 : 110;
  const gx1 = small ? 340 : 900;
  const gy0 = small ? 400 : 462;
  const gy1 = small ? 150 : 212;
  const rMax = 2;
  const xr = (r: number) => gx0 + ((gx1 - gx0) * r) / rMax;
  const yv = (v: number) => gy0 - (gy0 - gy1) * Math.min(v, 1.04);
  const sti = kurveSti(gx0, gx1, (x) => yv(respons(((x - gx0) / (gx1 - gx0)) * rMax)), 2);
  const H = small ? 590 : 520;
  const huskeY = small ? 470 : 44;
  const huskeX = small ? [70, 180, 290] : [xr(0.45), xr(1), xr(1.6)];
  return (
    <>
      <Panel x={8} y={8} w={W - 16} h={H - 16} />
      <line x1={gx0} y1={gy0} x2={gx1 + 8} y2={gy0} stroke={BK.akse} strokeWidth={2} />
      <line x1={gx0} y1={gy0} x2={gx0} y2={gy1 - 30} stroke={BK.akse} strokeWidth={2} />
      <T x={gx1} y={gy0 + (small ? 48 : 34)} size={fs} scale={scale} fill={BK.dempet} anchor="end">
        frekvensen til dyttene →
      </T>
      <T x={gx0 + 10} y={gy1 - 38} size={fs} scale={scale} fill={BK.dempet}>
        utslag ↑
      </T>
      <line x1={xr(1)} y1={gy0} x2={xr(1)} y2={gy1 - 6} stroke={BK.gul} strokeWidth={1.5} strokeDasharray="5 6" />
      <path d={sti} fill="none" stroke={BK.bolge} strokeWidth={4} strokeLinejoin="round" />
      <T x={xr(1)} y={gy0 + (small ? 26 : 34)} size={fs} scale={scale} fill={BK.gul} anchor="middle" weight={700}>
        f₀
      </T>
      {small ? (
        <>
          <T x={xr(1) + 12} y={gy1 + 18} size={fs} scale={scale} fill={BK.gul} weight={700}>
            resonans:
          </T>
          <T x={xr(1) + 12} y={gy1 + 38} size={fs} scale={scale} fill={BK.gul} weight={700}>
            i takt med
          </T>
          <T x={xr(1) + 12} y={gy1 + 58} size={fs} scale={scale} fill={BK.gul} weight={700}>
            egenfrekvensen
          </T>
        </>
      ) : (
        <T x={xr(1) + 16} y={gy1 + 22} size={fs} scale={scale} fill={BK.gul} weight={700}>
          resonans: dyttene i takt med egenfrekvensen f₀
        </T>
      )}
      <Huske x={huskeX[0]} y={huskeY} vinkel={8} farge={NAT.dempet} scale={scale} />
      <Huske x={huskeX[1]} y={huskeY} vinkel={38} farge={BK.gul} scale={scale} />
      <Huske x={huskeX[2]} y={huskeY} vinkel={6} farge={NAT.dempet} scale={scale} />
      {small ? (
        <>
          <T x={huskeX[0]} y={huskeY + 80} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
            for sjelden
          </T>
          <T x={huskeX[1]} y={huskeY + 80} size={fs} scale={scale} anchor="middle" fill={BK.gul} weight={700}>
            i takt
          </T>
          <T x={huskeX[2]} y={huskeY + 80} size={fs} scale={scale} anchor="middle" fill={BK.dempet}>
            for ofte
          </T>
        </>
      ) : (
        <>
          <T x={huskeX[0] + 40} y={huskeY + 36} size={fs} scale={scale} fill={BK.dempet}>
            for sjeldne dytt
          </T>
          <T x={huskeX[2] + 40} y={huskeY + 36} size={fs} scale={scale} fill={BK.dempet}>
            for hyppige dytt
          </T>
        </>
      )}
    </>
  );
}

export function NatResonansFigur({ heading = HEADING, caption = CAPTION }: { heading?: string; caption?: string }) {
  return (
    <NatFigur id="nat-resonans" heading={heading} caption={caption} title={TITLE} bred="0 0 960 520" smal="0 0 360 590">
      {(ctx) => <Tegning ctx={ctx} />}
    </NatFigur>
  );
}
