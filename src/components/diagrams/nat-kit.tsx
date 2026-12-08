/**
 * Felles ramme, tekst og farger for naturfagfigurene i kapittel 7 Radioaktivitet (nat-*-figur.tsx).
 *
 * Bygger på IsbreFigur (samme figurramme, mørk figurflate i begge temaer, tegnforklaring og merknader som
 * resten av geofag.com). Hver figur har to utforminger: bred (ca. 960 enheter) og smal (ca. 360 enheter),
 * så teksten ikke skaleres ned på mobil. Valget følger figurens egen bredde (useFigurSmal), og teksten er
 * alltid minst 12 CSS-piksler (figureFont).
 */
import type { ReactNode } from "react";
import { IsbreFigur, type Key } from "./isbre-figur";
import { figureFont, useInView } from "./isbre-kit";
import { C, PlayPauseToggle, font } from "./svg-kit";
import { TidslinjeKontroller } from "./prosess-figur";
import { tidslinjeVerdi, useFigurSmal, useTidslinje } from "./prosess-kit";

/** Farger. Mørk figurflate som resten av nettstedet; tekstfarger har minst 4,5:1 mot flaten. */
export const NAT = {
  bg: C.bg,
  flate: "#141d24",
  flate2: "#1b2730",
  kant: "#2f3f4a",
  tekst: C.fg,
  dempet: "#a7b4bf",
  halo: "#0b1620",
  proton: "#ff7a45",
  protonLys: "#ffb08a",
  protonMork: "#9a3412",
  noytron: "#9fb3c8",
  noytronLys: "#dbe6f0",
  noytronMork: "#3e5266",
  elektron: "#7dd3fc",
  alfa: "#fb7185",
  beta: "#60a5fa",
  gamma: "#fde047",
  gul: "#fde68a",
  teal: C.teal,
  gronn: "#86efac",
  rod: "#f87171",
} as const;

/** Tekst med mørk kontur, minst 12 CSS-piksler. */
export function T({
  x,
  y,
  children,
  size = 16,
  scale,
  fill = NAT.tekst,
  anchor = "start",
  weight = 600,
  halo = NAT.halo,
  opacity,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  scale: number;
  fill?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  halo?: string;
  opacity?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={figureFont(size, scale)}
      fontWeight={weight}
      textAnchor={anchor}
      fill={fill}
      stroke={halo}
      strokeWidth="4"
      strokeLinejoin="round"
      paintOrder="stroke"
      fontFamily={font}
      opacity={opacity !== undefined && opacity < 1 ? opacity : undefined}
    >
      {children}
    </text>
  );
}

/** Flere linjer under hverandre (linjeavstand i enheter). */
export function Linjer({
  x,
  y,
  linjer,
  lh,
  ...rest
}: { x: number; y: number; linjer: string[]; lh: number } & Omit<
  Parameters<typeof T>[0],
  "x" | "y" | "children"
>) {
  return (
    <>
      {linjer.map((l, i) => (
        <T key={`${i}-${l}`} x={x} y={y + i * lh} {...rest}>
          {l}
        </T>
      ))}
    </>
  );
}

export type NatCtx = { small: boolean; scale: number };

/** Statisk figur med bred og smal utforming. */
export function NatFigur({
  id,
  heading,
  caption,
  title,
  bred,
  smal,
  keys,
  notes,
  remark,
  children,
}: {
  id: string;
  heading: string;
  caption: ReactNode;
  /** Tekstbeskrivelse for skjermlesere (SVG-ens <title>). */
  title: string;
  bred: string;
  smal: string;
  keys?: Key[];
  notes?: string[];
  remark?: ReactNode;
  children: (ctx: NatCtx) => ReactNode;
}) {
  const [wrapRef, small] = useFigurSmal();
  return (
    <div ref={wrapRef}>
      <IsbreFigur
        title={title}
        heading={heading}
        caption={caption}
        keys={keys}
        notes={notes}
        remark={remark}
        viewBox={small ? smal : bred}
        forceNarrow={small}
      >
        {({ scale }) => (
          <g data-figur={id} data-smal={small ? "ja" : "nei"}>
            {children({ small, scale })}
          </g>
        )}
      </IsbreFigur>
    </div>
  );
}

export type NatStegCtx<S> = NatCtx & { s: S; sek: number; fase: number };

