import { Arrow, C, Diagram, L } from "./svg-kit";

function Sphere({
  x,
  y,
  w,
  stroke,
  fill,
  name,
  parts,
}: {
  x: number;
  y: number;
  w: number;
  stroke: string;
  fill: string;
  name: string;
  parts: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={62} rx={14} fill={fill} stroke={stroke} strokeWidth="2" />
      <L x={x + w / 2} y={y + 27} fill={C.fg} size={17} anchor="middle" weight={600}>
        {name}
      </L>
      <L x={x + w / 2} y={y + 48} fill={stroke} size={13} anchor="middle">
        {parts}
      </L>
    </g>
  );
}

function Note({ x, y, lines, fill, anchor = "start" }: { x: number; y: number; lines: string[]; fill: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <g>
      {lines.map((line, i) => (
        <L key={line} x={x} y={y + i * 16} fill={fill} size={13.5} anchor={anchor}>
          {line}
        </L>
      ))}
    </g>
  );
}

export function SpheresDiagram({ heading = "Vekselvirkninger mellom sfærene" }: { heading?: string } = {}) {
  return (
    <div className="mx-auto w-full max-w-xl">
      <Diagram
        title="Fem sfærer med eksempler på vekselvirkninger. Regn fra atmosfæren løser berg, og vulkaner i geosfæren sender gass til atmosfæren. Livet i biosfæren danner jordsmonn i geosfæren. Isbreer i kryosfæren sliper berg og gir smeltevann til hydrosfæren. Elver graver i geosfæren, og berggrunnen styrer vannkjemien i hydrosfæren."
        heading={heading}
        caption="Hver pil går fra sfæren som driver endringen, til sfæren som tar imot. Samme sfære kan ha begge rollene. I geofag 1 følger vi særlig hvordan geosfæren og hydrosfæren påvirkes. Figuren viser noen eksempler fra kapitlet."
        viewBox="0 0 520 470"
      >
        {(m) => (
          <>
            <Sphere x={14} y={20} w={156} stroke={C.cold} fill="#16303a" name="atmosfære" parts="regn, CO₂, SO₂" />
            <Sphere x={182} y={20} w={156} stroke={C.teal} fill="#1a3038" name="biosfære" parts="planter og mikrober" />
            <Sphere x={350} y={20} w={156} stroke={C.white} fill="#1a2832" name="kryosfære" parts="isbre og innlandsis" />

            <Sphere x={14} y={220} w={392} stroke={C.sand} fill="#2a241c" name="geosfære" parts="berg, løsmasser og jord" />
            <Sphere x={14} y={388} w={492} stroke={C.rain} fill="#163038" name="hydrosfære" parts="elver, innsjøer og grunnvann" />

            <Arrow d="M 84 88 L 84 212" marker={m.cold} color={C.cold} />
            <Note x={76} y={140} lines={["regn løser", "berg"]} fill={C.cold} anchor="end" />
            <Arrow d="M 108 214 L 108 90" marker={m.sand} color={C.sand} />
            <Note x={116} y={140} lines={["vulkan gir", "gass"]} fill={C.sand} />

            <Arrow d="M 220 88 L 220 212" marker={m.teal} color={C.teal} />
            <Note x={228} y={140} lines={["livet danner", "jordsmonn"]} fill={C.teal} />

            <Arrow d="M 388 88 L 388 212" marker={m.fg} color={C.fg} />
            <Note x={376} y={176} lines={["isen sliper", "berg"]} fill={C.fg} anchor="end" />
            <Arrow d="M 424 88 L 424 380" marker={m.fg} color={C.fg} />
            <Note x={432} y={300} lines={["smeltevann", "til elva"]} fill={C.fg} />

            <Arrow d="M 196 382 L 196 290" marker={m.rain} color={C.rain} />
            <Note x={188} y={340} lines={["elva graver"]} fill={C.rain} anchor="end" />
            <Arrow d="M 224 288 L 224 380" marker={m.sand} color={C.sand} />
            <Note x={232} y={332} lines={["berget styrer", "vannkjemien"]} fill={C.sand} />
          </>
        )}
      </Diagram>
    </div>
  );
}

