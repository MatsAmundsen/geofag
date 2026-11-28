import { useState } from "react";
import { OrkanBane, RotasjonOgBreddegrad, StormfloOversikt } from "./hurricane-deler";
import { useOrkanKlokke } from "./hurricane-klokke";
import { C, font } from "../diagrams/svg-kit";
import { ModelFrame, ModelMarkers, ModelNote, ModelPanel, ModelTab } from "./model-chrome";

const RAD = Math.PI / 180;
const pt = (cx: number, cy: number, r: number, a: number) =>
  [cx + r * Math.cos(a * RAD), cy + r * Math.sin(a * RAD)] as const;

/** Bue med pil. dir = -1 gir mot venstre rundt (som jorda sett fra Nordpolen), +1 motsatt. */
function bue(cx: number, cy: number, r: number, fra: number, spenn: number, dir: number) {
  const [x1, y1] = pt(cx, cy, r, fra);
  const [x2, y2] = pt(cx, cy, r, fra + dir * spenn);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** Spiralarm i skybåndet: fra øyeveggen og ut, krummer mot spinnretningen. */
function arm(cx: number, cy: number, start: number, dir: number, r0: number, r1: number) {
  const d: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    const r = r0 + (r1 - r0) * u;
    const a = start - dir * 150 * u;
    const [x, y] = pt(cx, cy, r, a);
    d.push(`${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return d.join(" ");
}

const LAND: [number, number, number][] = [
  [20, 34, 18],
  [110, 46, 14],
  [200, 30, 20],
  [290, 50, 12],
];

export function HurricaneSvg({ hemisphere, t }: { hemisphere: "north" | "south"; t: number }) {
  const nord = hemisphere === "north";
  const dir = nord ? -1 : 1; // -1 = vinkelen minker i SVG
  const pol = nord ? "Nordpolen" : "Sydpolen";
  const id = `ork-${hemisphere}`;
  const jord = (dir * t * 18) % 360;
  const virvel = (dir * t * 50) % 360;
  // jordkula
  const gx = 180,
    gy = 92,
    gr = 70;
  const [ox, oy] = pt(gx, gy, 50, 60 + jord);
  // forstørret orkan
  const hx = 180,
    hy = 312,
    hr = 100;
  const N = 12;
  const partikler = Array.from({ length: N }, (_, i) => {
    const a0 = (i * 360) / N + (i % 2) * 12;
    const fase = (t * 0.22 + ((i * 0.37) % 1)) % 1;
    const sted = (p: number) => {
      const r = hr - 4 - (hr - 26) * p;
      const a = a0 + dir * 200 * Math.pow(p, 1.5);
      return pt(hx, hy, r, a);
    };
    const hale = Array.from({ length: 7 }, (_, k) => sted(Math.max(0, fase - k * 0.025)));
    return { hode: hale[0], hale, op: Math.sin(Math.PI * fase) };
  });
  return (
    <svg
      viewBox="0 0 360 440"
      className="mx-auto my-2 h-auto w-full max-w-[340px] select-none"
      role="img"
      aria-label={`Jorda sett ovenfra ${pol} roterer, og en orkan på denne halvkula er forstørret under. Innstrømmende luft avbøyes mot ${nord ? "høyre" : "venstre"} og spiraler inn mot øyet, så orkanen spinner samme vei som jorda sett fra ${pol}.`}
      style={{ fontFamily: font }}
    >
      <defs>
        <marker id={`${id}-pil`} markerWidth="7" markerHeight="7" refX="4" refY="3.5" orient="auto">
          <polygon points="0 0, 7 3.5, 0 7" fill={C.teal} />
        </marker>
        <marker id={`${id}-luft`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill={C.warm} />
        </marker>
        <radialGradient id={`${id}-hav`} cx="40%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#1f4a5c" />
          <stop offset="100%" stopColor="#0c2230" />
        </radialGradient>
        <radialGradient id={`${id}-sky`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={C.white} stopOpacity="0.55" />
          <stop offset="60%" stopColor={C.white} stopOpacity="0.18" />
          <stop offset="100%" stopColor={C.white} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-klode`}>
          <circle cx={gx} cy={gy} r={gr} />
        </clipPath>
        <clipPath id={`${id}-zoom`}>
          <circle cx={hx} cy={hy} r={hr} />
        </clipPath>
      </defs>

      {/* jordkula sett fra polen */}
      <circle cx={gx} cy={gy} r={gr} fill={`url(#${id}-hav)`} stroke={C.dim} strokeWidth="1.5" />
      <g clipPath={`url(#${id}-klode)`}>
        <g transform={`rotate(${jord.toFixed(2)} ${gx} ${gy})`}>
          {[0, 30, 60, 90, 120, 150].map((m) => {
            const [x1, y1] = pt(gx, gy, gr, m);
            const [x2, y2] = pt(gx, gy, gr, m + 180);
            return (
              <line
                key={m}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={C.muted}
                strokeOpacity="0.35"
                strokeWidth="0.8"
              />
            );
          })}
          {LAND.map(([a, r, s], i) => {
            const [x, y] = pt(gx, gy, r, a);
            return (
              <ellipse
                key={i}
                cx={x}
                cy={y}
                rx={s}
                ry={s * 0.6}
                transform={`rotate(${a} ${x} ${y})`}
                fill={C.sand}
                fillOpacity="0.45"
              />
            );
          })}
        </g>
        {[23, 46].map((r) => (
          <circle
            key={r}
            cx={gx}
            cy={gy}
            r={r}
            fill="none"
            stroke={C.muted}
            strokeOpacity="0.4"
            strokeDasharray="3 3"
          />
        ))}
      </g>
      <circle cx={gx} cy={gy} r="3.5" fill={C.white} />
      <text
        x={gx}
        y={gy - 8}
        fill={C.fg}
        fontSize="12"
        fontWeight="700"
        textAnchor="middle"
        paintOrder="stroke"
        stroke="#0c2230"
        strokeWidth="3"
      >
        {pol}
      </text>
      <path
        d={bue(gx, gy, gr + 10, nord ? 250 : 290, 95, dir)}
        fill="none"
        stroke={C.teal}
        strokeWidth="3"
        strokeLinecap="round"
        markerEnd={`url(#${id}-pil)`}
      />
      <text
        x={nord ? 24 : 336}
        y="44"
        fill={C.teal}
        fontSize="12"
        fontWeight="700"
        textAnchor={nord ? "start" : "end"}
      >
        Jorda
      </text>
      <text
        x={nord ? 24 : 336}
        y="58"
        fill={C.teal}
        fontSize="12"
        fontWeight="700"
        textAnchor={nord ? "start" : "end"}
      >
        roterer
      </text>

      {/* orkanen på kloden, med forstørrelseslinjer */}
      <line
        x1={ox}
        y1={oy}
        x2={hx - hr * 0.72}
        y2={hy - hr * 0.7}
        stroke={C.muted}
        strokeOpacity="0.45"
        strokeDasharray="2 3"
      />
      <line
        x1={ox}
        y1={oy}
        x2={hx + hr * 0.72}
        y2={hy - hr * 0.7}
        stroke={C.muted}
        strokeOpacity="0.45"
        strokeDasharray="2 3"
      />
      <circle cx={ox} cy={oy} r="7" fill={`url(#${id}-sky)`} stroke={C.low} strokeWidth="1.5" />
      <circle cx={ox} cy={oy} r="1.8" fill={C.low} />

      {/* forstørret orkan */}
      <circle cx={hx} cy={hy} r={hr} fill="#0b1a24" stroke={C.dim} strokeWidth="1.5" />
      <g clipPath={`url(#${id}-zoom)`}>
        {[34, 62, 90].map((r) => (
          <circle
            key={r}
            cx={hx}
            cy={hy}
            r={r}
            fill="none"
            stroke={C.muted}
            strokeOpacity="0.35"
            strokeDasharray="3 4"
          />
        ))}
        <circle cx={hx} cy={hy} r={hr * 0.8} fill={`url(#${id}-sky)`} />
        <g transform={`rotate(${virvel.toFixed(2)} ${hx} ${hy})`}>
          {[0, 90, 180, 270].map((s, i) => (
            <path
              key={s}
              d={arm(hx, hy, s, dir, 18, hr - 6)}
              fill="none"
              stroke={C.white}
              strokeOpacity={i % 2 ? 0.28 : 0.42}
              strokeWidth={i % 2 ? 7 : 10}
              strokeLinecap="round"
            />
          ))}
        </g>
        {partikler.map((q, i) => (
          <g key={i} opacity={q.op.toFixed(2)}>
            <polyline
              points={q.hale.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")}
              fill="none"
              stroke={C.warm}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx={q.hode[0]} cy={q.hode[1]} r="2.6" fill={C.warm} />
          </g>
        ))}
      </g>
      <path
        d={bue(hx, hy, hr + 8, nord ? 225 : 315, 90, dir)}
        fill="none"
        stroke={C.teal}
        strokeWidth="3"
        strokeLinecap="round"
        markerEnd={`url(#${id}-pil)`}
      />
      <path
        d={bue(hx, hy, hr + 8, nord ? 45 : 135, 90, dir)}
        fill="none"
        stroke={C.teal}
        strokeWidth="3"
        strokeLinecap="round"
        markerEnd={`url(#${id}-pil)`}
      />

      <circle cx={hx} cy={hy} r="15" fill="#020617" stroke={C.low} strokeWidth="2.5" />
      <text x={hx} y={hy + 5} fill={C.fg} fontSize="14" fontWeight="700" textAnchor="middle">
        L
      </text>
      <text x={hx} y="434" fill={C.teal} fontSize="12" fontWeight="700" textAnchor="middle">
        Orkanen spinner samme vei som jorda
      </text>
      <g transform="translate(8 206)">
        <circle cx="5" cy="-4" r="3" fill={C.warm} />
        <text x="13" y="0" fill={C.warm} fontSize="12" fontWeight="600">
          Innstrømmende luft
        </text>
      </g>
    </svg>
  );
}

function SpillKnapp({ paa, sett }: { paa: boolean; sett: () => void }) {
  return (
    <button
      type="button"
      onClick={sett}
      aria-label="Pause animasjonen: orkanens rotasjon"
      aria-pressed={!paa}
      className="rounded-lg border border-border bg-card px-3 py-1.5 text-sm font-semibold text-muted-foreground hover:bg-muted"
    >
      <span aria-hidden="true">{paa ? "❚❚ " : "▶ "}</span>
      {paa ? "Pause" : "Spill av"}
    </button>
  );
}

export function HurricaneBody() {
  const { ref, t, spiller, toggle, redusert } = useOrkanKlokke<HTMLDivElement>();
  return (
    <div ref={ref}>
      {!redusert && (
        <div className="mb-3 flex justify-end">
          <SpillKnapp paa={spiller} sett={toggle} />
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ModelPanel className="flex flex-col items-center">
          <div className="mb-3 flex w-full flex-wrap items-start justify-between gap-x-2 gap-y-1">
            <span className="text-sm font-medium text-[#e08a8a]">Nordlig halvkule</span>
            <span className="min-w-0 max-w-full rounded-md bg-[#e08a8a]/15 px-2 py-0.5 text-xs text-[#e08a8a] [overflow-wrap:anywhere]">
              Syklonal – samme vei som jorda sett fra Nordpolen
            </span>
          </div>
          <HurricaneSvg hemisphere="north" t={t} />
          <div className="mt-4 w-full space-y-1 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Hvorfor den spinner slik</p>
            <p>1. Luft suges inn mot det dype lavtrykket (L).</p>
            <p>
              2. Coriolis bøyer innstrømningen mot{" "}
              <strong className="text-foreground">høyre</strong>.
            </p>
            <p>
              3. Hele virvelen settes i{" "}
              <strong className="text-foreground">syklonal rotasjon</strong>, samme vei som jorda
              roterer sett ovenfra Nordpolen.
            </p>
          </div>
        </ModelPanel>

        <ModelPanel className="flex flex-col items-center">
          <div className="mb-3 flex w-full flex-wrap items-start justify-between gap-x-2 gap-y-1">
            <span className="text-sm font-medium text-[#e08a8a]">Sørlig halvkule</span>
            <span className="min-w-0 max-w-full rounded-md bg-[#e08a8a]/15 px-2 py-0.5 text-xs text-[#e08a8a] [overflow-wrap:anywhere]">
              Syklonal – samme vei som jorda sett fra Sydpolen
            </span>
          </div>
          <HurricaneSvg hemisphere="south" t={t} />
          <div className="mt-4 w-full space-y-1 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Hvorfor den spinner slik</p>
            <p>1. Luft suges inn mot det dype lavtrykket (L).</p>
            <p>
              2. Coriolis bøyer innstrømningen mot{" "}
              <strong className="text-foreground">venstre</strong>.
            </p>
            <p>
              3. Hele virvelen settes i{" "}
              <strong className="text-foreground">syklonal rotasjon</strong>, samme vei som jorda
              roterer sett ovenfra Sydpolen. Sett fra samme side som i nord går den derfor motsatt
              vei.
            </p>
          </div>
        </ModelPanel>
      </div>
    </div>
  );
}

const SAFFIR_DATA = [
  {
    cat: 1,
    name: "Kategori 1",
    windKm: "119–153 km/t",
    windMs: "33–42 m/s",
    damage:
      "Svært farlig vind gir noen skader: tak, kledning og takrenner på godt bygde trehus kan skades. Store greiner knekker, og trær med grunne røtter kan velte. Strømbrudd kan vare fra noen få til flere dager.",
    color: "text-sky-400 border-sky-500/30 bg-sky-950/20",
  },
  {
    cat: 2,
    name: "Kategori 2",
    windKm: "154–177 km/t",
    windMs: "43–49 m/s",
    damage:
      "Ekstremt farlig vind gir omfattende skader: godt bygde trehus kan få store skader på tak og kledning. Mange trær knekker eller rykkes opp og sperrer veier. Nesten fullstendig strømbrudd kan vare fra flere dager til uker.",
    color: "text-amber-400 border-amber-500/30 bg-amber-950/20",
  },
  {
    cat: 3,
    name: "Kategori 3 (stor orkan)",
    windKm: "178–208 km/t",
    windMs: "50–58 m/s",
    damage:
      "Ødeleggende skader: godt bygde trehus kan miste deler av taket. Mange trær knekker eller rykkes opp og sperrer veier. Strøm og vann kan mangle i flere dager til uker etter at stormen har passert.",
    color: "text-orange-400 border-orange-500/30 bg-orange-950/20",
  },
  {
    cat: 4,
    name: "Kategori 4 (stor orkan)",
    windKm: "209–251 km/t",
    windMs: "59–69 m/s",
    damage:
      "Katastrofale skader: godt bygde trehus kan miste det meste av taket og noen yttervegger. De fleste trær knekker eller rykkes opp, og strømstolper faller. Strømbrudd kan vare i uker, kanskje måneder, og det meste av området kan bli ubeboelig i uker eller måneder.",
    color: "text-rose-400 border-rose-500/30 bg-rose-950/20",
  },
  {
    cat: 5,
    name: "Kategori 5 (stor orkan)",
    windKm: "≥ 252 km/t",
    windMs: "≥ 70 m/s",
    damage:
      "Katastrofale skader: en stor andel av trehusene blir ødelagt, med tak og vegger som faller sammen. Boligområder kan bli isolert. Strømbrudd kan vare i uker, kanskje måneder, og det meste av området kan bli ubeboelig i uker eller måneder.",
    color: "text-red-500 border-red-500/40 bg-red-950/30",
  },
];

const FUJITA_DATA = [
  {
    ef: "EF0",
    name: "Svak tornado",
    windKm: "105–137 km/t",
    color: "text-sky-400 border-sky-500/30",
  },
  {
    ef: "EF1",
    name: "Moderat tornado",
    windKm: "138–177 km/t",
    color: "text-teal-400 border-teal-500/30",
  },
  {
    ef: "EF2",
    name: "Betydelig tornado",
    windKm: "178–217 km/t",
    color: "text-amber-400 border-amber-500/30",
  },
  {
    ef: "EF3",
    name: "Alvorlig tornado",
    windKm: "218–266 km/t",
    color: "text-orange-400 border-orange-500/30",
  },
  {
    ef: "EF4",
    name: "Ødeleggende tornado",
    windKm: "267–322 km/t",
    color: "text-rose-500 border-rose-500/40",
  },
  {
    ef: "EF5",
    name: "Utrolig voldsom",
    windKm: "> 322 km/t",
    color: "text-red-500 border-red-500/50",
  },
];

export function HurricaneSpinModel({ embedded = false }: { embedded?: boolean }) {
  const [activeTab, setActiveTab] = useState<"rotation" | "bane" | "saffir" | "fujita" | "surge">(
    "rotation",
  );
  const [selectedCat, setSelectedCat] = useState<number>(3);
  const [selectedEf, setSelectedEf] = useState<string>("EF2");

  const catData = SAFFIR_DATA.find((d) => d.cat === selectedCat)!;
  const efData = FUJITA_DATA.find((d) => d.ef === selectedEf)!;

  const body = (
    <>
      <ModelMarkers />

      {/* Fanelinje hvis ikke embedded */}
      {!embedded && (
        <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-4">
          <ModelTab active={activeTab === "rotation"} onClick={() => setActiveTab("rotation")}>
            1. Coriolis og rotasjon
          </ModelTab>
          <ModelTab active={activeTab === "bane"} onClick={() => setActiveTab("bane")}>
            2. Banen
          </ModelTab>
          <ModelTab active={activeTab === "saffir"} onClick={() => setActiveTab("saffir")}>
            3. Saffir-Simpson (orkaner)
          </ModelTab>
          <ModelTab active={activeTab === "fujita"} onClick={() => setActiveTab("fujita")}>
            4. EF-skalaen (tornadoer)
          </ModelTab>
          <ModelTab active={activeTab === "surge"} onClick={() => setActiveTab("surge")}>
            5. Stormflo
          </ModelTab>
        </div>
      )}

      {/* FANE 1: CORIOLIS OG ROTASJON */}
      {(embedded || activeTab === "rotation") && (
        <>
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Innstrømmende luft avbøyes av Corioliseffekten (Coriolisparameteren
              f&nbsp;=&nbsp;2Ω&nbsp;sin&nbsp;φ). Derfor roterer orkanen alltid samme vei som jorda,
              sett ovenfra fra nærmeste pol. Det kalles syklonal rotasjon. Sett ovenfra roterer
              orkaner i nord og sør derfor motsatt vei av hverandre.
            </p>
            <span className="shrink-0 rounded-md border border-[#e08a8a]/35 bg-[#e08a8a]/10 px-3 py-1 text-xs text-[#e08a8a]">
              Sentripetal akselerasjon og trykkfall mot L
            </span>
          </div>
          {!embedded && (
            <div className="mb-5">
              <RotasjonOgBreddegrad />
            </div>
          )}
          <HurricaneBody />
          <div className="mt-5">
            <ModelNote title="Hvorfor orkaner aldri dannes på ekvator" tone="low">
              <p>
                Ved ekvator er breddegraden φ&nbsp;=&nbsp;0°. Siden sin(0°)&nbsp;=&nbsp;0, blir
                Coriolisparameteren null (f&nbsp;=&nbsp;0), og dermed også Corioliskraften. Selv om
                havet er varmt nok, blir ikke innstrømmende luft avbøyd og satt i rotasjon. Lufta
                strømmer rett inn i lavtrykket og fyller det opp. Tropiske sykloner dannes nesten
                aldri nærmere ekvator enn om lag 500 km (NOAA AOML, {embedded ? "u.å." : "u.å.-b"}).
              </p>
            </ModelNote>
          </div>
        </>
      )}

      {!embedded && activeTab === "bane" && <OrkanBane />}

      {/* FANE 2: SAFFIR-SIMPSON SKALAEN */}
      {!embedded && activeTab === "saffir" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-2">
              Velg orkankategori:
            </span>
            {SAFFIR_DATA.map((d) => (
              <button
                key={d.cat}
                type="button"
                onClick={() => setSelectedCat(d.cat)}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${
                  selectedCat === d.cat
                    ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary"
                    : "bg-card hover:bg-muted text-muted-foreground border border-border"
                }`}
              >
                Kat. {d.cat}
              </button>
            ))}
          </div>

          <div className={`rounded-xl border p-6 ${catData.color}`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/40 pb-4">
              <div>
                <h3 className="font-display text-2xl font-bold">{catData.name}</h3>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Saffir-Simpson Hurricane Wind Scale
                </p>
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs">Vindhastighet:</span>
                  <span className="font-mono font-bold text-foreground text-base">
                    {catData.windKm}
                  </span>{" "}
                  ({catData.windMs})
                </div>
              </div>
            </div>

            <div className="mt-4">
              <h4 className="text-sm font-semibold text-foreground">Forventet skadebilde:</h4>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {catData.damage} (NHC, u.å.-b)
              </p>
            </div>
          </div>

          <ModelNote title="Merk: skalaen gjelder bare vind">
            <p>
              Kategorien bestemmes bare av vinden. Sentraltrykk og stormflo er tall fra en eldre
              utgave av skalaen og er ikke med i dag. En virkelig stormflo kan bli mye høyere eller
              lavere (NHC, 2021).
            </p>
          </ModelNote>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-muted-foreground">
            <div className="rounded-lg border border-border bg-card p-4">
              <strong className="text-foreground block mb-1">Skadene vokser raskt:</strong>
              Skadene øker mye raskere enn vindfarten. Som regel blir skadene om lag fire ganger
              større for hvert trinn opp på skalaen (NHC, 2021).
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <strong className="text-foreground block mb-1">Stormflo er dødsårsak nr. 1:</strong>I
              USA i perioden 1963–2012 var om lag 90 % av dødsfallene fra atlantiske tropiske
              sykloner knyttet til vann, og de fleste druknet. Stormflo alene sto for om lag
              halvparten (Rappaport, 2014). Kategorien alene avgjør ikke hvor høy stormfloen blir.
              Hvor stor orkanen er, hvor grunt havet er nær kysten, og hvor fort og i hvilken vinkel
              den treffer land, betyr også mye. Den store orkanen Ike (kategori 2) ga om lag 6 m
              stormflo i Texas i 2008, mens den lille orkanen Charley (kategori 4) ga om lag 2 m i
              Florida i 2004 (NHC, 2021).
            </div>
          </div>
        </div>
      )}

      {/* FANE 3: ENHANCED FUJITA (TORNADOER) */}
      {!embedded && activeTab === "fujita" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-2">
              Velg tornado-intensitet:
            </span>
            {FUJITA_DATA.map((d) => (
              <button
                key={d.ef}
                type="button"
                onClick={() => setSelectedEf(d.ef)}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition-all ${
                  selectedEf === d.ef
                    ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary"
                    : "bg-card hover:bg-muted text-muted-foreground border border-border"
                }`}
              >
                {d.ef}
              </button>
            ))}
          </div>

          <div className={`rounded-xl border bg-card p-6 ${efData.color}`}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border/40 pb-4">
              <div>
                <h3 className="font-display text-2xl font-bold">
                  {efData.ef}: {efData.name}
                </h3>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Enhanced Fujita Damage Scale
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">3-sekunders vindkast:</span>
                <span className="font-mono font-bold text-xl text-foreground">{efData.windKm}</span>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Tallene er omregnet fra mph og er anslag ut fra skadene, ikke målinger (NWS, u.å.-a).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-muted-foreground">
            <div className="rounded-lg border border-border bg-card p-4">
              <strong className="text-foreground block mb-1">
                Hvorfor måles EF etter skadene?
              </strong>
              Vindtallene i EF-skalaen er anslag, ikke målinger. Etter en tornado sammenligner NWS
              skadene med 28 skadeindikatorer, for eksempel ulike bygningstyper og trær, og åtte
              skadegrader. Ut fra dette anslås vindkastene over tre sekunder (NWS, u.å.-a).
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <strong className="text-foreground block mb-1">
                Hvorfor spinner tornadoen så fort?
              </strong>
              Når roterende luft strekkes og blir smalere, roterer den fortere, slik en kunstløper
              snurrer fortere når armene trekkes inn. En tornado er mye smalere enn mesosyklonen den
              kommer fra.
            </div>
          </div>
        </div>
      )}

      {/* FANE 5: STORMFLO */}
      {!embedded && activeTab === "surge" && <StormfloOversikt />}
    </>
  );

  if (embedded) return body;

  return (
    <ModelFrame
      kicker="Interaktiv geofagmodell"
      title="Værkatastrofer: rotasjon, bane, skalaer og stormflo"
      lead="Se hvordan breddegraden styrer rotasjonen, hvordan en typisk orkan beveger seg, hva skalaene måler, og hva som løfter vannstanden ved stormflo."
    >
      {body}
    </ModelFrame>
  );
}
