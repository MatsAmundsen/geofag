import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

type Tema = "dark" | "light";
type Type = "ingen" | "co2" | "sol" | "vulkan" | "manuell";
type Tid = "start" | "underveis" | "likevekt";
type Kobling = "is" | "damp" | "sky";

const FORVALG: { type: Type; navn: string; verdi: number }[] = [
  { type: "ingen", navn: "Førindustriell likevekt", verdi: 0 },
  { type: "co2", navn: "Dobling av CO₂", verdi: 3.7 },
  { type: "sol", navn: "Sterkere solinnstråling", verdi: 1.5 },
  { type: "vulkan", navn: "Stort vulkanutbrudd (aerosoler)", verdi: -2.5 },
];

const PLANCK = -3.2;

const KOBLINGER: { id: Kobling; navn: string; verdi: number; tekst: string }[] = [
  {
    id: "is",
    navn: "Is-albedo",
    verdi: 0.4,
    tekst: "Albedo er andelen sollys som reflekteres. Mindre snø og is gir lavere refleksjon og mer opptak.",
  },
  {
    id: "damp",
    navn: "Vanndamp",
    verdi: 1.4,
    tekst: "Varmere luft kan inneholde mer vanndamp. Vanndamp er en drivhusgass, så drivhuseffekten blir sterkere.",
  },
  {
    id: "sky",
    navn: "Skyer",
    verdi: 0.3,
    tekst: "Skyer reflekterer sollys og fanger varmestråling. Nettovirkningen er trolig svakt forsterkende, men usikker.",
  },
];

const TIDER: { id: Tid; navn: string }[] = [
  { id: "start", navn: "Rett etter pådrivet" },
  { id: "underveis", navn: "Underveis" },
  { id: "likevekt", navn: "Ny likevekt" },
];

/* Skjematisk varmekapasitet. Brukes bare til tidskonstanten i tidsvisningen. */
const TREGHET = 8;
const TIDSLENGDE = 32;

const FARGE = {
  tekst: "#f8fafc",
  dempet: "#cbd5e1",
  varm: "#fb923c",
  kald: "#38bdf8",
  gronn: "#34d399",
  gul: "#facc15",
  linje: "#94a3b8",
  bunn: "#0f172a",
  luft: "#1e293b",
  land: "#1f3b2d",
};

const FOKUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";
const PANEL = "ebm-panel rounded-xl border border-slate-700 bg-slate-950";
const SKRIFT = '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif';
const TITTELSKRIFT = "Fraunces, ui-serif, Georgia, serif";

const LYSE = [
  '.ebm-rot[data-ebm-tema="light"]',
  'html:not([data-tema="mork"]) .kapittel-lys .ebm-rot[data-ebm-tema="auto"]',
];

function lysRegel(under: string[], stil: string): string {
  return `${LYSE.flatMap((l) => under.map((u) => `${l}${u}`)).join(",")}{${stil}}`;
}

