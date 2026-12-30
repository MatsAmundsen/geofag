import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { IO_LAND, ioXY } from "@/components/diagrams/klima-kart";
import {
  DMI_LINJE_MAKS,
  DMI_LINJE_MIN,
  IOD_BOKS_OST,
  IOD_BOKS_VEST,
  IOD_FORVALG,
  IOD_MAKS,
  IOD_MIN,
  IOD_STEG,
  boksFarge,
  dmi,
  dmiLinjeAndel,
  erBokasPositiveEksempel,
  erNegativtRegneeksempel,
  formaterAvvik,
  formaterDmiRegnestykke,
  iodFaseNavn,
  klassifiserDmi,
  klemAvvik,
  nedborTekst,
  oppvellingVedIndonesia,
  sammeFortegn,
  stigendeLuft,
  vindTekst,
  type IodFase,
} from "@/lib/iod-modell";

type Modus = "dark" | "light";

const FOKUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";
const PANEL = "iodm-panel rounded-xl border border-slate-700 bg-slate-950";
const SKRIFT = '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif';
const TITTELSKRIFT = "Fraunces, ui-serif, Georgia, serif";
const VARM = "#E69F00";
const KALD = "#0072B2";
const NOYTRAL = "#94a3b8";
const OPPVELL = "#f8fafc";

const lys = (valg: string) =>
  `.iodm-rot[data-modus="light"]${valg}, html:not([data-tema="mork"]) .kapittel-lys .iodm-rot[data-modus="auto"]${valg}`;

const CSS = `
.iodm-glider { -webkit-appearance: none; appearance: none; width: 100%; height: 28px; background: transparent; cursor: pointer; --iodm-fyll: #38bdf8; --iodm-kant: #94a3b8; --iodm-tom: #1e293b; }
.iodm-glider::-webkit-slider-runnable-track { height: 8px; box-sizing: border-box; border-radius: 999px; border: 1px solid var(--iodm-kant); background: linear-gradient(to right, var(--iodm-fyll) var(--iodm-andel), var(--iodm-tom) var(--iodm-andel)); }
.iodm-glider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 22px; height: 22px; margin-top: -8px; border-radius: 50%; border: 2px solid var(--iodm-fyll); background: var(--iodm-fyll); }
.iodm-glider::-moz-range-track { height: 8px; box-sizing: border-box; border-radius: 999px; border: 1px solid var(--iodm-kant); background: var(--iodm-tom); }
.iodm-glider::-moz-range-progress { height: 8px; border-radius: 999px; background: var(--iodm-fyll); }
.iodm-glider::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--iodm-fyll); background: var(--iodm-fyll); }
${lys("")} { background: #ffffff; color: #0f172a; border-color: #cbd5e1; }
${lys(" .iodm-panel")} { background: #f8fafc; color: #0f172a; border-color: #64748b; }
${lys(" .iodm-knapp")} { background: #f1f5f9; color: #0f172a; border-color: #64748b; }
${lys(" .iodm-knapp:hover")} { background: #e2e8f0; }
${lys(" .iodm-valgt")} { border-color: #075985; box-shadow: inset 0 0 0 1px #075985; }
${lys(" .iodm-glider")} { --iodm-fyll: #0284c7; --iodm-kant: #475569; --iodm-tom: #e2e8f0; }
${lys(" button:focus-visible")} { outline-color: #0369a1; }
${lys(" input:focus-visible")} { outline-color: #0369a1; }
${lys(" .iodm-akse")} { fill: #0f172a; }
`;

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "iodm-valgt border-sky-400 bg-sky-400 text-slate-950"
    : "iodm-knapp border-[#94a3b8] bg-slate-800 text-slate-100 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`;
}

function fargeFor(avvik: number): string {
  const f = boksFarge(avvik);
  if (f === "varm") return VARM;
  if (f === "kald") return KALD;
  return NOYTRAL;
}

const KART = (() => {
  const [x0, y0] = ioXY(32, 22);
  const [x1, y1] = ioXY(128, -34);
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
})();

