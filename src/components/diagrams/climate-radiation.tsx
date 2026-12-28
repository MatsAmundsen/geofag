import { Arrow, C, Diagram, L } from "./svg-kit";

export function EarthRadiationBudgetDiagram({
  geografi = false,
  heading,
}: { geografi?: boolean; heading?: string } = {}) {
  return (
    <Diagram
      title={geografi ? "Sollys inn, varmestråling ut og stråling tilbake mot bakken" : "Jordas energibudsjett: 340 watt per kvadratmeter inn, 29 prosent reflektert, 23 prosent i atmosfæren og 48 prosent ved overflaten"}
      heading={heading ?? (geografi ? "Figur 4.14 – Den naturlige drivhuseffekten" : "Jordas energibudsjett")}
      caption={geografi ? "Overflaten tar opp solenergi og sender ut varmestråling. Drivhusgasser tar opp og sender ut stråling i flere retninger, også nedover. Mer drivhusgass reduserer i utgangspunktet varmetapet til verdensrommet. Figuren viser utvalgte prosesser uten energitall. Pilbreddene er ikke mål på energimengder (Lindsey, 2009; NASA, u.å.-a)." : "Av 340 watt per kvadratmeter som treffer jorda, kastes 29 prosent tilbake. 23 prosent tas opp i atmosfæren og 48 prosent ved overflaten. Hele jordas system tar opp omtrent 240 watt per kvadratmeter (NASA, 2009)."}
      scroll={geografi}
      viewBox="0 0 900 480"
      wide
    >
      {(m) => (
        <>
          <rect x="40" y="30" width="820" height="420" rx="10" fill="#0d1419" stroke={C.dim} strokeWidth="1.5" />

          <line x1="40" y1="100" x2="860" y2="100" stroke={C.dim} strokeWidth="1.5" strokeDasharray="5 4" />
          <L x="55" y="88" fill={C.muted} size={13} weight={600}>Toppen av atmosfæren</L>

          <rect x="50" y="168" width="800" height="140" rx="8" fill="#182c38" opacity="0.6" stroke={C.teal} strokeWidth="1" strokeDasharray="4 3" />
          <L x="250" y="192" fill={C.teal} size={14} weight={700}>Atmosfære med drivhusgasser og skyer</L>
          <L x="250" y="212" fill={C.muted} size={12}>Vanndamp, karbondioksid og metan holder igjen varmestråling</L>

          <rect x="40" y="360" width="820" height="90" rx="6" fill="#1c251e" />
          <line x1="40" y1="360" x2="860" y2="360" stroke={C.sand} strokeWidth="2" />
          <L x="55" y="385" fill={C.sand} size={15} weight={700}>Jordoverflaten (hav og land)</L>
          <L x="55" y="405" fill={C.muted} size={12}>{geografi ? "Overflaten tar opp og avgir energi" : "Gjennomsnittstemperatur omtrent 15 °C"}</L>

          <Arrow d="M 145 42 L 145 350" marker={m.warm} color={C.warm} width={6} />
          <L x="160" y="58" fill={C.warm} size={16} weight={700}>{geografi ? "Sollys inn" : "Inn: 340 W/m²"}</L>
          <L x="160" y="76" fill={C.fg} size={12}>Sollys mot jorda</L>

          <Arrow d="M 145 188 L 210 188" marker={m.teal} color={C.teal} width={3.2} />
          {!geografi && (
            <L x="218" y="184" fill={C.teal} size={13} weight={600}>23 prosent tas opp i atmosfæren</L>
          )}

          <Arrow d="M 145 200 C 175 150, 250 118, 300 48" marker={m.sand} color={C.sand} width={3.8} />
          <L x="318" y="58" fill={C.sand} size={15} weight={700}>{geografi ? "Reflektert sollys" : "Reflektert: 29 prosent"}</L>
          <L x="318" y="76" fill={C.muted} size={12}>Mest fra skyer, også lyse flater og lufta</L>

          <L x="160" y="340" fill={C.warm} size={13} weight={600}>{geografi ? "Solenergi tas opp ved overflaten" : "48 prosent tas opp ved overflaten"}</L>

          <Arrow d="M 470 355 L 470 250" marker={m.low} color={C.low} width={5.2} />
          <L x="488" y="318" fill={C.low} size={15} weight={700}>Varme fra overflaten</L>
          <L x="488" y="336" fill={C.muted} size={12}>Langbølget varmestråling</L>

          <Arrow d="M 560 248 C 590 280, 610 318, 610 350" marker={m.teal} color={C.teal} width={4.8} />
          <L x={geografi ? 680 : 628} y="292" fill={C.teal} size={15} weight={700}>{geografi ? "Stråling tilbake" : "Drivhusgasser sender varme tilbake"}</L>
          <L x={geografi ? 680 : 628} y="310" fill={C.muted} size={12}>De holder igjen varme nær bakken</L>

          <Arrow d="M 430 210 L 430 48" marker={m.rain} color={C.rain} width={4.2} />
          <L x="448" y="58" fill={C.rain} size={16} weight={700}>Ut i rommet</L>
          <L x="448" y="76" fill={C.fg} size={12}>{geografi ? "Varmestråling til verdensrommet" : "Når inn og ut er like, er temperaturen relativt stabil"}</L>

          {!geografi && <g>
            <rect x="650" y="118" width="195" height="145" rx="8" fill="#141f27" stroke={C.teal} strokeWidth="1.2" />
            <L x="747" y="141" fill={C.teal} size={13} weight={700} anchor="middle">Av innstrålingen</L>
            <L x="747" y="165" fill={C.sand} size={13} anchor="middle">29 prosent reflektert</L>
            <L x="747" y="187" fill={C.fg} size={13} anchor="middle">23 prosent i atmosfæren</L>
            <L x="747" y="209" fill={C.warm} size={13} anchor="middle">48 prosent ved overflaten</L>
            <L x="747" y="239" fill={C.muted} size={12} anchor="middle">Systemet tar opp 240 W/m²</L>
          </g>}
        </>
      )}
    </Diagram>
  );
}
