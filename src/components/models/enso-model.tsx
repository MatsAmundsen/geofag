import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  ENSO_FORVALG,
  ENSO_MAX,
  ENSO_MIN,
  ENSO_NOYTRAL_MAX,
  ENSO_NOYTRAL_MIN,
  bjerknesTekst,
  ensoFase,
  ensoFaseNavn,
  nedborSted,
  oppvellingAntall,
  oppvellingLengde,
  oppvellingStyrke,
  passatBreddePx,
  passatEtikett,
  passatLengdeAndel,
  stigendeLuft,
  termoklinDypOst,
  termoklinDypVest,
  termoklinTekst,
  vindSnuddIVest,
  type EnsoFase,
} from "@/lib/enso-modell";
import {
  abonnerEnso,
  hentEnsoServerStyrke,
  hentEnsoStyrke,
  settEnsoStyrke,
  tilbakestillEnso,
} from "@/lib/enso-fase-tilstand";

type Modus = "dark" | "light";

const FOKUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";
const PANEL = "enm-panel rounded-xl border border-slate-700 bg-slate-950";
const SKRIFT = '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif';
const TITTELSKRIFT = "Fraunces, ui-serif, Georgia, serif";

const FARGE = {
  tekst: "#f8fafc",
  dempet: "#cbd5e1",
  varm: "#E69F00",
  kald: "#0072B2",
  vind: "#56B4E9",
  walker: "#F0E442",
  oppvell: "#f8fafc",
  termoklin: "#0f172a",
};

const lys = (valg: string) =>
  `.enm-rot[data-modus="light"]${valg}, html:not([data-tema="mork"]) .kapittel-lys .enm-rot[data-modus="auto"]${valg}`;

const CSS = `
.enm-glider { -webkit-appearance: none; appearance: none; width: 100%; height: 28px; background: transparent; cursor: pointer; --enm-fyll: #38bdf8; --enm-kant: #94a3b8; --enm-tom: #1e293b; }
.enm-glider::-webkit-slider-runnable-track { height: 8px; box-sizing: border-box; border-radius: 999px; border: 1px solid var(--enm-kant); background: linear-gradient(to right, var(--enm-fyll) var(--enm-andel), var(--enm-tom) var(--enm-andel)); }
.enm-glider::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 22px; height: 22px; margin-top: -8px; border-radius: 50%; border: 2px solid var(--enm-fyll); background: var(--enm-fyll); }
.enm-glider::-moz-range-track { height: 8px; box-sizing: border-box; border-radius: 999px; border: 1px solid var(--enm-kant); background: var(--enm-tom); }
.enm-glider::-moz-range-progress { height: 8px; border-radius: 999px; background: var(--enm-fyll); }
.enm-glider::-moz-range-thumb { width: 18px; height: 18px; border-radius: 50%; border: 2px solid var(--enm-fyll); background: var(--enm-fyll); }
${lys("")} { background: #ffffff; color: #0f172a; border-color: #cbd5e1; }
${lys(" .enm-panel")} { background: #f8fafc; color: #0f172a; border-color: #64748b; }
${lys(" .enm-knapp")} { background: #f1f5f9; color: #0f172a; border-color: #64748b; }
${lys(" .enm-knapp:hover")} { background: #e2e8f0; }
${lys(" .enm-valgt")} { border-color: #075985; box-shadow: inset 0 0 0 1px #075985; }
${lys(" .enm-glider")} { --enm-fyll: #0284c7; --enm-kant: #475569; --enm-tom: #e2e8f0; }
${lys(" button:focus-visible")} { outline-color: #0369a1; }
${lys(" input:focus-visible")} { outline-color: #0369a1; }
.enm-termo { border-top: 2px dashed #f8fafc; }
${lys(" .enm-termo")} { border-top-color: #0f172a; }
`;

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "enm-valgt border-sky-400 bg-sky-400 text-slate-950"
    : "enm-knapp border-[#94a3b8] bg-slate-800 text-slate-100 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`;
}

function useEnsoStyrke() {
  return useSyncExternalStore(abonnerEnso, hentEnsoStyrke, hentEnsoServerStyrke);
}

