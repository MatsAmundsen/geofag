import { useEffect, useId, useRef, useState } from "react";

type Punkt = [number, number];
type Oppsett = { start: number; base: number; pass: number; dal: number; torr: boolean };

const VARIGHET = 11;

const FORVALG: { navn: string; oppsett: Oppsett }[] = [
  { navn: "Bokens eksempel", oppsett: { start: 12, base: 1000, pass: 2000, dal: 0, torr: false } },
  { navn: "Tørr luft uten skydannelse", oppsett: { start: 12, base: 2400, pass: 2000, dal: 0, torr: true } },
  { navn: "Vestlandet mot Skjåk", oppsett: { start: 12, base: 400, pass: 2400, dal: 400, torr: false } },
];

const FARGE = { stigning: "#34d399", sky: "#38bdf8", synking: "#fb923c", hoyt: "#c4b5fd", linje: "#facc15" };

const FOKUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400";
const PANEL = "ofm-panel rounded-xl border border-slate-700 bg-slate-950";
const SKRIFT = '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif';
const TITTELSKRIFT = "Fraunces, ui-serif, Georgia, serif";

const CSS = `
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot {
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
  background: #ffffff;
  color: #0f172a;
  border-color: #cbd5e1;
}
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot .ofm-panel { background: #f8fafc; color: #0f172a; border-color: #cbd5e1; }
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot .ofm-knapp { background: #f1f5f9; color: #0f172a; border-color: #64748b; }
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot .ofm-knapp:hover { background: #e2e8f0; }
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot .ofm-valgt { border-color: #075985; box-shadow: inset 0 0 0 1px #075985; }
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot input[type="range"] { accent-color: #0284c7; }
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot button:focus-visible,
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot input:focus-visible { outline-color: #0369a1; }
html:not([data-tema="mork"]) .kapittel-lys .ofm-rot figure.ofm-panel {
  --color-background: #f8fafc;
  --color-foreground: #0f172a;
  --color-card: #f8fafc;
  --color-card-foreground: #0f172a;
  background: #f8fafc;
  color: #0f172a;
  border-color: #cbd5e1;
}
`;

function formater(verdi: number, desimaler = 0): string {
  const tall = Math.abs(verdi).toFixed(desimaler);
  const minus = verdi < 0 && Number(tall) !== 0 ? "−" : "";
  return minus + tall.replace(".", ",");
}

function grader(verdi: number): string {
  const avrundet = Math.round(verdi * 10) / 10;
  return `${formater(avrundet, Number.isInteger(avrundet) ? 0 : 1)} °C`;
}

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "ofm-valgt border-sky-400 bg-sky-400 text-slate-950"
    : "ofm-knapp border-[#94a3b8] bg-slate-800 text-slate-100 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`;
}

/* Myk overgang fra 0 til 1, og den omvendte funksjonen. */
const myk = (t: number) => t * t * (3 - 2 * t);
const omvendtMyk = (y: number) => 0.5 - Math.sin(Math.asin(1 - 2 * y) / 3);

/* Magnus-formelen for metningstrykk. Brukes bare til å velge ord om fuktigheten. */
const metningstrykk = (t: number) => 6.112 * Math.exp((17.62 * t) / (243.12 + t));

