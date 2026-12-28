import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

type Modus = "dark" | "light";

const FORVALG = [
  { navn: "Normal vinter i Grønlandshavet", t: -0.5, s: 35.0 },
  { navn: "Havisdannelse og saltutskillelse", t: -1.8, s: 35.5 },
  { navn: "Mye smeltevann fra Grønland", t: 0.0, s: 33.5 },
  { navn: "Varmere overflatevann", t: 7.0, s: 35.0 },
];

const FARGE = {
  tekst: "#f8fafc",
  dempet: "#cbd5e1",
  varm: "#fb923c",
  kald: "#38bdf8",
  synk: "#f5d0fe",
  lokk: "#5eead4",
  is: "#e2e8f0",
};

const DYP_TETTHET = 1027.8;
const FOKUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";
const PANEL = "dvm-panel rounded-xl border border-slate-700 bg-slate-950";
const SKRIFT = '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif';
const TITTELSKRIFT = "Fraunces, ui-serif, Georgia, serif";

/* Lyst tema gjelder ved eksplisitt valg, eller automatisk inne i .kapittel-lys. */
const lys = (valg: string) =>
  `.dvm-rot[data-modus="light"]${valg}, html:not([data-tema="mork"]) .kapittel-lys .dvm-rot[data-modus="auto"]${valg}`;

const CSS = `
.dvm-glider { -webkit-appearance: none; appearance: none; width: 100%; height: 28px; background: transparent; cursor: pointer; --dvm-fyll: #38bdf8; --dvm-kant: #94a3b8; --dvm-tom: #1e293b; }
.dvm-glider::-webkit-slider-runnable-track { height: 8px; box-sizing: border-box; border-radius: 999px; border: 1px solid var(--dvm-kant); background: linear-gradient(to right, var(--dvm-fyll) var(--dvm-andel), var(--dvm-tom) var(--dvm-andel)); }
.dvm-glider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 22px; height: 22px; margin-top: -8px; border-radius: 50%; border: 2px solid var(--dvm-fyll); background: var(--dvm-fyll); }
.dvm-glider::-moz-range-track { height: 8px; box-sizing: border-box; border-radius: 999px; border: 1px solid var(--dvm-kant); background: var(--dvm-tom); }
.dvm-glider::-moz-range-progress { height: 8px; border-radius: 999px; background: var(--dvm-fyll); }
.dvm-glider::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--dvm-fyll); background: var(--dvm-fyll); }
${lys("")} { background: #ffffff; color: #0f172a; border-color: #cbd5e1; }
${lys(" .dvm-panel")} { background: #f8fafc; color: #0f172a; border-color: #64748b; }
${lys(" .dvm-knapp")} { background: #f1f5f9; color: #0f172a; border-color: #64748b; }
${lys(" .dvm-knapp:hover")} { background: #e2e8f0; }
${lys(" .dvm-valgt")} { border-color: #075985; box-shadow: inset 0 0 0 1px #075985; }
${lys(" .dvm-glider")} { --dvm-fyll: #0284c7; --dvm-kant: #475569; --dvm-tom: #e2e8f0; }
${lys(" button:focus-visible")} { outline-color: #0369a1; }
${lys(" input:focus-visible")} { outline-color: #0369a1; }
`;

function formater(verdi: number, desimaler = 0): string {
  const tall = Math.abs(verdi).toFixed(desimaler);
  const minus = verdi < 0 && Number(tall) !== 0 ? "−" : "";
  return minus + tall.replace(".", ",");
}

/* Forenklet UNESCO EOS-80 ved atmosfæretrykk. */
function tetthet(t: number, s: number): number {
  const rhoW =
    999.842594 + 6.793952e-2 * t - 9.09529e-3 * t * t + 1.001685e-4 * t ** 3 - 1.120083e-6 * t ** 4 + 6.536332e-9 * t ** 5;
  return (
    rhoW +
    s * (0.824493 - 4.0899e-3 * t + 7.6438e-5 * t * t - 8.2467e-7 * t ** 3 + 5.3875e-9 * t ** 4) +
    Math.pow(s, 1.5) * (-5.72466e-3 + 1.0227e-4 * t - 1.6546e-6 * t * t) +
    4.8314e-4 * s * s
  );
}

const avrund = (v: number) => Math.round(v * 100) / 100;

/*
 * Omgivelsene i nord har tettheten 1027,8 − 1,2 · (1 − dyp/2000)² ned til 2000 m,
 * og 1027,8 videre til bunnen.
 */
