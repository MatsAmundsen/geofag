import { useEffect, useId, useState } from "react";
import { ModelFrame, ModelNote, ModelPanel, ModelTab } from "@/components/models/model-chrome";
import { useBoxWidth, useInView } from "@/components/diagrams/isbre-kit";
import { useChoiceAnnouncement } from "@/components/diagrams/use-motion";
import {
  BREDDER,
  MANEDER,
  REGN_INDIA,
  REGN_NORD,
  REGN_SOR,
  breddeTekst,
  dagForPosisjon,
  dagligInnstralingManed,
  deklinasjon,
  deklinasjonTekst,
  monsunFase,
  relativtAreal,
  savanneStatus,
  solIHorisonten,
  solUnderHorisonten,
  sesongNavn,
  sesongSteg,
  solhoydeMiddag,
  tall,
  tallGrad,
  type Fane,
} from "./insolation-itcz-fysikk";
import { Banefigur, Energibalanse, Globus, InnstralingFigur, InnstralingManedFigur, ItczKart, RegnMini, StraaleSnitt } from "./insolation-itcz-tegn";

const STEG_MANED = [2, 5, 8, 11] as const;
const FOKUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export function InsolationItczModel() {
  const id = useId().replace(/:/g, "");
  const [pos, setPos] = useState(2);
  const [bredde, setBredde] = useState(60);
  const [fane, setFane] = useState<Fane>("areal");
  const [monsunFaseAnim, setMonsunFaseAnim] = useState(0);
  const [spiller, setSpiller] = useState(false);
  const varsel = useChoiceAnnouncement(spiller);
  const [boksRef, boksBredde] = useBoxWidth<HTMLDivElement>();
  const [synRef, synlig] = useInView<HTMLDivElement>();
  const maalt = boksBredde > 0;
  const smal = boksBredde > 0 && boksBredde < 640;

  const maned = Math.round(pos) % 12;
  const dag = dagForPosisjon(pos);
  const dekl = deklinasjon(dag);
  const hoyde = solhoydeMiddag(bredde, dekl);
  const areal = relativtAreal(hoyde);
  const q = dagligInnstralingManed(bredde, pos);
  const qEkv = dagligInnstralingManed(0, pos);
  const steg = sesongSteg(maned);
  const monsun = monsunFase(maned);
  const jevndogn = maned === 2 || maned === 8;

  useEffect(() => {
    const applyHash = () => {
      if (window.location.hash === "#itcz-og-monsun") {
        setFane("itcz");
        document.getElementById("solinnstraling-itcz")?.scrollIntoView({ block: "start" });
      }
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  useEffect(() => {
    if (!spiller || !synlig) return;
    let ramme = 0;
    let forrige: number | null = null;
    const tick = (tid: number) => {
      const dt = forrige === null ? 0 : Math.min((tid - forrige) / 1000, 0.1);
      forrige = tid;
      setPos((p) => (p + dt / 2.2) % 12);
      setMonsunFaseAnim((f) => (f + dt * 0.35) % 1);
      ramme = requestAnimationFrame(tick);
    };
    ramme = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ramme);
  }, [spiller, synlig]);

  const stoppOgFest = () => {
    setSpiller(false);
    setPos((p) => Math.round(p) % 12);
  };

  const velgManed = (m: number) => {
    setSpiller(false);
    varsel.choose(() => setPos(m));
  };

  const veksleAnimasjon = () => {
    if (spiller) stoppOgFest();
    else setSpiller(true);
  };

  const velgSteg = (n: number) => {
    velgManed(STEG_MANED[n - 1]);
  };

  const overgang =
    maned === 3
      ? "April ligger mellom steg 1, marsjevndøgn, og steg 2, nordlig sommer."
      : maned === 7
        ? "August ligger mellom steg 2, nordlig sommer, og steg 3, septemberjevndøgn."
        : maned === 9
          ? "Oktober ligger mellom steg 3, septemberjevndøgn, og steg 4, nordlig vinter."
          : "";
  const nabosteg = maned === 3 ? [1, 2] : maned === 7 ? [2, 3] : maned === 9 ? [3, 4] : [];

  const jevndognEllerSolverv = maned === 2 || maned === 5 || maned === 8 || maned === 11;
  const stegTekst = spiller
    ? MANEDER[maned]
    : steg === 5
      ? `${MANEDER[maned]}, overgang`
      : jevndognEllerSolverv
        ? `${steg}. ${sesongNavn(steg)}`
        : `${MANEDER[maned]}, ${sesongNavn(steg).toLowerCase()}`;
  const horisont = solIHorisonten(hoyde);
  const natt = solUnderHorisonten(hoyde);
  const polHoyde = solhoydeMiddag(90, dekl);
  const statusRa =
    fane === "areal"
      ? natt
        ? `${stegTekst}. Ved ${breddeTekst(bredde)} står solen under horisonten ved middag. Deklinasjonen er ${deklinasjonTekst(dekl)}.`
        : horisont
          ? `${stegTekst}. Ved ${breddeTekst(bredde)} står solen i horisonten ved middag. Dette er overgangen mellom polardag og polarnatt.`
          : `${stegTekst}. Solen står i senit ved ${deklinasjonTekst(dekl)}. Ved ${breddeTekst(bredde)} er solhøyden ${tallGrad(hoyde)}, og samme strålebunt dekker ${tall(areal)} ganger så stort areal som ved senit.`
      : fane === "inn"
        ? `${stegTekst}. Daglig middelinnstråling ved toppen av atmosfæren er ${tall(q, 0)} W/m² ved ${breddeTekst(bredde)} og ${tall(qEkv, 0)} W/m² ved ekvator.`
        : monsun === "sommer"
          ? maned === 6
            ? `${stegTekst}. ITCZ ligger nord for ekvator, lengst nord over Sør-Asia. Fuktig luft strømmer inn over India.`
            : `${stegTekst}. ITCZ ligger nord for ekvator. I ${MANEDER[maned].toLowerCase()} ligger monsuntrauet over Sør-Asia litt sør for juliposisjonen. Fuktig luft strømmer inn over India.`
          : monsun === "vinter"
            ? `${stegTekst}. ITCZ ligger sør for ekvator. Tørrere luft strømmer ut fra Asia.`
            : maned === 8
              ? `${stegTekst}. ITCZ er på vei sørover fra sommerposisjonen. Monsunen skifter retning, og pilene er derfor borte.`
              : `${stegTekst}. ITCZ ligger nær ekvator, og monsunen skifter retning.`;
  const status = overgang && !spiller ? `${statusRa} ${overgang}` : statusRa;

  const kortAreal = [
    {
      kicker: "Senit",
      farge: "text-primary",
      tittel: `Solen står i senit ved ${deklinasjonTekst(dekl)}`,
      tekst: "Deklinasjonen er breddegraden der solen står rett over hodet ved middag. Den flytter seg fordi jordaksen heller 23,4°.",
      fot: "Vendekretsene ligger ved 23,4° N og 23,4° S.",
    },
    {
      kicker: "Solhøyde",
      farge: "text-amber-500",
      tittel: natt ? "Polarnatt ved valgt bredde" : horisont ? "Solen i horisonten ved valgt bredde" : `Solhøyde ${tallGrad(hoyde)}`,
      tekst: natt
        ? "Når solen ikke kommer over horisonten, blir innstrålingen null. Det skjer ved polen i vinterhalvåret."
        : horisont
          ? "Ved jevndøgn står solen i horisonten ved polen. Strålene kommer langs bakken, og innstrålingen er nesten null."
          : "Solhøyden er vinkelen mellom solstrålene og horisonten ved middag. Lav sol sprer samme energi over et større areal.",
      fot: `Eksempel, ${breddeTekst(bredde)} i ${MANEDER[maned].toLowerCase()}.`,
    },
    {
      kicker: "Areal",
      farge: "text-rose-500",
      tittel: natt ? "Ingen strålebunt treffer flaten" : horisont ? "Strålebunten blir svært bred" : `Relativt areal ${tall(areal)}`,
      tekst: horisont
        ? "Strålebunten blir svært bred fordi strålene kommer nesten parallelt med bakken."
        : "De hvite strekene viser at buntene er like brede, målt vinkelrett på strålene. Den oransje streken viser arealet på bakken.",
      fot: "Tallene gjelder middag og ser bort fra atmosfæren.",
    },
  ];

  const kortInn = [
    {
      kicker: "Daglig middel",
      farge: "text-primary",
      tittel: `${tall(q, 0)} W/m²`,
      tekst: "Tallet er innstrålingen ved toppen av atmosfæren, midlet over hele døgnet. Solkonstanten er 1361 W/m².",
      fot: `Valgt sted er ${breddeTekst(bredde)} i ${MANEDER[maned].toLowerCase()}.`,
    },
    {
      kicker: "Ekvator",
      farge: "text-amber-500",
      tittel: `${tall(qEkv, 0)} W/m²`,
      tekst: jevndogn
        ? `I ${MANEDER[maned].toLowerCase()} ligger døgnets middel ved ekvator rundt 430 W/m². Tropene får mer solenergi enn de sender ut som varmestråling.`
        : `I ${MANEDER[maned].toLowerCase()} er døgnets middel ved ekvator ${tall(qEkv, 0)} W/m². Ved jevndøgn ligger det rundt 430 W/m².`,
      fot: "Sammenlign med kurven for valgt måned.",
    },
    {
      kicker: "Polen",
      farge: "text-rose-500",
      tittel: solIHorisonten(polHoyde)
        ? "Om lag 0 W/m², overgang mellom polardag og polarnatt"
        : dagligInnstralingManed(90, pos) < 1
          ? "Polarnatt, om lag 0 W/m²"
          : `${tall(dagligInnstralingManed(90, pos), 0)} W/m²`,
      tekst: "Ved sommersolverv får nordpolen om lag 524 W/m² fordi solen er oppe hele døgnet. Ved vintersolverv er innstrålingen null.",
      fot: "Jorda heller like mye hele året.",
    },
  ];

  const kortItcz = [
    {
      kicker: "Savanne 12,4° N",
      farge: "text-primary",
      tittel: savanneStatus(true, maned),
      tekst:
        savanneStatus(true, maned) === "Regntid"
          ? "Regnbåndet ligger over eller nær den nordlige savannen."
          : savanneStatus(true, maned) === "Tørketid"
            ? "Regnbåndet ligger langt mot sør."
            : "Regnbåndet er på vei mot nord eller sør.",
      fot: "A er Ouagadougou, 12,4° N. Stolpene er WMO-normaler 1991–2020.",
      niva: REGN_NORD,
    },
    {
      kicker: "Savanne 13° S",
      farge: "text-amber-500",
      tittel: savanneStatus(false, maned),
      tekst:
        savanneStatus(false, maned) === "Regntid"
          ? "Regnbåndet ligger over eller nær den sørlige savannen."
          : savanneStatus(false, maned) === "Tørketid"
            ? "Regnbåndet ligger langt mot nord."
            : "Regnbåndet er på vei mot nord eller sør.",
      fot: "B er Ndola, 13° S. Stolpene er WMO-normaler 1991–2020.",
      niva: REGN_SOR,
    },
    {
      kicker: "India",
      farge: "text-rose-500",
      tittel: monsun === "sommer" ? "Sommermonsun" : monsun === "vinter" ? "Vintermonsun" : "Overgangstid",
      tekst:
        monsun === "sommer"
          ? "Fuktig luft strømmer fra sørvest over Det indiske hav. Landet i Asia er varmt, med lavere lufttrykk."
          : monsun === "vinter"
            ? "Tørrere luft strømmer fra nordøst ut mot havet. Landet er kaldere, med høyere lufttrykk."
            : "Vindsystemet skifter retning. Pilene er derfor borte i overgangsmånedene.",
      fot: "C er Mumbai (Colaba). Stolpene er WMO-normaler 1991–2020.",
      niva: REGN_INDIA,
    },
  ];

  const kort = fane === "itcz" ? kortItcz : fane === "inn" ? kortInn : kortAreal;

  return (
    <div
      id="solinnstraling-itcz"
      ref={(el) => {
        boksRef.current = el;
        synRef.current = el;
      }}
    >
      <ModelFrame
        stackHeader
        kicker="Interaktiv klimamodell"
        title="Figur 3.1 – Solinnstråling, årstider og ITCZ"
        lead="Juster måned og breddegrad. Sammenlign solhøyde og areal ved ekvator og 60° N, les innstrålingen i W/m², og følg ITCZ og monsunen gjennom året."
        toolbar={
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Faner i figur 3.1">
            <ModelTab active={fane === "areal"} onClick={() => varsel.choose(() => setFane("areal"))}>
              Solinnstråling og areal
            </ModelTab>
            <ModelTab active={fane === "inn"} onClick={() => varsel.choose(() => setFane("inn"))}>
              Innstråling etter breddegrad
            </ModelTab>
            <ModelTab active={fane === "itcz"} onClick={() => varsel.choose(() => setFane("itcz"))}>
              ITCZ og monsun
            </ModelTab>
          </div>
        }
      >
        <div className="mb-4 grid gap-4 rounded-xl border border-border bg-background/60 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Måned</span>
              <span className="font-mono text-primary">{MANEDER[maned]}</span>
            </div>
            <input
              type="range"
              min={0}
              max={11}
              step={1}
              value={maned}
              aria-label="Måned"
              aria-valuetext={MANEDER[maned]}
              onChange={(e) => velgManed(Number(e.target.value))}
              onPointerUp={(e) => velgManed(Number((e.target as HTMLInputElement).value))}
              className={`mt-2 w-full cursor-pointer accent-primary ${FOKUS}`}
            />
            <span className="text-[11px] text-muted-foreground">Dra for å flytte senit, skygge og ITCZ.</span>
          </div>
          {fane !== "itcz" && (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Breddegrad</span>
                <span className="font-mono text-primary">{breddeTekst(bredde)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                step={15}
                value={bredde}
                aria-label="Breddegrad"
                aria-valuetext={breddeTekst(bredde)}
                onChange={(e) => setBredde(Number(e.target.value))}
                className={`mt-2 w-full cursor-pointer accent-primary ${FOKUS}`}
              />
              <span className="text-[11px] text-muted-foreground">Steg på 15° fra ekvator til nordpolen.</span>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold">Hurtigvalg</p>
            <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Hurtigvalg for måned">
              {[0, 2, 5, 6, 11].map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={maned === m}
                  onClick={() => velgManed(m)}
                  className={`min-h-8 rounded-full border px-2.5 py-1 text-xs font-semibold ${FOKUS} ${
                    maned === m ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-muted/60"
                  }`}
                >
                  {MANEDER[m]}
                </button>
              ))}
            </div>
          </div>
          {fane !== "itcz" && (
            <div>
              <p className="text-xs font-semibold">Breddevalg</p>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Valgt breddegrad">
                {BREDDER.filter((b) => b === 0 || b === 30 || b === 60 || b === 90).map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={bredde === b}
                    onClick={() => setBredde(b)}
                    className={`min-h-8 rounded-full border px-2.5 py-1 text-xs font-semibold ${FOKUS} ${
                      bredde === b ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-muted/60"
                    }`}
                  >
                    {b === 0 ? "0° (ekvator)" : `${b}° N`}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mb-2 flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Steg gjennom året">
            {STEG_MANED.map((m, i) => {
              const n = i + 1;
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={steg === n}
                  onClick={() => velgSteg(n)}
                  className={`min-h-8 rounded-full border px-2.5 py-1 text-xs font-semibold ${FOKUS} ${
                    steg === n
                      ? "border-primary bg-primary text-primary-foreground"
                      : nabosteg.includes(n)
                        ? "border-primary bg-primary/20 text-foreground"
                        : "border-border/80 bg-muted/60"
                  }`}
                >
                  {n} {sesongNavn(n)}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={`min-h-8 rounded-lg border border-border bg-secondary px-3 py-2 text-sm font-medium ${FOKUS}`}
              onClick={() => veksleAnimasjon()}
            >
              {spiller ? "⏸ Pause animasjon" : "▶ Start animasjon"}
            </button>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground" aria-live={varsel.livePlaying ? "off" : "polite"}>
            {status}
          </p>
        </div>

        <div className={`overflow-hidden rounded-xl border border-border bg-[#0a1118] p-2 sm:p-3 ${spiller ? "motion-unlocked" : ""}`}>
          {!maalt && <div className="min-h-[28rem]" aria-hidden="true" />}
          {maalt && fane === "areal" && (
            <div className="grid gap-3">
              <div className={`grid gap-3 ${smal ? "grid-cols-1" : "grid-cols-[1.2fr_0.8fr]"}`}>
                <Globus id={`${id}-g`} pos={pos} bredde={bredde} smal={smal} />
                <div className="grid gap-3">
                  <StraaleSnitt id={`${id}-senit`} bredde={dekl} dekl={dekl} tittel="Referanse, solen i senit" />
                  <StraaleSnitt id={`${id}-valgt`} bredde={bredde} dekl={dekl} tittel="Valgt breddegrad" />
                </div>
              </div>
              <div className={`grid gap-3 ${smal ? "grid-cols-1" : "grid-cols-2"}`}>
                <Banefigur pos={pos} smal={smal} />
                <div className="rounded-lg border border-slate-700 bg-[#12110f] p-3 text-sm leading-relaxed text-slate-200">
                  <p className="font-semibold">Slik ser du helningen i 3D</p>
                  <p className="mt-2 text-slate-300">
                    Se jordaksen fra siden. Den peker samme vei hele året. I juni heller nordenden mot solen, og i desember heller den bort.
                    Banefiguren viser at jorda ikke er nærmere solen om sommeren.
                  </p>
                </div>
              </div>
            </div>
          )}
          {maalt && fane === "inn" && (
            <div>
              <InnstralingFigur id={`${id}-inn`} pos={pos} bredde={bredde} smal={smal} />
              <InnstralingManedFigur pos={pos} bredde={bredde} smal={smal} />
              <div className="mt-3">
                <Energibalanse smal={smal} />
              </div>
            </div>
          )}
          {maalt && fane === "itcz" && (
            <div id="itcz-og-monsun">
              <ItczKart id={`${id}-kart`} pos={pos} fase={spiller && synlig ? monsunFaseAnim : 0} smal={smal} />
              <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 px-1 text-sm text-slate-200 sm:grid-cols-3">
                <li className="flex items-center gap-2">
                  <span className="inline-block h-0.5 w-6 bg-white" aria-hidden="true" />
                  Hvit linje er ITCZ
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-block h-3 w-6 rounded-sm bg-sky-300/70" aria-hidden="true" />
                  Blått bånd er regnbåndet
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-slate-900" aria-hidden="true">A</span>
                  A Ouagadougou
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-slate-900" aria-hidden="true">B</span>
                  B Ndola
                </li>
                <li className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-slate-900" aria-hidden="true">C</span>
                  C Mumbai
                </li>
                {monsun === "sommer" && (
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-0.5 w-6 bg-emerald-400" aria-hidden="true" />
                    Grønn pil er sommermonsun
                  </li>
                )}
                {monsun === "vinter" && (
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-0.5 w-6 bg-amber-400" aria-hidden="true" />
                    Gul pil er vintermonsun
                  </li>
                )}
              </ul>
              <p className="mt-2 px-1 text-xs text-slate-300">Kartutsnittet går fra 70° N til 55° S. Kartet er ikke i målestokk for areal.</p>
              <div className="mt-1 space-y-1 px-1 text-xs text-slate-300">
                <p>
                  Kilde: Natural Earth. (u.å.). <em>Natural Earth</em>. https://www.naturalearthdata.com
                </p>
                <p>
                  World Meteorological Organization. (2023). <em>WMO climatological standard normals 1991–2020</em> [Datasett]. NOAA National
                  Centers for Environmental Information. https://doi.org/10.25921/800j-vn07
                </p>
              </div>
            </div>
          )}
        </div>
        {fane === "areal" && (
          <p className="mt-2 text-xs text-muted-foreground">
            Jordaksen heller alltid 23,4°. Kloden er sett fra siden, med solen til venstre.
          </p>
        )}
        {fane === "inn" && (
          <p className="mt-2 text-xs text-muted-foreground">
            Innstrålingen er daglig middel ved toppen av atmosfæren. Fargestolpen går fra 0 til 560 W/m².
          </p>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kort.map((k) => (
            <ModelPanel key={k.kicker}>
              <p className={`text-xs font-semibold uppercase tracking-wider ${k.farge}`}>{k.kicker}</p>
              <p className="mt-1 text-base font-semibold">{k.tittel}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{k.tekst}</p>
              {"niva" in k ? <RegnMini niva={k.niva as number[]} maned={maned} navn={k.kicker} /> : null}
              <div className="mt-3 border-t border-border/50 pt-2 text-xs text-muted-foreground">{k.fot}</div>
            </ModelPanel>
          ))}
        </div>

        <div className="mt-4">
          <ModelNote title="Les mer" tone="teal">
            <p>
              Årstidene skyldes helningen, ikke avstanden til solen. Tropene får mer energi enn de sender ut, og luft og hav flytter varme mot polene.
              ITCZ flytter seg mot den halvkulen der oppvarmingen er sterkest, og lenger over land enn over hav.
            </p>
          </ModelNote>
        </div>
        <div className="mt-3">
          <ModelNote title="Eksamenstips" tone="warm">
            <p>
              Sammenlign 0° og 60° N i mars. Forklar med solhøyde, areal og daglig innstråling. Bytt deretter mellom januar og juli, og si hvor
              regnbåndet ligger ved A, B og C.
            </p>
          </ModelNote>
        </div>
      </ModelFrame>
    </div>
  );
}

export default InsolationItczModel;