function useModellTema() {
  const [funnet, setFunnet] = useState<Modus | null>(null);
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
  return funnet;
}

function Pil({
  x,
  y,
  dx,
  dy,
  farge,
  skala = 1,
}: {
  x: number;
  y: number;
  dx: number;
  dy: number;
  farge: string;
  skala?: number;
}) {
  const s = 8 * skala;
  return (
    <polygon
      points={`${x + dx * s},${y + dy * s} ${x - dx * s * 0.7 - dy * s * 0.7},${y - dy * s * 0.7 + dx * s * 0.7} ${x - dx * s * 0.7 + dy * s * 0.7},${y - dy * s * 0.7 - dx * s * 0.7}`}
      fill={farge}
      stroke="#0f172a"
      strokeWidth={1}
    />
  );
}

function Sky({ x, y, skala, regn }: { x: number; y: number; skala: number; regn: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${skala})`} aria-hidden="true">
      <ellipse cx="0" cy="6" rx="34" ry="14" fill="#94a3b8" />
      <ellipse cx="-16" cy="-2" rx="18" ry="12" fill="#e2e8f0" />
      <ellipse cx="14" cy="-4" rx="20" ry="13" fill="#f8fafc" />
      {Array.from({ length: regn }, (_, i) => (
        <line
          key={i}
          x1={-18 + i * 10}
          y1={16}
          x2={-22 + i * 10}
          y2={32}
          stroke="#38bdf8"
          strokeWidth={2}
        />
      ))}
    </g>
  );
}

const FASER: { id: EnsoFase; navn: string }[] = [
  { id: "el-nino", navn: "El Niño" },
  { id: "noytral", navn: "Nøytral" },
  { id: "la-nina", navn: "La Niña" },
];

export function EnsoModel({ heading, theme }: { heading?: string; theme?: Modus } = {}) {
  const id = useId().replace(/:/g, "");
  const styrke = useEnsoStyrke();
  const fase = ensoFase(styrke);
  const funnet = useModellTema();
  const figurRef = useRef<HTMLDivElement>(null);
  const [bredde, setBredde] = useState(720);

  useEffect(() => {
    const element = figurRef.current;
    if (!element) return;
    const observator = new ResizeObserver(([maling]) => setBredde(maling.contentRect.width));
    observator.observe(element);
    return () => observator.disconnect();
  }, []);

  const W = Math.max(320, Math.round(bredde));
  const smal = W < 520;
  const H = smal ? 530 : 440;
  const fs = smal ? 15 : 14;
  const etikettFs = smal ? 12 : fs;
  const havY = smal ? 210 : 188;
  const bunn = H - (smal ? 98 : 78);
  const vest = smal ? 72 : 92;
  const ost = W - (smal ? 92 : 108);
  const midt = (vest + ost) / 2;
  const dypV = havY + termoklinDypVest(styrke) * (bunn - havY);
  const dypO = havY + termoklinDypOst(styrke) * (bunn - havY);
  const opp = oppvellingStyrke(styrke);
  const snudd = vindSnuddIVest(styrke);
  const luft = stigendeLuft(styrke);
  const tykk = passatBreddePx(styrke);
  const passatLengde = (ost - vest) * passatLengdeAndel(styrke);
  const stigX = luft === "sentrum-ost" ? midt + (ost - vest) * 0.08 : vest + (ost - vest) * 0.2;
  const synkX = luft === "sentrum-ost" ? vest + (ost - vest) * 0.16 : ost - (ost - vest) * 0.16;
  const regnAntall = fase === "la-nina" ? 5 : fase === "el-nino" ? 4 : 3;
  const oppAntall = oppvellingAntall(styrke);
  const oppLengde = oppvellingLengde(styrke);
  const passatSpissX = Math.max(vest + 14, ost - 16 - passatLengde);
  const snuddSluttX = Math.max(vest + 36, synkX - 8);
  const oppVenstre = ost - 22 - (oppAntall - 1) * 16;
  const oppEtikettX = oppVenstre - (smal ? 18 : 20);
  const oppEtikettY = havY + (smal ? 16 : 20);
  const passatEtikettX = stigX + 10;
  const snuddTekstX = synkX + 10;
  const andel = ((styrke - ENSO_MIN) / (ENSO_MAX - ENSO_MIN)) * 100;

  const forklaring = [
    snudd
      ? "Passaten er svak eller snudd. I vest er vinden tegnet som en stiplet pil mot øst."
      : `Passaten er ${passatEtikett(styrke)}. Pilen merket passat går fra øst mot vest.`,
    termoklinTekst(styrke),
    `Oppvellingen i øst er ${opp > 0.7 ? "sterk" : opp < 0.4 ? "svak" : "nær normalen"}.`,
    `Lufta stiger og gir regn over ${nedborSted(styrke)}.`,
  ];

  return (
    <section
      className="enm-rot w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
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
        {heading ?? "Passatvind, oppvelling og Walker-sirkulasjon i ENSO"}
      </h2>
      <p className="mt-1">
        ENSO er en uregelmessig svingning som kommer tilbake med 2–7 års mellomrom. Velg fase eller
        flytt passatens styrke, og se hvordan hav og luft endrer seg langs ekvator.
      </p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="ENSO-fase">
        {FASER.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={fase === f.id}
            className={knapp(fase === f.id)}
            onClick={() => settEnsoStyrke(ENSO_FORVALG[f.id])}
          >
            {f.navn}
          </button>
        ))}
        <button type="button" className={knapp(false)} onClick={() => tilbakestillEnso()}>
          Tilbakestill
        </button>
      </div>

      <div className={`${PANEL} mt-3 p-3`}>
        <label htmlFor={`${id}-passat`} className="flex flex-wrap justify-between gap-x-2 text-sm">
          <span>Passatens styrke</span>
          <span className="font-semibold">{passatEtikett(styrke)}</span>
        </label>
        <div className="relative mt-1">
          <div
            className="pointer-events-none absolute top-[10px] h-2 rounded-full bg-slate-500/40"
            style={{
              left: `${ENSO_NOYTRAL_MIN}%`,
              width: `${ENSO_NOYTRAL_MAX - ENSO_NOYTRAL_MIN}%`,
            }}
            aria-hidden="true"
          />
          <input
            id={`${id}-passat`}
            type="range"
            min={ENSO_MIN}
            max={ENSO_MAX}
            step={1}
            value={styrke}
            aria-valuetext={`Passatens styrke er ${passatEtikett(styrke)}. Fasen er ${ensoFaseNavn(fase)}.`}
            onChange={(e) => settEnsoStyrke(Number(e.target.value))}
            className={`enm-glider relative rounded-full ${FOKUS}`}
            style={{ "--enm-andel": `${andel}%` } as CSSProperties}
          />
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1 text-xs sm:text-sm">
          <span>svak eller snudd</span>
          <span className="text-center">nær normalt</span>
          <span className="text-right">sterkere enn normalt</span>
        </div>
      </div>

      <figure className={`${PANEL} mt-3 min-w-0 overflow-hidden`}>
        <figcaption className="px-3 py-2 font-semibold">
          Tverrsnitt langs ekvator i Stillehavet. Skjematisk. Ikke i målestokk.
        </figcaption>
        <div ref={figurRef}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full"
            role="img"
            aria-labelledby={`${id}-tittel ${id}-desc`}
          >
            <title id={`${id}-tittel`}>{`ENSO-fase ${ensoFaseNavn(fase)}`}</title>
            <desc id={`${id}-desc`}>
              {`Tverrsnitt fra Indonesia i vest til Sør-Amerika i øst. Passaten er ${passatEtikett(styrke)}. Lufta stiger over ${nedborSted(styrke)}.`}
            </desc>
            <rect width={W} height={H} fill="#0b1c2c" />
            <rect x={0} y={0} width={W} height={havY} fill="#123049" />
            <rect x={vest} y={havY} width={ost - vest} height={bunn - havY} fill="#0a3a5c" />
            <path
              d={`M${vest} ${havY} L${ost} ${havY} L${ost} ${dypO} L${vest} ${dypV} Z`}
              fill={FARGE.varm}
              fillOpacity={0.85}
            />
            <path
              d={`M${vest} ${dypV} L${ost} ${dypO} L${ost} ${bunn} L${vest} ${bunn} Z`}
              fill={FARGE.kald}
              fillOpacity={0.8}
            />
            <rect x={0} y={havY} width={vest} height={bunn - havY + 8} fill="#c4b59a" />
            <rect x={ost} y={havY} width={W - ost} height={bunn - havY + 8} fill="#c4b59a" />
            <text x={8} y={havY + 22} fill="#0f172a" fontSize={fs} fontWeight={700}>
              Indonesia
            </text>
            <text
              x={W - 8}
              y={havY + 22}
              textAnchor="end"
              fill="#0f172a"
              fontSize={fs}
              fontWeight={700}
            >
              Sør-Amerika
            </text>
            <text x={12} y={18} fill={FARGE.dempet} fontSize={fs}>
              Vest
            </text>
            <text x={W - 12} y={18} textAnchor="end" fill={FARGE.dempet} fontSize={fs}>
              Øst
            </text>

            <line
              x1={vest}
              y1={dypV}
              x2={ost}
              y2={dypO}
              stroke="#0f172a"
              strokeWidth={5}
              strokeDasharray="8 6"
            />
            <line
              x1={vest}
              y1={dypV}
              x2={ost}
              y2={dypO}
              stroke="#f8fafc"
              strokeWidth={2.2}
              strokeDasharray="8 6"
            />
            <text
              x={midt}
              y={(dypV + dypO) / 2 + 34}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize={fs}
            >
              termoklin
            </text>
            <text
              x={vest + 12}
              y={havY + (smal ? 40 : 22)}
              fill="#1e293b"
              fontSize={fs}
              fontWeight={700}
            >
              varmt vann
            </text>
            <text
              x={ost - 16}
              y={bunn - 12}
              textAnchor="end"
              fill="#f8fafc"
              fontSize={fs}
              fontWeight={700}
            >
              kaldt vann
            </text>

            {/* Walker i høyden */}
            <line
              x1={stigX}
              y1={havY - 28}
              x2={stigX}
              y2={36}
              stroke={FARGE.walker}
              strokeWidth={2.5}
            />
            <Pil x={stigX} y={36} dx={0} dy={-1} farge={FARGE.walker} />
            <line x1={stigX} y1={40} x2={synkX} y2={40} stroke={FARGE.walker} strokeWidth={2.5} />
            <Pil x={synkX} y={40} dx={synkX > stigX ? 1 : -1} dy={0} farge={FARGE.walker} />
            <line
              x1={synkX}
              y1={40}
              x2={synkX}
              y2={havY - 28}
              stroke={FARGE.walker}
              strokeWidth={2.5}
            />
            <Pil x={synkX} y={havY - 28} dx={0} dy={1} farge={FARGE.walker} />
            <text
              x={midt}
              y={smal ? 16 : 22}
              textAnchor="middle"
              fill={FARGE.walker}
              fontSize={etikettFs}
            >
              Walker-sirkulasjon
            </text>

            <Sky
              x={stigX + (smal ? 36 : 48)}
              y={smal ? 88 : 62}
              skala={fase === "la-nina" ? 1.05 : 0.9}
              regn={regnAntall}
            />
            <text
              x={stigX + (smal ? 28 : 52)}
              y={smal ? 138 : 118}
              textAnchor="middle"
              fill={FARGE.tekst}
              fontSize={etikettFs}
            >
              {fase === "el-nino" || fase === "la-nina" ? "mer regn" : "regn"}
            </text>
            {smal && synkX <= midt ? (
              <text x={8} y={58} fill={FARGE.dempet} fontSize={etikettFs}>
                <tspan x={8} dy="0">
                  synker,
                </tspan>
                <tspan x={8} dy="1.15em">
                  tørr luft
                </tspan>
              </text>
            ) : (
              <text
                x={synkX > midt ? synkX - 10 : synkX + 10}
                y={smal ? 64 : 68}
                textAnchor={synkX > midt ? "end" : "start"}
                fill={FARGE.dempet}
                fontSize={etikettFs}
              >
                synker, tørr luft
              </text>
            )}

            {/* Passat */}
            {snudd ? (
              <>
                <line
                  x1={vest + 16}
                  y1={havY - 48}
                  x2={snuddSluttX}
                  y2={havY - 48}
                  stroke={FARGE.vind}
                  strokeWidth={2}
                  strokeDasharray="6 5"
                />
                <Pil x={snuddSluttX} y={havY - 48} dx={1} dy={0} farge={FARGE.vind} skala={0.8} />
                <text x={snuddTekstX} y={havY - 72} fill={FARGE.vind} fontSize={etikettFs}>
                  <tspan x={snuddTekstX} dy="0">
                    Svak vind
                  </tspan>
                  <tspan x={snuddTekstX} dy="1.15em">
                    mot øst
                  </tspan>
                </text>
                <line
                  x1={ost - 16}
                  y1={havY - 22}
                  x2={passatSpissX}
                  y2={havY - 22}
                  stroke={FARGE.vind}
                  strokeWidth={tykk}
                />
                <Pil x={passatSpissX} y={havY - 22} dx={-1} dy={0} farge={FARGE.vind} />
              </>
            ) : (
              <>
                <line
                  x1={ost - 16}
                  y1={havY - 22}
                  x2={passatSpissX}
                  y2={havY - 22}
                  stroke={FARGE.vind}
                  strokeWidth={tykk}
                />
                <Pil
                  x={passatSpissX}
                  y={havY - 22}
                  dx={-1}
                  dy={0}
                  farge={FARGE.vind}
                  skala={0.7 + tykk / 8}
                />
                <text
                  x={passatEtikettX}
                  y={havY - 36}
                  textAnchor="start"
                  fill={FARGE.vind}
                  fontSize={etikettFs}
                  fontWeight={700}
                >
                  passat
                </text>
              </>
            )}

            {Array.from({ length: oppAntall }, (_, i) => {
              const x = ost - 22 - i * 16;
              return (
                <g key={i}>
                  <line
                    x1={x}
                    y1={havY + oppLengde}
                    x2={x}
                    y2={havY + 10}
                    stroke="#0f172a"
                    strokeWidth={5}
                  />
                  <line
                    x1={x}
                    y1={havY + oppLengde}
                    x2={x}
                    y2={havY + 10}
                    stroke={FARGE.oppvell}
                    strokeWidth={2.5}
                  />
                  <Pil x={x} y={havY + 10} dx={0} dy={-1} farge={FARGE.oppvell} skala={0.85} />
                </g>
              );
            })}
            <text
              x={oppEtikettX}
              y={oppEtikettY}
              textAnchor="end"
              fill="#f8fafc"
              stroke="#0f172a"
              strokeWidth={3}
              paintOrder="stroke"
              fontSize={etikettFs}
            >
              oppvelling
            </text>

            {/* Temperaturbånd */}
            <text x={vest} y={bunn + 18} fill={FARGE.tekst} fontSize={fs} fontWeight={700}>
              Havtemperatur langs ekvator
            </text>
            <defs>
              <linearGradient id={`${id}-sst`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor={FARGE.varm} />
                <stop offset={`${30 + 40 * (1 - styrke / 100)}%`} stopColor={FARGE.varm} />
                <stop offset="100%" stopColor={FARGE.kald} />
              </linearGradient>
            </defs>
            <rect
              x={vest}
              y={bunn + 26}
              width={ost - vest}
              height={16}
              fill={`url(#${id}-sst)`}
              stroke="#94a3b8"
            />
            {smal ? (
              <text fill={FARGE.dempet} fontSize={fs}>
                <tspan x={vest} y={bunn + 56}>
                  Relativ temperatur,
                </tspan>
                <tspan x={vest} y={bunn + 76}>
                  ikke avvik fra normalen
                </tspan>
              </text>
            ) : (
              <text x={vest} y={bunn + 58} fill={FARGE.dempet} fontSize={fs}>
                Relativ temperatur, ikke avvik fra normalen
              </text>
            )}
          </svg>
        </div>
        {smal ? (
          <p className="px-3 pt-2 text-sm">
            Walker-sirkulasjonen går i høyden. Passaten går nær havoverflaten. Regnet ligger der
            lufta stiger, og lufta synker der det er tørt.
          </p>
        ) : null}
        <ul className="grid grid-cols-2 gap-2 px-3 py-3 text-sm sm:grid-cols-3">
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-6 rounded-sm"
              style={{ background: FARGE.varm }}
              aria-hidden="true"
            />
            Varmt vann
          </li>
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-6 rounded-sm"
              style={{ background: FARGE.kald }}
              aria-hidden="true"
            />
            Kaldt vann
          </li>
          <li className="flex items-center gap-2">
            <span className="enm-termo inline-block w-6" aria-hidden="true" />
            Termoklin, stiplet
          </li>
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-1 w-6"
              style={{ background: FARGE.vind }}
              aria-hidden="true"
            />
            Passatvind
          </li>
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-1 w-6"
              style={{ background: FARGE.walker }}
              aria-hidden="true"
            />
            Walker-sirkulasjon
          </li>
          <li className="flex items-center gap-2">
            <span
              className="inline-block h-4 w-1.5 border border-slate-900"
              style={{ background: FARGE.oppvell }}
              aria-hidden="true"
            />
            Oppvelling
          </li>
        </ul>
      </figure>

      <div className={`${PANEL} mt-3 space-y-1 p-3 text-sm`} aria-live="polite">
        <p className="font-semibold">Fasen er {ensoFaseNavn(fase)}.</p>
        {forklaring.map((linje) => (
          <p key={linje}>{linje}</p>
        ))}
      </div>

      <div className={`${PANEL} mt-3 p-3 text-sm`}>
        <p className="font-semibold">Tilbakekobling</p>
        <p className="mt-1">En positiv tilbakekobling forsterker en endring.</p>
        <p className="mt-1">{bjerknesTekst(fase)}</p>
      </div>

      <details className={`${PANEL} mt-3 p-3 text-sm`}>
        <summary className={`cursor-pointer font-semibold ${FOKUS}`}>
          ONI og hvordan fasene måles
        </summary>
        <p className="mt-2">
          ONI er gjennomsnittet over tre måneder av avviket i havoverflatetemperaturen i Niño 3.4
          (5° N–5° S, 170° V–120° V). El Niño regnes når avviket er +0,5 °C eller høyere. La Niña
          regnes når avviket er −0,5 °C eller lavere. Begge må vare i minst fem overlappende
          tremånedersperioder (CPC, u.å.-a). Modellen beregner ikke ONI fra skyveren.
        </p>
      </details>

      <p className="mt-3 text-sm">
        Modellen er forenklet. Piler, skyer og farger er skjematiske og viser ikke målte vindstyrker
        eller temperaturer.
      </p>
    </section>
  );
}