function synkedybde(rho: number): number {
  if (rho >= DYP_TETTHET) return 3000;
  const andel = Math.min(1, (DYP_TETTHET - rho) / 1.2);
  return Math.round((2000 * (1 - Math.sqrt(andel))) / 10) * 10;
}

/* Skjematisk styrke, lineært mellom faste punkter. Aldri under 25. */
function amocStyrke(rho: number): number {
  const punkter: [number, number][] = [
    [1026.2, 25],
    [1026.9, 45],
    [1027.43, 68],
    [DYP_TETTHET, 90],
    [avrund(tetthet(-0.5, 35)), 100],
    [1028.7, 112],
  ];
  if (rho <= punkter[0][0]) return punkter[0][1];
  for (let i = 1; i < punkter.length; i++) {
    const [x1, y1] = punkter[i];
    const [x0, y0] = punkter[i - 1];
    if (rho <= x1) return Math.round(y0 + ((rho - x0) / (x1 - x0)) * (y1 - y0));
  }
  return punkter[punkter.length - 1][1];
}

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "dvm-valgt border-sky-400 bg-sky-400 text-slate-950"
    : "dvm-knapp border-[#94a3b8] bg-slate-800 text-slate-100 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`;
}

function Pil({ x, y, dx, dy, farge }: { x: number; y: number; dx: number; dy: number; farge: string }) {
  return (
    <polygon
      points={`${x + dx * 9},${y + dy * 9} ${x - dx * 7 - dy * 8},${y - dy * 7 + dx * 8} ${x - dx * 7 + dy * 8},${y - dy * 7 - dx * 8}`}
      fill={farge}
      stroke="#0f172a"
      strokeWidth={1}
    />
  );
}

function Glidebryter({
  navn,
  visning,
  min,
  maks,
  verdi,
  endre,
}: {
  navn: string;
  visning: string;
  min: number;
  maks: number;
  verdi: number;
  endre: (v: number) => void;
}) {
  const id = useId().replace(/:/g, "");
  const stil = { "--dvm-andel": `${((verdi - min) / (maks - min)) * 100}%` } as CSSProperties;
  return (
    <div>
      <label htmlFor={id} className="flex flex-wrap justify-between gap-x-2 text-sm">
        <span>{navn}</span>
        <span className="font-semibold tabular-nums">{visning}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={maks}
        step={0.1}
        value={verdi}
        aria-valuetext={visning}
        onChange={(e) => endre(Number(e.target.value))}
        className={`dvm-glider rounded-full ${FOKUS}`}
        style={stil}
      />
    </div>
  );
}

function Symbol({ farge, form, strek }: { farge: string; form?: "is" | "salt" | "drape" | "flate"; strek?: string }) {
  return (
    <svg width="38" height="18" viewBox="0 0 38 18" aria-hidden="true" className="shrink-0">
      <rect width="38" height="18" rx="4" fill="#0f172a" />
      {form === "is" ? (
        <rect x="6" y="5" width="26" height="8" rx="3" fill={farge} />
      ) : form === "salt" ? (
        <g fill={farge}>
          <rect x="9" y="6" width="5" height="5" />
          <rect x="17" y="9" width="5" height="5" />
          <rect x="25" y="5" width="5" height="5" />
        </g>
      ) : form === "drape" ? (
        <g fill={farge}>
          <circle cx="13" cy="10" r="3.5" />
          <circle cx="25" cy="8" r="3.5" />
        </g>
      ) : form === "flate" ? (
        <rect x="6" y="4" width="26" height="10" rx="3" fill="#134e4a" stroke={farge} strokeWidth="2" />
      ) : (
        <g>
          <line x1="4" y1="9" x2="27" y2="9" stroke={farge} strokeWidth="3.5" strokeDasharray={strek} />
          <polygon points="35,9 26,4 26,14" fill={farge} />
        </g>
      )}
    </svg>
  );
}