const sti = (p: Punkt[]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

function utvalg(fra: number, til: number, punkt: (u: number) => Punkt): Punkt[] {
  return Array.from({ length: 49 }, (_, i) => punkt(fra + ((til - fra) * i) / 48));
}

function Pilspiss({ u, punkt, farge }: { u: number; punkt: (u: number) => Punkt; farge: string }) {
  const [x, y] = punkt(u);
  const [ax, ay] = punkt(u - 0.004);
  const [bx, by] = punkt(u + 0.004);
  const n = Math.hypot(bx - ax, by - ay) || 1;
  const ux = (bx - ax) / n;
  const uy = (by - ay) / n;
  return (
    <polygon
      points={`${x + ux * 9},${y + uy * 9} ${x - ux * 7 - uy * 8},${y - uy * 7 + ux * 8} ${x - ux * 7 + uy * 8},${y - uy * 7 - ux * 8}`}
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
      <label htmlFor={id} className="flex flex-wrap justify-between gap-x-2 text-sm">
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
        aria-valuetext={visning}
        onChange={(e) => endre(Number(e.target.value))}
        className={`w-full accent-sky-400 ${FOKUS}`}
      />
    </div>
  );
}

function Symbol({ farge, strek, form }: { farge: string; strek?: string; form?: "rute" | "sky" | "regn" | "pakke" }) {
  return (
    <svg width="38" height="18" viewBox="0 0 38 18" aria-hidden="true" className="shrink-0">
      <rect width="38" height="18" rx="4" fill="#0f172a" />
      {form === "rute" ? (
        <path d="M19 3 L25 9 L19 15 L13 9 Z" fill={farge} />
      ) : form === "sky" ? (
        <g fill={farge}>
          <circle cx="14" cy="11" r="5" />
          <circle cx="21" cy="8" r="6" />
          <circle cx="27" cy="11" r="4" />
        </g>
      ) : form === "regn" ? (
        <path d="M15 4 L12 14 M22 4 L19 14 M29 4 L26 14" stroke={farge} strokeWidth="2.5" />
      ) : form === "pakke" ? (
        <circle cx="19" cy="9" r="6" fill={farge} />
      ) : (
        <line x1="4" y1="9" x2="34" y2="9" stroke={farge} strokeWidth="3.5" strokeDasharray={strek} />
      )}
    </svg>
  );
}

export function OverFjelletModel() {
  const id = useId().replace(/:/g, "");
  const [oppsett, setOppsett] = useState<Oppsett>(FORVALG[0].oppsett);
  const [posisjon, setPosisjon] = useState(0);
  const [spiller, setSpiller] = useState(false);
  const [hoytLag, setHoytLag] = useState(false);
  const [bredde, setBredde] = useState(720);
  const posisjonRef = useRef(0);
  const figurRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = figurRef.current;
    if (!element) return;
    const observator = new ResizeObserver(([maling]) => setBredde(maling.contentRect.width));
    observator.observe(element);
    return () => observator.disconnect();
  }, []);

  useEffect(() => {
    if (!spiller) return;
    let ramme = 0;
    let forrige: number | null = null;
    const steg = (na: number) => {
      const delta = forrige === null ? 0 : Math.min(na - forrige, 100);
      forrige = na;
      const neste = Math.min(1, posisjonRef.current + delta / 1000 / VARIGHET);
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
    if (!spiller && posisjonRef.current >= 1) settPosisjon(0);
    setSpiller(!spiller);
  };

  const { start, base, pass, dal, torr } = oppsett;
  const skyer = !torr && base < pass;
  const endre = (del: Partial<Oppsett>) => setOppsett((forrige) => ({ ...forrige, ...del }));

  /* Fysikken. Samme funksjon for luvsiden brukes av luftpakken og i sammenligningen. */
  const luvTemperatur = (h: number) => (skyer && h > base ? start - base / 100 - (0.5 * (h - base)) / 100 : start - h / 100);
  const toppTemperatur = luvTemperatur(pass);
  const leTemperatur = (h: number) => toppTemperatur + (pass - h) / 100;
  const luvVerdi = luvTemperatur(dal);
  const leVerdi = leTemperatur(dal);
  const forskjell = leVerdi - luvVerdi;
  const forskjellTekst = `${forskjell > 0.05 ? "+" : ""}${formater(forskjell, 1)} °C`;

  const bStartHoyde = pass + 1000;
  const bStart = Math.round(start - (0.6 * bStartHoyde) / 100);
  const bSlutt = bStart + (bStartHoyde - dal) / 100;

  /* Luftpakkens tilstand på valgt sted. */
  const hoydeA = (u: number) => (u <= 0.5 ? pass * myk(u * 2) : pass - (pass - dal) * myk(u * 2 - 1));
  const hoyde = Math.round(hoydeA(posisjon) / 10) * 10;
  const paToppen = Math.abs(posisjon - 0.5) < 0.006;
  const paLuv = posisjon < 0.5 || paToppen;
  const iSky = skyer && paLuv && hoyde >= base;
  const temperatur = paLuv ? luvTemperatur(hoyde) : leTemperatur(hoyde);
  const duggpunkt = torr ? start - 30 : !paLuv && skyer ? toppTemperatur : start - base / 100;
  const fuktighet = Math.min(0.97, metningstrykk(duggpunkt) / metningstrykk(temperatur));
  const fuktord =
    fuktighet >= 0.8 ? "svært fuktig" : fuktighet >= 0.65 ? "fuktig" : fuktighet >= 0.45 ? "middels fuktig" : fuktighet >= 0.25 ? "tørr" : "svært tørr";
  const utvikling = paToppen ? "" : paLuv ? ", blir fuktigere når den stiger" : ", blir tørrere når den synker";
  const fuktTekst = iSky ? "mettet, 100 prosent, med skydannelse" : `${fuktord}${utvikling}`;
  const delTekst = paToppen
    ? "På toppen av fjellpasset"
    : !paLuv
      ? "Tørradiabatisk synking på lesiden"
      : iSky
        ? "Fuktigadiabatisk stigning i skyen"
        : "Tørradiabatisk stigning på luvsiden";

  /* Figurens mål. Én enhet i viewBox svarer til omtrent én piksel. */
  const W = Math.max(300, Math.round(bredde));
  const smal = W < 520;
  const H = smal ? 410 : 450;
  const avstandTerreng = smal ? 31 : 28;
  const topp = 58;
  const bunn = H - avstandTerreng - 18;
  const venstre = 46;
  const hoyre = 8;
  const x0 = venstre + 16;
  const x1 = W - hoyre - 16;
  const hoyest = hoytLag ? bStartHoyde : Math.max(pass, torr ? 0 : base);
  const maksHoyde = Math.ceil((hoyest + 500) / 500) * 500;
  const xAv = (u: number) => x0 + u * (x1 - x0);
  const yAv = (h: number) => bunn - (h / maksHoyde) * (bunn - topp);
  const punktA = (u: number): Punkt => [xAv(u), yAv(hoydeA(u))];
  /* B tegnes litt høyere nederst på lesiden, slik at den ikke skjuler A. */
  const punktB = (u: number): Punkt => {
    const synk = u <= 0.5 ? 0 : myk(u * 2 - 1);
    return [xAv(u), yAv(bStartHoyde - (bStartHoyde - dal) * synk) - 24 * synk];
  };

  const skyStart = skyer ? 0.5 * omvendtMyk(base / pass) : 0.5;
  const luvMerke = 0.5 * omvendtMyk(dal / pass);
  const terreng: Punkt[] = [
    [venstre + 2, yAv(0) + avstandTerreng],
    ...utvalg(0, 1, punktA).map(([x, y]): Punkt => [x, y + avstandTerreng]),
    [W - hoyre, yAv(dal) + avstandTerreng],
    [W - hoyre, H],
    [venstre + 2, H],
  ];
  const merker = Array.from({ length: maksHoyde / 500 + 1 }, (_, i) => i * 500);
  const [ax, ay] = punktA(posisjon);
  const [bx, by] = punktB(posisjon);
  let passY = yAv(pass) + avstandTerreng + 44;
  /* Flytt passetiketten nedover til hele etiketten ligger inne i fjellet. */
  const inne = (x: number, y: number) => {
    const u = (x - x0) / (x1 - x0);
    return u > 0 && u < 1 && y > yAv(hoydeA(u)) + avstandTerreng + 5;
  };
  while (
    passY < H - 32 &&
    !(inne(xAv(0.5) - 53, passY) && inne(xAv(0.5) + 53, passY))
  ) {
    passY += 2;
  }

  const etapper = [
    {
      navn: `Etappe 1, tørradiabatisk opp til ${skyer ? base : pass} moh.`,
      regning: `${grader(start)} − ${formater((skyer ? base : pass) / 100)} · 1,0 °C = ${grader(luvTemperatur(skyer ? base : pass))}`,
    },
    {
      navn: skyer ? `Etappe 2, fuktigadiabatisk fra ${base} til ${pass} moh.` : "Etappe 2, fuktigadiabatisk",
      regning: skyer
        ? `${grader(luvTemperatur(base))} − ${formater((pass - base) / 100)} · 0,5 °C = ${grader(toppTemperatur)}`
        : "Ingen slik etappe, fordi det ikke dannes skyer.",
    },
    {
      navn: `Etappe 3, tørradiabatisk ned fra ${pass} til ${dal} moh.`,
      regning: `${grader(toppTemperatur)} + ${formater((pass - dal) / 100)} · 1,0 °C = ${grader(leVerdi)}`,
    },
  ];

  const erValgt = (o: Oppsett) =>
    o.torr === torr && o.start === start && o.pass === pass && o.dal === dal && (o.torr || o.base === base);

  return (
    <section
      className="ofm-rot my-8 w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
      style={{ fontFamily: SKRIFT }}
      aria-labelledby={`${id}-overskrift`}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2 id={`${id}-overskrift`} className="text-2xl font-medium" style={{ fontFamily: TITTELSKRIFT }}>
        Over fjellet
      </h2>
      <p className="mt-1">
        Føn er en forholdsvis varm og tørr vind som synker ned på lesiden av et fjell. Luvsiden er siden vinden kommer inn mot, og lesiden er
        motsatt side. Følg en luftpakke, altså en tenkt, avgrenset mengde luft, over fjellet.
      </p>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Forhåndsinnstillinger">
        {FORVALG.map((f) => (
          <button
            key={f.navn}
            type="button"
            aria-pressed={erValgt(f.oppsett)}
            className={knapp(erValgt(f.oppsett))}
            onClick={() => {
              settPosisjon(0);
              setOppsett(f.oppsett);
            }}
          >
            {f.navn}
          </button>
        ))}
      </div>
      {erValgt(FORVALG[2].oppsett) && <p className="mt-2 text-sm">Vestlandet mot Skjåk er et forenklet eksempel med skjematiske verdier.</p>}

      <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <figure className={`${PANEL} overflow-hidden`}>
            <figcaption className="px-3 py-2 font-semibold">Loddrett snitt fra vest til øst</figcaption>
            <div ref={figurRef} className="bg-[#0f172a]">
              <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-figurtittel`}>
                <title id={`${id}-figurtittel`}>
                  {`Luftpakke A stiger fra 0 moh. på luvsiden til fjellpasset i ${pass} moh. og synker til ${dal} moh. på lesiden. ${
                    skyer ? `Skybasen er i ${base} moh., med sky og regn på luvsiden.` : "Det dannes ingen skyer."
                  }${hoytLag ? " Luftpakke B synker ned fra et høyere luftlag." : ""}`}
                </title>
                <defs>
                  <clipPath id={`${id}-oversky`}>
                    <rect x={venstre} y={0} width={W - venstre} height={Math.max(0, yAv(base))} />
                  </clipPath>
                </defs>
                <rect width={W} height={H} fill="#0f172a" />

                <g fill="#f8fafc" fontSize={15} fontWeight={700}>
                  <text x={10} y={20}>
                    Luvside (vest)
                  </text>
                  <text x={W - 10} y={20} textAnchor="end">
                    Leside (øst)
                  </text>
                </g>
                {!skyer && (
                  <text x={W / 2} y={42} fill="#f8fafc" fontSize={15} textAnchor="middle">
                    Ingen skyer
                  </text>
                )}

                <g stroke="#94a3b8" strokeWidth={1.5}>
                  <line x1={venstre} y1={topp} x2={venstre} y2={bunn} />
                  {merker.map((h) => (
                    <line key={h} x1={venstre - 4} y1={yAv(h)} x2={venstre} y2={yAv(h)} />
                  ))}
                </g>
                <g fill="#cbd5e1" fontSize={14} textAnchor="end">
                  <text x={venstre - 6} y={topp - 14}>
                    moh.
                  </text>
                  {merker.map((h) => (
                    <text key={h} x={venstre - 7} y={yAv(h) + 5}>
                      {h}
                    </text>
                  ))}
                </g>

                {skyer && (
                  <g clipPath={`url(#${id}-oversky)`} fill="#475569">
                    {Array.from({ length: 8 }, (_, i) => {
                      const [x, y] = punktA(skyStart + ((0.5 - skyStart) * i) / 7);
                      return <circle key={i} cx={x} cy={y - 10} r={(smal ? 21 : 25) + (i % 2) * 5} />;
                    })}
                  </g>
                )}
                {skyer && (
                  <g stroke="#60a5fa" strokeWidth={2.5} strokeLinecap="round">
                    {Array.from({ length: 6 }, (_, i) => {
                      const [x, y] = punktA(skyStart + ((0.48 - skyStart) * (i + 0.6)) / 6);
                      return <line key={i} x1={x + 3} y1={y + 9} x2={x - 2} y2={y + avstandTerreng - 3} />;
                    })}
                  </g>
                )}

                <path d={`${sti(terreng)} Z`} fill="#1f3b2d" stroke="#86a897" strokeWidth={2} />

                {!torr && (
                  <line x1={venstre} y1={yAv(base)} x2={skyer ? xAv(skyStart) : xAv(0.5)} y2={yAv(base)} stroke="#cbd5e1" strokeWidth={1.5} strokeDasharray="7 6" />
                )}
                <line x1={xAv(luvMerke)} y1={yAv(dal)} x2={x1} y2={yAv(dal)} stroke={FARGE.linje} strokeWidth={1.5} strokeDasharray="3 5" />

                <g fill="none" strokeWidth={4}>
                  <path d={sti(utvalg(0, skyStart, punktA))} stroke={FARGE.stigning} />
                  {skyer && <path d={sti(utvalg(skyStart, 0.5, punktA))} stroke={FARGE.sky} strokeDasharray="10 5" />}
                  <path d={sti(utvalg(0.5, 1, punktA))} stroke={FARGE.synking} />
                </g>
                {skyStart > 0.08 && <Pilspiss u={skyStart / 2} punkt={punktA} farge={FARGE.stigning} />}
                {skyer && 0.5 - skyStart > 0.08 && <Pilspiss u={(skyStart + 0.5) / 2} punkt={punktA} farge={FARGE.sky} />}
                <Pilspiss u={0.68} punkt={punktA} farge={FARGE.synking} />
                <Pilspiss u={0.86} punkt={punktA} farge={FARGE.synking} />

                {[xAv(luvMerke), x1].map((x, i) => (
                  <path key={i} d={`M${x} ${yAv(dal) - 7} l7 7 l-7 7 l-7 -7 Z`} fill={FARGE.linje} stroke="#0f172a" strokeWidth={1.5} />
                ))}

                <rect x={xAv(0.5) - 49} y={passY} width={98} height={22} rx={5} fill="#0f172a" />
                <text x={xAv(0.5)} y={passY + 16} fill="#f8fafc" fontSize={14} textAnchor="middle">
                  Pass {pass} moh.
                </text>

                {hoytLag && (
                  <g>
                    <path d={sti(utvalg(0, 1, punktB))} fill="none" stroke={FARGE.hoyt} strokeWidth={3.5} strokeDasharray="3 6" strokeLinecap="round" />
                    <Pilspiss u={0.27} punkt={punktB} farge={FARGE.hoyt} />
                    <Pilspiss u={0.76} punkt={punktB} farge={FARGE.hoyt} />
                    <circle cx={bx} cy={by} r={11} fill={FARGE.hoyt} stroke="#0f172a" strokeWidth={2} />
                    <text x={bx} y={by + 5} fill="#0f172a" fontSize={14} fontWeight={700} textAnchor="middle">
                      B
                    </text>
                  </g>
                )}

                <circle cx={ax} cy={ay} r={11} fill="#f8fafc" stroke="#0f172a" strokeWidth={2} />
                <text x={ax} y={ay + 5} fill="#0f172a" fontSize={14} fontWeight={700} textAnchor="middle">
                  A
                </text>
                {[xAv(luvMerke), x1]
                  .filter((x) => Math.hypot(ax - x, ay - yAv(dal)) < 17)
                  .map((x) => (
                    <circle key={x} cx={ax} cy={ay} r={15} fill="none" stroke={FARGE.linje} strokeWidth={3} />
                  ))}
              </svg>
            </div>

            <ul className="flex flex-wrap gap-x-4 gap-y-1 px-3 py-2 text-sm" aria-label="Tegnforklaring">
              <li className="flex items-center gap-2">
                <Symbol farge={FARGE.stigning} />
                Tørradiabatisk stigning
              </li>
              {skyer && (
                <li className="flex items-center gap-2">
                  <Symbol farge={FARGE.sky} strek="9 4" />
                  Fuktigadiabatisk stigning
                </li>
              )}
              <li className="flex items-center gap-2">
                <Symbol farge={FARGE.synking} />
                Tørradiabatisk synking
              </li>
              {skyer && (
                <>
                  <li className="flex items-center gap-2">
                    <Symbol farge="#475569" form="sky" />
                    Sky
                  </li>
                  <li className="flex items-center gap-2">
                    <Symbol farge="#60a5fa" form="regn" />
                    Regn
                  </li>
                </>
              )}
              {!torr && (
                <li className="flex items-center gap-2">
                  <Symbol farge="#cbd5e1" strek="7 4" />
                  Skybase, {base} moh.
                </li>
              )}
              <li className="flex items-center gap-2">
                <Symbol farge={FARGE.linje} form="rute" />
                Sammenligning i {dal} moh.
              </li>
              <li className="flex items-center gap-2">
                <Symbol farge="#f8fafc" form="pakke" />
                Luftpakke A
              </li>
              {hoytLag && (
                <li className="flex items-center gap-2">
                  <Symbol farge={FARGE.hoyt} strek="3 5" />
                  Luftpakke B fra høyere luftlag
                </li>
              )}
            </ul>

            <div className="px-3 pb-3">
              <Glidebryter
                navn="Følg luftpakken"
                visning={`${formater(posisjon * 100)} prosent av banen`}
                min={0}
                maks={100}
                steg={1}
                verdi={Math.round(posisjon * 100)}
                endre={(v) => settPosisjon(v / 100)}
              />
              <div className="mt-1 flex flex-wrap gap-2">
                <button type="button" className={knapp(false)} onClick={spillAv}>
                  {spiller ? "Pause" : "Spill av"}
                </button>
                <button type="button" className={knapp(false)} onClick={() => settPosisjon(0)}>
                  Start på nytt
                </button>
              </div>
            </div>
          </figure>

          <div className={`${PANEL} p-3`} aria-live={spiller ? "off" : "polite"}>
            <h3 className="font-semibold">Luftpakke A akkurat nå</h3>
            <dl className="mt-1 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
              {[
                ["Høyde", `${hoyde} moh.`],
                ["Temperatur", `${formater(temperatur, 1)} °C`],
                ["Del av banen", delTekst],
                ["Relativ fuktighet", fuktTekst],
              ].map(([navn, verdi]) => (
                <div key={navn} className="min-w-0">
                  <dt className="text-sm">{navn}</dt>
                  <dd className="font-semibold tabular-nums">{verdi}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-sm">Relativ fuktighet forteller hvor nær lufta er å være mettet med vanndamp.</p>
          </div>

          <div className={`${PANEL} p-3`}>
            <h3 className="font-semibold">Samme høyde på begge sider, {dal} moh.</h3>
            <dl className="mt-2 grid grid-cols-3 gap-2 text-center">
              {[
                ["Temperatur på luvsiden", `${formater(luvVerdi, 1)} °C`],
                ["Temperatur på lesiden", `${formater(leVerdi, 1)} °C`],
                ["Forskjell", forskjellTekst],
              ].map(([navn, verdi]) => (
                <div key={navn} className="flex min-w-0 flex-col justify-between rounded-lg border border-slate-600 px-1 py-2">
                  <dt className="text-sm">{navn}</dt>
                  <dd className="text-xl font-semibold tabular-nums">{verdi}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-sm">
              Forskjellen er temperaturen på lesiden minus temperaturen på luvsiden, begge målt i {dal} moh. Det er høyden til dalbunnen på
              lesiden.
            </p>
            <p className="mt-1 text-sm">
              {skyer
                ? `I denne forenklede beregningen kommer forskjellen av at lufta avkjøles saktere over skybasen. Fra ${Math.max(base, dal)} til ${pass} moh. var lufta mettet da den steg, mens den synker umettet på lesiden.`
                : "Det dannes ingen skyer, så lufta avkjøles og varmes like mye for hver 100 m. Forskjellen er derfor 0,0 °C."}
            </p>
          </div>

          <div className={`${PANEL} p-3`}>
            <h3 className="font-semibold">Utregning for luftpakke A</h3>
            <ol className="mt-1 space-y-1">
              {etapper.map((e) => (
                <li key={e.navn}>
                  <span className="block text-sm">{e.navn}</span>
                  <span className="font-semibold tabular-nums">{e.regning}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-sm">Tallet foran gangetegnet er antall hundre meter.</p>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <div className={`${PANEL} space-y-3 p-3`}>
            <Glidebryter
              navn="Starttemperatur på luvsiden"
              visning={grader(start)}
              min={4}
              maks={22}
              steg={1}
              verdi={start}
              endre={(v) => endre({ start: v })}
            />
            <div>
              <Glidebryter
                navn="Kondensasjonshøyde (skybase)"
                visning={torr ? "Ingen kondensasjon" : `${base} moh.`}
                min={200}
                maks={2400}
                steg={100}
                verdi={torr ? 2400 : base}
                endre={(v) => endre({ base: v, torr: false })}
              />
              {!skyer && (
                <p className="rounded-lg border-2 border-sky-400 px-2 py-1 text-sm font-semibold">
                  {torr
                    ? "Ingen skyer. Lufta er for tørr til å bli mettet på vei over fjellet."
                    : "Ingen skyer. Skybasen er ikke lavere enn fjellpasset."}
                </p>
              )}
            </div>
            <Glidebryter
              navn="Høyde på fjellpasset"
              visning={`${pass} moh.`}
              min={1000}
              maks={2400}
              steg={100}
              verdi={pass}
              endre={(v) => endre({ pass: v })}
            />
            <Glidebryter
              navn="Høyde på dalbunnen på lesiden"
              visning={`${dal} moh.`}
              min={0}
              maks={800}
              steg={100}
              verdi={dal}
              endre={(v) => endre({ dal: v })}
            />
          </div>

          <div className={`${PANEL} space-y-2 p-3`}>
            <button type="button" aria-pressed={hoytLag} className={knapp(hoytLag)} onClick={() => setHoytLag(!hoytLag)}>
              Luft fra høyere luftlag
            </button>
            {hoytLag ? (
              <>
                <p>Luftpakke B er en annen luftpakke enn A. Den har ikke steget opp på luvsiden.</p>
                <dl className="grid grid-cols-2 gap-2">
                  <div className="min-w-0">
                    <dt className="text-sm">Start i {bStartHoyde} moh.</dt>
                    <dd className="text-lg font-semibold tabular-nums">{grader(bStart)}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-sm">Slutt i {dal} moh.</dt>
                    <dd className="text-lg font-semibold tabular-nums">{grader(bSlutt)}</dd>
                  </div>
                </dl>
                <p className="text-sm">Temperaturene for B er skjematiske.</p>
                <p className="text-sm">
                  Luftpakke B er tegnet litt over dalbunnen på lesiden, slik at banene til A og B ikke dekker hverandre.
                </p>
                <p>
                  Luft fra høyere luftlag varmes når den synker og presses sammen, og den relative fuktigheten synker. Føn kan derfor oppstå
                  selv uten kondensasjon og regn på luvsiden.
                </p>
                <p>Synkingen kan henge sammen med fjellbølger, som er bølger i lufta over fjellet.</p>
              </>
            ) : (
              <p className="text-sm">Slå på for å se en annen luftpakke som synker ned fra høyden over fjellet.</p>
            )}
          </div>
          <div className={`${PANEL} space-y-2 p-3`}>
            <h3 className="font-semibold">Hvorfor endrer temperaturen seg?</h3>
            <p>
              Luft som stiger, utvider seg og blir kaldere. Luft som synker, presses sammen og blir varmere. Når dette skjer uten at varme
              utveksles med omgivelsene, kaller vi det adiabatisk.
            </p>
            <p>Umettet luft endrer temperaturen tørradiabatisk, med 1,0 °C per 100 m.</p>
            <p>
              Mettet luft som stiger, avkjøles fuktigadiabatisk, med 0,5 °C per 100 m. Kondensasjon, der vanndamp blir til dråper, frigjør
              varme.
            </p>
            {skyer && <p>Nedbøren fjerner vann fra lufta på luvsiden. På lesiden synker lufta, og skyene løses opp.</p>}
            <p className="text-sm">Terrenget og luftbanene er skjematiske. Terrenget er tegnet litt under banen, så banen synes tydelig.</p>
          </div>

        </div>
      </div>
    </section>
  );
}

export default OverFjelletModel;
