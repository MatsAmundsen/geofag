import { useEffect, useId, useState, type ReactNode } from "react";

type Modus = "lav" | "hoy";
type Sesong = "sommer" | "vinter";

const MAKS = 3000;
const BAKKE = 520;
const PAKKE_X = 385;
const SKY_X = 385;
const yFor = (h: number) => BAKKE - (h * 350) / MAKS;
const klem = (v: number, min: number, maks: number) => Math.min(maks, Math.max(min, v));

function tall(v: number, desimaler = 1): string {
  const faktor = 10 ** desimaler;
  let avrundet = Math.round(v * faktor) / faktor;
  if (avrundet === 0) avrundet = 0;
  return avrundet.toFixed(desimaler).replace(".", ",").replace("-", "−");
}

const metning = (t: number) => 6.112 * Math.exp((17.62 * t) / (243.12 + t));
const fuktighet = (t: number, td: number) => klem((100 * metning(td)) / metning(t), 0, 100);

const FARGESTOPP: readonly (readonly [number, number, number, number])[] = [
  [-25, 96, 165, 250],
  [-10, 56, 189, 248],
  [0, 103, 232, 249],
  [6, 186, 230, 253],
  [11, 254, 240, 138],
  [18, 251, 191, 36],
  [25, 251, 146, 60],
];

function temperaturfarge(t: number): string {
  const v = klem(t, FARGESTOPP[0][0], FARGESTOPP[FARGESTOPP.length - 1][0]);
  const i = Math.max(1, FARGESTOPP.findIndex((s) => s[0] >= v));
  const [t0, r0, g0, b0] = FARGESTOPP[i - 1];
  const [t1, r1, g1, b1] = FARGESTOPP[i];
  const a = (v - t0) / (t1 - t0);
  const bland = (fra: number, til: number) => Math.round(fra + (til - fra) * a);
  return `rgb(${bland(r0, r1)}, ${bland(g0, g1)}, ${bland(b0, b1)})`;
}

/* Sky med flat underside. */
function skyform(x: number, base: number, b: number, hoyde: number): string {
  return [
    `M${x - b * 0.8} ${base}`,
    `C${x - b * 1.15} ${base} ${x - b * 1.1} ${base - hoyde * 0.55} ${x - b * 0.6} ${base - hoyde * 0.52}`,
    `C${x - b * 0.65} ${base - hoyde * 0.95} ${x - b * 0.05} ${base - hoyde * 1.12} ${x + b * 0.2} ${base - hoyde * 0.78}`,
    `C${x + b * 0.6} ${base - hoyde * 0.95} ${x + b * 0.95} ${base - hoyde * 0.65} ${x + b * 0.7} ${base - hoyde * 0.4}`,
    `C${x + b * 1.12} ${base - hoyde * 0.42} ${x + b * 1.15} ${base} ${x + b * 0.8} ${base}`,
    "Z",
  ].join(" ");
}

function Pil({ x1, y1, x2, y2, farge, bredde = 5 }: { x1: number; y1: number; x2: number; y2: number; farge: string; bredde?: number }) {
  const v = Math.atan2(y2 - y1, x2 - x1);
  const lengde = 10 + bredde;
  const halv = 5 + bredde;
  const bx = x2 - lengde * Math.cos(v);
  const by = y2 - lengde * Math.sin(v);
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={farge} strokeWidth={bredde} />
      <polygon
        points={`${x2},${y2} ${bx - halv * Math.sin(v)},${by + halv * Math.cos(v)} ${bx + halv * Math.sin(v)},${by - halv * Math.cos(v)}`}
        fill={farge}
      />
    </g>
  );
}