/**
 * Stegfigur med bred og smal utforming. Samme avspilling og kontroller som StegFigur (pause, stegknapper,
 * tidslinje, aria-live for statusteksten). Med redusert bevegelse vises stillbilder (sek = 0).
 */
export function NatStegFigur<S extends Record<string, number>>({
  id,
  heading,
  caption,
  title,
  faser,
  status,
  bilder,
  bred,
  smal,
  keys,
  notes,
  children,
}: {
  id: string;
  heading: string;
  caption: ReactNode;
  title: string;
  faser: string[];
  status: string[];
  /** Tilstand ved p = 0 … antall (bilder.length = faser.length + 1). */
  bilder: S[];
  bred: string;
  smal: string;
  keys?: Key[];
  notes?: string[];
  children: (ctx: NatStegCtx<S>) => ReactNode;
}) {
  const [wrapRef, small] = useFigurSmal();
  const [ref, visible] = useInView<SVGSVGElement>();
  const tl = useTidslinje({
    antall: faser.length,
    synlig: visible,
    faseMs: 3600,
    holdMs: 2200,
    element: ref,
  });
  const s = tidslinjeVerdi(bilder, tl.p);
  return (
    <div ref={wrapRef}>
      <IsbreFigur
        svgRef={ref}
        title={title}
        heading={heading}
        caption={caption}
        playing={tl.livePlaying}
        action={
          <span className="grid">
            <span
              aria-hidden="true"
              className="invisible col-start-1 row-start-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
            >
              <span className="size-1.5" />
              <span>⏸ Pause animasjon</span>
            </span>
            <span className="col-start-1 row-start-1 [&>button]:w-full [&>button]:justify-start">
              <PlayPauseToggle
                isPlaying={tl.playing}
                pulserer={tl.livePlaying && visible}
                onToggle={tl.toggle}
                name={heading}
              />
            </span>
          </span>
        }
        toolbar={
          <div
            className={
              small ? "flex w-full flex-col gap-2 [&_button]:text-sm" : "flex w-full flex-col gap-2"
            }
          >
            <TidslinjeKontroller tl={tl} faser={faser} />
          </div>
        }
        status={
          <span className="block min-h-[4.5rem] min-[480px]:min-h-[3rem] min-[900px]:min-h-[2.5rem]">
            {status[tl.fase - 1]}
          </span>
        }
        keys={keys}
        notes={notes}
        viewBox={small ? smal : bred}
        forceNarrow={small}
      >
        {({ scale }) => (
          <g
            data-figur={id}
            data-step={tl.fase}
            data-p={tl.p.toFixed(2)}
            data-smal={small ? "ja" : "nei"}
          >
            {children({ small, scale, s, sek: tl.reduced ? 0 : tl.sek, fase: tl.fase })}
          </g>
        )}
      </IsbreFigur>
    </div>
  );
}

