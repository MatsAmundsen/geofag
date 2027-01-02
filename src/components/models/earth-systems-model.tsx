import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ScrollFrame } from "@/components/scroll-frame";
import {
  CO2_START,
  FOSSIL_CO2_PER_AAR,
  HORISONT,
  TIDSSTEG,
  TROPOPAUSE,
  VULKAN_CO2_PER_AAR,
  co2Oppvarming,
  karbonForlop,
  likevekt,
  vulkanUtbrudd,
  type Breddegrad,
  type KarbonInnstilling,
  type KarbonPunkt,
} from "@/lib/jordsystem-modell";
import { ModelFrame, ModelPanel, ModelTab, ModelNote } from "./model-chrome";

type SystemTab = "karbon" | "vulkan" | "sfaerer";
type Sfaere = "geo" | "hydro" | "atmo" | "bio" | "kryo";

const tall = (v: number, d = 0) =>
  v
    .toLocaleString("nb-NO", { minimumFractionDigits: d, maximumFractionDigits: d })
    .replace("-", "−");
const fortegn = (v: number, d = 1) =>
  (Number(v.toFixed(d)) > 0 ? "+" : "") + tall(Math.abs(v) < 0.5 * 10 ** -d ? 0 : v, d);
const aarTekst = (aar: number) =>
  aar >= 1_000_000
    ? `${tall(aar / 1_000_000, aar % 1_000_000 ? 1 : 0)} mill. år`
    : `${tall(aar)} år`;

const FORVALG: { navn: string; innst: KarbonInnstilling }[] = [
  { navn: "Plutselig CO₂-utslipp", innst: { vulkan: 1, berg: 1, puls: true } },
  { navn: "Mer vulkanisme", innst: { vulkan: 1.2, berg: 1, puls: false } },
  { navn: "Ny fjellkjede", innst: { vulkan: 1, berg: 1.2, puls: false } },
];

const SFAERER: Record<
  Sfaere,
  {
    knapp: string;
    navn: string;
    rolle: string;
    inn: string;
    ut: string;
    tid: string;
    eksempel: string;
  }
> = {
  geo: {
    knapp: "Geosfære",
    navn: "Geosfæren",
    rolle:
      "Skorpe, mantel og kjerne. Det største karbonlageret er kalkstein og organisk karbon i sedimentære bergarter.",
    inn: "Regn med karbonsyre bryter ned mineraler. Rester av planter og dyr begraves og kan bli til kull og olje.",
    ut: "Vulkaner slipper ut CO₂, SO₂ og vanndamp. Berg som forvitrer, gir kalsium og andre ioner til elver og hav.",
    tid: "Fra sekunder (jordskjelv) til hundrevis av millioner år (platebevegelser).",
    eksempel:
      "Den kaledonske fjellkjeden løftet og foldet bergartene. I dag graver elver og is i det berget.",
  },
  hydro: {
    knapp: "Hydrosfære",
    navn: "Hydrosfæren",
    rolle: "Elver, innsjøer, grunnvann og hav. I geofag 1 følger vi særlig ferskvannet på land.",
    inn: "Nedbør fra atmosfæren, smeltevann fra kryosfæren og ioner fra berg som har forvitret.",
    ut: "Vanndamp til atmosfæren, vann til planter og sediment som legges igjen i innsjøer og hav.",
    tid: "Fra timer og dager (flom i elver) til tusenvis av år (dypt grunnvann).",
    eksempel:
      "Under marin grense vasker ferskt grunnvann salt ut av marin leire over tusenvis av år. Da kan leira bli kvikk. Graver en bekk i foten av skråningen, kan det utløse et kvikkleireskred.",
  },
  atmo: {
    knapp: "Atmosfære",
    navn: "Atmosfæren",
    rolle:
      "Gasskappen rundt jorda. Den holder på varme gjennom drivhuseffekten og frakter fuktighet og varme.",
    inn: "Vanndamp fra hav og planter, gass fra vulkaner og oksygen og CO₂ fra levende organismer.",
    ut: "Nedbør til hav, land og is, og regn med karbonsyre som løser berg.",
    tid: "Fra timer og dager (vær) til århundrer og lenger (CO₂ som hoper seg opp).",
    eksempel:
      "Fuktig luft fra havet gir mye nedbør på Vestlandet. Nedbøren gir elver som graver smale gjel i bunnen av de gamle U-dalene.",
  },
  kryo: {
    knapp: "Kryosfære",
    navn: "Kryosfæren",
    rolle:
      "Isbreer, innlandsis, permafrost, tele og snø. Isbreen graver og avsetter. Hvordan is og snø påvirker klimaet, lærer du i geofag 2.",
    inn: "Snø fra atmosfæren som samler seg øverst på breen.",
    ut: "Smeltevann til elver og grunnvann, og morene og breslam til geosfæren.",
    tid: "Fra én vinter (snødekke) til titusener av år (istider).",
    eksempel:
      "Innlandsisen grov ut daler og fjorder. Da isen smeltet, fylte havet mange av dalene.",
  },
  bio: {
    knapp: "Biosfære",
    navn: "Biosfæren",
    rolle: "Alt levende på jorda: planter, dyr, sopp og mikroorganismer.",
    inn: "Sollys, vann, CO₂ fra lufta og næringsstoffer som fosfor, kalium og kalsium fra berget.",
    ut: "Oksygen til lufta og organisk materiale til jordsmonnet. Røtter kan også sprenge opp berg.",
    tid: "Fra dager og årstider (vekstsesongen) til millioner av år (utvikling av nye arter).",
    eksempel:
      "I norske myrer brytes døde planter svært langsomt ned. Karbonet blir liggende som torv, og torvlaget vokser år for år.",
  },
};