const CSS = [
  `.ebm-rot{--ebm-fyll:#38bdf8;--ebm-tom:#1e293b;--ebm-kant:#94a3b8;--ebm-knott:#cbd5e1;--ebm-knott-pa:#0f172a;color-scheme:dark}`,
  `.ebm-glider{-webkit-appearance:none;appearance:none;width:100%;height:28px;margin:0;background:transparent;cursor:pointer}`,
  `.ebm-glider::-webkit-slider-runnable-track{box-sizing:border-box;height:8px;border-radius:999px;border:1px solid var(--ebm-kant);background:linear-gradient(to right,var(--ebm-fyll) var(--ebm-andel),var(--ebm-tom) var(--ebm-andel))}`,
  `.ebm-glider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;box-sizing:border-box;width:22px;height:22px;margin-top:-8px;border-radius:50%;border:2px solid var(--ebm-fyll);background:var(--ebm-fyll)}`,
  `.ebm-glider::-moz-range-track{box-sizing:border-box;height:8px;border-radius:999px;border:1px solid var(--ebm-kant);background:var(--ebm-tom)}`,
  `.ebm-glider::-moz-range-progress{height:8px;border-radius:999px;background:var(--ebm-fyll)}`,
  `.ebm-glider::-moz-range-thumb{box-sizing:border-box;width:22px;height:22px;border-radius:50%;border:2px solid var(--ebm-fyll);background:var(--ebm-fyll)}`,
  lysRegel(
    [""],
    "background:#ffffff;color:#0f172a;border-color:#cbd5e1;--ebm-fyll:#0284c7;--ebm-tom:#e2e8f0;--ebm-kant:#475569;--ebm-knott:#475569;--ebm-knott-pa:#ffffff;color-scheme:light",
  ),
  lysRegel([" .ebm-panel"], "background:#f8fafc;color:#0f172a;border-color:#cbd5e1"),
  lysRegel([" .ebm-knapp"], "background:#f1f5f9;color:#0f172a;border-color:#64748b"),
  lysRegel([" .ebm-knapp:hover"], "background:#e2e8f0"),
  lysRegel([" .ebm-valgt"], "border-color:#075985;box-shadow:inset 0 0 0 1px #075985"),
  lysRegel([" .ebm-planck"], "border-color:#0369a1"),
  lysRegel([" button:focus-visible", " input:focus-visible"], "outline-color:#0369a1"),
].join("\n");

function formater(verdi: number, desimaler = 1): string {
  const tall = Math.abs(verdi).toFixed(desimaler);
  const minus = verdi < 0 && Number(tall) !== 0 ? "−" : "";
  return minus + tall.replace(".", ",");
}

function medFortegn(verdi: number, desimaler = 1): string {
  const pluss = verdi > 0 && Number(verdi.toFixed(desimaler)) !== 0 ? "+" : "";
  return pluss + formater(verdi, desimaler);
}

const avrund = (v: number) => Math.round(v * 10) / 10;

/* Parentes bare rundt negative tall i utregningen. */
function iUttrykk(verdi: number, desimaler = 1): string {
  const tekst = formater(verdi, desimaler);
  return tekst.startsWith("−") ? "(" + tekst + ")" : tekst;
}
const klem = (v: number, min: number, maks: number) => Math.min(maks, Math.max(min, v));

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "ebm-valgt border-sky-400 bg-sky-400 text-slate-950"
    : "ebm-knapp border-[#94a3b8] bg-slate-800 text-slate-100 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`;
}

function lesTema(): Tema | null {
  const html = document.documentElement;
  const data = html.getAttribute("data-tema");
  if (data === "mork" || html.classList.contains("dark")) return "dark";
  if (data === "lys" || html.classList.contains("light")) return "light";
  return null;
}

function useBredde(start: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [bredde, setBredde] = useState(start);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observator = new ResizeObserver(([maling]) => setBredde(maling.contentRect.width));
    observator.observe(element);
    return () => observator.disconnect();
  }, []);
  return [ref, Math.max(280, Math.round(bredde))] as const;
}

function Pil({
  x,
  fra,
  til,
  bredde,
  farge,
  strek,
}: {
  x: number;
  fra: number;
  til: number;
  bredde: number;
  farge: string;
  strek?: string;
}) {
  const retning = Math.sign(til - fra);
  const spiss = Math.max(13, bredde * 0.8);
  const halv = bredde / 2 + 6;
  const fot = til - retning * spiss;
  return (
    <g>
      <line x1={x} y1={fra} x2={x} y2={fot + retning} stroke={farge} strokeWidth={bredde} strokeDasharray={strek} />
      <polygon points={`${x},${til} ${x - halv},${fot} ${x + halv},${fot}`} fill={farge} />
    </g>
  );
}