/** Pil som sti med egen spiss (polygon), så spissen skaleres med figuren og ikke trenger markør-id. */
export function Pil({
  x1,
  y1,
  x2,
  y2,
  farge,
  bredde = 3,
  spiss = 12,
  dash,
  opacity,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  farge: string;
  bredde?: number;
  spiss?: number;
  dash?: string;
  opacity?: number;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const bx = x2 - ux * spiss;
  const by = y2 - uy * spiss;
  const w = spiss * 0.55;
  const r = (v: number) => Math.round(v * 10) / 10;
  return (
    <g opacity={opacity !== undefined && opacity < 1 ? opacity : undefined}>
      <line
        x1={r(x1)}
        y1={r(y1)}
        x2={r(bx)}
        y2={r(by)}
        stroke={farge}
        strokeWidth={bredde}
        strokeLinecap="round"
        strokeDasharray={dash}
      />
      <polygon
        points={`${r(x2)},${r(y2)} ${r(bx - uy * w)},${r(by + ux * w)} ${r(bx + uy * w)},${r(by - ux * w)}`}
        fill={farge}
      />
    </g>
  );
}

/**
 * Kule med lys fra øvre venstre hjørne (radial gradient). `id` må være unik i dokumentet,
 * og gradienten må være definert med KuleGradient.
 */
export function KuleGradient({
  id,
  lys,
  farge,
  mork,
}: {
  id: string;
  lys: string;
  farge: string;
  mork: string;
}) {
  return (
    <radialGradient id={id} cx="0.35" cy="0.32" r="0.75">
      <stop offset="0" stopColor={lys} />
      <stop offset="0.45" stopColor={farge} />
      <stop offset="1" stopColor={mork} />
    </radialGradient>
  );
}

/**
 * Atomkjerne som en klynge av kuler. Plassene følger en Vogel-spiral (gyllen vinkel), så kjernen blir rund og tett.
 * Protonene er merket med «+», så de kan skilles fra nøytronene uten farge.
 */
export function Kjerne({
  cx,
  cy,
  p,
  n,
  r,
  pId,
  nId,
  scale,
  merke = true,
}: {
  cx: number;
  cy: number;
  p: number;
  n: number;
  r: number;
  pId: string;
  nId: string;
  scale: number;
  merke?: boolean;
}) {
  const tot = p + n;
  const gyllen = Math.PI * (3 - Math.sqrt(5));
  const steg = r * 1.02;
  // jevn fordeling av protoner blant nukleonene
  const erP = Array.from(
    { length: tot },
    (_, i) => Math.floor(((i + 1) * p) / tot) > Math.floor((i * p) / tot),
  );
  const pos = Array.from({ length: tot }, (_, i) => {
    const rad = tot === 1 ? 0 : steg * Math.sqrt(i + 0.5);
    const v = i * gyllen;
    return { x: cx + rad * Math.cos(v), y: cy + rad * Math.sin(v) * 0.92, p: erP[i], i };
  });
  // bakerst (øverst) først, så kulene i front dekker de bak
  pos.sort((a, b) => a.y - b.y);
  const r1 = (v: number) => Math.round(v * 10) / 10;
  const plussPx = Math.max(r * 1.25, 0);
  void scale;
  return (
    <g data-nocheck="">
      {pos.map((k) => (
        <g key={k.i}>
          <circle
            cx={r1(k.x)}
            cy={r1(k.y)}
            r={r}
            fill={`url(#${k.p ? pId : nId})`}
            stroke={NAT.halo}
            strokeWidth={1.2}
          />
          {merke && k.p ? (
            <path
              d={`M${r1(k.x - plussPx * 0.36)} ${r1(k.y)} H${r1(k.x + plussPx * 0.36)} M${r1(k.x)} ${r1(k.y - plussPx * 0.36)} V${r1(k.y + plussPx * 0.36)}`}
              stroke="#3b1406"
              strokeWidth={Math.max(1.6, r * 0.2)}
              strokeLinecap="round"
            />
          ) : null}
        </g>
      ))}
    </g>
  );
}

/**
 * Nuklidesymbol med nukleontall oppe og atomnummer nede til venstre, stablet (¹⁴₆C), som tspan-er inne i en <text>.
 * Unicode-hevet skrift mangler for flere sifre i nettstedets skrift, derfor tegnes tallene som mindre tspan-er.
 * Tallene er 72 % av teksten, men aldri under 12 CSS-piksler (figureFont). De høyrestilles mot symbolet.
 * Bruk inne i T med samme size og scale: <T size={20} …>{nuklide("137", "55", "Cs", 20, scale)} · T½ ≈ 30 år</T>.
 */
export function nuklide(
  a: string,
  z: string,
  sym: string,
  size: number,
  scale: number,
  key = `${a}-${z}-${sym}`,
): ReactNode {
  const fp = figureFont(size, scale);
  const fs = Math.min(fp, figureFont(size * 0.72, scale));
  const w = (t: string) => t.replace(/m/g, "mm").replace(/−/g, "--").length * 0.52 * fs;
  const wa = w(a);
  const wz = w(z);
  const bred = Math.max(wa, wz);
  const r = (v: number) => Math.round(v * 10) / 10;
  return (
    <tspan key={key}>
      <tspan fontSize={fs} dy={r(-0.42 * fp)} dx={r(bred - wa)}>
        {a}
      </tspan>
      <tspan fontSize={fs} dx={r(-wz)} dy={r(0.42 * fp + 0.3 * fp)}>
        {z}
      </tspan>
      <tspan dy={r(-0.3 * fp)} dx={r(0.04 * fp)}>
        {sym}
      </tspan>
    </tspan>
  );
}