function Glider({
  navn,
  verdi,
  vis,
  min,
  max,
  steg,
  onChange,
  venstre,
  hoyre,
}: {
  navn: string;
  verdi: number;
  vis: string;
  min: number;
  max: number;
  steg: number;
  onChange: (v: number) => void;
  venstre: string;
  hoyre: string;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex flex-wrap justify-between gap-x-3 text-sm font-medium">
        <label htmlFor={id}>{navn}</label>
        <span className="font-mono text-primary">{vis}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={steg}
        value={verdi}
        aria-valuetext={vis}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-primary"
      />
      <div className="flex justify-between gap-3 text-xs text-muted-foreground">
        <span>{venstre}</span>
        <span className="text-right">{hoyre}</span>
      </div>
    </div>
  );
}

function Maal({ navn, verdi, farge }: { navn: string; verdi: ReactNode; farge: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-2.5 text-center">
      <p className="text-xs text-muted-foreground">{navn}</p>
      <p className={`mt-0.5 font-mono text-base font-bold ${farge}`}>{verdi}</p>
    </div>
  );
}

const G = { x0: 56, x1: 496, y0: 44, y1: 200 };
const gx = (aar: number) => G.x0 + (aar / HORISONT) * (G.x1 - G.x0);

function Graf({
  tittel,
  enhet,
  punkter,
  indeks,
  min,
  max,
  merker,
  serier,
  desimaler = 0,
}: {
  tittel: string;
  enhet: string;
  punkter: KarbonPunkt[];
  indeks: number;
  min: number;
  max: number;
  merker: number[];
  serier: {
    felt: "co2" | "uten" | "utslipp" | "opptak";
    navn: string;
    farge: string;
    stiplet?: boolean;
  }[];
  desimaler?: number;
}) {
  const gy = (v: number) =>
    G.y1 - ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * (G.y1 - G.y0);
  const naa = punkter[indeks];
  return (
    <svg
      viewBox="0 0 520 280"
      className="h-auto w-full rounded-lg bg-[#0f171c]"
      role="img"
      aria-label={`${tittel}. ${serier.map((s) => `${s.navn}: ${tall(naa[s.felt], desimaler)} ${enhet}`).join(". ")} etter ${aarTekst(naa.aar)}.`}
    >
      <text x={16} y={24} fill="#e2e8f0" fontSize="14" fontWeight="600">
        {tittel} ({enhet})
      </text>
      {merker.map((m) => (
        <g key={m}>
          <line x1={G.x0} x2={G.x1} y1={gy(m)} y2={gy(m)} stroke="#334155" />
          <text x={G.x0 - 8} y={gy(m) + 4} textAnchor="end" fill="#cbd5e1" fontSize="13">
            {tall(m, desimaler ? 1 : 0)}
          </text>
        </g>
      ))}
      {[0, 250_000, 500_000, 750_000, 1_000_000].map((a) => (
        <text
          key={a}
          x={gx(a)}
          y={G.y1 + 18}
          textAnchor={a === HORISONT ? "end" : "middle"}
          fill="#cbd5e1"
          fontSize="13"
        >
          {a / 1000}
        </text>
      ))}
      <text x={(G.x0 + G.x1) / 2} y={G.y1 + 38} textAnchor="middle" fill="#cbd5e1" fontSize="13">
        Tusen år etter endringen
      </text>
      {serier.map((s) => (
        <path
          key={s.felt}
          d={punkter
            .map((p, i) => `${i ? "L" : "M"}${gx(p.aar).toFixed(1)} ${gy(p[s.felt]).toFixed(1)}`)
            .join(" ")}
          fill="none"
          stroke={s.farge}
          strokeWidth="2.5"
          strokeDasharray={s.stiplet ? "7 5" : undefined}
        />
      ))}
      <line
        x1={gx(naa.aar)}
        x2={gx(naa.aar)}
        y1={G.y0}
        y2={G.y1}
        stroke="#e2e8f0"
        strokeOpacity="0.6"
      />
      {serier.map((s, i) => (
        <g key={s.felt}>
          <circle
            cx={gx(naa.aar)}
            cy={gy(naa[s.felt])}
            r="5"
            fill={s.farge}
            stroke="#0f171c"
            strokeWidth="1.5"
          />
          <line
            x1={G.x0 + i * 200}
            x2={G.x0 + i * 200 + 24}
            y1={262}
            y2={262}
            stroke={s.farge}
            strokeWidth="2.5"
            strokeDasharray={s.stiplet ? "7 5" : undefined}
          />
          <text x={G.x0 + i * 200 + 30} y={266} fill="#e2e8f0" fontSize="13">
            {s.navn}
          </text>
        </g>
      ))}
    </svg>
  );
}

