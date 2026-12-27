import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type Fane = "avboyning" | "friksjon" | "skala";
type Halvkule = "nord" | "sor";
type Retning = "nord" | "sor" | "ost" | "vest";
type System = "jord" | "rom";
type Underlag = "ingen" | "hav" | "land";
type Tema = "vask" | "syklon";
type Punkt = [number, number];

const OMEGA = 7.29e-5;
const RAD = Math.PI / 180;
const CX = 320;
const CY = 345;
const SKIVE = 225;
const LENGDE = 195;
const MAKS_DREINING = 70;

/* Enhetsvektorer i SVG-koordinater, der y øker nedover. */
const RETNINGER: Record<Retning, { navn: string; vektor: Punkt }> = {
  nord: { navn: "Nord", vektor: [0, -1] },
  sor: { navn: "Sør", vektor: [0, 1] },
  ost: { navn: "Øst", vektor: [1, 0] },
  vest: { navn: "Vest", vektor: [-1, 0] },
};

const BREDDER = [
  { grad: 0, navn: "0° ekvator" },
  { grad: 30, navn: "30°" },
  { grad: 60, navn: "60° Norge" },
  { grad: 90, navn: "90° pol" },
];

const UNDERLAG: Record<Underlag, { navn: string; min: number; maks: number }> = {
  ingen: { navn: "Uten friksjon", min: 0, maks: 0 },
  hav: { navn: "Over havet", min: 0, maks: 20 },
  land: { navn: "Over land", min: 20, maks: 40 },
};

const FOKUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";
const PANEL = "clm-panel rounded-xl border border-slate-700 bg-slate-950 p-3";

function tall(verdi: number, desimaler = 0): string {
  const tekst = Math.abs(verdi).toFixed(desimaler);
  const minus = verdi < 0 && Number(tekst) !== 0 ? "−" : "";
  return minus + tekst.replace(".", ",");
}

function potens(verdi: number): string {
  if (Math.abs(verdi) < 1e-12) return "0";
  const eksponent = Math.floor(Math.log10(Math.abs(verdi)));
  const hevet = String(Math.abs(eksponent))
    .split("")
    .map((s) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(s)])
    .join("");
  const fortegn = verdi > 0 ? "+" : "−";
  return `${fortegn}${tall(Math.abs(verdi) / 10 ** eksponent, 2)} · 10${eksponent < 0 ? "⁻" : ""}${hevet}`;
}

function spiss(x: number, y: number, vx: number, vy: number, lengde = 15, bredde = 8): string {
  const n = Math.hypot(vx, vy) || 1;
  const ux = vx / n;
  const uy = vy / n;
  return `${x + ux * lengde},${y + uy * lengde} ${x - uy * bredde},${y + ux * bredde} ${x + uy * bredde},${y - ux * bredde}`;
}

function strek(punkter: Punkt[]): string {
  return punkter.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
}

/* Posisjon sett fra bakken. Positiv dreining gir avbøyning til høyre i fartsretningen. */
function banepunkt(retning: Retning, dreining: number, s: number): Punkt {
  const [fx, fy] = RETNINGER[retning].vektor;
  const b = dreining * s * RAD;
  return [
    CX + LENGDE * s * (fx * Math.cos(b) - fy * Math.sin(b)),
    CY + LENGDE * s * (fy * Math.cos(b) + fx * Math.sin(b)),
  ];
}

function bane(retning: Retning, dreining: number, slutt: number): Punkt[] {
  return Array.from({ length: 61 }, (_, i) => banepunkt(retning, dreining, (slutt * i) / 60));
}

function Valg({ valgt, onClick, children }: { valgt?: boolean; onClick: () => void; children: ReactNode }) {
  const farger = valgt
    ? "border-sky-400 bg-sky-400 text-slate-950"
    : "clm-knapp border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700";
  return (
    <button type="button" aria-pressed={valgt} onClick={onClick} className={`rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`}>
      {children}
    </button>
  );
}

