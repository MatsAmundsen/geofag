import { Arrow, C, Diagram, L } from "./svg-kit";
import { Flyt, Puls, Strom } from "./lokalvaer-anim";
import { useLokalAnim } from "./use-lokalvaer-anim";

export function PolarFrontCycloneSteps() {
  return (
    <Diagram
      title="Fire steg i en polarfrontsyklons livsløp (Bergensskolens syklonmodell)"
      heading="Polarfrontsyklonens livssyklus — fra bølge til okklusjon"
      caption="1. Bølge: Kald arktisk luft mot nord og mild luft mot sør møtes langs polarfronten. En forstyrrelse skaper et lite lavtrykk. 2. Varm sektor: Syklonen roterer; varmfronten leder an mot øst, kaldfronten feier etter fra vest. 3. Okklusjon: Den kalde, tunge luften bak kaldfronten beveger seg raskere og tar igjen varmfronten. Den varme sektoren klemmes opp i høyden. 4. Utfylling: All varm luft er løftet, lavtrykket isoleres fra sin energikilde og fylles opp."
      viewBox="0 0 920 280"
      wide
    >
      {() => (
        <>
          {/* 4 paneler side om side */}
          {/* Steg 1: Bølge */}
          <g>
            <rect x="20" y="25" width="205" height="240" rx="8" fill="#131c22" stroke={C.dim} />
            <L x="122" y="48" size={14} weight={700} anchor="middle">1. Bølgedannelse</L>
            <L x="122" y="85" fill={C.cold} size={11} anchor="middle">Kald polarluft (østover)</L>
            <path d="M 30 140 Q 122 110, 215 140" fill="none" stroke={C.dim} strokeWidth="2.2" strokeDasharray="5 4" />
            <circle cx="122" cy="125" r="14" fill="none" stroke={C.low} strokeWidth="1.8" />
            <L x="122" y="130" fill={C.low} size={13} weight={700} anchor="middle">L</L>
            <L x="122" y="195" fill={C.warm} size={11} anchor="middle">Varm luft (vestover)</L>
            <L x="122" y="245" fill={C.muted} size={10} anchor="middle">Instabilitet langs fronten</L>
          </g>

          {/* Steg 2: Varm sektor */}
          <g>
            <rect x="240" y="25" width="210" height="240" rx="8" fill="#131c22" stroke={C.dim} />
            <L x="345" y="48" size={14} weight={700} anchor="middle">2. Varm sektor</L>
            <circle cx="330" cy="115" r="16" fill="none" stroke={C.low} strokeWidth="2" />
            <L x="330" y="121" fill={C.low} size={15} weight={700} anchor="middle">L</L>
            {/* Varmfront */}
            <path d="M 330 115 C 370 135, 410 155, 435 190" fill="none" stroke={C.low} strokeWidth="2.8" />
            <path d="M 370 138 A 5 5 0 0 0 380 144 Z" fill={C.low} />
            {/* Kaldfront */}
            <path d="M 330 115 C 320 160, 290 200, 260 230" fill="none" stroke={C.cold} strokeWidth="2.8" />
            <polygon points="315,160 323,165 311,173" fill={C.cold} />
            <L x="365" y="180" fill={C.warm} size={11} weight={600}>Varm sektor</L>
            <L x="345" y="245" fill={C.muted} size={10} anchor="middle">Maksimal temperaturkontrast</L>
          </g>

          {/* Steg 3: Okklusjon */}
          <g>
            <rect x="465" y="25" width="215" height="240" rx="8" fill="#131c22" stroke={C.dim} />
            <L x="572" y="48" size={14} weight={700} anchor="middle">3. Okklusjon</L>
            <circle cx="560" cy="95" r="16" fill="none" stroke={C.low} strokeWidth="2" />
            <L x="560" y="101" fill={C.low} size={15} weight={700} anchor="middle">L</L>
            {/* Okklusjonsstilk */}
            <path d="M 560 95 C 575 125, 580 145, 585 160" fill="none" stroke="#a872cc" strokeWidth="3" />
            <polygon points="576,125 583,122 578,133" fill="#a872cc" />
            {/* Varmfront og kaldfront under trippelpunktet */}
            <path d="M 585 160 C 625 175, 650 195, 665 225" fill="none" stroke={C.low} strokeWidth="2.4" />
            <path d="M 585 160 C 570 190, 545 215, 520 235" fill="none" stroke={C.cold} strokeWidth="2.4" />
            <L x="572" y="195" fill="#a872cc" size={11} weight={600} anchor="middle">Varm luft løftes</L>
            <L x="572" y="245" fill={C.muted} size={10} anchor="middle">Kraftigst vind og lavest trykk</L>
          </g>

          {/* Steg 4: Utfylling */}
          <g>
            <rect x="695" y="25" width="205" height="240" rx="8" fill="#131c22" stroke={C.dim} />
            <L x="797" y="48" size={14} weight={700} anchor="middle">4. Utfylling</L>
            <circle cx="797" cy="120" r="32" fill="none" stroke={C.muted} strokeWidth="1.6" strokeDasharray="5 4" />
            <L x="797" y="126" fill={C.muted} size={16} weight={700} anchor="middle">L</L>
            <L x="797" y="165" fill={C.cold} size={11} anchor="middle">Bare kaldluft ved bakken</L>
            <L x="797" y="185" fill={C.muted} size={11} anchor="middle">Trykket stiger</L>
            <L x="797" y="245" fill={C.muted} size={10} anchor="middle">Virvelen viskes ut</L>
          </g>
        </>
      )}
    </Diagram>
  );
}