function karbonForklaring(innst: KarbonInnstilling, p: KarbonPunkt) {
  const ubalanse = (p.utslipp - p.opptak) / p.utslipp;
  const start = innst.vulkan === 1 && innst.berg === 1 && !innst.puls;
  if (start)
    return "Utslipp og opptak er like store, så CO₂ holder seg i ro. Velg en endring over for å se hva som skjer.";
  if (Math.abs(ubalanse) < 0.01) {
    const ny = likevekt(innst);
    return Math.abs(ny - CO2_START) < 5
      ? "Forvitringen har fjernet det ekstra karbonet. Utslipp og opptak er igjen i balanse, og CO₂ er tilbake nær utgangspunktet."
      : `Sløyfen har funnet en ny balanse rundt ${tall(Math.round(ny / 5) * 5)} ppm. Forvitringen fjerner nå like mye CO₂ som vulkanene slipper ut.`;
  }
  return ubalanse < 0
    ? "Forvitringen fjerner mer CO₂ enn vulkanene slipper ut. CO₂ i lufta synker, og det blir kjøligere. Da går forvitringen gradvis saktere."
    : "Vulkanene slipper ut mer CO₂ enn forvitringen fjerner. CO₂ i lufta stiger, og det blir varmere og våtere. Da går forvitringen gradvis raskere.";
}