export function CarbonCycleDiagram({ geografi = false }: { geografi?: boolean } = {}) {
  return (
    <Diagram
      title="Det globale karbonkretsløpet"
      heading={geografi ? "Figur 4.15 – Karbon flyttes mellom lagre" : "Raske biologiske og langsomme geologiske kretsløp"}
      caption={geografi ? "Karbon finnes i luft, levende organismer, jordsmonn, hav og berggrunn. Fotosyntese tar opp CO₂. Celleånding, nedbrytning og forbrenning kan sende karbon tilbake til lufta. Figuren viser utvalgte lagre og overføringer, uten tall eller fullstendig karbonregnskap. Pilbreddene angir ikke mengder (Riebeek, 2011)." : "Karbon sirkulerer mellom sfærene. Det biologiske kretsløpet (fotosyntese, respirasjon og havutveksling) flytter store mengder karbon på år–tiår. Det geologiske kretsløpet (regn som løser berg, kalkstein og vulkanutbrudd) styrer jordas langsiktige termostat over millioner av år. Menneskelig forbrenning av fossilt karbon tilførte om lag 10,3 GtC i 2024 (Friedlingstein mfl., 2026). Atmosfærelageret (ca. 870 GtC (2019)) er fra IPCC (2021), AR6 WG1 kap. 5."}
      scroll={geografi}
      viewBox="0 0 860 480"
    >
      {(m) => (
        <>
          {/* Atmosfæren øverst */}
          <rect x="250" y="24" width="360" height="72" rx="10" fill="#152430" stroke={C.cold} strokeWidth="2" />
          <L x="430" y="52" fill={C.cold} size={16} weight={700} anchor="middle">
            Atmosfæren
          </L>
          <L x="430" y="74" fill={C.fg} size={14} weight={600} anchor="middle">
            {geografi ? "CO₂ i lufta" : "ca. 870 GtC (2019, IPCC AR6)"}
          </L>

          {/* Soneangivelser / bakgrunner */}
          {/* Venstre: Landbiosfære & jordsmonn */}
          <rect x="40" y="160" width="220" height="90" rx="8" fill="#182c22" stroke={C.teal} strokeWidth="1.8" />
          <L x="150" y="190" fill={C.teal} size={15} weight={700} anchor="middle">
            Vegetasjon og biosfære
          </L>
          <L x="150" y="210" fill={C.fg} size={13} anchor="middle">
            {geografi ? "Karbon i planter" : "~550 GtC"}
          </L>
          <L x="150" y="232" fill={C.muted} size={12} anchor="middle">
            Fotosyntese og respirasjon
          </L>

          <rect x="40" y="265" width="220" height="70" rx="8" fill="#242218" stroke={C.sand} strokeWidth="1.6" />
          <L x="150" y="292" fill={C.sand} size={14} weight={600} anchor="middle">
            Jordsmonn og humus
          </L>
          <L x="150" y="316" fill={C.fg} size={13} anchor="middle">
            {geografi ? "Karbon fra dødt materiale" : "~1500–2000 GtC"}
          </L>

          {/* Fossile brensler nederst til venstre */}
          <rect x="40" y="380" width="220" height="68" rx="8" fill="#2c1a14" stroke={C.warm} strokeWidth="1.8" />
          <L x="150" y="406" fill={C.warm} size={14} weight={700} anchor="middle">
            Fossile brensler
          </L>
          <L x="150" y="428" fill={C.fg} size={13} anchor="middle">
            {geografi ? "Kull, olje og gass" : "Kull, olje, gass: ~4000 GtC"}
          </L>

          {/* Høyre: Havet */}
          <rect x="580" y="160" width="240" height="85" rx="8" fill="#122533" stroke={C.rain} strokeWidth="1.8" />
          <L x="700" y="190" fill={C.rain} size={15} weight={700} anchor="middle">
            Overflatehavet
          </L>
          <L x="700" y="210" fill={C.fg} size={13} anchor="middle">
            {geografi ? "Utveksling med lufta" : "~1000 GtC"}
          </L>
          <L x="700" y="230" fill={C.muted} size={12} anchor="middle">
            {geografi ? "Utveksling med dyphavet" : "Fysisk/biologisk pumpe"}
          </L>

          <rect x="580" y="260" width="240" height="75" rx="8" fill="#0d1b26" stroke={C.cold} strokeWidth="1.6" />
          <L x="700" y="288" fill={C.cold} size={14} weight={600} anchor="middle">
            Dyphavet
          </L>
          <L x="700" y="312" fill={C.fg} size={13} anchor="middle">
            {geografi ? "Langvarig lagring" : "~38 000 GtC"}
          </L>

          {/* Nederst: Litosfæren / Kalkstein */}
          <rect x="300" y="380" width="520" height="68" rx="8" fill="#1e2226" stroke={C.dim} strokeWidth="2" />
          <L x="560" y="406" fill={C.fg} size={15} weight={700} anchor="middle">
            Sedimentære bergarter og kalkstein (CaCO₃)
          </L>
          <L x="560" y="428" fill={C.sand} size={14} weight={600} anchor="middle">
            {geografi ? "Karbon kan lagres lenge" : "Jordas største reservoar: 60–100 millioner GtC"}
          </L>

          {/* PILER: BIOLOGISKE FLUKSER */}
          {/* Fotosyntese ned (120) */}
          <Arrow d="M 310 96 L 210 160" marker={m.teal} color={C.teal} width={2.8} />
          <L x="235" y="116" fill={C.teal} size={12} weight={600}>
            {geografi ? "Fotosyntese" : "Fotosyntese (120 GtC/år)"}
          </L>

          {/* Respirasjon opp (120) */}
          <Arrow d="M 170 160 L 270 96" marker={m.warm} color={C.warm} width={2.4} />
          <L x="145" y="140" fill={C.warm} size={12}>
            {geografi ? "Celleånding" : "Respirasjon"}
          </L>

          {/* Fossilt brensel forbrenning (10 Gt/år) */}
          <Arrow d="M 120 380 Q 110 120 250 85" marker={m.warm} color="#f97316" width={3.2} />
          <L x="90" y="360" fill="#f97316" size={13} weight={700}>
            {geografi ? "Forbrenning" : "Fossile utslipp (ca. 10,3 GtC/år)"}
          </L>

          {/* Havutveksling toveis */}
          <Arrow d="M 570 96 L 640 160" marker={m.cold} color={C.cold} width={2.6} />
          <L x="625" y="120" fill={C.cold} size={12}>
            {geografi ? "Opptak i havet" : "Løses i hav (90)"}
          </L>
          <Arrow d="M 680 160 L 610 96" marker={m.warm} color={C.sand} width={2.6} />
          <L x="670" y="140" fill={C.sand} size={12}>
            {geografi ? "Tilbake til lufta" : "Utgassing (90)"}
          </L>

          {/* Havets overflate til dyp */}
          <Arrow d="M 700 245 L 700 260" marker={m.cold} color={C.cold} width={2.2} />

          {/* PILER: GEOLOGISKE FLUKSER */}
          {/* Forvitring og sedimentasjon */}
          <Arrow d="M 670 335 L 670 380" marker={m.sand} color={C.sand} width={2.4} />
          <L x="680" y="360" fill={C.sand} size={12} weight={600}>
            {geografi ? "Avsetning" : "Sedimentasjon (0,2 GtC/år)"}
          </L>

          {/* Vulkanutbrudd og metamorfose fra litosfære opp til atmosfære */}
          <Arrow d="M 440 380 L 440 96" marker={m.warm} color={C.warm} width={2.2} />
          <L x="448" y="235" fill={C.warm} size={12} weight={600}>
            {geografi ? "Vulkansk utgassing" : "Vulkansk utgassing (0,1 GtC/år)"}
          </L>

          {/* Kjemisk silikatforvitring fra atmosfære til litosfære */}
          <L x="448" y="255" fill={C.muted} size={11}>
            Den trege sløyfen
          </L>
        </>
      )}
    </Diagram>
  );
}