function Gruppe({ navn, children, klasse = "flex flex-wrap gap-2" }: { navn: string; children: ReactNode; klasse?: string }) {
  return (
    <div role="group" aria-label={navn}>
      <p className="mb-1 text-sm font-semibold">{navn}</p>
      <div className={klasse}>{children}</div>
    </div>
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
  return (
    <div>
      <label htmlFor={id} className="flex justify-between gap-2 text-sm">
        <span>{navn}</span>
        <span className="font-semibold tabular-nums">{visning}</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={maks}
        step={1}
        value={verdi}
        aria-valuetext={visning}
        onChange={(e) => endre(Number(e.target.value))}
        className={`w-full accent-sky-400 ${FOKUS}`}
      />
    </div>
  );
}

export function CoriolisModel() {
  const id = useId().replace(/:/g, "");
  const [fane, setFane] = useState<Fane>("avboyning");
  const [halvkule, setHalvkule] = useState<Halvkule>("nord");
  const [bredde, setBredde] = useState(60);
  const [retning, setRetning] = useState<Retning>("nord");
  const [coriolis, setCoriolis] = useState(true);
  const [system, setSystem] = useState<System>("jord");
  const [spiller, setSpiller] = useState(false);
  const [posisjon, setPosisjon] = useState(0);
  const posisjonRef = useRef(0);
  const [underlag, setUnderlag] = useState<Underlag>("ingen");
  const [vinkelHav, setVinkelHav] = useState(15);
  const [vinkelLand, setVinkelLand] = useState(30);
  const [tema, setTema] = useState<Tema>("vask");

  useEffect(() => {
    if (!spiller) return;
    let ramme = 0;
    let forrige: number | null = null;
    const steg = (tid: number) => {
      const dt = forrige === null ? 0 : Math.min((tid - forrige) / 1000, 0.1);
      forrige = tid;
      const neste = Math.min(1, posisjonRef.current + dt / 4);
      posisjonRef.current = neste;
      setPosisjon(neste);
      if (neste >= 1) {
        setSpiller(false);
        return;
      }
      ramme = requestAnimationFrame(steg);
    };
    ramme = requestAnimationFrame(steg);
    return () => cancelAnimationFrame(ramme);
  }, [spiller]);

  const settPosisjon = (verdi: number) => {
    setSpiller(false);
    posisjonRef.current = verdi;
    setPosisjon(verdi);
  };

  const spillAv = () => {
    if (spiller) {
      setSpiller(false);
      return;
    }
    if (posisjonRef.current >= 1) {
      posisjonRef.current = 0;
      setPosisjon(0);
    }
    setSpiller(true);
  };

  const sor = halvkule === "sor";
  const sinus = Math.sin(bredde * RAD);
  const f = (sor ? -1 : 1) * 2 * OMEGA * sinus;
  const relativ = Math.round(sinus * 1000) / 10;
  const relativTekst = tall(relativ, Number.isInteger(relativ) ? 0 : 1);
  const dreining = coriolis ? (sor ? -1 : 1) * MAKS_DREINING * sinus : 0;
  const roterer = dreining !== 0;
  const side = !roterer ? "ingen avbøyning" : sor ? "til venstre" : "til høyre";
  const avboyningstekst = !roterer
    ? bredde === 0
      ? "Ingen avbøyning ved ekvator"
      : "Ingen avbøyning"
    : sor
      ? "Avbøyning til venstre i fartsretningen"
      : "Avbøyning til høyre i fartsretningen";
  const klokke = sor ? "med klokken" : "mot klokken";

  const rett = bane(retning, 0, 1);
  const boyd = bane(retning, dreining, 1);
  const gatt = bane(retning, dreining, posisjon);
  /* Ved slutten av banen stopper den gule markøren litt før pilspissen, slik at pilspissen vises helt. */
  const markorposisjon = Math.min(posisjon, 1 - 24 / LENGDE);
  const [jordX, jordY] = banepunkt(retning, dreining, markorposisjon);
  const [romX, romY] = banepunkt(retning, 0, markorposisjon);
  const [merkeX, merkeY] = banepunkt(retning, 0, 1);

  const sluttpil = (punkter: Punkt[], farge: string) => {
    const [x, y] = punkter[punkter.length - 1];
    const [px, py] = punkter[punkter.length - 2];
    return <polygon points={spiss(x, y, x - px, y - py)} fill={farge} />;
  };

  const [fraX, fraY] = banepunkt(retning, 0, 0.75);
  const [tilX, tilY] = banepunkt(retning, dreining, 0.75);
  const avstand = Math.hypot(tilX - fraX, tilY - fraY) || 1;
  const ux = (tilX - fraX) / avstand;
  const uy = (tilY - fraY) / avstand;

  /* Buet pil utenfor skiven som viser hvilken vei bakken dreier. */
  const buePunkt = (grad: number): Punkt => [CX + 243 * Math.cos(grad * RAD), CY - 243 * Math.sin(grad * RAD)];
  const spissGrad = sor ? 30 : 60;
  const [spissX, spissY] = buePunkt(spissGrad);
  const fortegn = sor ? -1 : 1;

  let forklaring: string[];
  if (system === "jord") {
    forklaring = [
      "Du står på bakken og følger prosjektilet. Den stiplede linjen er treghetsbanen, altså banen slik den ville sett ut hvis bakken ikke dreide under bevegelsen.",
      !coriolis
        ? "Corioliseffekten er slått av, som om bakken ikke dreide. Den heltrukne banen følger den rette linjen."
        : bredde === 0
          ? "Ved ekvator er f lik null. Banen er rett selv om corioliseffekten er på."
          : `Den heltrukne banen bøyes ${side} for fartsretningen fordi bakken dreier under prosjektilet. Det gjelder uansett startretning. Krumningen øker med breddegraden.`,
    ];
  } else {
    forklaring = [
      "Et referansesystem er det vi måler bevegelsen i forhold til. Nå ser du fra verdensrommet, og prosjektilet går rett fram.",
      !coriolis
        ? "Corioliseffekten er slått av. Bakken dreier ikke, og sporet på bakken er rett."
        : bredde === 0
          ? "Ved ekvator dreier ikke bakken rundt seg selv. Sporet på bakken blir derfor rett."
          : `Bakken dreier ${klokke} under prosjektilet. Det grønne sporet krummer, og merket som lå rett fram ved start, flytter seg bort fra banen. Krumningen sett fra jorda kommer av at referansesystemet roterer, ikke av at prosjektilet svinger av seg selv.`,
    ];
  }

  const grense = UNDERLAG[underlag];
  const vinkel = underlag === "hav" ? vinkelHav : underlag === "land" ? vinkelLand : 0;
  const vindX = 230 + 260 * Math.cos(vinkel * RAD);
  const vindY = 310 - 260 * Math.sin(vinkel * RAD);

  const akseX = (log: number) => 60 + ((log + 1) * 880) / 7;
  const armer = [0, 1, 2, 3].map((arm) =>
    Array.from({ length: 25 }, (_, i): Punkt => {
      const r = 14 + (70 * i) / 24;
      const a = (arm * Math.PI) / 2 + (2.4 * i) / 24;
      return [800 + r * Math.cos(a), 150 + r * Math.sin(a)];
    }),
  );

  const css = `
    html:not([data-tema="mork"]) .kapittel-lys .clm-${id} {
      --color-slate-100: #f1f5f9;
      --color-slate-200: #e2e8f0;
      --color-slate-300: #cbd5e1;
      --color-slate-400: #94a3b8;
      --color-slate-600: #475569;
      --color-slate-700: #334155;
      --color-slate-800: #1e293b;
      --color-slate-900: #0f172a;
      --color-slate-950: #020617;
      --color-sky-400: #38bdf8;
      --color-sky-500: #0ea5e9;
      background:#ffffff;
      color:#0f172a;
      border-color:#cbd5e1;
    }
    html:not([data-tema="mork"]) .kapittel-lys .clm-${id} .clm-panel { background:#f8fafc; color:#0f172a; border-color:#cbd5e1; }
    html:not([data-tema="mork"]) .kapittel-lys .clm-${id} .clm-knapp { background:#f1f5f9; color:#0f172a; border-color:#94a3b8; }
    html:not([data-tema="mork"]) .kapittel-lys .clm-${id} .clm-knapp:hover { background:#e2e8f0; }
    html:not([data-tema="mork"]) .kapittel-lys .clm-${id} button:focus-visible,
    html:not([data-tema="mork"]) .kapittel-lys .clm-${id} input:focus-visible { outline-color:#0369a1; }
  `;

  return (
    <section
      className={`clm-${id} my-8 w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6`}
      style={{ fontFamily: '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif' }}
      aria-labelledby={`${id}-overskrift`}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <h2 id={`${id}-overskrift`} className="text-2xl font-medium" style={{ fontFamily: "Fraunces, ui-serif, Georgia, serif" }}>
        Figur 4.2 – Coriolis-laboratoriet
      </h2>
      <p className="mt-1">Corioliseffekten er den avbøyningen vi ser når vi følger en bevegelse fra jorda, som roterer.</p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Velg del">
        {(
          [
            ["avboyning", "Avbøyning etter breddegrad og retning"],
            ["friksjon", "Vinden ved bakken og friksjon"],
            ["skala", "Vasken og tropiske sykloner"],
          ] as const
        ).map(([verdi, tekst]) => (
          <Valg
            key={verdi}
            valgt={fane === verdi}
            onClick={() => {
              setSpiller(false);
              setFane(verdi);
            }}
          >
            {tekst}
          </Valg>
        ))}
      </div>

      {fane === "avboyning" && (
        <div className="mt-3 grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <svg viewBox="0 0 640 612" className="block h-auto w-full rounded-t-xl" role="img" aria-labelledby={`${id}-bane`}>
              <title id={`${id}-bane`}>
                {system === "jord"
                  ? `Banen sett fra jorda ved ${bredde} grader, startretning ${RETNINGER[retning].navn.toLowerCase()}, ${side}.`
                  : `Banen sett fra verdensrommet ved ${bredde} grader. Prosjektilet går rett fram. ${roterer ? `Bakken dreier ${klokke}.` : "Bakken dreier ikke."}`}
              </title>
              <defs>
                <clipPath id={`${id}-skive`}>
                  <circle cx={CX} cy={CY} r={SKIVE} />
                </clipPath>
              </defs>
              <rect width="640" height="640" fill="#0f172a" />
              <text x="320" y="30" fill="#f8fafc" fontSize="19" fontWeight="700" textAnchor="middle">
                {system === "jord" ? "Sett fra jorda, ovenfra" : "Sett fra verdensrommet, ovenfra"}
              </text>
              <text x="320" y="60" fill="#cbd5e1" fontSize="17" textAnchor="middle">
                {system === "jord"
                  ? avboyningstekst
                  : roterer
                    ? `Bakken dreier ${klokke}`
                    : coriolis
                      ? "Bakken dreier ikke rundt seg selv her"
                      : "Corioliseffekten er av, bakken dreier ikke"}
              </text>

              <circle cx={CX} cy={CY} r={SKIVE} fill="#020617" stroke={system === "rom" ? "#94a3b8" : "#64748b"} strokeWidth="2.5" />
              <g clipPath={`url(#${id}-skive)`}>
                <g transform={system === "rom" ? `rotate(${-dreining * posisjon} ${CX} ${CY})` : undefined}>
                  {Array.from({ length: 11 }, (_, i) => (i - 5) * 45).map((d) => (
                    <g key={d} stroke="#475569" strokeWidth={d === 0 ? 2.5 : 1}>
                      <line x1={CX + d} y1={CY - 260} x2={CX + d} y2={CY + 260} />
                      <line x1={CX - 260} y1={CY + d} x2={CX + 260} y2={CY + d} />
                    </g>
                  ))}
                  {system === "rom" && (
                    <g>
                      {posisjon > 0 && <path d={strek(gatt)} fill="none" stroke="#34d399" strokeWidth="6" />}
                      <circle cx={merkeX} cy={merkeY} r="9" fill="#fb923c" stroke="#f8fafc" strokeWidth="2" />
                    </g>
                  )}
                </g>
              </g>

              <g fill="#f8fafc" fontSize="27" fontWeight="700" textAnchor="middle">
                <text x={CX} y="107">Nord</text>
                <text x={CX} y="594">Sør</text>
                <text x="66" y={CY + 6}>Vest</text>
                <text x="573" y={CY + 6}>Øst</text>
              </g>

              {system === "jord" ? (
                <g>
                  <path d={strek(boyd)} fill="none" stroke="#34d399" strokeWidth="7" opacity="0.85" />
                  {posisjon > 0 && <path d={strek(gatt)} fill="none" stroke="#34d399" strokeWidth="7" />}
                  {sluttpil(boyd, "#34d399")}
                  <path d={strek(rett)} fill="none" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="10 8" />
                  {sluttpil(rett, "#f8fafc")}
                  {roterer && (
                    <g>
                      <line x1={fraX + ux * 7} y1={fraY + uy * 7} x2={tilX - ux * 18} y2={tilY - uy * 18} stroke="#facc15" strokeWidth="3" />
                      <polygon points={spiss(tilX - ux * 18, tilY - uy * 18, ux, uy, 12, 7)} fill="#facc15" />
                    </g>
                  )}
                  <circle cx={jordX} cy={jordY} r="9" fill="#facc15" stroke="#0f172a" strokeWidth="3" />
                </g>
              ) : (
                <g>
                  <path d={strek(rett)} fill="none" stroke="#f8fafc" strokeWidth="2.5" />
                  {sluttpil(rett, "#f8fafc")}
                  <circle cx={romX} cy={romY} r="9" fill="#facc15" stroke="#0f172a" strokeWidth="3" />
                  {roterer && (
                    <g>
                      <path d={strek(Array.from({ length: 21 }, (_, i) => buePunkt(30 + 1.5 * i)))} fill="none" stroke="#38bdf8" strokeWidth="5" />
                      <polygon
                        points={spiss(spissX, spissY, -fortegn * Math.sin(spissGrad * RAD), -fortegn * Math.cos(spissGrad * RAD), 18, 10)}
                        fill="#38bdf8"
                      />
                    </g>
                  )}
                </g>
              )}
              <circle cx={CX} cy={CY} r="5" fill="#f8fafc" />

            </svg>
            <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 rounded-b-xl bg-[#0f172a] px-3 pb-2 pt-1 text-sm text-slate-100" aria-label="Tegnforklaring">
              {system === "jord" ? (
                <>
                  <li className="flex items-center gap-2">
                    <svg width="36" height="10" viewBox="0 0 36 10" aria-hidden="true">
                      <line x1="1" y1="5" x2="35" y2="5" stroke="#f8fafc" strokeWidth="2.5" strokeDasharray="8 5" />
                    </svg>
                    uten avbøyning
                  </li>
                  <li className="flex items-center gap-2">
                    <svg width="36" height="10" viewBox="0 0 36 10" aria-hidden="true">
                      <line x1="1" y1="5" x2="35" y2="5" stroke="#34d399" strokeWidth="6" />
                    </svg>
                    sett fra jorda
                  </li>
                  {roterer && (
                    <li className="flex items-center gap-2">
                      <svg width="36" height="12" viewBox="0 0 36 12" aria-hidden="true">
                        <line x1="1" y1="6" x2="25" y2="6" stroke="#facc15" strokeWidth="3" />
                        <polygon points="35,6 24,1 24,11" fill="#facc15" />
                      </svg>
                      avbøyningen
                    </li>
                  )}
                </>
              ) : (
                <>
                  <li className="flex items-center gap-2">
                    <svg width="36" height="10" viewBox="0 0 36 10" aria-hidden="true">
                      <line x1="1" y1="5" x2="35" y2="5" stroke="#f8fafc" strokeWidth="2.5" />
                    </svg>
                    banen i rommet
                  </li>
                  <li className="flex items-center gap-2">
                    <svg width="36" height="10" viewBox="0 0 36 10" aria-hidden="true">
                      <line x1="1" y1="5" x2="35" y2="5" stroke="#34d399" strokeWidth="6" />
                    </svg>
                    sporet på bakken
                  </li>
                  <li className="flex items-center gap-2">
                    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                      <circle cx="9" cy="9" r="7" fill="#fb923c" stroke="#f8fafc" strokeWidth="2" />
                    </svg>
                    merke på bakken
                  </li>
                  {roterer && (
                    <li className="flex items-center gap-2">
                      <svg width="36" height="14" viewBox="0 0 36 14" aria-hidden="true">
                        <path d="M3 12 Q16 12 27 4" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
                        <polygon points="34,1 24,2 29,10" fill="#38bdf8" />
                      </svg>
                      bakken dreier {klokke}
                    </li>
                  )}
                </>
              )}
            </ul>
            <p className="mt-2 text-sm">
              Skjematisk figur. Avbøyningen er sterkt overdrevet.
              {system === "rom" && " Himmelretningene viser retningene ved start."}
              {bredde === 90 && " Rett på polen har vi ikke alle fire himmelretninger, så figuren viser retningene like ved polen."}
            </p>
            <div className={`mt-2 ${PANEL} leading-relaxed`} aria-live="polite">
              {forklaring.map((avsnitt) => (
                <p key={avsnitt} className="mt-1 first:mt-0">
                  {avsnitt}
                </p>
              ))}
            </div>
          </div>

          <div className="min-w-0 space-y-3">
            <div className={`${PANEL} space-y-3`}>
              <div className="flex flex-wrap gap-2">
                <Valg onClick={spillAv}>{spiller ? "Pause" : posisjon > 0 && posisjon < 1 ? "Spill av" : "Skyt"}</Valg>
                <Valg onClick={() => settPosisjon(0)}>Start på nytt</Valg>
              </div>
              <Glidebryter
                navn="Posisjon langs banen"
                visning={`${tall(posisjon * 100)} prosent`}
                min={0}
                maks={100}
                verdi={Math.round(posisjon * 100)}
                endre={(v) => settPosisjon(v / 100)}
              />
              <Gruppe navn="Halvkule">
                {(["nord", "sor"] as const).map((h) => (
                  <Valg
                    key={h}
                    valgt={halvkule === h}
                    onClick={() => {
                      settPosisjon(0);
                      setHalvkule(h);
                    }}
                  >
                    {h === "nord" ? "Nordlig" : "Sørlig"}
                  </Valg>
                ))}
              </Gruppe>
              <Gruppe navn="Breddegrad" klasse="grid grid-cols-2 gap-2">
                {BREDDER.map((b) => (
                  <Valg
                    key={b.grad}
                    valgt={bredde === b.grad}
                    onClick={() => {
                      settPosisjon(0);
                      setBredde(b.grad);
                    }}
                  >
                    {b.grad === 60 && sor ? "60° S" : b.navn}
                  </Valg>
                ))}
              </Gruppe>
              <Gruppe navn="Startretning">
                {(Object.keys(RETNINGER) as Retning[]).map((r) => (
                  <Valg
                    key={r}
                    valgt={retning === r}
                    onClick={() => {
                      settPosisjon(0);
                      setRetning(r);
                    }}
                  >
                    {RETNINGER[r].navn}
                  </Valg>
                ))}
              </Gruppe>
              <Gruppe navn="Corioliseffekt">
                {[true, false].map((pa) => (
                  <Valg
                    key={String(pa)}
                    valgt={coriolis === pa}
                    onClick={() => {
                      settPosisjon(0);
                      setCoriolis(pa);
                    }}
                  >
                    {pa ? "På" : "Av"}
                  </Valg>
                ))}
              </Gruppe>
              <Gruppe navn="Referansesystem">
                {(["jord", "rom"] as const).map((s) => (
                  <Valg
                    key={s}
                    valgt={system === s}
                    onClick={() => {
                      setSpiller(false);
                      setSystem(s);
                    }}
                  >
                    {s === "jord" ? "Sett fra jorda" : "Sett fra verdensrommet"}
                  </Valg>
                ))}
              </Gruppe>
            </div>

            <div className={PANEL}>
              <p className="font-semibold">Coriolisparameteren</p>
              {!coriolis && <p className="mt-1 font-semibold">Avbøyningen i modellen er slått av. Verdiene under er beregnet for valgt breddegrad.</p>}
              <p className="mt-1 text-lg">f = 2Ω sin φ</p>
              <p className="text-sm">
                Tallet f forteller hvor sterk corioliseffekten er. Her er φ breddegraden, og Ω = 7,29 · 10⁻⁵ s⁻¹ er hvor raskt jorda roterer.
              </p>
              <p className="mt-2 text-lg font-semibold tabular-nums">
                f = {potens(f)} s⁻¹
              </p>
              <p className="mt-1 text-sm">
                Relativ styrke er {relativTekst} prosent av den største verdien, som vi finner ved polen.
              </p>
              <div className="mt-2 h-4 overflow-hidden rounded-full bg-slate-700" aria-hidden="true">
                <div className="h-full bg-sky-400" style={{ width: `${relativ}%` }} />
              </div>
              <div className="flex justify-between text-sm" aria-hidden="true">
                <span>0</span>
                <span>100 prosent</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {fane === "friksjon" && (
        <div className="mt-3 grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <svg viewBox="0 0 640 470" className="block h-auto w-full rounded-xl" role="img" aria-labelledby={`${id}-vind`}>
            <title id={`${id}-vind`}>{`Isobarer sett ovenfra. Vinden danner en vinkel på ${vinkel} grader med isobarene, mot lavere trykk.`}</title>
            <rect width="640" height="470" fill="#0f172a" />
            <text x="320" y="30" fill="#f8fafc" fontSize="19" fontWeight="700" textAnchor="middle">
              Nordlig halvkule, sett ovenfra
            </text>
            <text x="320" y="72" fill="#38bdf8" fontSize="18" fontWeight="700" textAnchor="middle">
              Lavere trykk
            </text>
            {[996, 1000, 1004, 1008].map((trykk, i) => (
              <g key={trykk}>
                <line x1="110" y1={110 + i * 80} x2="610" y2={110 + i * 80} stroke="#cbd5e1" strokeWidth="1.5" />
                <text x="96" y={116 + i * 80} fill="#cbd5e1" fontSize="17" textAnchor="end">
                  {trykk} hPa
                </text>
              </g>
            ))}
            <text x="320" y="392" fill="#fb923c" fontSize="18" fontWeight="700" textAnchor="middle">
              Høyere trykk
            </text>
            <line x1="230" y1="310" x2="530" y2="310" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="8 7" />
            {vinkel > 0 && (
              <path
                d={`M 320 310 A 90 90 0 0 0 ${230 + 90 * Math.cos(vinkel * RAD)} ${310 - 90 * Math.sin(vinkel * RAD)}`}
                fill="none"
                stroke="#facc15"
                strokeWidth="3"
              />
            )}
            <line x1="230" y1="310" x2={vindX} y2={vindY} stroke="#34d399" strokeWidth="7" />
            <polygon points={spiss(vindX, vindY, Math.cos(vinkel * RAD), -Math.sin(vinkel * RAD), 22, 12)} fill="#34d399" />
            <circle cx="230" cy="310" r="6" fill="#f8fafc" />
            <text x="335" y="338" fill="#facc15" fontSize="18" fontWeight="700" textAnchor="middle">
              Vinkel {vinkel}°
            </text>
            <text x="320" y="428" fill="#f8fafc" fontSize="17" textAnchor="middle">
              Grønn pil viser vinden. Stiplet linje følger isobarene.
            </text>
            <text x="320" y="453" fill="#cbd5e1" fontSize="17" textAnchor="middle">
              Trykkverdiene er skjematiske.
            </text>
          </svg>

          <div className="min-w-0 space-y-3">
            <div className={`${PANEL} space-y-3`}>
              <Gruppe navn="Underlag">
                {(Object.keys(UNDERLAG) as Underlag[]).map((u) => (
                  <Valg key={u} valgt={underlag === u} onClick={() => setUnderlag(u)}>
                    {UNDERLAG[u].navn}
                  </Valg>
                ))}
              </Gruppe>
              {underlag !== "ingen" && (
                <Glidebryter
                  navn="Vinkel mot isobarene"
                  visning={`${vinkel}°`}
                  min={grense.min}
                  maks={grense.maks}
                  verdi={vinkel}
                  endre={underlag === "hav" ? setVinkelHav : setVinkelLand}
                />
              )}
            </div>
            <div className={`${PANEL} space-y-2 leading-relaxed`}>
              <p>
                {underlag === "ingen"
                  ? "Uten friksjon går vinden langs isobarene."
                  : underlag === "hav"
                    ? (
                      <>
                        Over havet krysser vinden isobarene mot lavere trykk med <span className="whitespace-nowrap">0–20°</span>.
                      </>
                    )
                    : (
                      <>
                        Over land krysser vinden isobarene mot lavere trykk med <span className="whitespace-nowrap">20–40°</span>.
                      </>
                    )}
              </p>
              <p>
                Isobarer er linjer gjennom steder med samme lufttrykk. Friksjon er motstanden fra underlaget, som bremser lufta. Saktere luft avbøyes
                mindre, og derfor dreier vinden mot lavtrykket.
              </p>
              <p>Dette gjelder den nordlige halvkulen, der vinden har lavtrykket til venstre når den går langs isobarene.</p>
            </div>
          </div>
        </div>
      )}

      {fane === "skala" && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Velg eksempel">
            <Valg valgt={tema === "vask"} onClick={() => setTema("vask")}>
              Vannet i vasken
            </Valg>
            <Valg valgt={tema === "syklon"} onClick={() => setTema("syklon")}>
              Tropiske sykloner
            </Valg>
          </div>
          <svg viewBox="0 0 1000 350" className="block h-auto w-full rounded-xl" role="img" aria-labelledby={`${id}-skala`}>
            <title id={`${id}-skala`}>Skjematisk sammenligning av størrelsen på en vask og en tropisk syklon.</title>
            <rect width="1000" height="350" fill="#0f172a" />
            <text x="40" y="120" fill="#f8fafc" fontSize="18" fontWeight={tema === "vask" ? 700 : 400}>
              Vask, om lag 0,5 m
            </text>
            <text x="800" y="40" fill="#f8fafc" fontSize="18" fontWeight={tema === "syklon" ? 700 : 400} textAnchor="middle">
              Tropisk syklon, om lag 500 km
            </text>

            <g opacity={tema === "vask" ? 1 : 0.4}>
              <circle cx={akseX(Math.log10(0.5))} cy="175" r="30" fill="#1e3a5f" stroke="#cbd5e1" strokeWidth="4" />
              <circle cx={akseX(Math.log10(0.5))} cy="175" r="6" fill="#020617" stroke="#60a5fa" strokeWidth="2" />
              <line x1={akseX(Math.log10(0.5))} y1="209" x2={akseX(Math.log10(0.5))} y2="260" stroke="#60a5fa" strokeWidth="3" />
              <circle cx={akseX(Math.log10(0.5))} cy="270" r="8" fill="#60a5fa" />
            </g>
            <g opacity={tema === "syklon" ? 1 : 0.4}>
              <circle cx="800" cy="150" r="90" fill="#1e3a5f" />
              {armer.map((arm, i) => (
                <path key={i} d={strek(arm)} fill="none" stroke="#f8fafc" strokeWidth="9" strokeLinecap="round" />
              ))}
              <circle cx="800" cy="150" r="9" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
              <line x1="850" y1="228" x2={akseX(Math.log10(500000))} y2="265" stroke="#38bdf8" strokeWidth="3" />
              <circle cx={akseX(Math.log10(500000))} cy="270" r="8" fill="#38bdf8" />
            </g>

            <line x1="60" y1="270" x2="940" y2="270" stroke="#cbd5e1" strokeWidth="2" />
            {["0,1 m", "1 m", "10 m", "100 m", "1 km", "10 km", "100 km", "1000 km"].map((merke, i) => (
              <g key={merke}>
                <line x1={akseX(i - 1)} y1="262" x2={akseX(i - 1)} y2="278" stroke="#cbd5e1" strokeWidth="2" />
                <text x={akseX(i - 1)} y="302" fill="#cbd5e1" fontSize="16" textAnchor="middle">
                  {merke}
                </text>
              </g>
            ))}
            <text x="500" y="334" fill="#f8fafc" fontSize="16" textAnchor="middle">
              Avstandsskala der hvert steg er ti ganger større. Størrelsene er skjematiske.
            </text>
          </svg>
          <div className={`${PANEL} space-y-2 leading-relaxed`} aria-live="polite">
            {tema === "vask" ? (
              <>
                <p>Vannet i vasken styres ikke av corioliseffekten. Jordrotasjonen merkes nesten ikke i hverdagen, unntatt i havstrømmer og vind.</p>
                <p>
                  Vasken i figuren er liten, og vannet renner ut på kort tid. Da betyr formen på vasken og bevegelsen vannet har fra før, mye mer enn
                  jordrotasjonen.
                </p>
              </>
            ) : (
              <>
                <p>
                  Tropiske sykloner trenger rotasjon for å dannes. Ved ekvator er avbøyningen null, så rotasjonen kommer ikke i gang. De dannes sjelden
                  nærmere ekvator enn ca. 5°, om lag 500 km.
                </p>
                <p>
                  En tropisk syklon er et kraftig lavtrykk over varmt hav. Figuren viser den slik den virvler på den nordlige halvkulen, mot klokken.
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default CoriolisModel;
