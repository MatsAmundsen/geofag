import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import {
  AMOC_FORVALG,
  AMOC_GJENOPPSTART,
  AMOC_MAKS,
  AMOC_MIN,
  AMOC_START_FERSK,
  AMOC_START_TILSTAND,
  AMOC_STEG,
  AMOC_VIPPEPUNKT,
  amocStyrkeord,
  formaterSv,
  forvalgTreff,
  klemFersk,
  nesteAmocTilstand,
  skjematiskStyrke,
  visDypvannSorover,
  type AmocTilstand,
} from "@/lib/amoc-modell";

type Modus = "dark" | "light";
type Visning = "sirkulasjon" | "hysterese";

const FOKUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";
const PANEL = "amocm-panel rounded-xl border border-slate-700 bg-slate-950";
const SKRIFT = '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif';
const TITTELSKRIFT = "Fraunces, ui-serif, Georgia, serif";
const VARM = "#E69F00";
const KALD = "#7DD3FC";
const LOKK = "#56B4E9";

const lys = (valg: string) =>
  `.amocm-rot[data-modus="light"]${valg}, html:not([data-tema="mork"]) .kapittel-lys .amocm-rot[data-modus="auto"]${valg}`;

const CSS = `
.amocm-glider { -webkit-appearance: none; appearance: none; width: 100%; height: 28px; background: transparent; cursor: pointer; --amocm-fyll: #38bdf8; --amocm-kant: #94a3b8; --amocm-tom: #1e293b; }
.amocm-glider::-webkit-slider-runnable-track { height: 8px; box-sizing: border-box; border-radius: 999px; border: 1px solid var(--amocm-kant); background: linear-gradient(to right, var(--amocm-fyll) var(--amocm-andel), var(--amocm-tom) var(--amocm-andel)); }
.amocm-glider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 22px; height: 22px; margin-top: -8px; border-radius: 50%; border: 2px solid var(--amocm-fyll); background: var(--amocm-fyll); }
.amocm-glider::-moz-range-track { height: 8px; box-sizing: border-box; border-radius: 999px; border: 1px solid var(--amocm-kant); background: var(--amocm-tom); }
.amocm-glider::-moz-range-progress { height: 8px; border-radius: 999px; background: var(--amocm-fyll); }
.amocm-glider::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--amocm-fyll); background: var(--amocm-fyll); }
${lys("")} { background: #ffffff; color: #0f172a; border-color: #cbd5e1; }
${lys(" .amocm-panel")} { background: #f8fafc; color: #0f172a; border-color: #64748b; }
${lys(" .amocm-knapp")} { background: #f1f5f9; color: #0f172a; border-color: #64748b; }
${lys(" .amocm-knapp:hover")} { background: #e2e8f0; }
${lys(" .amocm-valgt")} { border-color: #075985; box-shadow: inset 0 0 0 1px #075985; }
${lys(" .amocm-glider")} { --amocm-fyll: #0284c7; --amocm-kant: #475569; --amocm-tom: #e2e8f0; }
${lys(" button:focus-visible")} { outline-color: #0369a1; }
${lys(" input:focus-visible")} { outline-color: #0369a1; }
`;

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "amocm-valgt border-sky-400 bg-sky-400 text-slate-950"
    : "amocm-knapp border-[#94a3b8] bg-slate-800 text-slate-100 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`;
}

function xAv(fersk: number, x0: number, x1: number) {
  return x0 + ((fersk - AMOC_MIN) / (AMOC_MAKS - AMOC_MIN)) * (x1 - x0);
}

function yAv(styrke: number, y0: number, y1: number) {
  return y1 - styrke * (y1 - y0);
}

