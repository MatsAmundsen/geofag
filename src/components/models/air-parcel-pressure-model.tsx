import { useEffect, useId, useState } from "react";
import { ModelFrame, ModelPanel, ModelTab } from "@/components/models/model-chrome";
import { useBoxWidth, useInView } from "@/components/diagrams/isbre-kit";
import { useAnimationPlaying, useChoiceAnnouncement } from "@/components/diagrams/use-motion";
import {
  MAKS,
  beregnLuftpakke,
  pakkeFart,
  skyVekst,
  styrkeFraTrykk,
  tall,
  vindFart,
  type Modus,
  type Sesong,
} from "./air-parcel-pressure-fysikk";
import {
  Barometer,
  Isobarkart,
  Temperaturprofil,
  Tverrsnitt,
  TverrsnittListe,
  type SceneInn,
} from "./air-parcel-pressure-tegn";

function stegHoyder(lav: boolean, vinter: boolean, fuktig: boolean, skybase: number): number[] {
  if (lav) {
    const under = skybase > 80 ? Math.round(Math.min(skybase * 0.5, skybase - 50) / 50) * 50 : 50;
    if (fuktig && skybase <= MAKS) {
      const sky = Math.min(MAKS - 100, Math.max(50, Math.round(skybase / 50) * 50));
      const underH = Math.min(sky - 50, Math.max(50, under));
      const over = Math.min(MAKS - 50, Math.max(sky + 50, Math.round((sky + MAKS) / 2 / 50) * 50));
      return [0, underH, sky, over, MAKS];
    }
    return [0, 1000, 2000, MAKS];
  }
  if (vinter) return [MAKS, 1800, 800, 200];
  return [MAKS, 2000, 1000, 0];
}

function naermesteSteg(h: number, hoyder: number[]): number {
  let best = 0;
  let avstand = Infinity;
  hoyder.forEach((hoyde, i) => {
    const d = Math.abs(hoyde - h);
    if (d <= avstand) {
      avstand = d;
      best = i;
    }
  });
  return best + 1;
}

function stegEtikett(n: number, lav: boolean, fuktig: boolean, skybase: number, antall: number): string {
  if (n === 1) return "1 Start";
  if (n === 2) return "2 Underveis";
  if (n === antall) return `${n} Slutt`;
  if (lav && fuktig && skybase <= MAKS && n === 3) return "3 Ved skybasen";
  if (lav && fuktig && skybase <= MAKS && n === 4) return "4 Over skybasen";
  if (lav && fuktig) return "3 Over 3000 m";
  return "3 Videre";
}

function paaSteg(h: number, hoyder: number[]): boolean {
  return hoyder.some((hoyde) => Math.abs(hoyde - h) < 1);
}

function hoydeTekst(lav: boolean, fuktig: boolean, skybase: number, h: number, forklaring: string): string {
  if (lav && fuktig && skybase <= MAKS && h > skybase) {
    return "Luftpakken er over skybasen. Skyen vokser, og vanndampen kondenserer til skydråper.";
  }
  if (lav && h > 0 && (!fuktig || h < skybase || skybase > MAKS)) {
    if (!fuktig) return "Luftpakken stiger. Lufta er tørr, så himmelen holder seg klar.";
    if (skybase > MAKS) return "Luftpakken stiger. Skybasen ligger over 3000 m, så det dannes ingen sky i figuren.";
    return "Luftpakken stiger, utvider seg og avkjøles 1,0 °C per 100 m.";
  }
  return forklaring;
}