function Symbol({ farge, strek, form }: { farge: string; strek?: string; form?: "flate" | "prikker" | "linje" }) {
  return (
    <svg width="38" height="18" viewBox="0 0 38 18" aria-hidden="true" className="shrink-0">
      <rect width="38" height="18" rx="4" fill={FARGE.bunn} />
      {form === "flate" ? (
        <rect x="6" y="4" width="26" height="10" rx="2" fill={farge} stroke={FARGE.linje} strokeWidth="1.5" />
      ) : form === "linje" ? (
        <line x1="4" y1="9" x2="34" y2="9" stroke={farge} strokeWidth="4" strokeDasharray={strek} />
      ) : form === "prikker" ? (
        <g fill={farge}>
          <circle cx="11" cy="11" r="3" />
          <circle cx="19" cy="6" r="3" />
          <circle cx="27" cy="11" r="3" />
        </g>
      ) : (
        <g>
          <line x1="4" y1="9" x2="27" y2="9" stroke={farge} strokeWidth="4" strokeDasharray={strek} />
          <polygon points="35,9 26,4 26,14" fill={farge} />
        </g>
      )}
    </svg>
  );
}

function Forklaring({ farge, strek, form, tekst }: { farge: string; strek?: string; form?: "flate" | "prikker" | "linje"; tekst: string }) {
  return (
    <li className="flex items-center gap-2">
      <Symbol farge={farge} strek={strek} form={form} />
      {tekst}
    </li>
  );
}