function KarbonFane() {
  const id = useId().replace(/:/g, "");
  const [innst, setInnst] = useState<KarbonInnstilling>(FORVALG[0].innst);
  const [indeks, setIndeks] = useState(20);
  const [spiller, setSpiller] = useState(false);
  const punkter = useMemo(() => karbonForlop(innst), [innst]);
  const siste = punkter.length - 1;
  const p = punkter[indeks];
  const visUten = innst.puls && innst.vulkan === innst.berg;

  useEffect(() => {
    if (!spiller) return;
    const t = window.setInterval(() => setIndeks((i) => Math.min(siste, i + 1)), 70);
    return () => window.clearInterval(t);
  }, [spiller, siste]);
  const gaar = spiller && indeks < siste;

  const verdier = punkter.flatMap((q) => (visUten ? [q.co2, q.uten] : [q.co2]));
  const lo = Math.min(...verdier, CO2_START);
  const hi = Math.max(...verdier, CO2_START);
  const trinn = hi - lo > 500 ? 200 : hi - lo > 200 ? 100 : 50;
  const cMin = Math.max(0, Math.floor((lo - 10) / trinn) * trinn);
  const cMax = Math.ceil((hi + 10) / trinn) * trinn;
  const cMerker = Array.from(
    { length: Math.round((cMax - cMin) / trinn) + 1 },
    (_, i) => cMin + i * trinn,
  );
  const fMax = Math.max(
    0.5,
    Math.ceil(Math.max(...punkter.map((q) => Math.max(q.opptak, q.utslipp))) * 10 + 0.2) / 10,
  );
  const fMerker = Array.from({ length: Math.round(fMax * 10) + 1 }, (_, i) => i / 10).filter(
    (_, i) => fMax <= 0.6 || i % 2 === 0,
  );

  const tykk = (f: number) => 1.5 + f * 10;
  const topp = 180 - (innst.berg - 0.8) * 80;

  return (
    <div className="space-y-5">
      <ModelPanel className="space-y-5">
        <div>
          <h4 className="text-base font-semibold text-foreground">
            Den trege sløyfen som termostat
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Velg en endring som skjer i år 0, og følg CO₂ i lufta den neste millionen år. ppm betyr
            milliondeler: 280 ppm er 280 CO₂-molekyler per million luftmolekyler.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {FORVALG.map((f) => {
            const aktiv =
              f.innst.vulkan === innst.vulkan &&
              f.innst.berg === innst.berg &&
              f.innst.puls === innst.puls;
            return (
              <Button
                key={f.navn}
                type="button"
                size="sm"
                variant={aktiv ? "default" : "secondary"}
                aria-pressed={aktiv}
                onClick={() => {
                  setInnst(f.innst);
                  setSpiller(false);
                  setIndeks(20);
                }}
              >
                {f.navn}
              </Button>
            );
          })}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Glider
            navn="CO₂ fra vulkaner"
            verdi={innst.vulkan}
            vis={`${tall(innst.vulkan, 2)} × start`}
            min={0.8}
            max={1.3}
            steg={0.05}
            onChange={(v) => setInnst({ ...innst, vulkan: v })}
            venstre="Mindre vulkanisme"
            hoyre="Mer vulkanisme"
          />
          <Glider
            navn="Ferskt berg som er blottlagt"
            verdi={innst.berg}
            vis={`${tall(innst.berg, 2)} × start`}
            min={0.8}
            max={1.3}
            steg={0.05}
            onChange={(v) => setInnst({ ...innst, berg: v })}
            venstre="Flatt, nedslitt land"
            hoyre="Ny fjellkjede"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="shrink-0"
            onClick={() => {
              if (gaar) {
                setSpiller(false);
              } else {
                if (indeks >= siste) setIndeks(0);
                setSpiller(true);
              }
            }}
          >
            {gaar ? "Pause" : "Spill av"}
          </Button>
          <div className="min-w-0 flex-1">
            <Glider
              navn="Tid etter endringen"
              verdi={indeks * TIDSSTEG}
              vis={aarTekst(p.aar)}
              min={0}
              max={HORISONT}
              steg={TIDSSTEG}
              onChange={(v) => {
                setSpiller(false);
                setIndeks(v / TIDSSTEG);
              }}
              venstre="0"
              hoyre="1 million år"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Maal navn="CO₂ i lufta" verdi={`${tall(p.co2)} ppm`} farge="text-sky-400" />
          <Maal
            navn="Temperaturendring"
            verdi={`${fortegn(p.temp)} °C`}
            farge={p.temp >= 0.05 ? "text-rose-400" : "text-sky-400"}
          />
          <Maal
            navn="CO₂ fra vulkaner"
            verdi={`${tall(p.utslipp, 2)} Gt/år`}
            farge="text-orange-400"
          />
          <Maal navn="CO₂ fjernet" verdi={`${tall(p.opptak, 2)} Gt/år`} farge="text-teal-400" />
        </div>
        <p
          className="min-h-12 rounded-lg border border-border bg-card p-3 text-sm"
          aria-live={gaar ? "off" : "polite"}
        >
          {karbonForklaring(innst, p)}
        </p>

        <ScrollFrame label="Grafer over CO₂, utslipp og opptak">
          <div className="grid gap-3 lg:grid-cols-2">
            <Graf
              tittel="CO₂ i lufta"
              enhet="ppm"
              punkter={punkter}
              indeks={indeks}
              min={cMin}
              max={cMax}
              merker={cMerker}
              serier={[
                { felt: "co2", navn: "Med tilbakekobling", farge: "#38bdf8" },
                ...(visUten
                  ? [
                      {
                        felt: "uten" as const,
                        navn: "Uten tilbakekobling",
                        farge: "#f87171",
                        stiplet: true,
                      },
                    ]
                  : []),
              ]}
            />
            <Graf
              tittel="Utslipp og opptak"
              enhet="Gt CO₂/år"
              punkter={punkter}
              indeks={indeks}
              min={0}
              max={fMax}
              merker={fMerker}
              desimaler={2}
              serier={[
                { felt: "utslipp", navn: "Fra vulkaner", farge: "#fb923c", stiplet: true },
                { felt: "opptak", navn: "Fjernet ved forvitring", farge: "#2dd4bf" },
              ]}
            />
          </div>
        </ScrollFrame>
        <p className="text-xs text-muted-foreground">
          Gt betyr gigatonn, altså en milliard tonn.{" "}
          {visUten
            ? "Den stiplede røde linja viser hva som ville skjedd hvis forvitringen ikke reagerte på klimaet."
            : "Når de to linjene i grafen for utslipp og opptak møtes, er sløyfen i balanse igjen."}
        </p>

        <ScrollFrame label="Den trege karbonsløyfen">
          <svg
            viewBox="0 0 640 330"
            className="mx-auto h-auto w-full min-w-[560px] max-w-3xl rounded-lg bg-[#0f171c]"
            role="img"
            aria-label="Kretsløpet: regn med karbonsyre løser berg, elva fører kalsium og hydrogenkarbonat til havet, kalkstein dannes, og subduksjon og vulkaner fører CO₂ tilbake til atmosfæren."
          >
            <defs>
              {[
                ["b", "#38bdf8"],
                ["t", "#2dd4bf"],
                ["o", "#fb923c"],
              ].map(([k, f]) => (
                <marker
                  key={k}
                  id={`${id}-${k}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="14"
                  markerHeight="14"
                  markerUnits="userSpaceOnUse"
                  orient="auto"
                >
                  <path d="M0 0 L10 5 L0 10 z" fill={f} />
                </marker>
              ))}
            </defs>
            <rect x="20" y="14" width="600" height="52" rx="8" fill="#16303a" stroke="#38bdf8" />
            <text x="320" y="36" textAnchor="middle" fill="#7dd3fc" fontSize="14" fontWeight="bold">
              Atmosfæren: {tall(p.co2)} ppm CO₂
            </text>
            <text x="320" y="55" textAnchor="middle" fill="#cbd5e1" fontSize="13">
              CO₂ + H₂O → karbonsyre (H₂CO₃)
            </text>

            <path
              d={`M230 68 V${topp - 8}`}
              stroke="#38bdf8"
              strokeWidth={tykk(p.opptak)}
              markerEnd={`url(#${id}-b)`}
            />
            <text x="244" y="96" fill="#7dd3fc" fontSize="13">
              Regn med karbonsyre
            </text>

            <polygon
              points={`140,240 230,${topp} 320,240`}
              fill="#3a3024"
              stroke="#fbbf24"
              strokeWidth="1.5"
            />
            <text
              x="230"
              y="228"
              textAnchor="middle"
              fill="#fcd34d"
              fontSize="13"
              fontWeight="bold"
            >
              Silikatberg
            </text>

            <path
              d="M318 222 C350 214 370 222 404 222"
              fill="none"
              stroke="#2dd4bf"
              strokeWidth={tykk(p.opptak)}
              markerEnd={`url(#${id}-t)`}
            />
            <text x="318" y="160" fill="#5eead4" fontSize="13">
              Elva fører
            </text>
            <text x="318" y="176" fill="#5eead4" fontSize="13">
              Ca²⁺ og HCO₃⁻
            </text>

            <rect x="410" y="130" width="210" height="130" rx="8" fill="#0f2636" stroke="#2dd4bf" />
            <text
              x="515"
              y="154"
              textAnchor="middle"
              fill="#5eead4"
              fontSize="13"
              fontWeight="bold"
            >
              Havet
            </text>
            <text x="515" y="180" textAnchor="middle" fill="#f1f5f9" fontSize="13">
              Ca²⁺ + 2 HCO₃⁻ →
            </text>
            <text x="515" y="199" textAnchor="middle" fill="#f1f5f9" fontSize="13">
              CaCO₃ + CO₂ + H₂O
            </text>
            <text x="515" y="224" textAnchor="middle" fill="#cbd5e1" fontSize="13">
              Kalkstein lagres i
            </text>
            <text x="515" y="240" textAnchor="middle" fill="#cbd5e1" fontSize="13">
              millioner av år
            </text>

            <polygon points="40,240 76,180 88,180 124,240" fill="#475569" stroke="#94a3b8" />
            <text x="82" y="230" textAnchor="middle" fill="#f1f5f9" fontSize="13" fontWeight="bold">
              Vulkan
            </text>
            <path
              d="M82 178 V72"
              stroke="#fb923c"
              strokeWidth={tykk(p.utslipp)}
              markerEnd={`url(#${id}-o)`}
            />
            <text x="96" y="130" fill="#fdba74" fontSize="13">
              CO₂
            </text>
            <path
              d="M515 262 V290 H82 V248"
              fill="none"
              stroke="#fb923c"
              strokeWidth="2.5"
              strokeDasharray="7 5"
              markerEnd={`url(#${id}-o)`}
            />
            <text x="300" y="312" textAnchor="middle" fill="#fdba74" fontSize="13">
              Subduksjon fører karbonet ned, og vulkaner gir det tilbake (100–200 mill. år)
            </text>
          </svg>
        </ScrollFrame>
        <p className="text-xs text-muted-foreground">
          Tykkelsen på pilene viser hvor mye CO₂ som flyttes. Når kalkstein dannes, går halvparten
          av karbonet tilbake som CO₂. Den andre halvparten blir lagret.
        </p>
      </ModelPanel>
      <ModelNote title="Viktig poeng">
        <p>
          Den trege sløyfen er en <strong>negativ tilbakekobling</strong>. Et plutselig utslipp blir
          fjernet over noen hundre tusen år (Kump mfl., 2000). Varer endringen, for eksempel mer
          vulkanisme, stopper sløyfen økningen på et nytt og høyere nivå.
        </p>
      </ModelNote>
    </div>
  );
}

const PERIODER = [1, 1000, 10_000, 100_000];
const OVERSKUDD = 0.1;

function VulkanFane() {
  const [so2, setSo2] = useState(20);
  const [hoyde, setHoyde] = useState(32);
  const [sted, setSted] = useState<Breddegrad>("tropene");
  const [periode, setPeriode] = useState(100_000);
  const r = vulkanUtbrudd(so2, hoyde, sted);
  const y = (km: number) => 270 - km * 5.2;
  const tp = TROPOPAUSE[sted];
  const samlet = VULKAN_CO2_PER_AAR * OVERSKUDD * periode;
  const dager = (r.co2 / FOSSIL_CO2_PER_AAR) * 365;

  return (
    <div className="space-y-5">
      <ModelPanel className="space-y-5">
        <div>
          <h4 className="text-base font-semibold text-foreground">
            SO₂: kortvarig avkjøling etter ett utbrudd
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            SO₂ som når stratosfæren, blir til sulfataerosoler som reflekterer sollys. I troposfæren
            vasker regnet svovelet raskt ut.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Hvor vulkanen ligger">
          {(
            [
              ["tropene", "I tropene"],
              ["nord", "Langt mot nord"],
            ] as const
          ).map(([k, navn]) => (
            <Button
              key={k}
              type="button"
              size="sm"
              variant={sted === k ? "default" : "secondary"}
              aria-pressed={sted === k}
              onClick={() => setSted(k)}
            >
              {navn} (tropopause ca. {TROPOPAUSE[k]} km)
            </Button>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Glider
            navn="SO₂ fra utbruddet"
            verdi={so2}
            vis={`${so2} mill. tonn`}
            min={1}
            max={60}
            steg={1}
            onChange={setSo2}
            venstre="1"
            hoyre="60"
          />
          <Glider
            navn="Høyden på utbruddssøylen"
            verdi={hoyde}
            vis={`${hoyde} km`}
            min={5}
            max={45}
            steg={1}
            onChange={setHoyde}
            venstre="5 km"
            hoyre="45 km"
          />
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <Maal
            navn="Når søylen stratosfæren?"
            verdi={r.andel >= 1 ? "Ja" : r.andel > 0 ? "Delvis" : "Nei"}
            farge="text-emerald-400"
          />
          <Maal
            navn="Største globale avkjøling"
            verdi={`${tall(r.kjoling, 2)} °C`}
            farge="text-sky-400"
          />
          <Maal navn="Hvor lenge det varer" verdi={r.varighet} farge="text-amber-400" />
        </div>
        <ScrollFrame label="Utbruddssøylen i atmosfæren">
          <svg
            viewBox="0 0 640 290"
            className="mx-auto h-auto w-full min-w-[520px] max-w-3xl rounded-lg bg-[#0f171c]"
            role="img"
            aria-label={`Utbruddssøyle til ${hoyde} km. Tropopausen ligger på ${tp} km.`}
          >
            <rect x="60" y={y(48)} width="560" height={y(tp) - y(48)} fill="#0f1f38" />
            <rect x="60" y={y(tp)} width="560" height={y(0) - y(tp)} fill="#24405c" />
            {[0, 10, 20, 30, 40].map((km) => (
              <text key={km} x="52" y={y(km) + 4} textAnchor="end" fill="#cbd5e1" fontSize="13">
                {km} km
              </text>
            ))}
            <line x1="60" x2="620" y1={y(tp)} y2={y(tp)} stroke="#fbbf24" strokeDasharray="6 4" />
            <text x="610" y={y(tp) - 6} textAnchor="end" fill="#fcd34d" fontSize="13">
              Tropopausen, ca. {tp} km
            </text>
            <text x="610" y={y(45)} textAnchor="end" fill="#bfdbfe" fontSize="13" fontWeight="bold">
              Stratosfæren: nesten ikke regn
            </text>
            <text
              x="610"
              y={y(0) - 10}
              textAnchor="end"
              fill="#e2e8f0"
              fontSize="13"
              fontWeight="bold"
            >
              Troposfæren: skyer og regn
            </text>
            {r.andel > 0 && (
              <g>
                <rect
                  x="150"
                  y={y(tp + 11)}
                  width="460"
                  height={y(tp + 4) - y(tp + 11)}
                  rx="16"
                  fill="#fde68a"
                  opacity={0.15 + 0.5 * r.andel * Math.sqrt(so2 / 60)}
                />
                <text
                  x="380"
                  y={y(tp + 7.5) + 4}
                  textAnchor="middle"
                  fill="#fffbeb"
                  stroke="#0f171c"
                  strokeWidth="3"
                  paintOrder="stroke"
                  fontSize="13"
                  fontWeight="bold"
                >
                  Sulfataerosoler reflekterer sollys
                </text>
              </g>
            )}
            <path
              d={`M150 ${y(2)} V${y(hoyde)}`}
              stroke="#a8a29e"
              strokeWidth={6 + so2 / 6}
              strokeLinecap="round"
            />
            <ellipse cx="150" cy={y(hoyde)} rx={16 + so2 / 2} ry="9" fill="#a8a29e" />
            <polygon
              points={`105,${y(0)} 145,${y(2.5)} 155,${y(2.5)} 195,${y(0)}`}
              fill="#6b5b53"
              stroke="#94a3b8"
            />
          </svg>
        </ScrollFrame>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Til sammenligning: Pinatubo 1991 slapp ut ca. 20 millioner tonn SO₂ og kjølte jorda med
          ca. 0,5 °C (Newhall mfl., 1997). Tambora 1815 slapp ut 53–58 millioner tonn (Self mfl.,
          2004) og ga ca. 0,4–0,8 °C avkjøling (Raible mfl., 2016). Eyjafjallajökull 2010 slapp bare
          ut 0,13–0,25 millioner tonn (Flemming og Inness, 2013). Store utbrudd gir større
          aerosoldråper som faller raskere ut, så avkjølingen vokser langsommere enn utslippet
          (Pinto mfl., 1989).
        </p>
      </ModelPanel>

      <ModelPanel className="space-y-4">
        <div>
          <h4 className="text-base font-semibold text-foreground">
            CO₂: langsom oppvarming over lang tid
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Det samme utbruddet slipper ut omtrent {tall(r.co2 * 1000)} millioner tonn CO₂. Det
            tilsvarer{" "}
            {dager < 1
              ? `${tall(Math.max(1, dager * 24))} ${Math.round(dager * 24) <= 1 ? "time" : "timer"}`
              : `${tall(dager, 1)} døgn`}{" "}
            med dagens fossile utslipp og gir ingen målbar oppvarming. Vanligvis fjerner
            forvitringen omtrent like mye CO₂ som alle vulkanene slipper ut. Tenk deg at vulkanene
            over lang tid slipper ut 10 % mer enn det som fjernes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tidsrom">
          {PERIODER.map((a) => (
            <Button
              key={a}
              type="button"
              size="sm"
              variant={periode === a ? "default" : "secondary"}
              aria-pressed={periode === a}
              onClick={() => setPeriode(a)}
            >
              {a < 10_000 ? `${a} år` : aarTekst(a)}
            </Button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <Maal
            navn="Overskudd av CO₂ som har samlet seg"
            verdi={`${tall(samlet, samlet < 10 ? 2 : 0)} gigatonn`}
            farge="text-orange-400"
          />
          <Maal
            navn="Oppvarming"
            verdi={
              co2Oppvarming(samlet) < 0.01
                ? "under 0,01 °C"
                : `${fortegn(co2Oppvarming(samlet))} °C`
            }
            farge="text-rose-400"
          />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Regnet med 0,26 gigatonn CO₂ per år fra alle vulkaner (USGS, u.å.) og ca. 0,1 °C per 180
          gigatonn (Friedlingstein mfl., 2026). Regnestykket ser bort fra at forvitringen etter
          hvert tar igjen overskuddet. Det ser du i den første fanen.
        </p>
      </ModelPanel>
    </div>
  );
}

function SfaereFane() {
  const [valgt, setValgt] = useState<Sfaere>("geo");
  const s = SFAERER[valgt];
  const felt: [string, string][] = [
    ["Hva sfæren tar imot", s.inn],
    ["Hva sfæren gir videre", s.ut],
    ["Tidsskala", s.tid],
    ["Eksempel fra Norge", s.eksempel],
  ];
  return (
    <ModelPanel className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Velg en sfære og se hva den tar imot og gir videre.
      </p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(SFAERER) as Sfaere[]).map((k) => (
          <Button
            key={k}
            type="button"
            size="sm"
            variant={valgt === k ? "default" : "secondary"}
            aria-pressed={valgt === k}
            onClick={() => setValgt(k)}
          >
            {SFAERER[k].knapp}
          </Button>
        ))}
      </div>
      <div aria-live="polite">
        <h4 className="text-base font-semibold text-primary">{s.navn}</h4>
        <p className="mt-1 text-sm">{s.rolle}</p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {felt.map(([n, v]) => (
            <div key={n} className="rounded-lg border border-border bg-card p-3 text-sm">
              <dt className="font-semibold">{n}</dt>
              <dd className="mt-1 text-muted-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </ModelPanel>
  );
}

export function EarthSystemsModel({ heading }: { heading?: string } = {}) {
  const [tab, setTab] = useState<SystemTab>("karbon");
  return (
    <ModelFrame
      kicker="Interaktiv modell"
      title={heading ?? "Koblinger og tilbakekoblinger i jordsystemene"}
      lead="Utforsk hvordan den trege karbonsløyfen demper en endring over tid, og hvordan vulkaner påvirker klimaet. Tallene kommer fra enkle formler og viser prinsippene. De er ikke målinger."
      stackHeader
      toolbar={
        <>
          <ModelTab active={tab === "karbon"} onClick={() => setTab("karbon")}>
            Den trege karbonsløyfen
          </ModelTab>
          <ModelTab active={tab === "vulkan"} onClick={() => setTab("vulkan")}>
            Vulkaner: SO₂ og CO₂
          </ModelTab>
          <ModelTab active={tab === "sfaerer"} onClick={() => setTab("sfaerer")}>
            De fem sfærene
          </ModelTab>
        </>
      }
    >
      {tab === "karbon" && <KarbonFane />}
      {tab === "vulkan" && <VulkanFane />}
      {tab === "sfaerer" && <SfaereFane />}
    </ModelFrame>
  );
}