function stegTekst(
  steg: number,
  lav: boolean,
  vinter: boolean,
  fuktig: boolean,
  skybase: number,
  forklaring: string,
  antall: number,
): string {
  if (lav) {
    if (steg === 1) return "1. Luftpakken ligger ved bakken. I lavtrykket strømmer luft inn langs bakken og stiger.";
    if (steg === 2) return "2. Luftpakken utvider seg når lufttrykket avtar, og avkjøles 1,0 °C per 100 m.";
    if (steg === 3) {
      if (fuktig && skybase <= MAKS) {
        return `3. Ved skybasen ${tall(skybase, 0)} m er lufta mettet, og vanndampen kondenserer til skydråper.`;
      }
      if (fuktig) return "3. Skybasen ligger over 3000 m, så det dannes ingen sky i figuren.";
      return "3. Lufta er tørr, så himmelen holder seg klar selv om pakken stiger.";
    }
    if (fuktig && skybase <= MAKS && steg === 4) {
      return "4. Over skybasen vokser skyen, og vanndampen kondenserer til skydråper.";
    }
    return `${antall}. ${forklaring}`;
  }
  if (steg === 1) return "1. Luftpakken ligger ved 3000 m. I høytrykket strømmer luft sammen i høyden og synker.";
  if (steg === 2) return "2. Luftpakken synker, presses sammen og varmes opp 1,0 °C per 100 m.";
  if (steg === 3) {
    if (vinter) return "3. Den synkende luftpakken presses sammen, varmes opp og blir tørrere ned til 400 m.";
    return "3. Relativ fuktighet faller, og derfor gir høytrykk ofte klarvær.";
  }
  if (vinter) return "4. Nede i det kalde laget øker temperaturen oppover. Dette er en bakkeinversjon.";
  return `4. ${forklaring}`;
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

  const vind = useAnimationPlaying();
  const varsel = useChoiceAnnouncement(spiller || vind.playing);
  const [boksRef, bredde] = useBoxWidth<HTMLDivElement>();
  const [synRef, synlig] = useInView<HTMLDivElement>();
  const smal = (bredde || 800) < 640;

  const lav = modus === "lav";
  const vinter = !lav && sesong === "vinter";
  const sommer = !lav && sesong === "sommer";
  const styrke = styrkeFraTrykk(trykk);
  const h = lav ? strekning : MAKS - strekning;
  const fys = beregnLuftpakke({ modus, sesong, fuktig, starttemp, vintertemp, duggLav, avstandTopp, h });
  const hoyder = stegHoyder(lav, vinter, fuktig, fys.skybase);

  useEffect(() => {
    if (!spiller || !synlig) return;
    let ramme = 0;
    let forrige: number | null = null;
    const tick = (tid: number) => {
      const dt = forrige === null ? 0 : Math.min((tid - forrige) / 1000, 0.1);
      forrige = tid;
      setStrekning((s) => Math.min(MAKS, s + dt * pakkeFart(styrke)));
      ramme = requestAnimationFrame(tick);
    };
    ramme = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ramme);
  }, [spiller, styrke, synlig]);

  useEffect(() => {
    if (!vind.playing || !synlig) return;
    let ramme = 0;
    let forrige: number | null = null;
    const tick = (tid: number) => {
      const dt = forrige === null ? 0 : Math.min((tid - forrige) / 1000, 0.1);
      forrige = tid;
      setFase((f) => (f + dt * vindFart(styrke)) % 1);
      ramme = requestAnimationFrame(tick);
    };
    ramme = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(ramme);
  }, [vind.playing, styrke, synlig]);

  useEffect(() => {
    if (strekning >= MAKS) setSpiller(false);
  }, [strekning]);

  const nullstill = () => {
    setSpiller(false);
    setStrekning(0);
    setFase(0);
  };

  const settHoyde = (v: number) => {
    setSpiller(false);
    setStrekning(lav ? v : MAKS - v);
  };

  const velgSteg = (n: number) => {
    const mal = hoyder[n - 1] ?? (lav ? 0 : MAKS);
    varsel.choose(() => {
      settHoyde(mal);
    });
  };

  const scene: SceneInn = {
    id,
    lav,
    vinter,
    sommer,
    fuktig,
    h,
    temp: fys.temp,
    skybase: fys.skybase,
    mettetLav: fys.mettetLav,
    skyrest: fys.skyrest,
    vekst: skyVekst(h, fys.skybase),
    fase: vind.playing && synlig ? fase : 0,
    trykk,
    styrke,
    smal,
    vintertemp,
  };

  const aktivtSteg = naermesteSteg(h, hoyder);
  const status = paaSteg(h, hoyder)
    ? stegTekst(aktivtSteg, lav, vinter, fuktig, fys.skybase, fys.forklaring, hoyder.length)
    : hoydeTekst(lav, fuktig, fys.skybase, h, fys.forklaring);
  const trykksystem = lav
    ? "Lufta stiger i midten. Ved bakken strømmer luft inn, og i høyden strømmer den fra hverandre. Vinden går i spiral inn mot L, mot urviseren."
    : "Lufta synker i midten. Ved bakken strømmer luft ut, og i høyden strømmer den sammen. Vinden går i spiral ut fra H, med urviseren.";
  const vaer = lav
    ? fuktig
      ? fys.mettetLav
        ? "Skyen vokser over den flate skybasen, og det kan falle nedbør. Større trykkforskjell gir tettere isobarer og sterkere vind."
        : fys.skybase <= MAKS
          ? `Skyen begynner å vokse når pakken når skybasen ${tall(fys.skybase, 0)} m over bakken.`
          : "Skybasen ligger over 3000 m, så det dannes ingen sky i figuren."
      : "Lufta er tørr, så himmelen holder seg klar selv om pakken stiger."
    : vinter
      ? "Om vinteren kan et høytrykk gi bakkeinversjon. På Røros og Finnmarksvidda kan kald luft, tåke og vedrøyk bli liggende i dalbunnen."
      : "Synkende luft varmes opp, relativ fuktighet faller, og skyene løses opp. Sommerhøytrykk gir ofte klarvær.";

  return (
    <div
      id="modell-a"
      ref={(el) => {
        boksRef.current = el;
        synRef.current = el;
      }}
    >
      <ModelFrame
        stackHeader
        kicker="Interaktiv værmodell"
        title="Figur 2.3 – Lavtrykk, høytrykk og luftpakker"
        lead="Juster høyde, temperatur, duggpunkt og trykkforskjell. Velg lavtrykk eller høytrykk, og fuktig eller tørr luft. Følg luftpakken i tverrsnittet og les isobarkartet."
        toolbar={
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Trykksystem og luft">
            <ModelTab
              active={lav}
              onClick={() =>
                varsel.choose(() => {
                  setModus("lav");
                  nullstill();
                })
              }
            >
              Lavtrykk
            </ModelTab>
            <ModelTab
              active={!lav}
              onClick={() =>
                varsel.choose(() => {
                  setModus("hoy");
                  nullstill();
                })
              }
            >
              Høytrykk
            </ModelTab>
            {!lav && (
              <>
                <ModelTab
                  active={sesong === "sommer"}
                  onClick={() =>
                    varsel.choose(() => {
                      setSesong("sommer");
                      nullstill();
                    })
                  }
                >
                  Sommer
                </ModelTab>
                <ModelTab
                  active={sesong === "vinter"}
                  onClick={() =>
                    varsel.choose(() => {
                      setSesong("vinter");
                      nullstill();
                    })
                  }
                >
                  Vinter (bakkeinversjon)
                </ModelTab>
              </>
            )}
            <ModelTab
              active={fuktig}
              onClick={() =>
                varsel.choose(() => {
                  setFuktig(true);
                  setDuggLav(7);
                  setAvstandTopp(0);
                })
              }
            >
              Fuktig luft
            </ModelTab>
            <ModelTab
              active={!fuktig}
              onClick={() =>
                varsel.choose(() => {
                  setFuktig(false);
                  setDuggLav(-20);
                  setAvstandTopp(12);
                })
              }
            >
              Tørr luft
            </ModelTab>
          </div>
        }
      >
        <div className="mb-6 grid gap-4 rounded-xl border border-border bg-background/60 p-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Høyde</span>
              <span className="font-mono text-primary">{tall(h, 0)} m</span>
            </div>
            <input
              type="range"
              min={0}
              max={MAKS}
              step={50}
              value={Math.round(h / 50) * 50}
              aria-label="Høyde"
              aria-valuetext={`${tall(h, 0)} m`}
              onChange={(e) => settHoyde(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer accent-primary"
            />
            <span className="text-[11px] text-muted-foreground">Dra for å følge luftpakken fra 0 til 3000 m.</span>
          </div>
          <div>
            {vinter ? (
              <>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Temperatur ved bakken om vinteren</span>
                  <span className="font-mono text-primary">{tall(vintertemp, 0)} °C</span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={5}
                  step={1}
                  value={vintertemp}
                  aria-label="Temperatur ved bakken om vinteren"
                  aria-valuetext={`${tall(vintertemp, 0)} °C`}
                  onChange={(e) => setVintertemp(Number(e.target.value))}
                  className="mt-2 w-full cursor-pointer accent-primary"
                />
              </>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Starttemperatur ved bakken</span>
                  <span className="font-mono text-primary">{tall(starttemp, 0)} °C</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={25}
                  step={1}
                  value={starttemp}
                  aria-label="Starttemperatur ved bakken"
                  aria-valuetext={`${tall(starttemp, 0)} °C`}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setStarttemp(v);
                    setDuggLav((d) => Math.min(d, v));
                  }}
                  className="mt-2 w-full cursor-pointer accent-primary"
                />
              </>
            )}
          </div>
          <div>
            {lav ? (
              <>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Duggpunkt ved bakken</span>
                  <span className="font-mono text-primary">{tall(fys.dugg0, 0)} °C</span>
                </div>
                <input
                  type="range"
                  min={fys.duggMin}
                  max={fys.duggMaks}
                  step={1}
                  value={fys.dugg0}
                  aria-label="Duggpunkt ved bakken"
                  aria-valuetext={`${tall(fys.dugg0, 0)} °C`}
                  onChange={(e) => setDuggLav(Number(e.target.value))}
                  className="mt-2 w-full cursor-pointer accent-primary"
                />
              </>
            ) : (
              <>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Duggpunkt ved 3000 m</span>
                  <span className="font-mono text-primary">{tall(fys.duggTopp, 0)} °C</span>
                </div>
                <input
                  type="range"
                  min={fys.toppTemp - 30}
                  max={fys.toppTemp}
                  step={1}
                  value={fys.duggTopp}
                  aria-label="Duggpunkt ved 3000 m"
                  aria-valuetext={`${tall(fys.duggTopp, 0)} °C`}
                  onChange={(e) => setAvstandTopp(fys.toppTemp - Number(e.target.value))}
                  className="mt-2 w-full cursor-pointer accent-primary"
                />
              </>
            )}
          </div>
          <div>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Trykkforskjell (liten til stor)</span>
              <span className="font-mono text-primary">{trykk} hPa</span>
            </div>
            <input
              type="range"
              min={4}
              max={24}
              step={4}
              value={trykk}
              aria-label="Trykkforskjell (liten til stor)"
              aria-valuetext={`${trykk} hPa`}
              onChange={(e) => setTrykk(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer accent-primary"
            />
            <span className="text-[11px] text-muted-foreground">Større trykkforskjell gir tettere isobarer og sterkere vind.</span>
          </div>
        </div>

        <div className="mb-4 flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Steg i luftpakken">
            {hoyder.map((_, i) => {
              const n = i + 1;
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={aktivtSteg === n}
                  onClick={() => velgSteg(n)}
                  className={`min-h-8 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                    aktivtSteg === n ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-muted/60"
                  }`}
                >
                  {stegEtikett(n, lav, fuktig, fys.skybase, hoyder.length)}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-8 rounded-lg border border-border bg-secondary px-3 py-2 text-sm font-medium"
              onClick={() => {
                if (!spiller && strekning >= MAKS) setStrekning(0);
                setSpiller(!spiller);
              }}
            >
              {spiller ? "Pause" : "Spill av"}
            </button>
            <button type="button" className="min-h-8 rounded-lg border border-border bg-secondary px-3 py-2 text-sm font-medium" onClick={nullstill}>
              Start på nytt
            </button>
            <button
              type="button"
              className="min-h-8 rounded-lg border border-border bg-secondary px-3 py-2 text-sm font-medium"
              onClick={() => vind.toggle()}
            >
              {vind.playing ? "Pause vind i kartet" : "Start vind i kartet"}
            </button>
          </div>
          <p className="min-h-[3.5rem] text-sm leading-relaxed text-muted-foreground" aria-live={varsel.livePlaying ? "off" : "polite"}>
            {status}
          </p>
        </div>

        <div className={`overflow-hidden rounded-xl border border-border bg-[#0a1118] p-2 sm:p-3 ${vind.motionClass}`}>
          <div className={`grid gap-3 ${smal ? "grid-cols-1" : "grid-cols-[1.25fr_0.9fr]"}`}>
            <div>
              <p className="mb-1 text-xs font-semibold text-slate-200">Tverrsnitt, lufta {lav ? "stiger" : "synker"} i midten</p>
              <Tverrsnitt {...scene} />
              <TverrsnittListe inn={scene} />
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <p className="mb-1 text-xs font-semibold text-slate-200">Vind ved bakken, sett ovenfra</p>
                <Isobarkart {...scene} />
                <p className="mt-1 text-xs text-muted-foreground">
                  {lav ? "Inn mot lavtrykket, mot urviseren" : "Ut fra høytrykket, med urviseren"}. Kartet er skjematisk.
                </p>
              </div>
              <Barometer modus={modus} trykk={trykk} id={id} />
              {vinter && <Temperaturprofil vintertemp={vintertemp} />}
            </div>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Høydeskalaen går fra 0 til 3000 m. Terrenget er overdrevet, og isobarkartet er skjematisk. Fargen i luftpakken følger temperaturen, fra blått ved kulde til oransje ved varme.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ModelPanel>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Luftpakken</p>
            <p className="mt-1 text-base font-semibold">{fys.tilstand}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{fys.forklaring}</p>
            <div className="mt-3 border-t border-border/50 pt-2 text-xs text-muted-foreground">
              Høyde {tall(h, 0)} m, temperatur {tall(fys.temp)} °C, duggpunkt {tall(fys.dugg)} °C, relativ fuktighet {tall(fys.rf, 0)} prosent.
            </div>
          </ModelPanel>
          <ModelPanel>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-500">Trykksystemet</p>
            <p className="mt-1 text-sm font-medium">{lav ? "Lavtrykk" : vinter ? "Høytrykk om vinteren" : "Høytrykk om sommeren"}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{trykksystem}</p>
            <div className="mt-3 border-t border-border/50 pt-2 text-xs text-muted-foreground">
              Trykkforskjellen er {trykk} hPa. I midten er trykket {lav ? 1012 - trykk : 1012 + trykk} hPa, og ytterst 1012 hPa.
            </div>
          </ModelPanel>
          <ModelPanel className="sm:col-span-2 lg:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-500">Været</p>
            <p className="mt-1 text-sm">{vaer}</p>
            <div className="mt-3 border-t border-border/50 pt-2 text-xs text-muted-foreground">
              {vinter ? "Eksempel fra Norge, Røros og Finnmarksvidda om vinteren." : "Eksempel, trykket i midten må sammenlignes med trykket rundt."}
            </div>
          </ModelPanel>
        </div>

        {vinter && (
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            På lange, klare vinternetter mister bakken varme. Da ligger kald luft under varmere luft, og dette kalles en bakkeinversjon.
          </p>
        )}

        <details className="mt-4 rounded-xl border border-border bg-background p-3 text-sm leading-relaxed">
          <summary className="cursor-pointer text-base font-medium">Dybdeforklaring</summary>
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
      </ModelFrame>
    </div>
  );
}

export default AirParcelPressureModel;
