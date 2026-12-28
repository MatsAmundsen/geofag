import { Arrow, C, Diagram, L } from "./svg-kit";

export function EarthRadiationBudgetDiagram({
  geografi = false,
  heading,
}: { geografi?: boolean; heading?: string } = {}) {
  return (
    <Diagram
      title={geografi ? "Sollys inn, varmestråling ut og stråling tilbake mot bakken" : "Jordas energibudsjett: 340 watt per kvadratmeter inn, 29 prosent reflektert, 23 prosent i atmosfæren og 48 prosent ved overflaten"}
      heading={heading ?? (geografi ? "Figur 4.14 – Den naturlige drivhuseffekten" : "Jordas energibudsjett")}
      caption={geografi ? "Overflaten tar opp solenergi og sender ut varmestråling. Drivhusgasser tar opp og sender ut stråling i flere retninger, også nedover. Mer drivhusgass reduserer i utgangspunktet varmetapet til verdensrommet. Figuren viser utvalgte prosesser uten energitall. Pilbreddene er ikke mål på energimengder (Lindsey, 2009; NASA, u.å.-a)." : "Av 340 watt per kvadratmeter som treffer jorda, kastes 29 prosent tilbake. 23 prosent tas opp i atmosfæren og 48 prosent ved overflaten. Hele jordas system tar opp omtrent 240 watt per kvadratmeter (Lindsey, 2009)."}
      scroll={geografi}
      viewBox="0 0 900 500"
      wide
    >
      {(m) => (
        <>
          <rect x="40" y="24" width="820" height="452" rx="10" fill="#0d1419" stroke={C.dim} strokeWidth="1.5" />

          <line x1="40" y1="108" x2="860" y2="108" stroke={C.dim} strokeWidth="1.5" strokeDasharray="5 4" />
          <L x="52" y="96" fill={C.muted} size={13} weight={600}>Toppen av atmosfæren</L>

          <rect x="50" y="176" width="800" height="148" rx="8" fill="#182c38" opacity="0.6" stroke={C.teal} strokeWidth="1" strokeDasharray="4 3" />
          <L x="300" y="292" fill={C.teal} size={14} weight={700}>Atmosfære med drivhusgasser og skyer</L>
          <L x="300" y="310" fill={C.muted} size={12}>Vanndamp, karbondioksid og metan holder igjen varmestråling</L>

          <rect x="40" y="372" width="820" height="90" rx="6" fill="#1c251e" />
          <line x1="40" y1="372" x2="860" y2="372" stroke={C.sand} strokeWidth="2" />
          <L x="55" y="398" fill={C.sand} size={15} weight={700}>Jordoverflaten (hav og land)</L>
          <L x="55" y="418" fill={C.muted} size={12}>{geografi ? "Overflaten tar opp og avgir energi" : "Gjennomsnittstemperatur omtrent 15 °C"}</L>

          <Arrow d="M 210 40 L 210 362" marker={m.warm} color={C.warm} width={6} />
          <L x="226" y="56" fill={C.warm} size={15} weight={700}>{geografi ? "Sollys inn" : "Inn: 340 W/m²"}</L>
          <L x="226" y="74" fill={C.fg} size={12}>Sollys mot jorda</L>

          <Arrow d="M 210 200 L 268 200" marker={m.teal} color={C.teal} width={3} />
          {!geografi && (
            <L x="276" y="196" fill={C.teal} size={12} weight={600}>23 prosent tas opp</L>
          )}

          <Arrow d="M 210 214 C 245 168, 300 128, 348 48" marker={m.sand} color={C.sand} width={3.6} />
          <L x="318" y="132" fill={C.sand} size={14} weight={700}>{geografi ? "Reflektert sollys" : "Reflektert: 29 prosent"}</L>
          <L x="318" y="150" fill={C.muted} size={12}>Mest fra skyer og lyse flater</L>

          <L x="226" y="352" fill={C.warm} size={12} weight={600}>{geografi ? "Tas opp ved overflaten" : "48 prosent ved overflaten"}</L>

          <Arrow d="M 455 366 L 455 250" marker={m.low} color={C.low} width={5} />
          <L x="400" y="340" fill={C.low} size={14} weight={700}>Varme fra overflaten</L>
          <L x="400" y="358" fill={C.muted} size={12}>Langbølget varmestråling</L>

          <Arrow d="M 590 248 C 620 286, 640 324, 640 362" marker={m.teal} color={C.teal} width={4.4} />
          <L x="656" y="300" fill={C.teal} size={13} weight={700}>{geografi ? "Stråling tilbake" : "Varme tilbake"}</L>
          <L x="656" y="318" fill={C.muted} size={12}>Drivhusgassene holder igjen</L>

          <Arrow d="M 500 214 L 500 40" marker={m.rain} color={C.rain} width={4} />
          <L x="516" y="56" fill={C.rain} size={15} weight={700}>Ut i rommet</L>
          <L x="516" y="74" fill={C.fg} size={12}>{geografi ? "Til verdensrommet" : "Inn og ut i balanse"}</L>

          {!geografi && <g>
            <rect x="668" y="124" width="176" height="132" rx="8" fill="#141f27" stroke={C.teal} strokeWidth="1.2" />
            <L x="756" y="146" fill={C.teal} size={13} weight={700} anchor="middle">Av innstrålingen</L>
            <L x="756" y="168" fill={C.sand} size={12} anchor="middle">29 prosent reflektert</L>
            <L x="756" y="188" fill={C.fg} size={12} anchor="middle">23 prosent i atmosfæren</L>
            <L x="756" y="208" fill={C.warm} size={12} anchor="middle">48 prosent ved overflaten</L>
            <L x="756" y="236" fill={C.muted} size={12} anchor="middle">Tar opp 240 W/m²</L>
          </g>}
        </>
      )}
    </Diagram>
  );
}