export function ValleyWindDiagram() {
  return (
    <Diagram
      title="Dalvind og bergvind: lokal sirkulasjon i et dalføre"
      heading="Figur 6.3 – Dalvind om dagen, bergvind om natten"
      caption="Venstre: Om dagen varmes fjellsidene mer enn lufta i samme nivå utenfor fjellet. Den anabatiske vinden blåser opp langs de indre dalsidene. Høyre: Om natten avkjøles sidene, og den katabatiske vinden renner ned langs dalsidene. Kald luft samler seg som en kaldluftssjø over dalbunnen, med frostfare om vinteren."
      viewBox="0 0 840 330"
    >
      {(m) => (
        <>
          {/* Skillevegg */}
          <line x1="420" y1="35" x2="420" y2="305" stroke={C.dim} strokeDasharray="4 4" />

          {/* --- VENSTRE: DAG / DALVIND --- */}
          <L x="210" y="32" size={16} weight={700} anchor="middle">
            Dag: Soloppvarming · Dalvind
          </L>
          <L x="210" y="52" fill={C.muted} size={12} anchor="middle">
            Solsidene varmes, og lufta stiger langs dalsidene
          </L>
          {/* Solsymbol over venstre tind, klar av dalen */}
          <circle cx="78" cy="78" r="14" fill={C.warm} opacity="0.9" />
          <circle cx="78" cy="78" r="20" fill={C.warm} opacity="0.2" />

          {/* Fjellprofil venstre. Dalbunnen ligger i V-en ved y=170. */}
          <path d="M 30 260 L 140 100 L 210 170 L 280 100 L 390 260 Z" fill="#1a2720" stroke={C.dim} strokeWidth="1.5" />
          <rect x="30" y="260" width="360" height="45" fill="#131c17" />

          {/* Anabatisk vind opp langs de indre dalsidene, inne i dalen (x=140–280) */}
          <Arrow d="M 186 156 L 156 116" marker={m.warm} color={C.warm} width={2.8} />
          <Arrow d="M 234 156 L 264 116" marker={m.warm} color={C.warm} width={2.8} />
          <L x="210" y="128" fill={C.warm} size={12} weight={700} anchor="middle">
            Anabatisk vind opp
          </L>

          {/* --- HØYRE: NATT / BERGVIND --- */}
          <L x="630" y="32" size={16} weight={700} anchor="middle">
            Natt: Utstråling · Bergvind
          </L>
          <L x="630" y="52" fill={C.muted} size={12} anchor="middle">
            Sidene kjøles, og kald luft renner ned i dalen
          </L>
          {/* Månesymbol over høyre tind */}
          <circle cx="768" cy="78" r="12" fill="#d0e2ec" />
          <circle cx="773" cy="76" r="10" fill="#0f171c" />

          {/* Fjellprofil høyre. Dalbunnen ligger i V-en ved y=170. */}
          <path d="M 450 260 L 560 100 L 630 170 L 700 100 L 810 260 Z" fill="#182129" stroke={C.dim} strokeWidth="1.5" />
          <rect x="450" y="260" width="360" height="45" fill="#131c17" />

          {/* Katabatisk vind ned langs de indre dalsidene (x=560–700) */}
          <Arrow d="M 576 116 L 600 142" marker={m.cold} color={C.cold} width={2.8} />
          <Arrow d="M 684 116 L 660 142" marker={m.cold} color={C.cold} width={2.8} />
          <L x="630" y="88" fill={C.cold} size={12} weight={700} anchor="middle">
            Katabatisk vind ned
          </L>

          {/* Kaldluftssjø som et felt over dalbunnen, inne i dalen */}
          <path
            d="M 608 148 L 652 148 L 630 170 Z"
            fill="#1d4e6b"
            stroke={C.cold}
            strokeWidth="1.2"
          />
          <L x="630" y="196" fill={C.cold} size={12} weight={700} anchor="middle">
            Kaldluftssjø
          </L>
          <L x="630" y="292" fill={C.muted} size={12} anchor="middle">
            Kaldest nede i dalen, med fare for frost
          </L>
        </>
      )}
    </Diagram>
  );
}