function Valg({ valgt, onClick, children }: { valgt?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={valgt}
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
        valgt ? "border-sky-400 bg-sky-400 text-slate-950" : "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700"
      }`}
    >
      {children}
    </button>
  );
}

function Glidebryter({
  navn,
  visning,
  min,
  maks,
  steg,
  verdi,
  endre,
}: {
  navn: string;
  visning: string;
  min: number;
  maks: number;
  steg: number;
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
        step={steg}
        value={verdi}
        onChange={(e) => endre(Number(e.target.value))}
        className="w-full accent-sky-400 focus-visible:outline-2 focus-visible:outline-sky-400"
      />
    </div>
  );
}

export function AirParcelPressureModel() {
  const id = useId().replace(/:/g, "");
  const [modus, setModus] = useState<Modus>("lav");
  const [sesong, setSesong] = useState<Sesong>("sommer");
  const [fuktig, setFuktig] = useState(true);
  const [starttemp, setStarttemp] = useState(15);
  const [vintertemp, setVintertemp] = useState(-5);
  const [duggLav, setDuggLav] = useState(7);
  const [avstandTopp, setAvstandTopp] = useState(0);
  const [trykk, setTrykk] = useState(12);
  const [strekning, setStrekning] = useState(0);
  const [fase, setFase] = useState(0);
  const [spiller, setSpiller] = useState(false);
  const [vindpause, setVindpause] = useState(false);

  const lav = modus === "lav";
  const vinter = !lav && sesong === "vinter";
  const sommer = !lav && sesong === "sommer";
  const styrke = (trykk - 4) / 20;
  const h = lav ? strekning : MAKS - strekning;

  useEffect(() => {
    if (!spiller) return;
    let ramme = 0;
    let forrige: number | null = null;
    const steg = (tid: number) => {
      const dt = forrige === null ? 0 : Math.min((tid - forrige) / 1000, 0.1);
      forrige = tid;
      setStrekning((s) => Math.min(MAKS, s + dt * 250 * (0.8 + 0.4 * styrke)));
      ramme = requestAnimationFrame(steg);
    };
    ramme = requestAnimationFrame(steg);
    return () => cancelAnimationFrame(ramme);
  }, [spiller, styrke]);

  useEffect(() => {
    if (vindpause) return;
    let ramme = 0;
    let forrige: number | null = null;
    const steg = (tid: number) => {
      const dt = forrige === null ? 0 : Math.min((tid - forrige) / 1000, 0.1);
      forrige = tid;
      setFase((f) => (f + dt * (0.12 + 0.4 * styrke)) % 1);
      ramme = requestAnimationFrame(steg);
    };
    ramme = requestAnimationFrame(steg);
    return () => cancelAnimationFrame(ramme);
  }, [vindpause, styrke]);

  useEffect(() => {
    if (strekning >= MAKS) setSpiller(false);
  }, [strekning]);

  const nullstill = () => {
    setSpiller(false);
    setStrekning(0);
    setFase(0);
  };

  const duggMin = fuktig ? -20 : -30;
  const duggMaks = fuktig ? starttemp : starttemp - 25;
  const dugg0 = klem(duggLav, duggMin, duggMaks);
  const skybase = (starttemp - dugg0) * 125;
  const toppTemp = vinter ? vintertemp + 8 - 26 : starttemp - 30;
  const duggTopp = toppTemp - avstandTopp;

  let temp: number;
  let dugg: number;
  if (lav) {
    if (h < skybase) {
      temp = starttemp - h / 100;
      dugg = dugg0 - (0.2 * h) / 100;
    } else {
      temp = starttemp - skybase / 100 - (0.6 * (h - skybase)) / 100;
      dugg = temp;
    }
  } else if (sommer) {
    temp = starttemp - h / 100;
    dugg = duggTopp + (0.2 * (MAKS - h)) / 100;
  } else if (h >= 400) {
    temp = vintertemp + 8 - (h - 400) / 100;
    dugg = duggTopp + (0.2 * (MAKS - h)) / 100;
  } else {
    temp = vintertemp + (8 * h) / 400;
    dugg = temp - (fuktig ? h / 200 : 8);
  }
  dugg = Math.min(dugg, temp);
  const rf = fuktighet(temp, dugg);

  const mettetLav = lav && h >= skybase;
  const skyrest = sommer && fuktig && avstandTopp === 0 ? klem((h - 2500) / 500, 0, 1) : 0;

  let tilstand: string;
  if (lav) tilstand = mettetLav ? "Mettet, sky dannes" : "Umettet, stiger";
  else if (vinter && h < 400) tilstand = "Kaldt bakkelag";
  else if (skyrest > 0) tilstand = "Skyresten løses opp";
  else tilstand = rf >= 99.5 ? "Mettet øverst" : "Umettet, synker";

  let forklaring: string;
  if (lav) {
    if (mettetLav) {
      forklaring =
        "Vanndampen kondenserer til små dråper, og skyen vokser over den flate skybasen. Kondensasjonen frigjør varme, så luftpakken avkjøles bare ca. 0,6 °C per 100 m.";
    } else {
      forklaring = `Luftpakken utvider seg når lufttrykket avtar, og avkjøles 1,0 °C per 100 m. ${
        !fuktig
          ? "Lufta er tørr, så himmelen holder seg klar."
          : skybase <= MAKS
            ? `Skyen begynner å vokse når pakken når skybasen ${tall(skybase, 0)} m over bakken.`
            : "Skybasen ligger over 3000 m, så det dannes ingen sky i figuren."
      }`;
    }
  } else if (sommer) {
    forklaring = `Luftpakken synker, presses sammen og varmes opp 1,0 °C per 100 m. ${
      skyrest > 0 ? "Den lille skyresten øverst fordamper gradvis." : "Relativ fuktighet faller, og derfor gir høytrykk ofte klarvær."
    }`;
  } else if (h >= 400) {
    forklaring =
      "Den synkende luftpakken presses sammen, varmes opp og blir tørrere ned til 400 m. Under ligger et kaldt lag der temperaturen øker oppover, en bakkeinversjon.";
  } else {
    forklaring = `Nå følger vi en annen luftpakke, som er avkjølt av den kalde bakken og ikke av at den synker. ${
      fuktig ? "Når lufta blir mettet, kan det dannes lav tåke." : "Lufta er tørr, så det dannes ingen tåke."
    }`;
  }

  const andel = h / MAKS;
  const rx = 46 + 38 * andel;
  const ry = 28 + 28 * andel;
  const cy = yFor(h) - 30 * (1 - andel);
  const skyY = yFor(skybase);
  const vekst = klem((h - skybase) / 2000, 0, 1);
  const skyB = 75 + 100 * Math.sqrt(vekst);
  const skyH = Math.max(12, Math.min(skyY - 108, 30 + Math.max(0, skyY - (cy - ry)) + 20 * vekst));
  const bunnY = vinter ? 452 : 500;
  const loddrett = lav ? "#fb923c" : "#38bdf8";

  const kx = 950;
  const ky = 290;
  const intervaller = trykk / 4;
  const punkt = (start: number, u: number) => {
    const radius = lav ? 150 - 110 * u : 40 + 110 * u;
    const vinkel = start + (lav ? 1.2 : -1.2) * u;
    return { x: kx + radius * Math.cos(vinkel), y: ky - radius * Math.sin(vinkel) };
  };
  const pilLengde = 0.3 + 0.4 * styrke;
  const vindBredde = 2 + 3.5 * styrke;
  const figurTittel = `Tverrsnitt og kart over et ${lav ? "lavtrykk" : "høytrykk"}. Luftpakken er ${tall(h, 0)} meter over bakken og holder ${tall(temp)} °C.`;

  const Figur = ({ viewBox, titleId }: { viewBox: string; titleId: string }) => (
        <svg viewBox={viewBox} className="block h-auto w-full max-w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby={titleId}>
          <title id={titleId}>{figurTittel}</title>
          <rect width="1160" height="600" rx="12" fill="#0f172a" />
          <line x1="738" y1="12" x2="738" y2="588" stroke="#475569" />

          <text x="20" y="28" fill="#f8fafc" fontSize="18" fontWeight="600">
            {`Tverrsnitt (forenklet) – lufta ${lav ? "stiger" : "synker"} i midten`}
          </text>
          <text x="388" y="58" fill="#cbd5e1" fontSize="16" textAnchor="middle">
            {lav ? "Divergens i høyden, luft strømmer fra hverandre" : "Konvergens i høyden, luft strømmer sammen"}
          </text>

          <rect x="70" y={BAKKE} width="655" height="18" fill="#365314" />
          <line x1="70" y1="160" x2="70" y2={BAKKE} stroke="#cbd5e1" strokeWidth="2" />
          {[0, 1000, 2000, 3000].map((m) => (
            <g key={m}>
              <line x1="70" y1={yFor(m)} x2="80" y2={yFor(m)} stroke="#cbd5e1" strokeWidth="2" />
              <text x="62" y={yFor(m) + 5} fill="#cbd5e1" fontSize="15" textAnchor="end">
                {m} m
              </text>
            </g>
          ))}
          <polygon points={`84,${yFor(h)} 98,${yFor(h) - 7} 98,${yFor(h) + 7}`} fill="#facc15" />

          {vinter && (
            <g>
              <rect x="72" y={yFor(400)} width="653" height={BAKKE - yFor(400)} fill="#38bdf8" opacity="0.2" />
              <line x1="72" y1={yFor(400)} x2="725" y2={yFor(400)} stroke="#38bdf8" strokeWidth="2" strokeDasharray="7 5" />
              {fuktig &&
                [140, 235, 330, 425, 515].map((x, i) => (
                  <ellipse key={x} cx={x} cy={507 - (i % 2) * 5} rx="56" ry="11" fill="#cbd5e1" opacity="0.45" />
                ))}
              <text x="715" y="464" fill="#f8fafc" fontSize="16" textAnchor="end">
                Bakkeinversjon
              </text>
              <text x="715" y="493" fill="#f8fafc" fontSize="16" textAnchor="end">
                Kaldt lag 0–400 m
              </text>
              {fuktig && (
                <text x="715" y="514" fill="#f8fafc" fontSize="15" textAnchor="end">
                  Lav tåke
                </text>
              )}
            </g>
          )}

          {lav && fuktig && mettetLav && (
            <path d={skyform(SKY_X, skyY, skyB, skyH)} fill="#64748b" stroke="#cbd5e1" strokeWidth="2" opacity={0.92} />
          )}
          {lav && fuktig && skybase <= MAKS && (
            <g>
              <line x1="100" y1={skyY} x2="725" y2={skyY} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="7 6" />
              <text x="720" y={skyY - 28} fill="#f8fafc" fontSize="16" textAnchor="end">
                Skybase
              </text>
              <text x="720" y={skyY - 8} fill="#f8fafc" fontSize="16" textAnchor="end">
                {tall(skybase, 0)} m
              </text>
            </g>
          )}
          {skyrest > 0 && (
            <path d={skyform(SKY_X, 235, 55 + 100 * skyrest, 35 + 90 * skyrest)} fill="#64748b" stroke="#cbd5e1" strokeWidth="2" opacity={skyrest * 0.92} />
          )}

          {lav ? (
            <g>
              <Pil x1={325} y1={90} x2={165} y2={90} farge="#fb923c" />
              <Pil x1={445} y1={90} x2={605} y2={90} farge="#fb923c" />
              <Pil x1={125} y1={bunnY} x2={315} y2={bunnY} farge="#fb923c" />
              <Pil x1={590} y1={bunnY} x2={455} y2={bunnY} farge="#fb923c" />
              <Pil x1={248} y1={465} x2={248} y2={150} farge={loddrett} />
              <Pil x1={522} y1={465} x2={522} y2={150} farge={loddrett} />
            </g>
          ) : (
            <g>
              <Pil x1={165} y1={90} x2={325} y2={90} farge="#38bdf8" />
              <Pil x1={605} y1={90} x2={445} y2={90} farge="#38bdf8" />
              <Pil x1={315} y1={bunnY} x2={125} y2={bunnY} farge="#38bdf8" />
              <Pil x1={455} y1={bunnY} x2={590} y2={bunnY} farge="#38bdf8" />
              <Pil x1={248} y1={150} x2={248} y2={vinter ? 430 : 465} farge={loddrett} />
              <Pil x1={522} y1={150} x2={522} y2={vinter ? 430 : 465} farge={loddrett} />
            </g>
          )}

          <ellipse cx={PAKKE_X} cy={cy} rx={rx} ry={ry} fill={temperaturfarge(temp)} stroke="#020617" strokeWidth="7" />
          <ellipse
            cx={PAKKE_X}
            cy={cy}
            rx={rx}
            ry={ry}
            fill="none"
            stroke="#f8fafc"
            strokeWidth="2.5"
            strokeDasharray={vinter && h < 400 ? "6 4" : undefined}
          />
          <text x={PAKKE_X} y={cy + 6} fill="#0f172a" fontSize="18" fontWeight="700" textAnchor="middle">
            {tall(temp)} °C
          </text>

          <text x="388" y="574" fill="#cbd5e1" fontSize="16" textAnchor="middle">
            {lav
              ? "Konvergens ved bakken, luft strømmer sammen"
              : vinter
                ? "Divergens, luft strømmer ut like over det kalde laget"
                : "Divergens ved bakken, luft strømmer fra hverandre"}
          </text>

          <text x="756" y="28" fill="#f8fafc" fontSize="18" fontWeight="600">
            Vind ved bakken, sett ovenfra
          </text>
          <text x="756" y="54" fill="#cbd5e1" fontSize="16">
            Nordlig halvkule, nord opp
          </text>
          <text x="1128" y="66" fill="#f8fafc" fontSize="16" textAnchor="middle">
            N
          </text>
          <Pil x1={1128} y1={106} x2={1128} y2={74} farge="#f8fafc" bredde={2} />

          {Array.from({ length: intervaller + 1 }, (_, i) => (
            <circle key={i} cx={kx} cy={ky} r={30 + (130 * i) / intervaller} fill="none" stroke="#cbd5e1" strokeWidth="1.3" opacity="0.65" />
          ))}
          {Array.from({ length: 8 }, (_, i) => {
            const start = (i * Math.PI) / 4;
            const u0 = 0.5 - pilLengde / 2;
            const punkter = Array.from({ length: 13 }, (_, j) => punkt(start, u0 + (pilLengde * j) / 12));
            const slutt = punkter[12];
            const for_ = punkter[11];
            const v = Math.atan2(slutt.y - for_.y, slutt.x - for_.x);
            const l = 7 + vindBredde * 1.3;
            const spissX = slutt.x + l * Math.cos(v);
            const spissY = slutt.y + l * Math.sin(v);
            const halv = 3 + vindBredde;
            return (
              <g key={i}>
                <polyline points={punkter.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#34d399" strokeWidth={vindBredde} />
                <polygon
                  points={`${spissX},${spissY} ${slutt.x - halv * Math.sin(v)},${slutt.y + halv * Math.cos(v)} ${slutt.x + halv * Math.sin(v)},${slutt.y - halv * Math.cos(v)}`}
                  fill="#34d399"
                />
              </g>
            );
          })}
          {Array.from({ length: 16 }, (_, i) => {
            const u = (fase + (i < 8 ? 0 : 0.5) + (i % 8) * 0.13) % 1;
            const p = punkt(((i % 8) * Math.PI) / 4, u);
            return <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#f8fafc" />;
          })}
          <text x={kx} y={ky + 10} fill={lav ? "#fb923c" : "#38bdf8"} fontSize="30" fontWeight="700" textAnchor="middle">
            {lav ? "L" : "H"}
          </text>

          <text x={kx} y="494" fill="#f8fafc" fontSize="16" textAnchor="middle">
            {lav ? 1012 - trykk : 1012 + trykk} hPa i midten, 1012 hPa ytterst
          </text>
          <text x={kx} y="522" fill="#cbd5e1" fontSize="16" textAnchor="middle">
            4 hPa mellom isobarene
          </text>
          <text x={kx} y="574" fill="#cbd5e1" fontSize="16" textAnchor="middle">
            {lav ? "Inn mot lavtrykket, mot urviseren" : "Ut fra høytrykket, med urviseren"}
          </text>
        </svg>
  );

  return (
    <section
      id="modell-a"
      className="modell-mork-lerret my-8 w-full min-w-0 max-w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
      style={{ fontFamily: '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif' }}
      aria-labelledby={`${id}-overskrift`}
    >
      <h2 id={`${id}-overskrift`} className="text-2xl font-medium" style={{ fontFamily: "Fraunces, ui-serif, Georgia, serif" }}>
        Figur 2.3 – Lavtrykk, høytrykk og luftpakker
      </h2>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {(["lav", "hoy"] as const).map((m) => (
          <Valg
            key={m}
            valgt={modus === m}
            onClick={() => {
              setModus(m);
              nullstill();
            }}
          >
            {m === "lav" ? "Lavtrykk" : "Høytrykk"}
          </Valg>
        ))}
        {!lav && (
          <>
            <span className="mx-1 h-6 border-l border-slate-600" aria-hidden="true" />
            {(["sommer", "vinter"] as const).map((s) => (
              <Valg
                key={s}
                valgt={sesong === s}
                onClick={() => {
                  setSesong(s);
                  nullstill();
                }}
              >
                {s === "sommer" ? "Sommer" : "Vinter (bakkeinversjon)"}
              </Valg>
            ))}
          </>
        )}
        <span className="mx-1 h-6 border-l border-slate-600" aria-hidden="true" />
        {[true, false].map((f) => (
          <Valg
            key={String(f)}
            valgt={fuktig === f}
            onClick={() => {
              setFuktig(f);
              setDuggLav(f ? 7 : -20);
              setAvstandTopp(f ? 0 : 12);
            }}
          >
            {f ? "Fuktig luft" : "Tørr luft"}
          </Valg>
        ))}
        <span className="mx-1 h-6 border-l border-slate-600" aria-hidden="true" />
        <Valg
          onClick={() => {
            if (!spiller && strekning >= MAKS) setStrekning(0);
            setSpiller(!spiller);
          }}
        >
          {spiller ? "Pause" : "Spill av"}
        </Valg>
        <Valg onClick={nullstill}>Start på nytt</Valg>
        <Valg onClick={() => setVindpause((v) => !v)}>{vindpause ? "Start vind i kartet" : "Pause vind i kartet"}</Valg>
      </div>

      <div className="mt-3 grid gap-x-6 gap-y-2 rounded-xl border border-slate-700 bg-slate-950 p-3 sm:grid-cols-2 lg:grid-cols-4">
        <Glidebryter
          navn="Høyde"
          visning={`${tall(h, 0)} m`}
          min={0}
          maks={MAKS}
          steg={50}
          verdi={Math.round(h / 50) * 50}
          endre={(v) => {
            setSpiller(false);
            setStrekning(lav ? v : MAKS - v);
          }}
        />
        {vinter ? (
          <Glidebryter
            navn="Temperatur ved bakken om vinteren"
            visning={`${tall(vintertemp, 0)} °C`}
            min={-15}
            maks={5}
            steg={1}
            verdi={vintertemp}
            endre={setVintertemp}
          />
        ) : (
          <Glidebryter
            navn="Starttemperatur ved bakken"
            visning={`${tall(starttemp, 0)} °C`}
            min={5}
            maks={25}
            steg={1}
            verdi={starttemp}
            endre={(v) => {
              setStarttemp(v);
              setDuggLav((d) => Math.min(d, v));
            }}
          />
        )}
        {lav ? (
          <Glidebryter
            navn="Duggpunkt ved bakken"
            visning={`${tall(dugg0, 0)} °C`}
            min={duggMin}
            maks={duggMaks}
            steg={1}
            verdi={dugg0}
            endre={setDuggLav}
          />
        ) : (
          <Glidebryter
            navn="Duggpunkt ved 3000 m"
            visning={`${tall(duggTopp, 0)} °C`}
            min={toppTemp - 30}
            maks={toppTemp}
            steg={1}
            verdi={duggTopp}
            endre={(v) => setAvstandTopp(toppTemp - v)}
          />
        )}
        <Glidebryter navn="Trykkforskjell (liten til stor)" visning={`${trykk} hPa`} min={4} maks={24} steg={4} verdi={trykk} endre={setTrykk} />
      </div>

      <div className="mt-3 hidden min-w-0 md:block">
        <Figur viewBox="0 0 1160 600" titleId={`${id}-figur`} />
      </div>
      <div className="mt-3 grid min-w-0 gap-3 md:hidden">
        <Figur viewBox="0 0 738 600" titleId={`${id}-figur-snitt`} />
        <Figur viewBox="738 0 422 600" titleId={`${id}-figur-kart`} />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {[
          ["Høyde", `${tall(h, 0)} m`],
          ["Temperatur", `${tall(temp)} °C`],
          ["Duggpunkt", `${tall(dugg)} °C`],
          ["Relativ fuktighet", `${tall(rf, 0)} prosent`],
          ["Tilstand", tilstand],
        ].map(([navn, verdi]) => (
          <div key={navn} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2">
            <dt className="text-sm">{navn}</dt>
            <dd className="text-lg font-semibold tabular-nums">{verdi}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1 rounded-xl border border-slate-700 bg-slate-950 p-3 text-base leading-relaxed">
          <p>{forklaring}</p>
          {vinter && (
            <div className="mt-4">
              <p className="text-sm">På lange, klare vinternetter mister bakken varme. Da ligger kald luft under varmere luft, og dette kalles en bakkeinversjon.</p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[[0, vintertemp], [400, vintertemp + 8], [1000, vintertemp + 2]].map(([hoyde, temperatur]) => (
                  <div key={hoyde} className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-100">
                    <p className="text-sm">{hoyde} m</p>
                    <p className="text-lg font-semibold">{tall(temperatur, 0)} °C</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {vinter && (
          <svg viewBox="390 146 186 236" className="mx-auto h-auto w-full max-w-[186px] self-center" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Temperaturprofil om vinteren">
              <rect x="394" y="150" width="178" height="228" rx="8" fill="#020617" stroke="#475569" />
              <text x="483" y="174" fill="#f8fafc" fontSize="15" textAnchor="middle">
                Temperaturprofil
              </text>
              <polyline points="424,330 499,278 443,200" fill="none" stroke="#fb923c" strokeWidth="3" />
              {[
                [424, 330],
                [499, 278],
                [443, 200],
              ].map(([x, y]) => (
                <circle key={y} cx={x} cy={y} r="4" fill="#f8fafc" />
              ))}
              <text x="461" y="198" fill="#cbd5e1" fontSize="15">
                1000 m
              </text>
              <text x="474" y="218" fill="#f8fafc" fontSize="15">
                {tall(vintertemp + 2, 0)} °C
              </text>
              <text x="510" y="282" fill="#f8fafc" fontSize="15">
                {tall(vintertemp + 8, 0)} °C
              </text>
              <text x="510" y="301" fill="#cbd5e1" fontSize="15">
                400 m
              </text>
              <text x="429" y="348" fill="#f8fafc" fontSize="15" textAnchor="middle">
                {tall(vintertemp, 0)} °C
              </text>
              <text x="429" y="366" fill="#cbd5e1" fontSize="15" textAnchor="middle">
                0 m
              </text>
          </svg>
        )}
      </div>

      <details className="mt-3 rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm leading-relaxed">
        <summary className="cursor-pointer text-base font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400">
          Dybdeforklaring
        </summary>
        <p className="mt-2">En luftpakke er en avgrenset mengde luft som vi følger.</p>
        <p className="mt-2">Adiabatisk betyr at temperaturen endres uten at luftpakken utveksler varme med omgivelsene.</p>
        <p className="mt-2">Duggpunktet er temperaturen lufta må avkjøles til for å bli mettet med vanndamp.</p>
        <p className="mt-2">
          Relativ fuktighet forteller hvor mye vanndamp lufta inneholder sammenlignet med hvor mye den kan inneholde ved samme temperatur.
        </p>
        <p className="mt-2">Isobarer er linjer gjennom steder med samme lufttrykk.</p>
        <p className="mt-2">
          Trykkgradienten er hvor mye trykket endrer seg over en avstand. Tette isobarer betyr stor trykkgradient og sterkere vind.
        </p>
        <p className="mt-2">Corioliseffekten skyldes at jorda roterer, og avbøyer bevegelsen til høyre på den nordlige halvkulen.</p>
        <p className="mt-2">
          Modellen er forenklet. I høytrykk om sommeren er starttemperaturen den temperaturen luftpakken får når den når bakken. På lange, klare
          vinternetter mister bakken varme ved utstråling og kjøler ned lufta over seg.
        </p>
      </details>
    </section>
  );
}

export default AirParcelPressureModel;