export function BjerknesModel({ heading, theme }: { heading?: string; theme?: Modus } = {}) {
  const id = useId().replace(/:/g, "");
  const styrke = useEnsoStyrke();
  const fase = ensoFase(styrke);
  const funnet = useModellTema();
  const [valgt, setValgt] = useState<"el-nino" | "la-nina" | null>(null);
  const visFase: "el-nino" | "la-nina" | null = fase === "noytral" ? valgt : fase;
  const kjede = visFase ? bjerknesTekst(visFase) : "";

  useEffect(() => {
    if (fase !== "noytral") setValgt(null);
  }, [fase]);

  const noder =
    visFase === "la-nina"
      ? [
          "Sterkere passatvinder",
          "Mer oppvelling",
          "Kaldere hav i øst",
          "Større temperaturforskjell",
        ]
      : [
          "Svakere passatvinder",
          "Mindre oppvelling",
          "Varmere hav i øst",
          "Mindre temperaturforskjell",
        ];

  return (
    <section
      className="enm-rot w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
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
        {heading ?? "Bjerknes-tilbakekoblingen under El Niño og La Niña"}
      </h2>
      <p className="mt-1">
        En positiv tilbakekobling forsterker en endring. Velg fase, og følg sløyfen.
      </p>

      <div
        className="mt-3 flex flex-wrap gap-2"
        role="group"
        aria-label="Fase i Bjerknes-tilbakekoblingen"
      >
        <button
          type="button"
          aria-pressed={visFase === "el-nino"}
          className={knapp(visFase === "el-nino")}
          onClick={() => {
            setValgt("el-nino");
            settEnsoStyrke(ENSO_FORVALG["el-nino"]);
          }}
        >
          El Niño
        </button>
        <button
          type="button"
          aria-pressed={visFase === "la-nina"}
          className={knapp(visFase === "la-nina")}
          onClick={() => {
            setValgt("la-nina");
            settEnsoStyrke(ENSO_FORVALG["la-nina"]);
          }}
        >
          La Niña
        </button>
      </div>

      {fase === "noytral" && !valgt ? (
        <div className={`${PANEL} mt-3 p-3 text-sm`} aria-live="polite">
          <p>
            Forholdene er nær normalen. Passatvind, oppvelling og temperaturforskjeller ligger nær
            det vanlige. Velg El Niño eller La Niña for å se sløyfen.
          </p>
        </div>
      ) : (
        <figure className={`${PANEL} mt-3 overflow-hidden`}>
          <svg
            viewBox="0 0 640 360"
            className="block h-auto w-full"
            role="img"
            aria-labelledby={`${id}-tittel ${id}-desc`}
          >
            <title
              id={`${id}-tittel`}
            >{`Bjerknes-tilbakekoblingen under ${visFase === "la-nina" ? "La Niña" : "El Niño"}`}</title>
            <desc id={`${id}-desc`}>{kjede}</desc>
            <rect width="640" height="360" fill="#0b1c2c" />
            <ellipse
              cx="320"
              cy="180"
              rx="210"
              ry="120"
              fill="none"
              stroke={FARGE.varm}
              strokeWidth="3"
              strokeDasharray="10 8"
            />
            {[
              [500, 118, 18, 10],
              [430, 268, -16, 12],
              [140, 242, -18, -10],
              [210, 92, 16, -12],
            ].map(([x, y, dx, dy]) => (
              <polygon
                key={`${x}-${y}`}
                points={`${x + dx},${y + dy} ${x - dy * 0.6},${y + dx * 0.6} ${x + dy * 0.6},${y - dx * 0.6}`}
                fill={FARGE.varm}
              />
            ))}
            {[
              [320, 62],
              [508, 180],
              [320, 298],
              [132, 180],
            ].map(([x, y], i) => (
              <g key={noder[i]}>
                <rect
                  x={x - 84}
                  y={y - 42}
                  width="168"
                  height="88"
                  rx="12"
                  fill="#12263a"
                  stroke={FARGE.varm}
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={y - 8}
                  textAnchor="middle"
                  fill={FARGE.tekst}
                  fontSize="22"
                  fontWeight="700"
                >
                  {i + 1}
                </text>
                <text x={x} y={y + 16} textAnchor="middle" fill={FARGE.tekst} fontSize="20">
                  {noder[i]
                    .split(" ")
                    .slice(0, Math.ceil(noder[i].split(" ").length / 2))
                    .join(" ")}
                </text>
                <text x={x} y={y + 38} textAnchor="middle" fill={FARGE.tekst} fontSize="20">
                  {noder[i]
                    .split(" ")
                    .slice(Math.ceil(noder[i].split(" ").length / 2))
                    .join(" ")}
                </text>
              </g>
            ))}
            <text
              x="320"
              y="186"
              textAnchor="middle"
              fill={FARGE.varm}
              fontSize="14"
              fontWeight="700"
            >
              {visFase === "la-nina" ? "La Niña" : "El Niño"}
            </text>
          </svg>
          <figcaption className="px-3 py-2 text-sm">{kjede}</figcaption>
        </figure>
      )}
      <p className="mt-3 text-sm">
        Figuren er forenklet. Den viser rekkefølgen i tilbakekoblingen, ikke målte verdier.
      </p>
    </section>
  );
}

export default EnsoModel;