export function FoehnAdiabaticDiagram({ geografi = false }: { geografi?: boolean } = {}) {
  const a = useLokalAnim("Fønvind");
  if (geografi) return (
    <Diagram title="Luft stiger over fjellet og varmes når den synker på lesiden" heading="Figur 4.13 – Fjellnedbør og fønvind"
      caption="På losiden stiger luft og avkjøles. Dersom lufta blir mettet, kan skyer og nedbør dannes. På lesiden synker lufta, trykket øker og lufta varmes. Uten tilført fuktighet faller den relative luftfuktigheten. Føn krever ikke at det først har regnet på losiden. Figuren er kvalitativ, uten temperaturer, høyder eller beregnet vindstyrke (Harstveit, 2024; Dannevig mfl., u.å.)." viewBox="0 0 900 450" wide scroll>
      {(m) => <>
        <path d="M 50 370 L 450 130 L 850 370 Z" fill="#17222a" stroke={C.dim} strokeWidth={2} />
        <Arrow d="M 120 330 Q 240 210 410 150" marker={m.rain} color={C.rain} width={4} />
        <Arrow d="M 490 150 Q 650 220 780 330" marker={m.warm} color={C.warm} width={4} />
        <L x="200" y="60" anchor="middle" size={20} fill={C.rain} weight={700}>Loside</L>
        <L x="200" y="85" anchor="middle" size={16}>Luft stiger og avkjøles</L>
        <L x="700" y="60" anchor="middle" size={20} fill={C.warm} weight={700}>Leside</L>
        <L x="700" y="85" anchor="middle" size={16}>Luft synker og varmes</L>
        <L x="170" y="160" anchor="middle" size={16}>Mulig sky og nedbør</L>
        <L x="710" y="180" anchor="middle" size={16}>Økende trykk</L>
        <L x="710" y="205" anchor="middle" size={16}>Lavere relativ fuktighet</L>
        <L x="450" y="410" anchor="middle" size={16}>Vindretningen avgjør hvilken side som er lo og le.</L>
      </>}
    </Diagram>
  );
  return (
    <Diagram
      action={a.knapp}
      title="Føn: lufta varmes når den synker på lesiden"
      heading="Figur 6.6 – Hvorfor blir lufta varmere og tørrere på lesiden?"
      caption="Lufta som passerer fjellet, synker på lesiden. Der kommer den under høyere lufttrykk og varmes med omtrent 1 °C per 100 m (tørradiabatisk). Den relative fuktigheten synker fordi lufta varmes uten å få tilført fuktighet. Lufta kan bli særlig varm hvis den kommer ned fra høye luftlag. Kondensasjon og regn på luvsiden kan bidra litt, men betyr mindre enn tidligere antatt (Store norske leksikon, u.å.-g). I skyen avkjøles lufta langsommere, i gjennomsnitt ca. 0,5 °C per 100 m. Tallet varierer fra ca. 0,4 i varm, fuktig luft til nær 1 i kald luft høyt oppe (Store norske leksikon, u.å.-n; NOAA, u.å.-c). Alle tall i figuren er et forenklet regneeksempel, ikke målinger."
      viewBox="0 0 900 480"
      wide
    >
      {(m) => (
        <g ref={a.ref} className={a.gClass}>
          {/* Fjellprofil: 0 m ved y=410, 1000 m ved y=294 (0,116 px/m), topp 2000 m ved y=178 */}
          <path d="M 50 410 L 450 178 L 850 410 Z" fill="#17222a" stroke="#9eb0bc" strokeWidth="2.4" />
          <path d="M 50 410 L 450 178 L 450 410 Z" fill="#1b2832" />
          <line x1="30" y1="410" x2="870" y2="410" stroke={C.dim} strokeWidth="1.6" />
          <L x="35" y="405" fill={C.muted} size={11} anchor="end">0 m</L>

          {/* Skybase */}
          <line x1="40" y1="294" x2="450" y2="294" stroke={C.teal} strokeDasharray="4 4" strokeWidth="1.2" />
          <L x="44" y="310" fill={C.teal} size={11}>1000 m</L>
          <L x="60" y="284" fill={C.teal} size={12} weight={700}>Skybase (lufta blir mettet)</L>

          {/* Topp */}
          <line x1="40" y1="178" x2="860" y2="178" stroke={C.warm} strokeDasharray="3 3" strokeWidth="1.2" />
          <L x="39" y="174" fill={C.warm} size={11} anchor="end">2000 m</L>

          {/* LOSIDE */}
          <L x="180" y="40" fill={C.rain} size={16} weight={800} anchor="middle">LUVSIDE</L>
          <L x="180" y="60" fill={C.muted} size={12} anchor="middle">Fuktig luft tvinges opp</L>

          <rect x="50" y="340" width="130" height="50" rx="6" fill="#142633" stroke={C.rain} strokeWidth="1.5">
            <animate attributeName="stroke-width" values="1.5;1.5;3.5;1.5;1.5" keyTimes="0;0.02;0.08;0.14;1" dur="13s" begin="-0.0s" repeatCount="indefinite" />
          </rect>
          <L x="115" y="362" fill={C.rain} size={15} weight={800} anchor="middle">+12 °C</L>
          <L x="115" y="380" fill={C.fg} size={11} anchor="middle">Umettet luft</L>

          {/* Heving under skybasen */}
          <Arrow d="M 150 340 L 205 300" marker={m.teal} color={C.teal} width={3} />
          <L x="200" y="335" fill={C.teal} size={11} weight={700}>−1,0 °C / 100 m</L>
          <circle cx="210" cy="294" r="5" fill={C.teal} />
          <L x="218" y="312" fill={C.teal} size={14} weight={800}>+2 °C</L>

          {/* Sky og regn på losiden */}
          <path d="M 215 285 Q 300 215 435 182 L 420 205 Q 310 240 240 292 Z" fill="#38bdf8" opacity="0.35" />
          {/* Skyen bølger: dotter som vokser og svinner langs skyen */}
          <g className="lv-p" aria-hidden="true">
            {[
              [250, 278, 16],
              [290, 256, 20],
              [330, 236, 22],
              [370, 214, 20],
              [408, 196, 16],
            ].map(([cx, cy, r], i) => (
              <ellipse key={cx} cx={cx} cy={cy} rx={r} ry={r * 0.6} fill="#bae6fd" opacity={0.12}>
                                <animate attributeName="rx" values={`${r};${r * 1.25};${r}`} dur={`${5 + i * 0.6}s`} repeatCount="indefinite" />
              </ellipse>
            ))}
          </g>
          {/* Regn faller på losiden: dempet, skal ikke trekke blikket */}
          {[270, 318, 366].map((x, i) => {
            const bakke = 410 - 0.58 * (x - 50);
            return (
              <Flyt key={x} path={`M ${x} ${bakke - 22} L ${x - 3} ${bakke - 4}`} dur={1.8 + i * 0.2} n={1} r={0.9} ry={2.2} fill={C.rain} opacity={0.35} />
            );
          })}
          {/* Luftpakker: opp på losiden, over toppen og ned på lesiden. Farge: umettet (teal) → sky (blå) → varm. */}
          <Flyt
            path="M 60 372 L 150 340 L 210 294 L 300 245 L 430 184 Q 450 170 470 188 L 730 350 L 840 372"
            dur={13}
            n={10}
            r={6}
            fill={C.teal}
            opacity={0.95}
            fills={`${C.teal};${C.teal};${C.rain};#cbd5e1;${C.warm};${C.warm}`}
            fillTimes="0;0.19;0.3;0.5;0.72;1"
          />
          <Strom d="M 470 190 L 730 350" color={C.warm} width={3} dash="6 14" dur={1.4} opacity={0.85} />
          {/* Varm, tørr luft over lesiden: flimrende varmedis */}
          {[0, 1, 2].map((i) => (
            <Strom
              key={i}
              d={`M ${560 + i * 50} ${238 + i * 29} q 10 -6 20 0 t 20 0 t 20 0 t 20 0`}
              color={C.warm}
              width={1.4}
              dash="3 7"
              dur={1.8 + i * 0.3}
              opacity={0.45}
            />
          ))}
          {/* Lufta kan også komme ned fra høyere luftlag */}
          <Flyt path="M 800 86 L 702 178" dur={4.5} n={3} r={4} fill={C.warm} opacity={0.75} />
          <g opacity="0.4">
            <Arrow d="M 290 255 L 282 300" marker={m.rain} color={C.rain} width={1.4} />
            <Arrow d="M 350 228 L 342 275" marker={m.rain} color={C.rain} width={1.4} />
          </g>
          <Arrow d="M 225 280 L 430 182" marker={m.rain} color={C.rain} width={3} />
          <L x="150" y="230" fill={C.rain} size={11} weight={700}>I skyen: ca. −0,5 °C / 100 m</L>
          <L x="150" y="246" fill={C.muted} size={10}>Regn faller på luvsiden</L>

          <rect x="395" y="118" width="110" height="46" rx="6" fill="#1b242e" stroke={C.fg} strokeWidth="1.5">
            <animate attributeName="stroke-width" values="1.5;1.5;3.5;1.5;1.5" keyTimes="0;0.02;0.08;0.14;1" dur="13s" begin="-6.5s" repeatCount="indefinite" />
          </rect>
          <L x="450" y="138" fill={C.fg} size={15} weight={800} anchor="middle">−3 °C</L>
          <L x="450" y="155" fill={C.sand} size={10} anchor="middle">på toppen</L>

          {/* LESIDE */}
          <L x="700" y="40" fill={C.warm} size={16} weight={800} anchor="middle">LESIDE</L>
          <L x="700" y="60" fill={C.sand} size={12} anchor="middle">Lufta synker og blir presset sammen</L>
          <Arrow d="M 790 95 L 700 180" marker={m.warm} color={C.warm} width={2.4} />
          <L x="610" y="100" fill={C.muted} size={10}>Lufta kan også komme</L>
          <L x="610" y="114" fill={C.muted} size={10}>ned fra høyere luftlag</L>

          <Arrow d="M 470 190 L 730 350" marker={m.warm} color={C.warm} width={3.6} />
          <L x="630" y="240" fill={C.warm} size={13} weight={800}>+1,0 °C / 100 m</L>
          <L x="630" y="258" fill={C.warm} size={12} weight={800}>Hovedgrunnen til fønvarmen</L>

          <rect x="710" y="340" width="150" height="50" rx="6" fill="#3a2216" stroke={C.warm} strokeWidth="2">
            <animate attributeName="stroke-width" values="1.5;1.5;3.5;1.5;1.5" keyTimes="0;0.02;0.08;0.14;1" dur="13s" begin="-2.0s" repeatCount="indefinite" />
          </rect>
          <L x="785" y="362" fill={C.warm} size={18} weight={900} anchor="middle">+17 °C</L>
          <L x="785" y="380" fill={C.sand} size={10} anchor="middle">Lavere relativ fuktighet</L>

          {/* Regneeksempel */}
          <rect x="50" y="425" width="800" height="46" rx="6" fill="#141c22" stroke={C.dim} strokeWidth="1.2" />
          <L x="450" y="445" fill={C.fg} size={12} weight={700} anchor="middle">
            Regneeksempel (tenkte tall, ikke målinger)
          </L>
          <L x="450" y="462" fill={C.muted} size={11} anchor="middle">
            Luv: 12 − 10 × 1,0 − 10 × 0,5 = −3 °C på toppen · Le: −3 + 20 × 1,0 = +17 °C i dalen
          </L>
        </g>
      )}
    </Diagram>
  );
}