export function AmocTippingModel({ heading, theme }: { heading?: string; theme?: Modus } = {}) {
  const id = useId().replace(/:/g, "");
  const [fersk, setFersk] = useState(AMOC_START_FERSK);
  const [tilstand, setTilstand] = useState<AmocTilstand>(AMOC_START_TILSTAND);
  const [visning, setVisning] = useState<Visning>("sirkulasjon");
  const [funnet, setFunnet] = useState<Modus | null>(null);
  const figurRef = useRef<HTMLDivElement>(null);
  const [bredde, setBredde] = useState(720);

  useEffect(() => {
    const rot = document.documentElement;
    const les = () => {
      const tema = rot.getAttribute("data-tema");
      if (tema === "mork" || rot.classList.contains("dark")) setFunnet("dark");
      else if (tema === "lys" || rot.classList.contains("light")) setFunnet("light");
      else setFunnet(null);
    };
    les();
    const observator = new MutationObserver(les);
    observator.observe(rot, { attributes: true, attributeFilter: ["class", "data-tema"] });
    return () => observator.disconnect();
  }, []);

  useEffect(() => {
    const element = figurRef.current;
    if (!element) return;
    const observator = new ResizeObserver(([maling]) => setBredde(maling.contentRect.width));
    observator.observe(element);
    return () => observator.disconnect();
  }, []);

  const settFersk = (verdi: number) => {
    const neste = klemFersk(verdi);
    setFersk(neste);
    setTilstand((forrige) => nesteAmocTilstand(neste, forrige));
  };

  const brukForvalg = (p: (typeof AMOC_FORVALG)[number]) => {
    setFersk(p.fersk);
    setTilstand(p.tilstand);
  };

  const tilbakestill = () => {
    setFersk(AMOC_START_FERSK);
    setTilstand(AMOC_START_TILSTAND);
  };

  const ord = amocStyrkeord(fersk, tilstand);
  const dypSor = visDypvannSorover(tilstand);
  const valgt = forvalgTreff(fersk, tilstand);
  const W = Math.max(320, Math.round(bredde));
  const smal = W < 520;
  const fs = smal ? 16 : 14;
  const H = smal ? 470 : 340;
  const havY = smal ? 108 : 86;
  const bunn = H - (smal ? 58 : 42);
  const nordX = W - 70;
  const styrke = skjematiskStyrke(fersk, tilstand);
  const pilBredde = tilstand === "svak" ? 2 : styrke > 0.75 ? 8 : 4;
  const pilFarge = tilstand === "svak" ? "#94a3b8" : VARM;

  const hx0 = 64;
  const hx1 = 690;
  const hy0 = 36;
  const hy1 = 230;
  const sterkPunkter = Array.from({ length: 21 }, (_, i) => {
    const f = (i / 20) * AMOC_VIPPEPUNKT;
    return `${xAv(f, hx0, hx1)},${yAv(skjematiskStyrke(f, "sterk"), hy0, hy1)}`;
  }).join(" ");
  const svakPunkter = Array.from({ length: 21 }, (_, i) => {
    const f = AMOC_GJENOPPSTART + (i / 20) * (AMOC_MAKS - AMOC_GJENOPPSTART);
    return `${xAv(f, hx0, hx1)},${yAv(skjematiskStyrke(f, "svak"), hy0, hy1)}`;
  }).join(" ");
  const markX = xAv(fersk, hx0, hx1);
  const markY = yAv(skjematiskStyrke(fersk, tilstand), hy0, hy1);

  return (
    <section
      className="amocm-rot w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
      style={{ fontFamily: SKRIFT }}
      data-modus={theme ?? funnet ?? "auto"}
      aria-labelledby={`${id}-overskrift`}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2
        id={`${id}-overskrift`}
        className="text-2xl font-medium"
        style={{ fontFamily: TITTELSKRIFT }}
      >
        {heading ?? "Slik kan ferskvann svekke AMOC og føre den over et vippepunkt"}
      </h2>
      <p className="mt-1">
        AMOC er den atlantiske meridionale omveltningssirkulasjonen. Et vippepunkt er terskelen der
        et system går over fra én stabil tilstand til en annen. Hysterese betyr at systemet ikke går
        tilbake av seg selv når ferskvannet bare senkes til nivået rett før vippepunktet.
      </p>
      <p className="mt-2">
        Tetthet er masse per volum. Kaldt vann har høyere tetthet enn varmt vann, og saltere vann
        har høyere tetthet enn ferskere vann. Sverdrup (Sv) er en enhet for vanntransport. 1 Sv = 1
        million m³ vann per sekund.
      </p>

      <div
        className="mt-3 flex flex-wrap gap-2"
        role="group"
        aria-label="Forvalg for ferskvann og tilstand"
      >
        {AMOC_FORVALG.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={valgt?.id === p.id}
            className={knapp(valgt?.id === p.id)}
            onClick={() => brukForvalg(p)}
          >
            {p.navn}
            <span className="mt-0.5 block text-xs font-normal">
              {formaterSv(p.fersk)} Sv, skjematisk
            </span>
          </button>
        ))}
        <button type="button" className={knapp(false)} onClick={tilbakestill}>
          Tilbakestill
        </button>
      </div>

      <div className={`${PANEL} mt-3 p-3`}>
        <label htmlFor={`${id}-fersk`} className="flex flex-wrap justify-between gap-x-2 text-sm">
          <span>Ekstra ferskvann til Nord-Atlanteren</span>
          <span className="font-semibold tabular-nums">{formaterSv(fersk)} Sv</span>
        </label>
        <input
          id={`${id}-fersk`}
          type="range"
          min={AMOC_MIN}
          max={AMOC_MAKS}
          step={AMOC_STEG}
          value={fersk}
          aria-valuetext={`Ekstra ferskvann ${formaterSv(fersk)} Sv. Styrken er ${ord}.`}
          onChange={(e) => settFersk(Number(e.target.value))}
          className={`amocm-glider rounded-full ${FOKUS}`}
          style={
            {
              "--amocm-andel": `${((fersk - AMOC_MIN) / (AMOC_MAKS - AMOC_MIN)) * 100}%`,
            } as CSSProperties
          }
        />
        <p className="text-xs">
          Skjematisk modellskala, 0–0,35 Sv. Verdiene er ikke målte tilførsler.
        </p>
        <p className="mt-2 text-xs sm:text-sm">
          0 Sv · gjenoppstart {formaterSv(AMOC_GJENOPPSTART)} Sv · vippepunkt{" "}
          {formaterSv(AMOC_VIPPEPUNKT)} Sv · 0,35 Sv
        </p>
        <p className="text-sm">
          Vippepunktet ligger på {formaterSv(AMOC_VIPPEPUNKT)} Sv, og sirkulasjonen starter igjen
          ved {formaterSv(AMOC_GJENOPPSTART)} Sv. Dette er skjematiske modellverdier, ikke målte
          terskler for det virkelige Atlanterhavet.
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Visning">
        <button
          type="button"
          aria-pressed={visning === "sirkulasjon"}
          className={knapp(visning === "sirkulasjon")}
          onClick={() => setVisning("sirkulasjon")}
        >
          Sirkulasjon
        </button>
        <button
          type="button"
          aria-pressed={visning === "hysterese"}
          className={knapp(visning === "hysterese")}
          onClick={() => setVisning("hysterese")}
        >
          Vippepunkt og hysterese
        </button>
      </div>

      {visning === "sirkulasjon" ? (
        <figure className={`${PANEL} mt-3 min-w-0 overflow-hidden`}>
          <figcaption className="px-3 py-2 font-semibold">
            Tverrsnitt fra tropene til Nord-Atlanteren. Skjematisk.
          </figcaption>
          <div ref={figurRef}>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="block h-auto w-full"
              role="img"
              aria-labelledby={`${id}-tittel ${id}-desc`}
            >
              <title
                id={`${id}-tittel`}
              >{`AMOC i ${tilstand === "sterk" ? "sterk tilstand (på)" : "svak tilstand (av)"}`}</title>
              <desc id={`${id}-desc`}>
                {dypSor
                  ? "Varmt overflatevann går nordover, synker i nord, og kaldt nordatlantisk dypvann går sørover i dypet."
                  : "Ferskvannslokk i nord. Lite eller ingen dypvannsdannelse."}
              </desc>
              <rect width={W} height={H} fill="#0b1c2c" />
              <rect x={24} y={havY} width={W - 48} height={bunn - havY} fill="#0a3a5c" />
              {smal ? (
                <>
                  <text x={28} y={24} fill="#f8fafc" fontSize={fs}>
                    Tropene / sør
                  </text>
                  <text x={28} y={46} fill="#f8fafc" fontSize={fs}>
                    Nord-Atlanteren og Norskehavet
                  </text>
                </>
              ) : (
                <>
                  <text x={28} y={28} fill="#f8fafc" fontSize={fs}>
                    Tropene / sør
                  </text>
                  <text x={W - 28} y={28} textAnchor="end" fill="#f8fafc" fontSize={fs}>
                    Nord-Atlanteren og Norskehavet
                  </text>
                </>
              )}
              <line
                x1={40}
                y1={havY + 28}
                x2={nordX - 20}
                y2={havY + 28}
                stroke={pilFarge}
                strokeWidth={pilBredde}
                strokeDasharray={tilstand === "svak" ? "8 6" : undefined}
                opacity={tilstand === "svak" ? 0.7 : 1}
              />
              <polygon
                points={`${nordX - 20},${havY + 28} ${nordX - 34},${havY + 20} ${nordX - 34},${havY + 36}`}
                fill={pilFarge}
              />
              <text
                x={36}
                y={smal ? havY - 28 : havY + 14}
                textAnchor="start"
                fill="#f8fafc"
                fontSize={fs}
                fontWeight={700}
              >
                {smal ? (
                  <>
                    <tspan x={36} dy="0">
                      varmt overflatevann
                    </tspan>
                    <tspan x={36} dy="1.15em">
                      nordover
                    </tspan>
                  </>
                ) : (
                  "varmt overflatevann nordover"
                )}
              </text>

              {dypSor ? (
                <>
                  <line
                    x1={nordX}
                    y1={havY + 28}
                    x2={nordX}
                    y2={bunn - 28}
                    stroke={KALD}
                    strokeWidth={pilBredde}
                  />
                  <polygon
                    points={`${nordX},${bunn - 20} ${nordX - 8},${bunn - 36} ${nordX + 8},${bunn - 36}`}
                    fill={KALD}
                  />
                  <line
                    x1={nordX - 8}
                    y1={bunn - 22}
                    x2={48}
                    y2={bunn - 22}
                    stroke={KALD}
                    strokeWidth={pilBredde}
                  />
                  <polygon points={`48,${bunn - 22} 62,${bunn - 30} 62,${bunn - 14}`} fill={KALD} />
                  <text
                    x={smal ? nordX - 12 : W / 2}
                    y={bunn - (smal ? 62 : 48)}
                    textAnchor={smal ? "end" : "middle"}
                    fill="#f8fafc"
                    fontSize={fs}
                  >
                    {smal ? (
                      <>
                        <tspan x={nordX - 12} dy="0">
                          Kaldt nordatlantisk dypvann
                        </tspan>
                        <tspan x={nordX - 12} dy="1.2em">
                          (NADW) sørover i dypet
                        </tspan>
                      </>
                    ) : (
                      "Kaldt nordatlantisk dypvann (NADW) sørover i dypet"
                    )}
                  </text>
                </>
              ) : (
                <>
                  <path
                    d={`M${nordX - 90} ${havY} L${W - 24} ${havY} L${W - 24} ${havY + 36} Q${nordX - 20} ${havY + 48} ${nordX - 90} ${havY + 28} Z`}
                    fill={LOKK}
                    fillOpacity={0.85}
                  />
                  <text
                    x={nordX - 20}
                    y={havY + 16}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize={fs}
                    fontWeight={700}
                  >
                    ferskvannslokk
                  </text>
                  <line
                    x1={nordX}
                    y1={havY + 42}
                    x2={nordX}
                    y2={havY + 68}
                    stroke={KALD}
                    strokeWidth={3}
                  />
                  <polygon
                    points={`${nordX},${havY + 76} ${nordX - 8},${havY + 62} ${nordX + 8},${havY + 62}`}
                    fill={KALD}
                  />
                  <line
                    x1={nordX - 28}
                    y1={havY + 80}
                    x2={nordX + 28}
                    y2={havY + 80}
                    stroke="#f8fafc"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                  />
                  <text x={nordX - 8} y={havY + 104} textAnchor="end" fill="#f8fafc" fontSize={fs}>
                    Lite eller ingen dypvannsdannelse
                  </text>
                </>
              )}
            </svg>
          </div>
        </figure>
      ) : (
        <figure className={`${PANEL} mt-3 overflow-hidden`}>
          <figcaption className="px-3 py-2 font-semibold">
            Hysterese. Skjematisk modellstyrke, uten måltall.
          </figcaption>
          <svg
            viewBox="0 0 720 380"
            className="block h-auto w-full"
            role="img"
            aria-labelledby={`${id}-hyst-tittel ${id}-hyst-desc`}
          >
            <title id={`${id}-hyst-tittel`}>Hysteresediagram for AMOC</title>
            <desc id={`${id}-hyst-desc`}>
              {`Nåværende tilstand er ${tilstand === "sterk" ? "sterk tilstand (på)" : "svak tilstand (av)"} ved ${formaterSv(fersk)} Sv.`}
            </desc>
            <rect width="720" height="380" fill="#0b1c2c" />
            <defs>
              <pattern id={`${id}-skravur`} width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M0 8 L8 0" stroke="#E69F00" strokeWidth="1.2" />
              </pattern>
            </defs>
            <rect
              x={xAv(AMOC_GJENOPPSTART, hx0, hx1)}
              y={hy0}
              width={xAv(AMOC_VIPPEPUNKT, hx0, hx1) - xAv(AMOC_GJENOPPSTART, hx0, hx1)}
              height={hy1 - hy0}
              fill={`url(#${id}-skravur)`}
            />
            <line x1={hx0} y1={hy1} x2={hx1} y2={hy1} stroke="#94a3b8" />
            <line x1={hx0} y1={hy0} x2={hx0} y2={hy1} stroke="#94a3b8" />
            <polyline points={sterkPunkter} fill="none" stroke={VARM} strokeWidth="3" />
            <polyline points={svakPunkter} fill="none" stroke={KALD} strokeWidth="3" />
            <line
              x1={xAv(AMOC_VIPPEPUNKT, hx0, hx1)}
              x2={xAv(AMOC_VIPPEPUNKT, hx0, hx1)}
              y1={yAv(skjematiskStyrke(AMOC_VIPPEPUNKT, "sterk"), hy0, hy1)}
              y2={yAv(skjematiskStyrke(AMOC_VIPPEPUNKT, "svak"), hy0, hy1)}
              stroke="#D55E00"
              strokeWidth="2"
            />
            <polygon
              points={`${xAv(AMOC_VIPPEPUNKT, hx0, hx1)},${yAv(skjematiskStyrke(AMOC_VIPPEPUNKT, "svak"), hy0, hy1)} ${xAv(AMOC_VIPPEPUNKT, hx0, hx1) - 6},${yAv(skjematiskStyrke(AMOC_VIPPEPUNKT, "svak"), hy0, hy1) - 12} ${xAv(AMOC_VIPPEPUNKT, hx0, hx1) + 6},${yAv(skjematiskStyrke(AMOC_VIPPEPUNKT, "svak"), hy0, hy1) - 12}`}
              fill="#D55E00"
            />
            <line
              x1={xAv(AMOC_GJENOPPSTART, hx0, hx1)}
              x2={xAv(AMOC_GJENOPPSTART, hx0, hx1)}
              y1={yAv(skjematiskStyrke(AMOC_GJENOPPSTART, "svak"), hy0, hy1)}
              y2={yAv(skjematiskStyrke(AMOC_GJENOPPSTART, "sterk"), hy0, hy1)}
              stroke="#56B4E9"
              strokeWidth="2"
            />
            <polygon
              points={`${xAv(AMOC_GJENOPPSTART, hx0, hx1)},${yAv(skjematiskStyrke(AMOC_GJENOPPSTART, "sterk"), hy0, hy1)} ${xAv(AMOC_GJENOPPSTART, hx0, hx1) - 6},${yAv(skjematiskStyrke(AMOC_GJENOPPSTART, "sterk"), hy0, hy1) + 12} ${xAv(AMOC_GJENOPPSTART, hx0, hx1) + 6},${yAv(skjematiskStyrke(AMOC_GJENOPPSTART, "sterk"), hy0, hy1) + 12}`}
              fill="#56B4E9"
            />
            <circle cx={markX} cy={markY} r="7" fill="#F0E442" stroke="#0f172a" strokeWidth="2" />
            <text x={hx0 + 8} y={hy0 - 10} fill={VARM} fontSize="26">
              sterk tilstand (på)
            </text>
            <text x={hx1} y={hy1 + 58} textAnchor="end" fill={KALD} fontSize="26">
              svak tilstand (av)
            </text>
            <text
              x={xAv(AMOC_GJENOPPSTART, hx0, hx1)}
              y={hy1 + 36}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="26"
            >
              0,08
            </text>
            <text
              x={xAv(AMOC_VIPPEPUNKT, hx0, hx1)}
              y={hy1 + 36}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="26"
            >
              0,20
            </text>
            <rect
              x={xAv(AMOC_GJENOPPSTART, hx0, hx1) + 10}
              y={112}
              width={xAv(AMOC_VIPPEPUNKT, hx0, hx1) - xAv(AMOC_GJENOPPSTART, hx0, hx1) - 20}
              height="50"
              rx="4"
              fill="#0b1c2c"
            />
            <text
              x={(xAv(AMOC_GJENOPPSTART, hx0, hx1) + xAv(AMOC_VIPPEPUNKT, hx0, hx1)) / 2}
              y={132}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="26"
            >
              begge tilstander
            </text>
            <text
              x={(xAv(AMOC_GJENOPPSTART, hx0, hx1) + xAv(AMOC_VIPPEPUNKT, hx0, hx1)) / 2}
              y={154}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="26"
            >
              mulige
            </text>
            <text x="360" y="358" textAnchor="middle" fill="#f8fafc" fontSize="24">
              Ekstra ferskvann, skjematisk modellskala
            </text>
            <text x="16" y="180" fill="#f8fafc" fontSize="24" transform="rotate(-90 16 180)">
              skjematisk styrke
            </text>
          </svg>
          <ul className="grid gap-2 px-3 py-2 text-sm sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <span
                className="inline-block h-1 w-6"
                style={{ background: VARM }}
                aria-hidden="true"
              />
              Den oransje kurven viser sterk tilstand (på).
            </li>
            <li className="flex items-center gap-2">
              <span
                className="inline-block h-1 w-6"
                style={{ background: KALD }}
                aria-hidden="true"
              />
              Den blå kurven viser svak tilstand (av).
            </li>
            <li className="flex items-center gap-2">
              <span
                className="inline-block h-3 w-6 border border-[#E69F00] bg-[repeating-linear-gradient(135deg,#E69F00_0_1px,transparent_1px_5px)]"
                aria-hidden="true"
              />
              Det skraverte feltet viser hvor begge tilstander er mulige.
            </li>
            <li className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full bg-[#F0E442]" aria-hidden="true" />
              Den gule markøren viser nåværende tilstand.
            </li>
          </ul>
        </figure>
      )}

      <div className={`${PANEL} mt-3 space-y-2 p-3 text-sm`} aria-live="polite">
        <p className="font-semibold">
          {tilstand === "svak"
            ? "AMOC er i den svake tilstanden (av)."
            : ord === "svekket"
              ? "AMOC er i den sterke tilstanden, men svekket."
              : "AMOC er i den sterke tilstanden (på)."}
        </p>
        <p>
          Mer ferskvann gir lavere saltholdighet i overflaten og lavere tetthet. Overflatevannet
          synker da ikke like lett, og omveltningen går saktere. Mindre salt føres nordover, slik at
          svekkelsen kan forsterke seg selv.
        </p>
      </div>

      <details className={`${PANEL} mt-3 p-3 text-sm`}>
        <summary className={`cursor-pointer font-semibold ${FOKUS}`}>
          Ferskvann, tetthet og kilder
        </summary>
        <p className="mt-2">
          Ferskvann har tetthet ca. 1000 kg/m³, og sjøvann har ca. 1025–1028 kg/m³. Ferskvann legger
          seg som et lett ferskvannslokk øverst. Vannet blir stabilt lagdelt, fordi det lette vannet
          ligger over det tunge og blir værende der.
        </p>
        <p className="mt-2">
          Ferskvannet kan komme fra smelting av Grønlandsisen, mer nedbør og elvevann, og mindre
          havis. Grønlandsisen mistet i snitt ca. 243 milliarder tonn is per år i 2010–2019 (IPCC,
          2021).
        </p>
        <p className="mt-2">
          Både oppvarming og mer ferskvann gjør overflatevannet i nord lettere, og begge kan svekke
          AMOC (IPCC, 2021).
        </p>
      </details>

      <details className={`${PANEL} mt-3 p-3 text-sm`}>
        <summary className={`cursor-pointer font-semibold ${FOKUS}`}>
          Norge, havnivå og forbehold
        </summary>
        <p className="mt-2">
          En svakere AMOC demper oppvarmingen rundt Nord-Atlanteren og langs norskekysten. Hvis AMOC
          bryter sammen, blir det svært sannsynlig brå endringer i vær og nedbør, blant annet
          tørrere forhold i Europa (IPCC, 2021).
        </p>
        <p className="mt-2">
          Golfstrømmen stopper ikke helt, fordi vinden driver det meste av den (IPCC, 2021).
        </p>
        <p className="mt-2">AMOC frakter ca. 17 Sv ved 26,5° N (Johns mfl., 2023).</p>
        <p className="mt-2">
          Eldre klimamodeller ga 15–21 cm ekstra havnivåstigning for New York i dette hundreåret
          (Yin mfl., 2009).
        </p>
        <p className="mt-2">
          Modellen er svært forenklet og sier ikke når et vippepunkt eventuelt nås. FNs klimapanel
          vurderer med middels sikkerhet at AMOC ikke vil bryte brått sammen før 2100 (IPCC, 2021).
        </p>
      </details>
    </section>
  );
}

export default AmocTippingModel;