function boksRekt(lonV: number, lonO: number, latN: number, latS: number) {
  const [x, y] = ioXY(lonV, latN);
  const [x2, y2] = ioXY(lonO, latS);
  return { x, y, w: x2 - x, h: y2 - y };
}

const FASER: { id: IodFase; navn: string }[] = [
  { id: "positiv", navn: "Positiv" },
  { id: "noytral", navn: "Nøytral" },
  { id: "negativ", navn: "Negativ" },
];

export function IodModeExplorer({ heading, theme }: { heading?: string; theme?: Modus } = {}) {
  const id = useId().replace(/:/g, "");
  const [vest, setVest] = useState<number>(IOD_FORVALG.noytral.vest);
  const [ost, setOst] = useState<number>(IOD_FORVALG.noytral.ost);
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

  const indeks = dmi(vest, ost);
  const fase = klassifiserDmi(indeks);
  const nedbor = nedborTekst(fase, vest, ost);
  const vestBoks = boksRekt(
    IOD_BOKS_VEST.lonVest,
    IOD_BOKS_VEST.lonOst,
    IOD_BOKS_VEST.latNord,
    IOD_BOKS_VEST.latSor,
  );
  const ostBoks = boksRekt(
    IOD_BOKS_OST.lonVest,
    IOD_BOKS_OST.lonOst,
    IOD_BOKS_OST.latNord,
    IOD_BOKS_OST.latSor,
  );
  const ekvY = ioXY(80, 0)[1];
  const java = ioXY(108, -8);
  const stig = stigendeLuft(fase);
  const opp = oppvellingVedIndonesia(fase);
  const smal = bredde < 520;
  const fs = smal ? 28 : 16;
  const boksTekst = (avvik: number) => (boksFarge(avvik) === "kald" ? "#f8fafc" : "#0f172a");
  const linje = dmiLinjeAndel(indeks);

  const settFase = (neste: IodFase) => {
    const f = IOD_FORVALG[neste];
    setVest(f.vest);
    setOst(f.ost);
  };

  return (
    <section
      className="iodm-rot w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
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
        {heading ?? "Positiv, nøytral og negativ indisk hav-dipol"}
      </h2>
      <p className="mt-1">
        Et avvik er forskjellen fra normal havtemperatur. Dipole Mode Index (DMI) er avviket i vest
        minus avviket i øst (Saji mfl., 1999). Velg fase eller flytt skyverne for de to boksene.
      </p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="IOD-fase">
        {FASER.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={fase === f.id}
            className={knapp(fase === f.id)}
            onClick={() => settFase(f.id)}
          >
            {f.navn}
          </button>
        ))}
        <button
          type="button"
          className={knapp(false)}
          onClick={() => {
            setVest(0);
            setOst(0);
          }}
        >
          Tilbakestill
        </button>
      </div>

      <div className={`${PANEL} mt-3 grid gap-3 p-3 sm:grid-cols-2`}>
        <div>
          <label htmlFor={`${id}-vest`} className="flex flex-wrap justify-between gap-x-2 text-sm">
            <span>Avvik i vestlig boks</span>
            <span className="font-semibold tabular-nums">{formaterAvvik(vest)} °C</span>
          </label>
          <input
            id={`${id}-vest`}
            type="range"
            min={IOD_MIN}
            max={IOD_MAKS}
            step={IOD_STEG}
            value={vest}
            aria-valuetext={`Vestlig boks ${formaterAvvik(vest)} °C`}
            onChange={(e) => setVest(klemAvvik(Number(e.target.value)))}
            className={`iodm-glider rounded-full ${FOKUS}`}
            style={
              {
                "--iodm-andel": `${((vest - IOD_MIN) / (IOD_MAKS - IOD_MIN)) * 100}%`,
              } as CSSProperties
            }
          />
          <p className="text-xs">
            Kontrollområde −1,5 °C til +1,5 °C. Dette er elevens innstilling, ikke måledata.
          </p>
        </div>
        <div>
          <label htmlFor={`${id}-ost`} className="flex flex-wrap justify-between gap-x-2 text-sm">
            <span>Avvik i østlig boks</span>
            <span className="font-semibold tabular-nums">{formaterAvvik(ost)} °C</span>
          </label>
          <input
            id={`${id}-ost`}
            type="range"
            min={IOD_MIN}
            max={IOD_MAKS}
            step={IOD_STEG}
            value={ost}
            aria-valuetext={`Østlig boks ${formaterAvvik(ost)} °C`}
            onChange={(e) => setOst(klemAvvik(Number(e.target.value)))}
            className={`iodm-glider rounded-full ${FOKUS}`}
            style={
              {
                "--iodm-andel": `${((ost - IOD_MIN) / (IOD_MAKS - IOD_MIN)) * 100}%`,
              } as CSSProperties
            }
          />
        </div>
      </div>

      <figure className={`${PANEL} mt-3 min-w-0 overflow-hidden`}>
        <figcaption className="px-3 py-2 font-semibold">
          Kart over Det indiske hav, sett ovenfra med nord opp. Skjematisk.
        </figcaption>
        <div ref={figurRef}>
          <svg
            viewBox={`${KART.x0} ${KART.y0} ${KART.w} ${KART.h}`}
            className="block h-auto w-full"
            role="img"
            aria-labelledby={`${id}-tittel ${id}-desc`}
          >
            <title id={`${id}-tittel`}>{`IOD-fase ${iodFaseNavn(fase)}`}</title>
            <desc id={`${id}-desc`}>
              {`Vestlig boks ${formaterAvvik(vest)} °C, østlig boks ${formaterAvvik(ost)} °C. ${formaterDmiRegnestykke(vest, ost)}. ${vindTekst(fase)}.`}
            </desc>
            <rect x={KART.x0} y={KART.y0} width={KART.w} height={KART.h} fill="#173a4f" />
            <path d={IO_LAND} fill="#c4b59a" stroke="#8e9784" strokeWidth={0.8} />
            <line
              x1={KART.x0}
              x2={KART.x0 + KART.w}
              y1={ekvY}
              y2={ekvY}
              stroke="#cfe3ee"
              strokeDasharray="7 7"
              strokeWidth={1.2}
            />
            <text x={ioXY(76, 0)[0]} y={ekvY - 14} fill="#f8fafc" fontSize={fs}>
              Ekvator
            </text>

            <rect
              x={vestBoks.x}
              y={vestBoks.y}
              width={vestBoks.w}
              height={vestBoks.h}
              fill={fargeFor(vest)}
              fillOpacity={0.72}
              stroke="#f8fafc"
              strokeWidth={1.6}
            />
            <rect
              x={ostBoks.x}
              y={ostBoks.y}
              width={ostBoks.w}
              height={ostBoks.h}
              fill={fargeFor(ost)}
              fillOpacity={0.72}
              stroke="#f8fafc"
              strokeWidth={1.6}
              strokeDasharray="5 3"
            />
            <text
              x={vestBoks.x + vestBoks.w / 2}
              y={vestBoks.y + vestBoks.h / 2}
              textAnchor="middle"
              fill={boksTekst(vest)}
              fontSize={fs + 2}
              fontWeight={800}
            >
              {formaterAvvik(vest)}
            </text>
            <text
              x={ostBoks.x + ostBoks.w / 2}
              y={ostBoks.y + ostBoks.h / 2}
              textAnchor="middle"
              fill={boksTekst(ost)}
              fontSize={fs + 2}
              fontWeight={800}
            >
              {formaterAvvik(ost)}
            </text>
            <text
              x={vestBoks.x + vestBoks.w / 2}
              y={vestBoks.y - 22}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize={fs}
            >
              Vestlig boks
            </text>
            <text
              x={ioXY(80, -7)[0]}
              y={ioXY(80, -7)[1]}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize={fs}
            >
              Østlig boks
            </text>

            {/* Vind langs ekvator */}
            {fase === "positiv" ? (
              <>
                <line
                  x1={ioXY(96, -1)[0]}
                  y1={ekvY + 10}
                  x2={ioXY(72, -1)[0]}
                  y2={ekvY + 10}
                  stroke="#F0E442"
                  strokeWidth={3}
                />
                <polygon
                  points={`${ioXY(72, -1)[0]},${ekvY + 10} ${ioXY(72, -1)[0] + 10},${ekvY + 4} ${ioXY(72, -1)[0] + 10},${ekvY + 16}`}
                  fill="#F0E442"
                />
              </>
            ) : (
              <>
                <line
                  x1={ioXY(68, -1)[0]}
                  y1={ekvY + 10}
                  x2={ioXY(96, -1)[0]}
                  y2={ekvY + 10}
                  stroke="#F0E442"
                  strokeWidth={fase === "negativ" ? 5 : 3}
                />
                <polygon
                  points={`${ioXY(96, -1)[0]},${ekvY + 10} ${ioXY(96, -1)[0] - 10},${ekvY + 4} ${ioXY(96, -1)[0] - 10},${ekvY + 16}`}
                  fill="#F0E442"
                />
              </>
            )}

            {/* Oppvelling ved Java og Sumatra */}
            {[0, 1].map((i) => {
              const x = java[0] + 18 + i * 12;
              const y = java[1] + 28;
              return (
                <g key={i} opacity={opp === "svak" ? 0.45 : opp === "sterk" ? 1 : 0.75}>
                  <line x1={x} y1={y + 22} x2={x} y2={y} stroke="#0f172a" strokeWidth={5} />
                  <line
                    x1={x}
                    y1={y + 22}
                    x2={x}
                    y2={y}
                    stroke={OPPVELL}
                    strokeWidth={opp === "sterk" ? 3 : 2}
                  />
                  <polygon
                    points={`${x},${y - 8} ${x - 6},${y + 2} ${x + 6},${y + 2}`}
                    fill={OPPVELL}
                    stroke="#0f172a"
                  />
                </g>
              );
            })}

            {/* Sky der lufta stiger */}
            <g
              transform={`translate(${stig === "vest" ? vestBoks.x - 36 : ostBoks.x + ostBoks.w + 28} ${stig === "vest" ? vestBoks.y - 8 : ostBoks.y + 8})`}
              aria-hidden="true"
            >
              <ellipse cx="0" cy="0" rx="22" ry="10" fill="#e2e8f0" />
              <line x1="-8" y1="10" x2="-12" y2="22" stroke="#38bdf8" strokeWidth="2" />
              <line x1="4" y1="10" x2="0" y2="22" stroke="#38bdf8" strokeWidth="2" />
            </g>

            <text x={ioXY(54, -20)[0]} y={ioXY(54, -20)[1]} fill="#f8fafc" fontSize={fs}>
              Øst-Afrika
            </text>
            <text
              x={ioXY(104, -16)[0]}
              y={ioXY(104, -16)[1]}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize={fs}
            >
              Indonesia
            </text>
            <text
              x={ioXY(100, -28)[0]}
              y={ioXY(100, -28)[1]}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize={fs}
            >
              Australia
            </text>
          </svg>
        </div>
        <ul className="space-y-1 px-3 py-2 text-sm">
          <li>
            Vestlig boks, {IOD_BOKS_VEST.koordinater}. Avviket er {formaterAvvik(vest)} °C.
          </li>
          <li>
            Østlig boks, {IOD_BOKS_OST.koordinater}. Avviket er {formaterAvvik(ost)} °C.
          </li>
          <li>
            {vindTekst(fase)}. Oppvellingen ved Java og Sumatra er {opp}.
          </li>
        </ul>
        <ul className="grid grid-cols-2 gap-2 px-3 pb-3 text-sm sm:grid-cols-3">
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-6"
              style={{ background: VARM }}
              aria-hidden="true"
            />
            + varmere enn normalt
          </li>
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-6"
              style={{ background: KALD }}
              aria-hidden="true"
            />
            − kjøligere enn normalt
          </li>
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-6"
              style={{ background: NOYTRAL }}
              aria-hidden="true"
            />
            0 nær normalen
          </li>
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-1 w-6"
              style={{ background: "#F0E442" }}
              aria-hidden="true"
            />
            Vind langs ekvator
          </li>
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-4 w-1.5 border border-slate-900"
              style={{ background: OPPVELL }}
              aria-hidden="true"
            />
            Oppvelling ved Java
          </li>
        </ul>
      </figure>

      {/* Smalt tverrsnitt */}
      <figure className={`${PANEL} mt-3 overflow-hidden`}>
        <figcaption className="px-3 py-2 text-sm font-semibold">
          Tverrsnitt vest–øst. Skjematisk.
        </figcaption>
        <svg
          viewBox="0 0 640 200"
          className="block h-auto w-full"
          role="img"
          aria-labelledby={`${id}-snitt`}
        >
          <title id={`${id}-snitt`}>Tverrsnitt fra Øst-Afrika til Indonesia</title>
          <rect width="640" height="200" fill="#0b1c2c" />
          <rect x="40" y="88" width="560" height="56" fill="#0a3a5c" />
          <rect x="40" y="88" width="280" height="18" fill={fargeFor(vest)} />
          <rect x="320" y="88" width="280" height="18" fill={fargeFor(ost)} />
          <text x="50" y="28" fill="#f8fafc" fontSize="28">
            Vest
          </text>
          <text x="590" y="28" textAnchor="end" fill="#f8fafc" fontSize="28">
            Øst
          </text>
          {(() => {
            const varmVest = vest >= ost;
            const skyX = varmVest ? 180 : 460;
            const vindMotOst = fase !== "positiv";
            return (
              <g>
                <ellipse cx={skyX} cy="52" rx="28" ry="12" fill="#e2e8f0" />
                <line
                  x1={skyX - 10}
                  y1="64"
                  x2={skyX - 14}
                  y2="78"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <line
                  x1={skyX + 8}
                  y1="64"
                  x2={skyX + 4}
                  y2="78"
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <line
                  x1={vindMotOst ? 220 : 420}
                  y1="78"
                  x2={vindMotOst ? 400 : 240}
                  y2="78"
                  stroke="#F0E442"
                  strokeWidth={fase === "noytral" ? 3 : 5}
                />
                <polygon
                  points={vindMotOst ? "408,78 394,72 394,84" : "232,78 246,72 246,84"}
                  fill="#F0E442"
                />
              </g>
            );
          })()}
          <text x="180" y="176" textAnchor="middle" fill="#f8fafc" fontSize="30">
            {formaterAvvik(vest)} °C
          </text>
          <text x="460" y="176" textAnchor="middle" fill="#f8fafc" fontSize="30">
            {formaterAvvik(ost)} °C
          </text>
        </svg>
      </figure>

      <div className={`${PANEL} mt-3 space-y-2 p-3 text-sm`} aria-live="polite">
        <p className="font-semibold">{formaterDmiRegnestykke(vest, ost)}</p>
        <p>Fasen er {iodFaseNavn(fase).toLowerCase()}.</p>
        {erBokasPositiveEksempel(vest, ost) ? (
          <p>Verdiene kommer fra regneeksemplet i boka, +0,3 − (−0,2) = +0,5 °C.</p>
        ) : null}
        {erNegativtRegneeksempel(vest, ost) ? (
          <p>Dette er et regneeksempel i modellen, −0,3 − (+0,3) = −0,6 °C.</p>
        ) : null}
        {sammeFortegn(vest, ost) ? (
          <p>
            DMI viser bare forskjellen mellom områdene. Det typiske mønsteret har motsatte avvik i
            vest og øst.
          </p>
        ) : null}
        <p>
          Modellen viser et øyeblikksbilde. En hendelse regnes bare som etablert hvis avviket varer
          over tid.
        </p>
      </div>

      <div className={`${PANEL} mt-3 p-3`}>
        <p className="text-sm font-semibold">DMI-tallinje</p>
        <svg
          viewBox="0 0 640 108"
          className="mt-1 block h-auto w-full"
          role="img"
          aria-label={`DMI ${formaterAvvik(indeks)} °C`}
        >
          <rect x="20" y="22" width="600" height="10" rx="4" fill="#94a3b8" stroke="#e2e8f0" />
          <rect
            x={20 + ((-0.4 - DMI_LINJE_MIN) / (DMI_LINJE_MAKS - DMI_LINJE_MIN)) * 600}
            y="22"
            width={(0.8 / 6) * 600}
            height="8"
            fill="#64748b"
          />
          <line
            x1={20 + dmiLinjeAndel(-0.4) * 600}
            x2={20 + dmiLinjeAndel(-0.4) * 600}
            y1="14"
            y2="38"
            stroke="#f8fafc"
          />
          <line
            x1={20 + dmiLinjeAndel(0.4) * 600}
            x2={20 + dmiLinjeAndel(0.4) * 600}
            y1="14"
            y2="38"
            stroke="#f8fafc"
          />
          <circle cx={20 + linje * 600} cy="26" r="8" fill="#E69F00" stroke="#0f172a" />
          <text x="20" y="64" className="iodm-akse" fill="#f8fafc" fontSize="30">
            −3,0
          </text>
          <text
            x={20 + dmiLinjeAndel(-0.4) * 600}
            y="96"
            textAnchor="middle"
            className="iodm-akse"
            fill="#f8fafc"
            fontSize="30"
          >
            −0,4
          </text>
          <text
            x={20 + dmiLinjeAndel(0.4) * 600}
            y="96"
            textAnchor="middle"
            className="iodm-akse"
            fill="#f8fafc"
            fontSize="30"
          >
            +0,4
          </text>
          <text x="620" y="64" textAnchor="end" className="iodm-akse" fill="#f8fafc" fontSize="30">
            +3,0
          </text>
        </svg>
        <p className="text-sm">
          Positiv IOD betyr at DMI er over +0,4 °C. Negativ IOD betyr at DMI er under −0,4 °C.
          Mellom grensene er IOD nøytral (BOM, u.å.).
        </p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {[
          ["Øst-Afrika", nedbor.ostAfrika],
          ["Indonesia", nedbor.indonesia],
          ["Australia", nedbor.australia],
        ].map(([navn, tekst]) => (
          <div key={navn} className={`${PANEL} p-3 text-sm`}>
            <p className="font-semibold">{navn}</p>
            <p className="mt-1">{tekst}</p>
          </div>
        ))}
      </div>

      <p className="mt-3 text-sm">
        IOD begynner vanligvis i mai eller juni og slutter i november–desember.
      </p>
      <p className="mt-1 text-sm">
        Positiv IOD betyr at DMI er over +0,4 °C. BOM regner det som en positiv hendelse når DMI er
        over +0,4 °C i minst åtte uker på rad (BOM, 2019).
      </p>

      <details className={`${PANEL} mt-3 p-3 text-sm`}>
        <summary className={`cursor-pointer font-semibold ${FOKUS}`}>
          2019, en sterk positiv IOD
        </summary>
        <p className="mt-2">
          DMI nådde +2,15 °C i uken fram til 13. oktober 2019, mens ENSO var nøytral (BOM, 2020).
          Øst-Afrika fikk to til fire ganger så mye nedbør som normalt (WMO, 2020). Australia fikk
          277,6 mm nedbør i 2019, 40 prosent mindre enn normalt (BOM, 2020). Boka oppgir ikke de to
          separate boksavvikene for 2019, så året er ikke et forvalg i modellen.
        </p>
      </details>

      <p className="mt-3 text-sm">
        Skjematisk. Modellen er forenklet og viser ikke målte vindstyrker eller nedbørsprosenter.
      </p>
    </section>
  );
}

export default IodModeExplorer;
