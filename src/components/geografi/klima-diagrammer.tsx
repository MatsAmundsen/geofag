import { Fragment } from "react";

import { Arrow, C, Diagram, L } from "@/components/diagrams/svg-kit";

import {
  BERGEN_FLORIDA_NORMALER,
  KLIMANORMAL_STASJON,
  KYST_INNLAND_STASJONER,
  NESBYEN_TODOKK_NORMALER,
  OSLO_BLINDERN_NORMALER,
} from "@/lib/geografi-klimanormaler";

const TALL = (v: number) => v.toLocaleString("nb-NO", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const HELTALL = (v: number) => v.toLocaleString("nb-NO");
const MND = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

/** Tre stasjoner fra vest mot øst, med samme skala: 10 °C på temperaturaksen tilsvarer 100 mm på nedbøraksen. */
const PANELER = [
  { stasjon: KYST_INNLAND_STASJONER[0], data: BERGEN_FLORIDA_NORMALER, x: 95, overskrift: "Bergen – Florida", rolle: "kyst" },
  { stasjon: KYST_INNLAND_STASJONER[1], data: OSLO_BLINDERN_NORMALER, x: 440, overskrift: "Oslo – Blindern", rolle: "by i innlandet" },
  { stasjon: KYST_INNLAND_STASJONER[2], data: NESBYEN_TODOKK_NORMALER, x: 785, overskrift: "Nesbyen – Todokk", rolle: "innland" },
] as const;

export function GeografiKlimadiagram() {
  const temperatureY = (value: number) => 410 - (value + 10) * 10;
  const rainY = (value: number) => 410 - value;
  return <div className="space-y-3">
    <Diagram title="Klimadiagram for tre stasjoner fra kyst til innland, normalperioden 1991–2020: Bergen – Florida (kyst), Oslo – Blindern og Nesbyen – Todokk (innland). Temperatur som linje og nedbør som søyler, med samme skala i alle tre diagrammene." heading="Figur 4.3 – Klimadiagram for kyst og innland"
      caption="Beregnede klimanormaler for 1991–2020 fra tre målestasjoner: Bergen – Florida (stasjon 50540, 12 moh.), Oslo – Blindern (stasjon 18700, 94 moh.) og Nesbyen – Todokk (stasjon 24890, 166 moh.). Månedsmiddeltemperatur leses på venstre akse, normal månedsnedbør på høyre. Alle tre diagrammene har samme skala, så høyden på søylene og linjene kan sammenliknes direkte. Data fra Meteorologisk institutt (2021a, 2024). Normalene er ikke værvarsel eller enkeltårets målinger (Tveito, 2021)." viewBox="0 0 1140 540" wide scroll>
      {() => <>
        <L x="60" y="96" fill={C.warm} size={16} anchor="middle">°C</L>
        <L x="1112" y="96" fill={C.rain} size={16} anchor="middle">mm</L>
        {[-10, 0, 10, 20].map((value) => <g key={value}>
          <line x1="90" x2="1090" y1={temperatureY(value)} y2={temperatureY(value)} stroke={C.dim} strokeWidth={value === 0 ? 1.6 : 1} opacity={value === 0 ? 0.9 : 0.6} />
          <L x="78" y={temperatureY(value) + 5} anchor="end" size={15} fill={C.warm}>{value}</L>
          <L x="1098" y={temperatureY(value) + 5} size={15} fill={C.rain}>{(value + 10) * 10}</L>
        </g>)}
        {PANELER.map(({ stasjon, data, x, overskrift, rolle }) => <g key={stasjon.id}>
          <L x={x + 150} y="34" anchor="middle" size={19} weight={700}>{overskrift}</L>
          <L x={x + 150} y="58" anchor="middle" size={14} fill={C.muted}>{`${rolle} · ${stasjon.hoydeMeter} moh.`}</L>
          <L x={x + 150} y="80" anchor="middle" size={14} fill={C.muted}>{`${TALL(stasjon.arsnormalTemperatur)} °C · ${HELTALL(stasjon.arsnormalNedbor)} mm i året`}</L>
          {data.map(([month, , rain], i) => <rect key={month} x={x + 5 + i * 25} y={rainY(rain)} width="15" height={410 - rainY(rain)} fill={C.rain} opacity="0.7" />)}
          <polyline points={data.map(([, temperature], i) => `${x + 12.5 + i * 25},${temperatureY(temperature)}`).join(" ")} stroke={C.warm} strokeWidth="3.5" fill="none" />
          {data.map(([month, temperature], i) => <circle key={month} cx={x + 12.5 + i * 25} cy={temperatureY(temperature)} r="3.5" fill={C.warm} />)}
          {MND.map((m, i) => <L key={i} x={x + 12.5 + i * 25} y="434" size={14} anchor="middle" fill={C.muted}>{m}</L>)}
        </g>)}
        <L x="570" y="476" anchor="middle" size={15}>Linje og punkter: månedsmiddeltemperatur · Søyler: normal månedsnedbør</L>
        <L x="570" y="506" anchor="middle" size={14} fill={C.muted}>Normalperiode 1991–2020 · samme skala i alle tre diagrammene · 10 °C svarer til 100 mm</L>
      </>}
    </Diagram>
    <p className="text-sm text-muted-foreground">
      Data fra Meteorologisk institutt. <a href={KLIMANORMAL_STASJON.temperaturKilde} className="underline">Temperaturnormaler (2021a)</a>, {" "}
      <a href={KLIMANORMAL_STASJON.nedborKilde} className="underline">nedbørnormaler (2024)</a>. {" "}
      Egen framstilling, uendrede normalverdier, <a href={KLIMANORMAL_STASJON.lisens} className="underline">CC BY 4.0</a> (Meteorologisk institutt, 2026).
    </p>
    <details className="rounded-lg border border-border p-4">
      <summary className="cursor-pointer font-semibold">Vis klimanormalene som tabell</summary>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabell: månedsmiddeltemperatur og normal månedsnedbør 1991–2020 for Bergen – Florida (50540), Oslo – Blindern (18700) og Nesbyen – Todokk (24890)"><table className="mt-3 w-full text-left text-sm">
        <caption className="pb-2 text-left">Månedsmiddeltemperatur (°C) og normal månedsnedbør (mm), 1991–2020: Bergen – Florida (50540), Oslo – Blindern (18700) og Nesbyen – Todokk (24890)</caption>
        <thead>
          <tr><th scope="col" rowSpan={2}>Måned</th>{PANELER.map(({ overskrift, stasjon }) => <th key={stasjon.id} scope="colgroup" colSpan={2}>{overskrift}</th>)}</tr>
          <tr>{PANELER.map(({ stasjon }) => <Fragment key={stasjon.id}><th scope="col">°C</th><th scope="col">mm</th></Fragment>)}</tr>
        </thead>
        <tbody>
          {OSLO_BLINDERN_NORMALER.map(([month], i) => <tr key={month}><th scope="row">{month}</th>{PANELER.map(({ data, stasjon }) => <Fragment key={stasjon.id}><td>{TALL(data[i][1])}</td><td>{data[i][2]}</td></Fragment>)}</tr>)}
          <tr><th scope="row">Året</th>{PANELER.map(({ stasjon }) => <Fragment key={stasjon.id}><td>{TALL(stasjon.arsnormalTemperatur)}</td><td>{HELTALL(stasjon.arsnormalNedbor)}</td></Fragment>)}</tr>
        </tbody>
      </table></div>
    </details>
  </div>;
}

export function GeografiKlimaScenario() {
  return <Diagram title="To kvalitative utslippsscenarioer og en forsterkende tilbakekopling" heading="Figur 4.14 – Valg endrer utviklingen"
    caption="Dette er kvalitative årsakskjeder, ikke temperaturkurver eller beregnede IPCC-baner. Lavere framtidige utslipp gir mindre oppvarming enn høyere utslipp. Tilbakekoplingen nederst viser hvordan tap av reflekterende snø og is kan forsterke oppvarming. Hvert scenario har usikkerhet, og ingen sannsynlighet for politiske valg er angitt (IPCC, 2023; Lindsey, 2009)." viewBox="0 0 900 440" wide scroll>
    {(m) => <>
      {[{ x: 35, name: "Lavere utslipp", next: "Mindre tilleggsoppvarming", color: C.teal }, { x: 465, name: "Høyere utslipp", next: "Større tilleggsoppvarming", color: C.warm }].map(({ x, name, next, color }) => <g key={name}>
        <rect x={x} y="35" width="400" height="180" rx="12" fill="#152430" stroke={color} />
        <L x={x + 200} y="80" anchor="middle" size={22} fill={color} weight={700}>{name}</L>
        <Arrow d={`M ${x + 200} 100 L ${x + 200} 135`} marker={m.teal} color={C.teal} width={3} />
        <L x={x + 200} y="175" anchor="middle" size={19}>{next}</L>
      </g>)}
      <L x="450" y="265" anchor="middle" size={19} weight={700}>Et eksempel på forsterkende tilbakekopling</L>
      {["Oppvarming", "Mindre snø og is", "Mer solenergi tas opp", "Mer oppvarming"].map((label, i) => <g key={label}>
        <rect x={20 + i * 225} y="295" width="200" height="65" rx="8" fill="#152430" stroke={C.sand} />
        <L x={120 + i * 225} y="333" anchor="middle" size={15}>{label}</L>
        {i !== 3 && <Arrow d={`M ${222 + i * 225} 327 L ${241 + i * 225} 327`} marker={m.sand} color={C.sand} width={2} />}
      </g>)}
      <L x="450" y="405" anchor="middle" size={16}>En forsterkning er ikke det samme som ubegrenset oppvarming.</L>
    </>}
  </Diagram>;
}