export function TemperatureInversionDiagram() {
  const a = useLokalAnim("Temperaturinversjon");
  return (
    <Diagram
      action={a.knapp}
      title="Temperaturinversjon: Normal atmosfærisk temperaturprofil kontra bakkeinversjon"
      heading="Figur 6.9 – Temperaturinversjon: et lokk av varmere luft"
      caption="Vanligvis avtar temperaturen oppover, fordi atmosfæren varmes nedenfra og konveksjon blander lufta (venstre). I en inversjon stiger temperaturen med høyden (høyre). Begge profilene bruker samme lineære temperaturakse. En klar vinternatt mister bakken varme ved utstråling, og kald, tung luft legger seg i daler og fjorder. Lufta nær bakken blandes dårlig med lufta over, og utslipp fra skip, veitrafikk og vedfyring kan samle seg og gi dårlig luftkvalitet (Store norske leksikon, u.å.-m). Temperaturene er tenkte eksempler."
      viewBox="0 0 920 440"
      wide
    >
      {(m) => (
        <g ref={a.ref} className={a.gClass}>
          {/* Skillelinje */}
          <line x1="460" y1="35" x2="460" y2="405" stroke={C.dim} strokeDasharray="4 4" />

          {/* --- VENSTRE: NORMAL SITUASJON (USTABIL / NØYTRAL) --- */}
          <rect x="30" y="30" width="410" height="380" rx="8" fill="#121b22" stroke={C.dim} strokeWidth="1.2" />
          <L x="235" y="60" fill={C.fg} size={16} weight={700} anchor="middle">
            1. Normal tilstand: Fri blanding
          </L>
          <L x="235" y="80" fill={C.muted} size={12} anchor="middle">
            Kaldere oppover · Forurensning stiger og spres
          </L>

          {/* Bakke */}
          <rect x="50" y="350" width="370" height="40" fill="#1c2826" stroke="#334155" strokeWidth="1" />
          <L x="235" y="375" fill={C.muted} size={11} anchor="middle">
            Bakkenivå: Mildere eller oppvarmet · Ingen sperre
          </L>

          {/* Vertikal akse for høyde */}
          <line x1="90" y1="350" x2="90" y2="120" stroke={C.dim} strokeWidth="1.5" />
          <L x="85" y="115" fill={C.muted} size={10} anchor="end">Høyde (z)</L>
          <L x="420" y="115" fill={C.muted} size={10} anchor="end">Eksempeltall</L>
          <L x="85" y="150" fill={C.muted} size={10} anchor="end">1000 m (−5 °C)</L>
          <L x="85" y="250" fill={C.muted} size={10} anchor="end">500 m (−1 °C)</L>
          <L x="85" y="340" fill={C.muted} size={10} anchor="end">0 m (+2 °C)</L>

          {/* Samme lineære temperaturakse som høyre panel: 10 px per °C, −15 °C ved x=250, +2 °C ved x=420 */}
          <polyline points="420,340 390,250 350,150" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinejoin="round" />
          {[[420, 340], [390, 250], [350, 150]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="#38bdf8" stroke="#121b22" strokeWidth="1.5" />
          ))}
          <L x="248" y="128" fill="#38bdf8" size={12} weight={600}>
            Temperaturprofil
          </L>

          {/* Fabrikkpipe / by og røyk som stiger fritt */}
          <rect x="180" y="315" width="16" height="35" fill="#475569" />
          <ellipse cx="188" cy="275" rx="14" ry="10" fill="#94a3b8" opacity="0.4" />
          <ellipse cx="200" cy="235" rx="26" ry="16" fill="#94a3b8" opacity="0.3" />
          <ellipse cx="215" cy="185" rx="42" ry="22" fill="#94a3b8" opacity="0.2" />
          <ellipse cx="230" cy="140" rx="60" ry="26" fill="#94a3b8" opacity="0.1" />

          {/* Røyken stiger fritt, vokser og tynnes ut */}
          <Flyt path="M 188 312 Q 194 262 208 205 Q 222 160 244 122" dur={7} n={8} r={5} grow={34} ry={4} fill="#94a3b8" opacity={0.45} />
          {/* Oppdrift: varme bobler stiger */}
          <Flyt path="M 262 312 Q 258 240 264 172" dur={3.6} n={4} r={2.6} fill={C.warm} opacity={0.8} />

          {/* Oppdrifts-piler */}
          <Arrow d="M 270 310 L 270 170" marker={m.warm} color={C.warm} width={2.4} />
          <L x="280" y="240" fill={C.warm} size={11} weight={600}>Termisk oppdrift</L>
          <L x="280" y="256" fill={C.muted} size={10}>Utslipp tynnes ut</L>

          {/* --- HØYRE: TEMPERATURINVERSJON (STERKT STABIL) --- */}
          <rect x="480" y="30" width="410" height="380" rx="8" fill="#141923" stroke="#f87171" strokeWidth="1.5" />
          <L x="685" y="60" fill="#f87171" size={16} weight={700} anchor="middle">
            2. Temperaturinversjon: Termisk lokk
          </L>
          <L x="685" y="80" fill={C.muted} size={12} anchor="middle">
            Varmere oppover i inversjonslaget · Forurensning fanges i bunnen
          </L>

          {/* Kald dalbunn */}
          <rect x="500" y="350" width="370" height="40" fill="#0c1e2e" stroke="#0284c7" strokeWidth="1">
            <animate attributeName="stroke-width" values="1;2.5;1" dur="5s" repeatCount="indefinite" />
          </rect>
          <L x="685" y="375" fill="#7dd3fc" size={11} weight={600} anchor="middle">
            Kald dalbunn: bakken mister varme ved utstråling
          </L>

          {/* Vertikal akse for høyde */}
          <line x1="540" y1="350" x2="540" y2="120" stroke={C.dim} strokeWidth="1.5" />
          <L x="535" y="115" fill={C.muted} size={10} anchor="end">Høyde (z)</L>
          <L x="870" y="115" fill={C.muted} size={10} anchor="end">Eksempeltall</L>
          <L x="535" y="160" fill={C.muted} size={10} anchor="end">600 m (−5 °C)</L>
          <L x="535" y="240" fill={C.muted} size={10} anchor="end">300 m (−2 °C)</L>
          <L x="535" y="340" fill={C.muted} size={10} anchor="end">0 m (−15 °C)</L>

          {/* 10 px per °C: −15 °C ved x=600, −2 °C ved x=730, −5 °C ved x=700 */}

          {/* Hele laget fra 0 til 300 m er inversjonslaget */}
          <rect x="550" y="240" width="320" height="110" fill="#ea580c" opacity="0.18" />
          <line x1="550" y1="240" x2="870" y2="240" stroke="#fcd34d" strokeDasharray="4 2" strokeWidth="1.5" opacity="0.85" />
          <L x="558" y="232" fill="#fdba74" size={11} weight={800}>
            Toppen av inversjonen
          </L>

          {/* Fanget forurensning i bunnen (Smog / Giftlokk) */}
          <rect x="550" y="260" width="320" height="85" fill="#451a03" opacity="0.4" rx="4">
            <Puls min={0.32} max={0.46} dur={7} />
          </rect>
          {/* Varmere luft over lokket glir rolig forbi */}
          <Strom d="M 556 205 L 864 205" color="#fde68a" width={1.4} dash="10 22" dur={4} opacity={0.35} />
          <Strom d="M 556 180 L 864 180" color="#fde68a" width={1.2} dash="8 26" dur={5} opacity={0.25} />
                    {/* Røyken stiger til lokket, stanser og brer seg ut under det */}
          <Flyt path="M 616 323 Q 612 292 618 268 Q 590 264 562 266" dur={6} n={6} r={3} grow={14} ry={3} fill="#d97706" opacity={0.55} />
          <Flyt path="M 616 323 Q 620 292 618 268 Q 670 262 720 268" dur={7} n={6} r={3} grow={16} ry={3} fill="#b45309" opacity={0.6} />
          <Flyt path="M 768 328 Q 764 296 770 270 Q 730 263 690 268" dur={6.5} n={6} r={3} grow={14} ry={3} fill="#b45309" opacity={0.6} />
          <Flyt path="M 768 328 Q 772 296 770 270 Q 810 264 860 268" dur={6} n={5} r={3} grow={12} ry={3} fill="#d97706" opacity={0.5} />
          {/* Utslippskilder */}
          <rect x="610" y="325" width="12" height="25" fill="#64748b" />
          <rect x="760" y="330" width="16" height="20" fill="#64748b" />
          {/* Fanget røyk som bøyer av mot lokket */}
          <ellipse cx="616" cy="295" rx="35" ry="12" fill="#d97706" opacity="0.6" />
          <ellipse cx="660" cy="285" rx="65" ry="16" fill="#b45309" opacity="0.6" />
          <ellipse cx="730" cy="285" rx="75" ry="16" fill="#b45309" opacity="0.6" />
          <ellipse cx="768" cy="305" rx="40" ry="14" fill="#d97706" opacity="0.6" />

          {/* Temperaturprofilen: én knekklinje, tegnet over røyk og lokk */}
          <polyline points="600,345 730,240 700,140" fill="none" stroke="#141923" strokeWidth="7" strokeLinejoin="round" opacity="0.8" />
          <polyline points="600,345 730,240 700,140" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeLinejoin="round" />
          {[[600, 345], [730, 240], [700, 140]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4.5" fill="#ef4444" stroke="#141923" strokeWidth="1.5" />
          ))}
          {/* Tekst om faren */}
          <L x="862" y="300" fill="#fef08a" size={11} weight={700} anchor="end">
            Utslipp samler seg under lokket
          </L>
          <L x="862" y="318" fill="#fde68a" size={10} anchor="end">
            Fra skip, veitrafikk og vedfyring
          </L>
        </g>
      )}
    </Diagram>
  );
}