export function EnergibalanseModel({ theme, heading }: { theme?: Tema; heading?: string } = {}) {
  const id = useId().replace(/:/g, "");
  const [autoTema, setAutoTema] = useState<Tema | null>(null);
  const [type, setType] = useState<Type>("co2");
  const [paadriv, setPaadriv] = useState(3.7);
  const [aktive, setAktive] = useState<Record<Kobling, boolean>>({ is: true, damp: true, sky: true });
  const [tid, setTid] = useState<Tid>("start");
  const [budsjettRef, W] = useBredde(720);
  const [grafRef, G] = useBredde(480);

  useEffect(() => {
    const oppdater = () => setAutoTema(lesTema());
    oppdater();
    const observator = new MutationObserver(oppdater);
    observator.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-tema"] });
    return () => observator.disconnect();
  }, []);

  /* Fysikken */
  const tillegg = (k: Kobling) => (aktive[k] ? (KOBLINGER.find((x) => x.id === k)?.verdi ?? 0) : 0);
  const lambda = PLANCK + tillegg("is") + tillegg("damp") + tillegg("sky");
  const likevekt = -paadriv / lambda;
  const tau = TREGHET / -lambda;
  const andel = tid === "start" ? 0 : tid === "underveis" ? 1 - Math.exp(-1) : 1;
  const dT = likevekt * andel;

  const solEkstra = type === "sol" ? paadriv / 0.7059 : 0;
  const ekstraRefleksjon =
    type === "sol" ? solEkstra - paadriv : type === "vulkan" || (type === "manuell" && paadriv < 0) ? -paadriv : 0;

  const innRa = 340 + solEkstra;
  const reflektertRa = 100 + ekstraRefleksjon - tillegg("is") * dT;
  const ubalanse = avrund(paadriv + lambda * dT);
  const inn = avrund(innRa);
  const reflektert = avrund(reflektertRa);
  const opptatt = avrund(inn - reflektert);
  const utgaaende = avrund(opptatt - ubalanse);

  const status = ubalanse > 0 ? "Netto oppvarming" : ubalanse < 0 ? "Netto avkjøling" : "I likevekt";
  const statusFarge = ubalanse > 0 ? FARGE.varm : ubalanse < 0 ? FARGE.kald : FARGE.gronn;
  const statusTegn = ubalanse > 0 ? "▲" : ubalanse < 0 ? "▼" : "●";

  const velg = (t: Type, v: number) => {
    setType(t);
    setPaadriv(v);
  };

  /* Budsjettfiguren. Én enhet i viewBox er én piksel. */
  const smal = W < 560;
  const H = 340;
  const kolonne = (i: number) => (W * (i + 0.5)) / 4;
  const pilbredde = (grunn: number, endring: number) => klem(grunn + 2.4 * endring, 4, 30);
  const strommer = [
    { navn: smal ? "Inn" : "Innkommende", verdi: inn, endring: inn - 340 },
    { navn: "Reflektert", verdi: reflektert, endring: reflektert - 100 },
    { navn: "Opptatt", verdi: opptatt, endring: opptatt - 240 },
    { navn: smal ? "Utgående" : "Utgående varme", verdi: utgaaende, endring: utgaaende - 240 },
  ];
  const isBredde = klem(46 - (aktive.is ? dT * 6 : 0), 12, 66);

  /* Temperaturgrafen, med egen tegning for smal skjerm. */
  const smalGraf = G < 460;
  const GH = smalGraf ? 230 : 270;
  const gv = 42;
  const gh = G - (smalGraf ? 14 : 70);
  const gt = 34;
  const gb = GH - 34;
  const utenLikevekt = -paadriv / PLANCK;
  const yMaks = paadriv === 0 ? 1 : Math.max(0, Math.ceil(Math.max(likevekt, utenLikevekt)));
  const yMin = paadriv === 0 ? -1 : Math.min(0, Math.floor(Math.min(likevekt, utenLikevekt)));
  const xAv = (t: number) => gv + (t / TIDSLENGDE) * (gh - gv);
  const yAv = (v: number) => gb - ((v - yMin) / (yMaks - yMin)) * (gb - gt);
  const kurve = (slutt: number, tidskonstant: number) =>
    Array.from({ length: 65 }, (_, i) => {
      const t = (TIDSLENGDE * i) / 64;
      return `${i ? "L" : "M"}${xAv(t).toFixed(1)} ${yAv(slutt * (1 - Math.exp(-t / tidskonstant))).toFixed(1)}`;
    }).join(" ");
  const tauUten = TREGHET / -PLANCK;
  const sluttMed = likevekt * (1 - Math.exp(-TIDSLENGDE / tau));
  const sluttUten = utenLikevekt * (1 - Math.exp(-TIDSLENGDE / tauUten));
  const naTid = tid === "start" ? 0 : tid === "underveis" ? tau : TIDSLENGDE;
  const naVerdi = likevekt * (1 - Math.exp(-naTid / tau));
  const kurveFarge = paadriv < 0 ? FARGE.kald : FARGE.varm;
  const merker = Array.from({ length: yMaks - yMin + 1 }, (_, i) => yMin + i);

  const ledd = KOBLINGER.filter((k) => aktive[k.id])
    .map((k) => ` + ${formater(k.verdi)}`)
    .join("");

  return (
    <section
      className="ebm-rot w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
      data-ebm-tema={theme ?? autoTema ?? "auto"}
      style={{ fontFamily: SKRIFT }}
      aria-labelledby={`${id}-overskrift`}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2 id={`${id}-overskrift`} className="text-2xl font-medium" style={{ fontFamily: TITTELSKRIFT }}>
        {heading ?? "Jordas energibalanse"}
      </h2>
      <p className="mt-1">
        Et klimapådriv er en ytre endring som forskyver energibalansen. En tilbakekobling er en prosess som settes i gang når temperaturen
        endres, og som forsterker eller demper endringen. Velg et pådriv og se hva tilbakekoblingene gjør.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4" role="group" aria-label="Forhåndsinnstillinger for klimapådriv">
        {FORVALG.map((f) => (
          <button key={f.type} type="button" aria-pressed={type === f.type} className={`${knapp(type === f.type)} min-w-0`} onClick={() => velg(f.type, f.verdi)}>
            <span className="block">{f.navn}</span>
            <span className="block font-semibold tabular-nums">{medFortegn(f.verdi)} W/m²</span>
          </button>
        ))}
      </div>

      <figure className={`${PANEL} mt-3 overflow-hidden`}>
        <figcaption className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
          <span className="font-semibold">Energibudsjett ved toppen av atmosfæren, i W/m²</span>
          <span
            role="status"
            className="rounded-lg border-2 px-3 py-1 font-semibold"
            style={{ background: FARGE.bunn, color: FARGE.tekst, borderColor: statusFarge }}
          >
            <span aria-hidden="true" style={{ color: statusFarge }}>
              {statusTegn}{" "}
            </span>
            {status} ({medFortegn(ubalanse)} W/m²)
          </span>
        </figcaption>
        <div ref={budsjettRef} className="min-w-0 bg-[#0f172a]">
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-budsjett`}>
            <title id={`${id}-budsjett`}>
              {`Innkommende solstråling ${formater(inn)}, reflektert ${formater(reflektert)}, opptatt ${formater(opptatt)} og utgående varmestråling ${formater(utgaaende)} watt per kvadratmeter. ${status}.`}
            </title>
            <rect width={W} height={H} fill={FARGE.bunn} />
            <rect x={0} y={142} width={W} height={150} fill={FARGE.luft} />
            <line x1={0} y1={142} x2={W} y2={142} stroke={FARGE.linje} strokeWidth={1.5} strokeDasharray="7 5" />

            {strommer.map((s, i) => (
              <g key={i} textAnchor="middle">
                <text x={kolonne(i)} y={20} fill={FARGE.tekst} fontSize={13} fontWeight={600}>
                  {s.navn}
                </text>
                <text x={kolonne(i)} y={42} fill={FARGE.tekst} fontSize={17} fontWeight={700}>
                  {formater(s.verdi)}
                </text>
                <text x={kolonne(i)} y={61} fill={FARGE.dempet} fontSize={13}>
                  {smal ? medFortegn(s.endring) : `endring ${medFortegn(s.endring)}`}
                </text>
              </g>
            ))}

            <g stroke={FARGE.gul} strokeWidth={2.5} strokeLinecap="round">
              {Array.from({ length: 8 }, (_, i) => {
                const v = (i * Math.PI) / 4;
                return (
                  <line
                    key={i}
                    x1={kolonne(0) + Math.cos(v) * 18}
                    y1={96 + Math.sin(v) * 18}
                    x2={kolonne(0) + Math.cos(v) * 24}
                    y2={96 + Math.sin(v) * 24}
                  />
                );
              })}
            </g>
            <circle cx={kolonne(0)} cy={96} r={13} fill={FARGE.gul} />

            <g fill={FARGE.dempet} fontSize={13} textAnchor="middle">
              <text x={kolonne(2)} y={162}>
                Atmosfæren
              </text>
            </g>

            {type === "vulkan" && (
              <g fill={FARGE.dempet}>
                {[0, 1, 2].flatMap((gap) => {
                  const fra = kolonne(gap) + 26;
                  const til = kolonne(gap + 1) - 26;
                  const antall = Math.max(2, Math.floor((til - fra) / 22));
                  return Array.from({ length: antall * 2 }, (_, j) => {
                    const rad = j % 2;
                    const i = Math.floor(j / 2);
                    return (
                      <circle
                        key={gap + "-" + j}
                        cx={fra + ((i + 0.5) / antall) * (til - fra) + (rad ? 4 : -2)}
                        cy={rad ? 222 : 208}
                        r={j % 3 === 0 ? 3.5 : 2.5}
                      />
                    );
                  });
                })}
              </g>
            )}

            {!smal && (
              <text x={(kolonne(2) + kolonne(3)) / 2} y={132} fill={FARGE.dempet} fontSize={13} textAnchor="middle">
                Toppen av atmosfæren
              </text>
            )}

            <rect x={0} y={292} width={W} height={H - 292} fill={FARGE.land} />
            <line x1={0} y1={292} x2={W} y2={292} stroke="#86a897" strokeWidth={2} />
            <rect x={kolonne(1) - isBredde / 2} y={290} width={isBredde} height={16} rx={4} fill={FARGE.tekst} stroke="#0f172a" strokeWidth={1.5} />
            <text x={W / 2} y={326} fill={FARGE.tekst} fontSize={14} textAnchor="middle">
              Jordoverflaten
            </text>

            <Pil x={kolonne(0)} fra={126} til={286} bredde={pilbredde(22, inn - 340)} farge={FARGE.gul} />
            <Pil x={kolonne(1)} fra={286} til={106} bredde={pilbredde(9, reflektert - 100)} farge={FARGE.gul} strek="10 4" />
            <Pil x={kolonne(2)} fra={178} til={286} bredde={pilbredde(17, opptatt - 240)} farge={FARGE.gronn} />
            <Pil x={kolonne(3)} fra={286} til={106} bredde={pilbredde(17, utgaaende - 240)} farge={FARGE.varm} />
          </svg>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 px-3 py-2 text-sm" aria-label="Tegnforklaring">
          <Forklaring farge={FARGE.gul} tekst="Innkommende solstråling" />
          <Forklaring farge={FARGE.gul} strek="7 3" tekst="Reflektert solstråling" />
          <Forklaring farge={FARGE.gronn} tekst="Opptatt solstråling" />
          <Forklaring farge={FARGE.varm} tekst="Utgående langbølget varmestråling" />
          <Forklaring farge={FARGE.luft} form="flate" tekst="Atmosfæren" />
          <Forklaring farge={FARGE.tekst} form="flate" tekst="Snø og is" />
          {type === "vulkan" && <Forklaring farge={FARGE.dempet} form="prikker" tekst="Vulkanske aerosoler, små svevende partikler" />}
        </ul>
        <div className="px-3 pb-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tidspunkt">
            {TIDER.map((t) => (
              <button key={t.id} type="button" aria-pressed={tid === t.id} className={knapp(tid === t.id)} onClick={() => setTid(t.id)}>
                {t.navn}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm">
            Tallene viser strålingen og endringen fra førindustriell tilstand. Forskjellene i pilbredde er forsterket, slik at du kan se dem.
            Den grønne pilen viser samlet solopptak i atmosfæren og ved overflaten. Tidsforløpet er skjematisk.
          </p>
        </div>
      </figure>

      <dl className="mt-3 grid grid-cols-1 gap-2 text-center sm:grid-cols-3" aria-live="polite">
        {[
          ["Netto λ", `${formater(lambda)} W/m² per °C`],
          ["Strålingsubalanse ved start", `${medFortegn(paadriv)} W/m²`],
          ["Likevektsendring i global middeltemperatur", `${medFortegn(likevekt)} °C`],
        ].map(([navn, verdi]) => (
          <div key={navn} className={`${PANEL} flex min-w-0 flex-col justify-between p-2`}>
            <dt className="text-sm">{navn}</dt>
            <dd className="text-xl font-semibold tabular-nums">{verdi}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <div className={`${PANEL} p-3`}>
            <label htmlFor={`${id}-paadriv`} className="flex flex-wrap justify-between gap-x-2">
              <span className="font-semibold">{type === "manuell" ? "Manuelt pådriv" : "Klimapådriv"}</span>
              <span className="font-semibold tabular-nums">{medFortegn(paadriv)} W/m²</span>
            </label>
            <input
              id={`${id}-paadriv`}
              type="range"
              min={-4}
              max={6}
              step={0.1}
              value={paadriv}
              aria-valuetext={`${medFortegn(paadriv)} watt per kvadratmeter`}
              onChange={(e) => velg("manuell", Number(e.target.value))}
              className={`ebm-glider mt-1 rounded-lg ${FOKUS}`}
              style={{ "--ebm-andel": `${(paadriv + 4) * 10}%` } as CSSProperties}
            />
            <p className="mt-1 text-sm">
              Pådrivet måles i watt per kvadratmeter (W/m²). Når du bruker glidebryteren, regnes positivt pådriv som økt drivhuseffekt og
              negativt pådriv som økt refleksjon. Det er en forenkling.
            </p>
          </div>

          <div className={`${PANEL} space-y-2 p-3`}>
            <h3 className="font-semibold">Tilbakekoblinger</h3>
            <div className="ebm-planck rounded-lg border-2 border-sky-400 p-2">
              <p className="flex flex-wrap justify-between gap-x-2 font-semibold">
                <span>Planck, alltid på</span>
                <span className="tabular-nums">{formater(PLANCK)} W/m² per °C</span>
              </p>
              <p className="text-sm">
                Den grunnleggende negative tilbakekoblingen. En varmere overflate stråler ut mer energi, slik at systemet finner en ny
                likevekt.
              </p>
            </div>
            {KOBLINGER.map((k) => {
              const pa = aktive[k.id];
              return (
                <div key={k.id}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={pa}
                    aria-describedby={`${id}-${k.id}`}
                    className={`${knapp(false)} flex w-full items-center gap-3 text-left`}
                    onClick={() => setAktive((f) => ({ ...f, [k.id]: !f[k.id] }))}
                  >
                    <svg width="40" height="22" viewBox="0 0 40 22" aria-hidden="true" className="shrink-0">
                      <rect
                        x="1"
                        y="1"
                        width="38"
                        height="20"
                        rx="10"
                        strokeWidth="1.5"
                        style={{ fill: pa ? "var(--ebm-fyll)" : "var(--ebm-tom)", stroke: pa ? "var(--ebm-fyll)" : "var(--ebm-kant)" }}
                      />
                      <circle cx={pa ? 29 : 11} cy="11" r="7" style={{ fill: pa ? "var(--ebm-knott-pa)" : "var(--ebm-knott)" }} />
                    </svg>
                    <span className="min-w-0 flex-1">
                      {k.navn}, {pa ? "på" : "av"}
                    </span>
                    <span className="tabular-nums">{medFortegn(k.verdi)}</span>
                  </button>
                  <p id={`${id}-${k.id}`} className="mt-1 text-sm">
                    {k.tekst}
                  </p>
                </div>
              );
            })}
            <p className="text-sm">
              Tallene ved bryterne er i W/m² per °C. Tilbakekoblingene virker i begge retninger. Ved avkjøling blir det mer is og mindre
              vanndamp, og avkjølingen forsterkes.
            </p>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <figure className={`${PANEL} overflow-hidden`}>
            <figcaption className="px-3 py-2 font-semibold">Temperaturendring over tid</figcaption>
            <div ref={grafRef} className="min-w-0 bg-[#0f172a]">
              <svg viewBox={`0 0 ${G} ${GH}`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-graf`}>
                <title id={`${id}-graf`}>
                  {`Temperaturendringen går mot ${medFortegn(utenLikevekt)} grader med bare Planck og mot ${medFortegn(likevekt)} grader med valgte tilbakekoblinger.`}
                </title>
                <rect width={G} height={GH} fill={FARGE.bunn} />
                <g fill={FARGE.dempet} fontSize={13}>
                  <text x={gv - 8} y={18} textAnchor="end">
                    °C
                  </text>
                  {merker.map((v) => (
                    <text key={v} x={gv - 14} y={yAv(v) + 4} textAnchor="end">
                      {formater(v, 0)}
                    </text>
                  ))}
                  <text x={gv} y={GH - 10}>
                    Start
                  </text>
                  <text x={(gv + gh) / 2} y={GH - 10} textAnchor="middle">
                    Tid, skjematisk
                  </text>
                  <text x={gh} y={GH - 10} textAnchor="end">
                    Likevekt
                  </text>
                </g>
                <g stroke={FARGE.linje} strokeWidth={1.5}>
                  <line x1={gv} y1={gt} x2={gv} y2={gb} />
                  <line x1={gv} y1={yAv(0)} x2={gh} y2={yAv(0)} />
                  {merker.map((v) => (
                    <line key={v} x1={gv - 4} y1={yAv(v)} x2={gv} y2={yAv(v)} />
                  ))}
                  <line x1={xAv(naTid)} y1={gt} x2={xAv(naTid)} y2={gb} strokeDasharray="3 5" />
                </g>
                <path d={kurve(likevekt, tau)} fill="none" stroke={kurveFarge} strokeWidth={5} />
                <path d={kurve(utenLikevekt, tauUten)} fill="none" stroke={FARGE.tekst} strokeWidth={2} strokeDasharray="7 5" />
                <circle cx={xAv(naTid)} cy={yAv(naVerdi)} r={7} fill={kurveFarge} stroke={FARGE.tekst} strokeWidth={2} />
                {!smalGraf && (
                  <g fontSize={13} fontWeight={600}>
                    <text x={gh + 11} y={yAv(sluttMed) + 4} fill={kurveFarge}>
                      {medFortegn(likevekt)} °C
                    </text>
                    {Math.abs(yAv(sluttMed) - yAv(sluttUten)) >= 17 && (
                      <text x={gh + 11} y={yAv(sluttUten) + 4} fill={FARGE.tekst}>
                        {medFortegn(utenLikevekt)} °C
                      </text>
                    )}
                  </g>
                )}
              </svg>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 px-3 py-2 text-sm" aria-label="Tegnforklaring">
              <Forklaring farge={kurveFarge} form="linje" tekst={`Med valgte tilbakekoblinger, ${medFortegn(likevekt)} °C`} />
              <Forklaring farge={FARGE.tekst} form="linje" strek="7 4" tekst={`Bare Planck, ${medFortegn(utenLikevekt)} °C`} />
            </ul>
            <p className="px-3 pb-3 text-sm">
              Punktet viser tidspunktet du har valgt. Forsterkende tilbakekoblinger gir en større endring, og det tar lengre tid å nå ny
              likevekt.
            </p>
          </figure>

          <div className={`${PANEL} p-3`}>
            <h3 className="font-semibold">Utregning</h3>
            <p className="mt-1 text-sm">
              Tallet λ (lambda) viser hvor mye strålingsubalansen endres for hver grad temperaturen stiger. Det er negativt, slik at systemet
              går mot likevekt. ΔF er pådrivet og ΔT er temperaturendringen.
            </p>
            <ol className="mt-2 space-y-2 font-semibold tabular-nums">
              <li>
                λ = {formater(PLANCK)}
                {ledd} = {formater(lambda)} W/m² per °C
              </li>
              <li>
                Ved likevekt er ΔT = −ΔF / λ = −{iUttrykk(paadriv)} / {iUttrykk(lambda)} = {medFortegn(likevekt)} °C
              </li>
              <li>
                Temperaturendring på valgt tidspunkt er ΔT = {medFortegn(dT)} °C
              </li>
              <li>
                Ubalanse = opptatt − utgående = ΔF + λ · ΔT = {formater(paadriv)} + {iUttrykk(lambda)} · {iUttrykk(dT)} ≈{" "}
                {formater(ubalanse)} W/m²
              </li>
            </ol>
            <p className="mt-2 text-sm">
              Temperaturen endrer seg raskest i begynnelsen. Deretter blir endringen mindre, fordi strålingsubalansen minker.
            </p>
          </div>

          <div className={`${PANEL} space-y-2 p-3 text-sm`}>
            <p>
              Planck og vanndamp endrer den utgående varmestrålingen, mens is-albedo endrer den reflekterte solstrålingen. For enkelhets skyld
              er hele nettovirkningen av skyer lagt til varmestrålingen.
            </p>
            <p>
              FNs klimapanel (IPCC) har 3 °C som beste anslag for oppvarmingen ved dobling av CO₂, med et sannsynlig område fra 2,5 til 4,0 °C.
            </p>
            <p>Dette er en forenklet modell med skjematiske verdier. Den er ikke et klimavarsel.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default EnergibalanseModel;