export function DypvannModel({ theme, heading }: { theme?: Modus; heading?: string } = {}) {
  const id = useId().replace(/:/g, "");
  const [t, setT] = useState(FORVALG[0].t);
  const [s, setS] = useState(FORVALG[0].s);
  const [bredde, setBredde] = useState(720);
  const [funnet, setFunnet] = useState<Modus | null>(null);
  const figurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = figurRef.current;
    if (!element) return;
    const observator = new ResizeObserver(([maling]) => setBredde(maling.contentRect.width));
    observator.observe(element);
    return () => observator.disconnect();
  }, []);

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

  /* Sammenligningen bruker samme avrunding som tallene eleven ser. */
  const rho = avrund(tetthet(t, s));
  const dyp = synkedybde(rho);
  const amoc = amocStyrke(rho);
  const tilBunns = rho >= DYP_TETTHET;
  const lokk = rho < 1027.2;
  const havis = t <= -1.5;
  const smelt = !havis && s < 34;

  /* Figurens mål. Én enhet i viewBox er én piksel. */
  const W = Math.max(300, Math.round(bredde));
  const smal = W < 520;
  const H = 440;
  const venstre = 48;
  const xR = W - 8;
  const y0 = 76;
  const y3 = H - 44;
  const yAv = (d: number) => y0 + (d / 3000) * (y3 - y0);
  const yVarm = y0 + 16;
  const yDyp = yAv(2650);
  const yD = yAv(dyp);
  const xU = venstre + 20;
  const xN = xR - (smal ? 30 : 48);
  const nordBredde = smal ? 132 : 260;
  const xNord = xR - nordBredde;
  const r = 24;
  const flyt = 2.5 + (7 * amoc) / 112;

  const xVarmSlutt = lokk ? xNord - 6 : xN - r;
  const dypStart = tilBunns ? xN - r : xR - 12;
  const xGren = xN - (smal ? 60 : 120);
  const radius = Math.min(r, (yD - yVarm) / 2);
  const lokkBunn = Math.max(yD, y0 + 34);

  const synkSti = tilBunns
    ? `M${xN - r} ${yVarm} Q${xN} ${yVarm} ${xN} ${yVarm + r} L${xN} ${yDyp - r} Q${xN} ${yDyp} ${xN - r} ${yDyp}`
    : `M${xN - r} ${yVarm} Q${xN} ${yVarm} ${xN} ${yVarm + radius} L${xN} ${yD - radius} Q${xN} ${yD} ${xN - radius} ${yD} L${xGren + 6} ${yD}`;

  const synkTekst = dyp === 0 ? "Ingen synking her" : `Synker til ${dyp} m`;
  const dybdeTekst = tilBunns ? "3000 m, til bunnen" : dyp === 0 ? "0 m" : `om lag ${dyp} m`;
  const rhoTekst = `${formater(rho, 2)} kg/m³`;

  const forklaring = tilBunns
    ? "Overflatevannet har minst like høy tetthet som dypvannet. Det synker derfor ned til bunnsjiktet ved 3000 m, vist med den lyse fiolette pilen som går nedover i nord. Derfra føres vannet sørover langs bunnen med den blå dypstrømmen."
    : dyp === 0
      ? "Overflatevannet er så lett at det blir liggende øverst som et lett lokk. Du ser lokket som en grønnblå linse i nord. Den blå dypstrømmen er svakere og får vann fra andre områder."
      : lokk
        ? `Overflatevannet er lett og legger seg som et lokk, vist som en grønnblå linse. Det synker bare til om lag ${dyp} m. Synkingen er tydelig svekket, men sirkulasjonen stopper ikke helt.`
        : `Overflatevannet er lettere enn dypvannet. Det synker bare til om lag ${dyp} m, der vannet rundt har samme tetthet, og brer seg ut der. Følg den lyse fiolette pilen som går nedover i nord. Dypstrømmen under får vann fra andre områder.`;

  return (
    <section
      className="dvm-rot w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
      style={{ fontFamily: SKRIFT }}
      data-modus={theme ?? funnet ?? "auto"}
      aria-labelledby={`${id}-overskrift`}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2 id={`${id}-overskrift`} className="text-2xl font-medium" style={{ fontFamily: TITTELSKRIFT }}>
        {heading ?? "Dypvannsdannelse i Nord-Atlanteren"}
      </h2>
      <p className="mt-1">
        AMOC er den atlantiske meridionale omveltningssirkulasjonen, der overflatevann strømmer nordover og dypvann strømmer sørover.
        Vannet synker i nord når det har høyere tetthet enn vannet under. Tetthet er masse per volumenhet. Endre temperatur og saltholdighet, og se
        hvor dypt vannet kommer.
      </p>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="Forhåndsinnstillinger">
        {FORVALG.map((f) => {
          const valgt = f.t === t && f.s === s;
          return (
            <button
              key={f.navn}
              type="button"
              aria-pressed={valgt}
              className={knapp(valgt)}
              onClick={() => {
                setT(f.t);
                setS(f.s);
              }}
            >
              {f.navn}
            </button>
          );
        })}
      </div>

      <figure className={`${PANEL} mt-3 min-w-0 overflow-hidden`}>
        <figcaption className="px-3 py-2 font-semibold">Skjematisk havsnitt fra sør til nord</figcaption>
        <div ref={figurRef} className="bg-[#0f172a]">
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-figurtittel`}>
            <title id={`${id}-figurtittel`}>
              {`Havsnitt med varm overflatestrøm mot nord, synkesone i nord og kald dypstrøm mot sør. ${synkTekst}. Skjematisk AMOC-styrke ${amoc} prosent.`}
            </title>
            <rect width={W} height={H} fill="#0f172a" />
            <rect x={venstre} y={y0} width={xR - venstre} height={y3 - y0} fill="#10243d" />

            <g fill={FARGE.tekst} fontSize={15} fontWeight={700}>
              <text x={10} y={20}>
                Sør
              </text>
              <text x={W - 10} y={20} textAnchor="end">
                Nord
              </text>
            </g>
            <g fill={FARGE.dempet} fontSize={14}>
              <text x={10} y={42}>
                Subtropene
              </text>
              {!smal && (
                <text x={(venstre + xR) / 2} y={42} textAnchor="middle">
                  Norskehavet
                </text>
              )}
              <text x={W - 10} y={42} textAnchor="end">
                {smal ? "Grønlandshavet" : "Grønlandshavet og Arktis"}
              </text>
            </g>

            <g stroke="#94a3b8" strokeWidth={1.5}>
              <line x1={venstre} y1={y0} x2={venstre} y2={y3} />
              {[0, 1000, 2000, 3000].map((d) => (
                <line key={d} x1={venstre - 4} y1={yAv(d)} x2={venstre} y2={yAv(d)} />
              ))}
              <line x1={venstre} y1={y0} x2={xR} y2={y0} />
            </g>
            <g fill={FARGE.dempet} fontSize={13} textAnchor="end">
              <text x={venstre - 7} y={y0 - 14}>
                m
              </text>
              {[0, 1000, 2000, 3000].map((d) => (
                <text key={d} x={venstre - 7} y={yAv(d) + 5}>
                  {d}
                </text>
              ))}
            </g>

            <rect x={venstre} y={y3} width={xR - venstre} height={H - y3} fill="#44403c" />
            <line x1={venstre} y1={y3} x2={xR} y2={y3} stroke="#a8a29e" strokeWidth={2} />
            <text x={(venstre + xR) / 2} y={y3 + 27} fill={FARGE.tekst} fontSize={13} textAnchor="middle">
              Havbunn
            </text>

            {!lokk && <rect x={xN - (smal ? 22 : 62)} y={y0 + 1} width={smal ? 40 : 86} height={yD - y0 - 1} rx={8} fill={FARGE.synk} fillOpacity={0.16} />}
            {lokk && (
              <path
                d={`M${xNord} ${y0} Q${xNord} ${lokkBunn} ${xNord + 24} ${lokkBunn} L${xR - 4} ${lokkBunn} L${xR - 4} ${y0} Z`}
                fill="#134e4a"
                stroke={FARGE.lokk}
                strokeWidth={2}
              />
            )}

            {/* Oppstrømning i sør */}
            <path d={`M${xU} ${yDyp - r} L${xU} ${yVarm + r}`} stroke={FARGE.kald} strokeWidth={3} strokeDasharray="7 6" fill="none" />
            <Pil x={xU} y={yAv(1900)} dx={0} dy={-1} farge={FARGE.kald} />
            <Pil x={xU} y={yAv(800)} dx={0} dy={-1} farge={FARGE.kald} />

            {/* Varm overflatestrøm */}
            <path
              d={`M${xU} ${yVarm + r} Q${xU} ${yVarm} ${xU + r} ${yVarm} L${xVarmSlutt} ${yVarm}`}
              stroke={FARGE.varm}
              strokeWidth={flyt}
              fill="none"
            />
            <Pil x={xU + r + (xVarmSlutt - xU - r) * 0.3} y={yVarm} dx={1} dy={0} farge={FARGE.varm} />
            <Pil x={lokk ? xVarmSlutt - 9 : xU + r + (xVarmSlutt - xU - r) * 0.75} y={yVarm} dx={1} dy={0} farge={FARGE.varm} />

            {/* Kald dypstrøm */}
            <path
              d={`M${dypStart} ${yDyp} L${xU + r} ${yDyp} Q${xU} ${yDyp} ${xU} ${yDyp - r}`}
              stroke={FARGE.kald}
              strokeWidth={flyt}
              fill="none"
            />
            {[0.25, 0.7].map((u) => (
              <Pil key={u} x={xU + r + (dypStart - xU - r) * u} y={yDyp} dx={-1} dy={0} farge={FARGE.kald} />
            ))}

            {/* Synkende vann */}
            {!lokk && (
              <>
                <path d={synkSti} stroke={FARGE.synk} strokeWidth={flyt} fill="none" />
                {tilBunns ? (
                  <>
                    <Pil x={xN} y={yVarm + (yDyp - yVarm) * 0.35} dx={0} dy={1} farge={FARGE.synk} />
                    <Pil x={xN} y={yVarm + (yDyp - yVarm) * 0.7} dx={0} dy={1} farge={FARGE.synk} />
                    <line x1={xN} y1={yDyp} x2={xN} y2={y3 - 16} stroke={FARGE.synk} strokeWidth={flyt} />
                    <Pil x={xN} y={y3 - 8} dx={0} dy={1} farge={FARGE.synk} />
                    {!smal && (
                      <>
                        <line x1={xN - 36} y1={yVarm + 34} x2={xN - 36} y2={yDyp - 40} stroke={FARGE.synk} strokeWidth={flyt * 0.65} />
                        <Pil x={xN - 36} y={yDyp - 40} dx={0} dy={1} farge={FARGE.synk} />
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Pil x={xN} y={(yVarm + yD) / 2} dx={0} dy={1} farge={FARGE.synk} />
                    <Pil x={xGren} y={yD} dx={-1} dy={0} farge={FARGE.synk} />
                  </>
                )}
              </>
            )}
            {lokk && dyp > 0 && (
              <>
                <line x1={xN} y1={y0 + 5} x2={xN} y2={lokkBunn - 16} stroke={FARGE.synk} strokeWidth={3} />
                <polygon
                  points={[xN + "," + (lokkBunn - 5), (xN - 7) + "," + (lokkBunn - 17), (xN + 7) + "," + (lokkBunn - 17)].join(" ")}
                  fill={FARGE.synk}
                />
              </>
            )}
            {lokk && (
              <text x={xNord + 52} y={y0 + 22} fill={FARGE.tekst} fontSize={13} fontWeight={700} textAnchor="middle">
                Lett lokk
              </text>
            )}

            {/* Isdekket */}
            {havis ? (
              <g>
                {Array.from({ length: 5 }, (_, i) => {
                  const b = (nordBredde - 8) / 5;
                  return <rect key={i} x={xNord + i * b} y={y0 - 10} width={b - 2} height={13} rx={3} fill={FARGE.is} />;
                })}
                {(smal
                  ? [
                      [7, 3.5],
                      [24, 4.5],
                      [43, 3.5],
                      [74, 4.5],
                      [97, 3.5],
                      [117, 4.5],
                    ]
                  : [
                      [12, 3.5],
                      [48, 4.5],
                      [92, 3.5],
                      [138, 4.5],
                      [184, 3.5],
                      [228, 4.5],
                    ]
                ).map(([dx, dy], i) => (
                  <rect key={i} className="dvm-salt" x={xNord + dx} y={y0 + dy} width={4} height={4} fill={FARGE.tekst} />
                ))}
              </g>
            ) : smelt ? (
              <g>
                <path d={`M${xR} ${y0 - 26} L${xR - 26} ${y0 - 22} L${xR - 52} ${y0} L${xR} ${y0} Z`} fill={FARGE.is} />
                {[60, 72, 86].map((dx, i) => (
                  <circle key={dx} cx={xR - dx} cy={y0 - 5 - (i % 2) * 7} r={3} fill={FARGE.lokk} />
                ))}
              </g>
            ) : (
              <g fill={FARGE.is}>
                <rect x={xR - 68} y={y0 - 6} width={28} height={9} rx={3} />
                <rect x={xR - 36} y={y0 - 7} width={32} height={10} rx={3} />
              </g>
            )}

            <g fill={FARGE.tekst} fontSize={13}>
              <text x={venstre + 36} y={y0 + 40}>
                Varm strøm
              </text>
              <text x={xU + 14} y={yAv(1400)}>
                {smal ? "Oppstrømning" : "Svak oppstrømning"}
              </text>
              <text
                x={tilBunns ? xN - (smal ? 24 : 76) : xR - 16}
                y={tilBunns ? yAv(1600) : lokk ? lokkBunn + 30 : Math.min(yD + 30, yDyp - 22)}
                textAnchor="end"
                fontSize={14}
                fontWeight={700}
              >
                {synkTekst}
              </text>
              <text x={(xU + xR) / 2} y={y0 + 308} textAnchor="middle">
                Kald dypstrøm mot sør
              </text>
            </g>
          </svg>
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 px-3 py-2 text-sm" aria-label="Tegnforklaring">
          <li className="flex items-center gap-2">
            <Symbol farge={FARGE.varm} />
            Varm overflatestrøm
          </li>
          <li className="flex items-center gap-2">
            <Symbol farge={FARGE.synk} />
            Synkende vann
          </li>
          <li className="flex items-center gap-2">
            <Symbol farge={FARGE.kald} />
            Kald dypstrøm
          </li>
          <li className="flex items-center gap-2">
            <Symbol farge={FARGE.kald} strek="7 4" />
            Svak oppstrømning
          </li>
          <li className="flex items-center gap-2">
            <Symbol farge={FARGE.is} form="is" />
            {havis ? "Mye havis" : "Is"}
          </li>
          {havis && (
            <li className="flex items-center gap-2">
              <Symbol farge={FARGE.tekst} form="salt" />
              Salt som blir igjen i vannet
            </li>
          )}
          {smelt && (
            <li className="flex items-center gap-2">
              <Symbol farge={FARGE.lokk} form="drape" />
              Smeltevann
            </li>
          )}
          {lokk && (
            <li className="flex items-center gap-2">
              <Symbol farge={FARGE.lokk} form="flate" />
              Lett lokk
            </li>
          )}
        </ul>
      </figure>

      <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <div className={`${PANEL} min-w-0 p-3`} aria-live="polite">
          <h3 className="font-semibold">Nøkkeltall</h3>
          <dl className="mt-2 grid grid-cols-2 gap-2">
            {[
              ["Tetthet i overflatevannet", rhoTekst],
              ["Tetthet i dypvannet", `${formater(DYP_TETTHET, 2)} kg/m³`],
              ["Synkedybde", dybdeTekst],
              ["Skjematisk AMOC-styrke", `${amoc} prosent`],
            ].map(([navn, verdi]) => (
              <div key={navn} className="flex min-w-0 flex-col justify-between rounded-lg border border-slate-500 px-2 py-2">
                <dt className="text-sm">
                  {navn === "Skjematisk AMOC-styrke" ? (
                    <>
                      Skjematisk <span className="whitespace-nowrap">AMOC-styrke</span>
                    </>
                  ) : (
                    navn
                  )}
                </dt>
                <dd className="text-lg font-semibold tabular-nums">{verdi}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2">{forklaring}</p>
          {havis && (
            <p className="mt-2">
              Vannet er nær frysepunktet. Når sjøvann fryser, blir mesteparten av saltet igjen i vannet. Vannet rundt isen blir da saltere
              og tyngre.
            </p>
          )}
          {s < 34 && t < 7 && rho < avrund(tetthet(7, 35)) && (
            <p className="mt-2">
              Kaldt vann med lite salt kan være lettere enn varmere, saltere vann. Vannet du har valgt, er lettere enn vann med 7,0 °C og
              35,0 promille.
            </p>
          )}
        </div>

        <div className="min-w-0 space-y-3">
          <div className={`${PANEL} space-y-3 p-3`}>
            <Glidebryter
              navn="Overflatetemperatur i nord"
              visning={`${formater(t, 1)} °C`}
              min={-1.8}
              maks={10}
              verdi={t}
              endre={setT}
            />
            <Glidebryter
              navn="Saltholdighet i overflatevannet"
              visning={`${formater(s, 1)} promille`}
              min={31}
              maks={35.6}
              verdi={s}
              endre={setS}
            />
            <p className="text-sm">
              Saltholdighet er mengden salt i vannet. Den oppgis her i promille (g per kg). Kaldere og saltere overflatevann er som regel
              tyngre.
            </p>
          </div>

          <div className={`${PANEL} space-y-2 p-3 text-sm`}>
            <p>
              AMOC-styrken er skjematisk, og normal vinter er satt til 100 prosent. Tykkelsen på strømmene følger styrken. Noe
              sirkulasjon er alltid igjen, fordi vind og dypvannsdannelse andre steder i Nord-Atlanteren fortsatt driver vannet.
            </p>
            <p>
              Modellen er forenklet. Tettheten er beregnet ved trykket i overflaten, og dypvannet har fast tetthet. Strømmene og isen er
              tegnet skjematisk.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DypvannModel;
