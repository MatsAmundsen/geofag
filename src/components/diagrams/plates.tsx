import { useEffect, useId, useState } from "react";
import { Link } from "@tanstack/react-router";
import { FigureFrame } from "@/components/figure-frame";
import { PhotoFigure } from "@/components/photo-figure";
import { getPosterPhotoFigure } from "@/lib/poster-figures";
import { useAnimationPlaying, useStepCycle } from "./use-motion";
import { Arrow, C, Diagram, L, PlayPauseToggle } from "./svg-kit";

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function nbNum(value: number, digits = 1) {
  return value.toLocaleString("nb-NO", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function MiniSlider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  valueLabel,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  valueLabel: string;
}) {
  return (
    <label className="flex min-w-0 items-center gap-2 text-xs font-medium text-foreground">
      <span className="whitespace-nowrap">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-28 cursor-pointer accent-primary sm:w-36"
      />
      <span className="w-16 shrink-0 font-mono text-primary">{valueLabel}</span>
    </label>
  );
}

function StepPicker({
  labels,
  step,
  onStep,
}: {
  labels: string[];
  step: number;
  onStep: (step: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Trinn">
      {labels.map((label, index) => {
        const n = index + 1;
        const active = step === n;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            onClick={() => onStep(n)}
            className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/80 bg-muted/60 text-foreground hover:bg-muted"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function stepOpacity(step: number, n: number, playing: boolean) {
  if (!playing) return 1;
  if (step < n) return 0;
  if (step === n) return 1;
  return 0.5;
}

// Isolerte Vg1-varianter: ingen endring i standardfigurene for Geofag.
function GeografiEarthLayersDiagram() {
  const layers = [
    { name: "Jordskorpe", color: C.sand, text: "Ytterst: fast bergart." },
    { name: "Mantel", color: "#b86840", text: "I hovedsak fast, men deformeres langsomt." },
    { name: "Ytre kjerne", color: "#e4a041", text: "Flytende metall, hovedsakelig jern og nikkel." },
    { name: "Indre kjerne", color: "#f5d57b", text: "Fast metall under høyt trykk." },
  ];
  return (
    <Diagram title="Jordas fire hovedlag" heading="Figur 2.2: Fra skorpe til kjerne"
      caption="Forenklet lagdeling uten målestokk. Litosfæren omfatter skorpa og stiv øvre mantel; astenosfæren er en svakere sone i øvre mantel. Fargene viser ulike lag, ikke målte temperaturer (NGU, u.å.-e)."
      viewBox="0 0 760 400" scroll>
      {() => <>
        <circle cx="185" cy="190" r="162" fill={layers[0].color} />
        <circle cx="185" cy="190" r="150" fill={layers[1].color} />
        <circle cx="185" cy="190" r="88" fill={layers[2].color} />
        <circle cx="185" cy="190" r="43" fill={layers[3].color} />
        {layers.map((layer, i) => <g key={layer.name}>
          <rect x="380" y={60 + i * 72} width="16" height="16" fill={layer.color} />
          <L x="410" y={74 + i * 72} fill={C.fg} size={16} weight={700}>{layer.name}</L>
          <L x="410" y={96 + i * 72} fill={C.muted} size={12}>{layer.text}</L>
        </g>)}
        <L x="380" y="350" fill={C.fg} size={12}>Litosfære = skorpe + stiv øverste mantel</L>
        <L x="380" y="373" fill={C.muted} size={12}>Astenosfære: svakere sone i øvre mantel</L>
        <L x="185" y="380" fill={C.muted} size={13} anchor="middle">Skjematisk snitt, ikke riktige tykkelser</L>
      </>}
    </Diagram>
  );
}

export const GEOGRAFI_PLATEGRENSER = [
  { id: "spredning", name: "Spredningsrygg", arrows: "← →", motion: "Platene beveger seg fra hverandre.", result: "Magma størkner til ny havbunnsskorpe. Jordskjelv og vulkanisme kan forekomme.", example: "Den midtatlantiske ryggen" },
  { id: "subduksjon", name: "Subduksjon", arrows: "→ ↘", motion: "Platene møtes, og én synker under den andre.", result: "En dyphavsgrop og ofte vulkaner dannes. Jordskjelv kan oppstå langs og i den synkende platen.", example: "Andesfjellene" },
  { id: "kollisjon", name: "Kontinentkollisjon", arrows: "→ ←", motion: "Kontinentene presses sammen.", result: "Skorpa blir tykkere og fjellkjeder dannes. Sammenpressingen gir også jordskjelv.", example: "Himalaya" },
  { id: "transform", name: "Transformgrense", arrows: "↑ ↓", motion: "Platene beveger seg sidelengs forbi hverandre.", result: "Ny skorpe dannes ikke av denne bevegelsen. Låste forkastninger kan gi jordskjelv.", example: "San Andreas" },
] as const;
export type GeografiPlategrense = typeof GEOGRAFI_PLATEGRENSER[number]["id"];

/**
 * 1. EarthLayersDiagram:
 * Realistisk tverrsnitt av jordens lagdeling fra indre kjerne til skorpe,
 * med seismiske diskontinuiteter (Moho, Gutenberg, Lehmann), tettheter og reologi.
 */
export function EarthLayersDiagram({ geografi = false }: { geografi?: boolean } = {}) {
  if (geografi) return <GeografiEarthLayersDiagram />;
  const photo = getPosterPhotoFigure("/images/geo-jordens-indre-lagdeling-3d.jpg");
  if (photo) {
    return (
      <PhotoFigure
        src={photo.src}
        alt={photo.alt}
        heading={photo.heading}
        caption={photo.caption}
        marks={photo.marks}
        points={photo.points}
      />
    );
  }

  return (
    <Diagram
      title="Jordas oppbygning: Kjerne, mantel, astenosfære og litosfære"
      heading="Jordas skall: Fra fast indre kjerne til bevegelige litosfæreplater"
      caption="Jorda er lagdelt etter tetthet og etter hvordan lagene oppfører seg. Innerst ligger den faste jern-nikkelkjernen (5150–6371 km, ca. 5000 °C), omgitt av den flytende ytre kjernen (2900–5150 km) som lager jordas magnetfelt. Mantelen består av fast silikatbergart (peridotitt). Astenosfæren (ca. 100–350 km, ca. 1300–1400 °C) er fast bergart som deformeres seigt over millioner av år. Over den hviler litosfæren: i snitt ca. 100 km, opptil ca. 200 km under gamle kontinenter. Skorpen deles i kontinentalskorpe (30–50 km, opptil 70–80 km under høye fjell) og havbunnsskorpe (5–8 km)."
      viewBox="0 0 940 520"
      wide
    >
      {(m) => (
        <>
          <defs>
            <linearGradient id="el-inner-core" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="el-outer-core" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
            <linearGradient id="el-lower-mantle" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id="el-astheno" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e3a47" />
              <stop offset="100%" stopColor="#152731" />
            </linearGradient>
            <linearGradient id="el-cont-crust" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#54665a" />
              <stop offset="100%" stopColor="#6b7c70" />
            </linearGradient>
          </defs>

          {/* Sektor-tverrsnitt av kloden (venstre del, x=40 til x=460) */}
          <g transform="translate(60, 40)">
            {/* Bakgrunnsramme for klodesektor */}
            <rect x="0" y="0" width="400" height="420" rx="8" fill="#080f14" stroke="#1e2e38" strokeWidth="1" />
            <L x="200" y="24" fill={C.fg} size={14} weight={700} anchor="middle">
              Jordklodens konsentriske lag (radius 6371 km)
            </L>

            {/* Sektorer tegnet fra sentrum (x=200, y=390) */}
            {/* Hele mantelen og overflaten (ytre bue r=340) */}
            <path d="M 200 390 L 50 110 A 340 340 0 0 1 350 110 Z" fill="#2d2218" stroke="#3d4d57" strokeWidth="1.2" />

            {/* Nedre mantel (r=260 til r=335) */}
            <path d="M 200 390 L 78 175 A 260 260 0 0 1 322 175 Z" fill="url(#el-lower-mantle)" />

            {/* Ytre kjerne (flytende, r=130 til r=260) */}
            <path d="M 200 390 L 115 260 A 155 155 0 0 1 285 260 Z" fill="url(#el-outer-core)" />

            {/* Indre kjerne (fast, r=0 til r=70) */}
            <path d="M 200 390 L 155 330 A 70 70 0 0 1 245 330 Z" fill="url(#el-inner-core)" />

            {/* Lag-etiketter på sektoren */}
            <L x="200" y="365" fill="#000" size={11} weight={800} anchor="middle">
              Indre kjerne (fast Fe-Ni)
            </L>
            <L x="200" y="378" fill="#222" size={9.5} anchor="middle">
              ca. 5000 °C · 5150–6371 km
            </L>

            <L x="200" y="295" fill="#fff" size={12} weight={700} anchor="middle">
              Ytre kjerne (flytende jern/nikkel)
            </L>
            <L x="200" y="310" fill="#fed7aa" size={10} anchor="middle">
              Geodynamoen: skaper jordas magnetfelt · 2900–5150 km
            </L>

            <L x="200" y="220" fill="#fed7aa" size={12} weight={700} anchor="middle">
              Nedre mantel (mesosfære)
            </L>
            <L x="200" y="235" fill="#d1d5db" size={10} anchor="middle">
              Fast silikatbergart · 660–2900 km
            </L>

            <L x="200" y="145" fill={C.teal} size={11.5} weight={700} anchor="middle">
              Astenosfære (ca. 100–350 km)
            </L>
            <L x="200" y="85" fill={C.fg} size={12} weight={800} anchor="middle">
              Litosfære (i snitt ca. 100 km)
            </L>

            {/* Diskontinuiteter markert med piler */}
            <line x1="290" y1="260" x2="355" y2="260" stroke="#f59e0b" strokeWidth="1" strokeDasharray="2 2" />
            <L x="360" y="263" fill="#f59e0b" size={10} weight={600}>
              Gutenberg (~2900 km)
            </L>

            <line x1="330" y1="125" x2="365" y2="125" stroke="#38bdf8" strokeWidth="1" strokeDasharray="2 2" />
            <L x="370" y="128" fill="#38bdf8" size={10} weight={600}>
              Moho (skorpebunn)
            </L>
          </g>

          {/* Forstørret detaljsnitt av litosfæren og astenosfæren (høyre del, x=480 til x=900) */}
          <g transform="translate(490, 40)">
            <rect x="0" y="0" width="410" height="420" rx="8" fill="#0c161d" stroke="#1e2e38" strokeWidth="1" />
            <L x="205" y="24" fill={C.teal} size={14} weight={700} anchor="middle">
              Detaljsnitt: Litosfære og astenosfære side om side
            </L>

            {/* Venstre halvdel: Kontinentallitosfære (tykk) */}
            {/* Kontinentalskorpe */}
            <rect x="20" y="45" width="180" height="65" fill="url(#el-cont-crust)" stroke="#2f4236" />
            <L x="110" y="70" fill={C.fg} size={12.5} weight={700} anchor="middle">
              Kontinentalskorpe
            </L>
            <L x="110" y="86" fill={C.sand} size={10.5} anchor="middle">
              Granittisk · 30–50 km tykk
            </L>
            <L x="110" y="100" fill="#d1d5db" size={9.5} anchor="middle">
              Lav tetthet: ~2,7 g/cm³
            </L>

            {/* Høyre halvdel: Oseanisk litosfære (tynn) */}
            {/* Havvann */}
            <rect x="210" y="45" width="180" height="25" fill="#0f2b3e" stroke="#16374d" />
            <L x="300" y="62" fill="#38bdf8" size={11} weight={600} anchor="middle">
              Hav / vannsøyle (~4 km)
            </L>
            {/* Havbunnsskorpe */}
            <rect x="210" y="70" width="180" height="35" fill="#2d3f35" stroke="#1d2c24" />
            <L x="300" y="88" fill={C.teal} size={12} weight={700} anchor="middle">
              Havbunnsskorpe (5–8 km)
            </L>
            <L x="300" y="101" fill="#cbd5e1" size={9.5} anchor="middle">
              Basalt/gabbro · høyere tetthet (~3,0 g/cm³)
            </L>

            {/* Moho-diskontinuiteten (grensen mellom skorpe og mantel) */}
            <line x1="20" y1="110" x2="200" y2="110" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 2" />
            <line x1="210" y1="105" x2="390" y2="105" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 2" />
            <L x="205" y="112" fill="#ef4444" size={10.5} weight={700} anchor="middle">
              MOHO
            </L>

            {/* Stiv litosfærisk mantel (under begge skorper) */}
            <rect x="20" y="110" width="180" height="85" fill="#1b2a33" stroke="#131e24" />
            <rect x="210" y="105" width="180" height="70" fill="#1b2a33" stroke="#131e24" />
            <L x="110" y="145" fill={C.cold} size={12} weight={700} anchor="middle">
              Stiv litosfærisk mantel
            </L>
            <L x="110" y="162" fill="#94a3b8" size={10} anchor="middle">
              Fast peridotitt · kald og stiv
            </L>
            <L x="300" y="135" fill={C.cold} size={12} weight={700} anchor="middle">
              Stiv litosfærisk mantel
            </L>
            <L x="300" y="152" fill="#94a3b8" size={10} anchor="middle">
              Havbunnslitosfære (tynnest ved ryggen)
            </L>

            {/* Klammer / dybdeindikatorer */}
            <line x1="12" y1="45" x2="12" y2="195" stroke={C.warm} strokeWidth="2.5" />
            <L x="8" y="125" fill={C.warm} size={10} weight={700} anchor="end">
              Kontinentallitosfære (opptil ca. 200 km)
            </L>

            {/* Astenosfæren under hele bredden */}
            <rect x="20" y="200" width="370" height="120" fill="url(#el-astheno)" stroke={C.teal} strokeDasharray="4 3" />
            <L x="205" y="235" fill={C.teal} size={14} weight={800} anchor="middle">
              ASTENOSFÆREN (ca. 100–350 km dyp)
            </L>
            <L x="205" y="255" fill="#f8fafc" size={11.5} weight={600} anchor="middle">
              Fast silikatbergart (peridotitt), IKKE et flytende magmahav!
            </L>
            <L x="205" y="272" fill="#cbd5e1" size={10.5} anchor="middle">
              Oppfører seg plastisk og duktilt (seigtflytende) over millioner av år.
            </L>
            <L x="205" y="288" fill="#94a3b8" size={10} anchor="middle">
              Seigt over millioner av år. Her glir platene.
            </L>

            {/* Dypere overgangssone i mantelen */}
            <rect x="20" y="325" width="370" height="60" fill="#141c22" />
            <L x="205" y="355" fill="#94a3b8" size={11} weight={600} anchor="middle">
              Mantelens overgangssone (410–660 km)
            </L>
            <L x="205" y="370" fill="#64748b" size={9.5} anchor="middle">
              Mineralomvandling: Olivin → Wadsleyitt → Ringwooditt
            </L>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 2. ConvectionDiagram / PlateForcesRealisticDiagram:
 * Viser drivkreftene i platetektonikken med fysiske vektorpiler:
 * Slab pull (hoveddrivkraft), Ridge push, Basal drag, og mantelkonveksjon.
 */
export function ConvectionDiagram() {
  const motion = useAnimationPlaying();
  const [force] = useStepCycle(3, motion.playing, 2400);
  const forceName = ["Platetrekk", "Ryggskyv", "Manteldrag"][force - 1];

  return (
    <Diagram
      title="Platetektonikkens drivkrefter: platetrekk, ryggskyv og mantelkonveksjon"
      heading="Hva beveger platene? Gravitasjon og tetthetsforskjeller styrer maskineriet"
      caption="Platene er en aktiv del av konveksjonen, ikke bare flåter som skyves rundt. Den største drivkraften er platetrekk (slab pull). Kald, eldre havbunn er tettere enn astenosfæren under. I en subduksjonssone omdannes basalten til den tunge bergarten eklogitt ved 40–60 km dyp, og platen trekkes nedover. Ved midthavsryggen står litosfæren 2–3 km høyere enn havbunnen rundt, og tyngdekraften får den til å gli ned skråningen (ryggskyv, ridge push). Manteldrag (basal drag) er friksjonen mot den seige astenosfæren."
      viewBox="0 0 940 480"
      wide
      scroll
      action={<PlayPauseToggle isPlaying={motion.playing} onToggle={motion.toggle} />}
      toolbar={
        <p className="text-xs text-muted-foreground">
          {motion.playing ? `Uthevet nå: ${force}. ${forceName}` : "Alle tre drivkreftene er lesbare. Play går 1 → 2 → 3."}
        </p>
      }
    >
      {(m) => (
        <>
          <defs>
            <linearGradient id="cf-mantle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1a2b36" />
              <stop offset="60%" stopColor="#251e18" />
              <stop offset="100%" stopColor="#3d1f14" />
            </linearGradient>
            <linearGradient id="cf-core" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#b91c1c" />
              <stop offset="50%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
            <marker id="cf-flow" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto">
              <path d="M0 1.5 L11 6 L0 10.5 z" fill="#f97316" />
            </marker>
          </defs>

          <style>{`
            @keyframes cf-flow-along {
              to { stroke-dashoffset: -144; }
            }
            @keyframes cf-slab-shiver {
              0%, 100% { transform: translateY(0); }
              50% { transform: translate(1.5px, 2px); }
            }
            @keyframes cf-plume-glow {
              0%, 100% { opacity: 0.5; }
              50% { opacity: 0.85; }
            }
            .cf-anim-flow {
              animation: cf-flow-along 6s linear infinite;
              animation-play-state: ${motion.playing ? "running" : "paused"};
            }
            .cf-anim-slab {
              animation: cf-slab-shiver 2s ease-in-out infinite;
              animation-play-state: ${motion.playing ? "running" : "paused"};
            }
            .cf-anim-plume {
              animation: cf-plume-glow 3s ease-in-out infinite;
              animation-play-state: ${motion.playing ? "running" : "paused"};
            }
          `}</style>

          <g className={motion.motionClass} data-playing={motion.playing ? "yes" : "no"}>

          {/* Bakgrunnsmantel */}
          <rect x="40" y="40" width="860" height="400" rx="8" fill="url(#cf-mantle)" />

          {/* Havvannslag øverst */}
          <rect x="40" y="70" width="860" height="40" fill="#0d2535" opacity="0.9" />
          <L x="60" y="92" fill="#38bdf8" size={12} weight={600}>
            Verdenshavet
          </L>

          {/* Midthavsrygg ved x=280 */}
          {/* Litosfæreplate som sprer seg mot venstre og høyre */}
          {/* Venstre flanke */}
          <path d="M 40 110 L 250 110 L 280 85 L 280 115 L 40 145 Z" fill="#2d3d34" stroke="#1d2a23" />
          {/* Høyre flanke som beveger seg mot subduksjonssonen ved x=680 */}
          <path d="M 280 85 L 310 110 L 680 110 L 800 340 L 730 360 L 640 145 L 310 120 L 280 115 Z" fill="#2d3d34" stroke="#1d2a23" />
          {/* Litosfærisk mantel under platen */}
          <path d="M 280 115 L 310 120 L 640 145 L 730 360 L 660 380 L 590 190 L 310 145 Z" fill="#1b2933" />

          {/* Overliggende kontinent ved x=680 til x=900 */}
          <path d="M 680 110 L 720 75 L 760 55 L 810 70 L 900 70 L 900 170 L 730 170 Z" fill="#4d5c55" stroke="#2c3a32" />
          <L x="800" y="105" fill="#f8fafc" size={13} weight={700} anchor="middle">
            Overliggende kontinent
          </L>

          {/* Varm manteloppstrøm under ryggen */}
          <path
            d="M 250 440 C 270 300, 275 180, 280 115 C 285 180, 290 300, 310 440 Z"
            fill="#b45309"
            className="cf-anim-plume"
          />

          {/* Konveksjonsceller. Streken følger banen: topp ut fra ryggen, synk ved slaben. */}
          <g stroke="#f97316" strokeWidth="2.8" fill="none" opacity="0.8" strokeDasharray="10 8" markerMid="url(#cf-flow)" markerEnd="url(#cf-flow)">
            <path
              className="cf-anim-flow"
              data-convection-cell="right"
              d="M 330 380 C 320 240, 350 170, 440 170 C 560 170, 620 220, 600 280 C 560 380, 440 400, 330 380"
            />
            <path
              className="cf-anim-flow"
              data-convection-cell="left"
              d="M 230 380 C 248 310, 240 210, 220 170 C 140 170, 60 180, 70 260 C 80 360, 140 400, 230 380"
            />
          </g>
          <L x="468" y="252" fill="#f97316" size={13} weight={700} anchor="middle">
            Mantelkonveksjon (seig, duktil peridotittflyt)
          </L>

          {/* DRIVKRAFT 1: SLAB PULL. Boxen står stille; pilene viser trekk mot gropen og ned langs slaben. */}
          <g
            data-slab-label="platetrekk"
            opacity={motion.playing && force !== 1 ? 0.84 : 1}
            style={motion.playing && force === 1 ? { filter: "drop-shadow(0 0 6px #6fb3b8)" } : undefined}
          >
            <g data-plate-pull="toward-trench">
              <Arrow d="M 548 124 L 652 124" marker={m.teal} color={C.teal} width={3.6} />
            </g>
            <g className="cf-anim-slab" data-slab-pull="down">
              <Arrow d="M 706 148 L 792 312" marker={m.teal} color={C.teal} width={4.5} />
            </g>
            <g data-force-label="platetrekk">
              <rect
                x="618"
                y="332"
                width="200"
                height="70"
                rx="6"
                fill="#0b1622"
                stroke={C.teal}
                strokeWidth={motion.playing && force === 1 ? 2.6 : 1.5}
                opacity="0.96"
              />
              <L x="628" y="350" fill={C.teal} size={12} weight={800}>
                1. Platetrekk
              </L>
              <L x="628" y="368" fill="#d1d5db" size={10.5}>
                Kald litosfære omdannes til
              </L>
              <L x="628" y="386" fill={C.warm} size={10.5} weight={700}>
                høytett eklogitt (synker som et lodd)
              </L>
            </g>
          </g>

          {/* DRIVKRAFT 2: RIDGE PUSH */}
          <g
            transform="translate(280, 70)"
            opacity={motion.playing && force !== 2 ? 0.84 : 1}
            style={motion.playing && force === 2 ? { filter: "drop-shadow(0 0 6px #e0b48a)" } : undefined}
          >
            <Arrow d="M 15 15 L 75 35" marker={m.warm} color={C.warm} width={3.6} />
            <Arrow d="M -15 15 L -75 35" marker={m.warm} color={C.warm} width={3.6} />
            <L x="0" y="-12" fill={C.warm} size={13} weight={800} anchor="middle">
              2. Ryggskyv (ridge push)
            </L>
            <L x="0" y="2" fill="#d1d5db" size={10.5} anchor="middle">
              Midthavsryggen rager 2–3 km høyt.
            </L>
            <L x="0" y="15" fill="#cbd5e1" size={10} anchor="middle">
              Platen sklir gravitasjonelt ned skråningen.
            </L>
          </g>

          {/* DRIVKRAFT 3: BASAL DRAG */}
          <g
            transform="translate(430, 135)"
            opacity={motion.playing && force !== 3 ? 0.84 : 1}
            style={motion.playing && force === 3 ? { filter: "drop-shadow(0 0 6px #8eb4d4)" } : undefined}
          >
            <Arrow d="M 0 0 L 60 0" marker={m.cold} color={C.cold} width={3} />
            <L x="30" y="-8" fill={C.cold} size={11} weight={700} anchor="middle">
              3. Manteldrag (basal drag)
            </L>
            <L x="30" y="16" fill="#94a3b8" size={9.5} anchor="middle">
              Friksjon mot konveksjonsstrømmen
            </L>
          </g>

          {/* KJERNEN I BUNN */}
          <rect x="40" y="420" width="860" height="20" fill="url(#cf-core)" />
          <L x="470" y="435" fill="#fef08a" size={11} weight={700} anchor="middle">
            Kjerne-mantel-grensen (2900 km): varme fra jordas indre
          </L>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 3. PlatesMapDiagram:
 * Pedagogisk illustrasjon av jordens litosfæreplater, med platenavn,
 * relative bevegelsesretninger (cm/år) og Ring of Fire.
 */
export function PlatesMapDiagram({ heading = "Jordas tektoniske puslespill: De store platene og Ring of Fire" }: { heading?: string } = {}) {
  return (
    <Diagram
      title="Verdenskart over litosfæreplater og relative bevegelsesvektorer"
      heading={heading}
      caption="Litosfæren er delt i et dusin store og en rekke mindre plater. Kartet viser de største litosfæreplater med deres relative bevegelsesretninger og hastigheter (cm/år). Legg merke til Stillehavsplaten, som beveger seg hurtig (7–11 cm/år) nordvestover mot subduksjonssonene i Asia og Nord-Amerika. Dette omkranser Stillehavet med jordas mest seismisk og vulkansk aktive belte: «Ildringen» (Ring of Fire), der over 75 prosent av verdens aktive vulkaner og 90 prosent av alle jordskjelv finner sted. Norge ligger trygt plassert inne på Den eurasiske kontinentalplaten, langt fra de aktive grensene."
      viewBox="0 0 940 500"
      wide
    >
      {(m) => (
        <>
          <defs>
            {/* Havbakgrunn */}
            <linearGradient id="pm-ocean" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0a1824" />
              <stop offset="100%" stopColor="#122738" />
            </linearGradient>
          </defs>

          {/* Kartbakgrunn */}
          <rect x="40" y="30" width="860" height="440" rx="8" fill="url(#pm-ocean)" stroke="#1e3447" strokeWidth="1.2" />

          {/* Bredde- og lengdegradsrutenett */}
          <g stroke="#1d384e" strokeWidth="0.8" strokeDasharray="3 3" opacity="0.6">
            <line x1="40" y1="250" x2="900" y2="250" stroke="#38bdf8" strokeWidth="1" /> {/* Ekvator */}
            <line x1="40" y1="140" x2="900" y2="140" /> {/* 45°N */}
            <line x1="40" y1="360" x2="900" y2="360" /> {/* 45°S */}
            <line x1="470" y1="30" x2="470" y2="470" /> {/* Nullmeridianen */}
          </g>
          <L x="48" y="246" fill="#38bdf8" size={9.5}>Ekvator (0°)</L>

          {/* KONTINENTKONTURER (STILISERTE GEO-VEKTORER) */}
          {/* Nord-Amerika */}
          <path
            d="M 140 70 L 240 65 L 290 90 L 270 140 L 250 170 L 210 210 L 190 230 L 170 190 L 120 120 L 100 80 Z"
            fill="#2c3e34"
            stroke="#1d2c25"
            strokeWidth="1.2"
          />
          {/* Grønland */}
          <path d="M 330 60 L 370 55 L 380 90 L 340 100 Z" fill="#2c3e34" stroke="#1d2c25" strokeWidth="1" />
          {/* Sør-Amerika */}
          <path
            d="M 230 250 L 290 260 L 310 300 L 280 380 L 250 430 L 235 370 L 220 300 Z"
            fill="#2c3e34"
            stroke="#1d2c25"
            strokeWidth="1.2"
          />
          {/* Eurasia */}
          <path
            d="M 440 80 L 520 65 L 670 70 L 820 90 L 850 140 L 780 180 L 720 180 L 680 230 L 610 210 L 540 220 L 480 160 L 440 130 Z"
            fill="#2c3e34"
            stroke="#1d2c25"
            strokeWidth="1.2"
          />
          {/* Afrika */}
          <path
            d="M 450 180 L 530 180 L 560 230 L 540 330 L 490 380 L 460 320 L 430 240 Z"
            fill="#2c3e34"
            stroke="#1d2c25"
            strokeWidth="1.2"
          />
          {/* Australia */}
          <path d="M 720 310 L 800 300 L 820 360 L 750 390 L 710 350 Z" fill="#2c3e34" stroke="#1d2c25" strokeWidth="1.2" />
          {/* Antarktis */}
          <path d="M 120 455 L 820 455 L 800 440 L 140 440 Z" fill="#334155" opacity="0.8" />

          {/* PLATEGRENSER (RØD/ORANSJE = DIVERGENT, BLÅ/CYAN = SUBDUKSJON, GUL = TRANSFORM) */}
          {/* Den midtatlantiske rygg (siksak i Atlanteren) */}
          <path
            d="M 380 50 L 390 90 L 375 140 L 395 190 L 380 240 L 395 290 L 375 350 L 390 420"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Øst-Stillehavsryggen */}
          <path
            d="M 170 270 L 190 330 L 220 400 L 240 440"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* «RING OF FIRE» (SUBDUKSJONSSONER RUNDT STILLEHAVET) */}
          <path
            d="M 850 140 C 820 180, 810 240, 840 290 L 850 350"
            fill="none"
            stroke="#ef4444"
            strokeWidth="3.2"
            strokeDasharray="6 2"
          />
          <path
            d="M 110 80 C 130 110, 160 160, 180 220 L 220 290 L 235 370 L 250 430"
            fill="none"
            stroke="#ef4444"
            strokeWidth="3.2"
            strokeDasharray="6 2"
          />
          {/* Ring of Fire merking */}
          <g transform="translate(48, 198)">
            <rect x="0" y="0" width="125" height="38" rx="4" fill="#080f14" stroke="#ef4444" strokeWidth="1.2" opacity="0.9" />
            <L x="62" y="16" fill="#ef4444" size={11} weight={800} anchor="middle">RING OF FIRE</L>
            <L x="62" y="30" fill="#fca5a5" size={9} anchor="middle">75 prosent av verdens vulkaner</L>
          </g>

          {/* San Andreas transformgrense */}
          <line x1="165" y1="145" x2="185" y2="180" stroke="#84cc16" strokeWidth="3" />

          {/* STORE PLATENAVN OG HASTIGHETSVEKTORER */}
          {/* Stillehavsplaten (Pacific Plate) */}
          <g transform="translate(52, 286)">
            <L x="0" y="0" fill={C.fg} size={13} weight={800}>STILLEHAVSPLATEN</L>
            <Arrow d="M 6 40 L -18 22" marker={m.teal} color={C.teal} width={3.2} />
            <L x="45" y="24" fill={C.teal} size={11} weight={700}>8–11 cm/år</L>
          </g>

          {/* Nordamerikanske plate */}
          <g transform="translate(168, 108)">
            <L x="0" y="0" fill={C.fg} size={12.5} weight={800}>NORDAMERIKANSKE PLATE</L>
            <Arrow d="M 50 15 L 10 20" marker={m.warm} color={C.warm} width={2.6} />
            <L x="55" y="32" fill={C.warm} size={10}>~2,3 cm/år</L>
          </g>

          {/* Eurasiske plate */}
          <g transform="translate(560, 120)">
            <L x="0" y="0" fill={C.fg} size={13} weight={800}>DEN EURASISKE PLATEN</L>
            <Arrow d="M 60 15 L 90 20" marker={m.warm} color={C.warm} width={2.6} />
            <L x="60" y="32" fill={C.warm} size={10}>~2,5 cm/år</L>
          </g>

          {/* Norge markert på Eurasiske plate */}
          <circle cx="475" cy="92" r="6" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
          <L x="488" y="94" fill="#38bdf8" size={12} weight={800}>
            Norge (Intraplate)
          </L>

          {/* Søramerikanske plate. Ordet er strammet så det får plass mellom kysten og ryggen. */}
          <g transform="translate(304, 330)">
            <L x="0" y="0" fill={C.fg} size={12} weight={800} length={74}>
              SØRAMERIKANSKE
            </L>
            <L x="0" y="14" fill={C.fg} size={12} weight={800}>PLATE</L>
            <Arrow d="M -16 20 L -40 20" marker={m.warm} color={C.warm} width={2.6} />
          </g>

          {/* Nazcaplaten */}
          <g transform="translate(192, 312)">
            <L x="0" y="0" fill={C.teal} size={11} weight={800}>NAZCA</L>
            <Arrow d="M 4 10 L 24 10" marker={m.teal} color={C.teal} width={3} />
            <L x="-48" y="22" fill={C.teal} size={10} weight={700}>~7 cm/år</L>
          </g>

          {/* Afrikanske plate */}
          <g transform="translate(560, 300)">
            <L x="0" y="0" fill={C.fg} size={12.5} weight={800}>AFRIKANSKE PLATE</L>
            <Arrow d="M 40 -8 L 40 -28" marker={m.warm} color={C.warm} width={2.4} />
            <L x="48" y="-16" fill={C.warm} size={10}>~2 cm/år</L>
          </g>

          {/* Indo-Australske plate og kollisjon med Asia */}
          <g transform="translate(680, 260)">
            <L x="0" y="0" fill={C.fg} size={12} weight={800}>INDO-AUSTRALSK</L>
            <Arrow d="M 20 -10 L 10 -45" marker={m.low} color={C.low} width={3.2} />
            <L x="-48" y="-92" fill={C.low} size={11} weight={700}>Himalaya-kollisjon (~5 cm/år)</L>
          </g>

          {/* Kartforklaring nederst */}
          <g transform="translate(60, 425)">
            <line x1="0" y1="10" x2="30" y2="10" stroke="#f59e0b" strokeWidth="3" />
            <L x="36" y="14" fill={C.fg} size={10.5}>Divergerende (Midthavsrygg / spredning)</L>

            <line x1="280" y1="10" x2="310" y2="10" stroke="#ef4444" strokeWidth="3" strokeDasharray="4 2" />
            <L x="316" y="14" fill={C.fg} size={10.5}>Konvergerende (Subduksjon / kollisjon)</L>

            <line x1="580" y1="10" x2="610" y2="10" stroke="#84cc16" strokeWidth="3" />
            <L x="616" y="14" fill={C.fg} size={10.5}>Transformgrense (Sidelengs glidning)</L>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 4. SolidusDiagram:
 * Viser smeltefysikk, geotermer, tørr peridotittsolidus, flukssmelting (våt solidus)
 * og adiabatisk dekompresjonssmelting.
 */
export function SolidusDiagram({ heading = "Smeltefysikk i mantelen: Hvorfor fast bergart smelter på tre ulike måter" }: { heading?: string } = {}) {
  return (
    <Diagram
      title="Trykk-temperatur-diagram: Dekompresjonssmelting, flukssmelting og geoterm"
      heading={heading}
      caption="Bergarter smelter ikke ved én fast temperatur slik som rent isvann, men over et temperaturintervall. Solidus er kurven der den aller første dråpen smelte dannes; liquidus er kurven der alt er flytende. Fordi trykket øker innover i jorda (ca. 300 bar/km), stiger solidustemperaturen bratt med dypet. Normalt ligger jordas geoterm godt til venstre for solidus (mantelen er fast). Magma kan oppstå på tre måter: 1) Dekompresjonssmelting: mantel stiger adiabatisk (uten varmetap) under tynn skorpe og krysser tørr solidus. 2) Flukssmelting: vann fra en synkende plate forskyver solidus til venstre slik at den krysser den normale geotermen. 3) Mantelplym (hotspot): ekstraordinær varme fra dypet løfter geotermen over solidus."
      viewBox="0 0 880 470"
      wide
    >
      {(m) => (
        <>
          {/* Akser */}
          <line x1="90" y1="400" x2="820" y2="400" stroke="#475569" strokeWidth="2" />
          <line x1="90" y1="400" x2="90" y2="40" stroke="#475569" strokeWidth="2" />

          {/* Aksetitler og enheter */}
          <L x="450" y="435" fill={C.fg} size={14} weight={700} anchor="middle">
            Temperatur (°C) →
          </L>
          <g transform="rotate(-90 30 220)">
            <L x="30" y="220" fill={C.fg} size={13} weight={700} anchor="middle">
              Dybde (km) ↓
            </L>
          </g>

          {/* Dybdemerker på Y-aksen */}
          <L x="80" y="65" fill={C.muted} size={11} anchor="end">0 km</L>
          <line x1="86" y1="60" x2="94" y2="60" stroke="#475569" strokeWidth="1.5" />

          <L x="80" y="150" fill={C.muted} size={11} anchor="end">50 km</L>
          <line x1="86" y1="145" x2="94" y2="145" stroke="#475569" strokeWidth="1.5" />

          <L x="80" y="235" fill={C.muted} size={11} anchor="end">100 km</L>
          <line x1="86" y1="230" x2="94" y2="230" stroke="#475569" strokeWidth="1.5" />

          <L x="80" y="320" fill={C.muted} size={11} anchor="end">150 km</L>
          <line x1="86" y1="315" x2="94" y2="315" stroke="#475569" strokeWidth="1.5" />

          <L x="80" y="395" fill={C.muted} size={11} anchor="end">200 km</L>
          <line x1="86" y1="390" x2="94" y2="390" stroke="#475569" strokeWidth="1.5" />

          {/* Temperaturmerker på X-aksen */}
          <L x="220" y="418" fill={C.muted} size={11} anchor="middle">600 °C</L>
          <L x="400" y="418" fill={C.muted} size={11} anchor="middle">1000 °C</L>
          <L x="580" y="418" fill={C.muted} size={11} anchor="middle">1400 °C</L>
          <L x="760" y="418" fill={C.muted} size={11} anchor="middle">1800 °C</L>

          {/* SMELTET FELT (høyre for solidus) */}
          <path
            d="M 450 60 L 720 390 L 820 390 L 820 60 Z"
            fill="#ea580c"
            opacity="0.12"
          />
          <L x="700" y="118" fill="#f97316" size={15} weight={800}>
            DELVIS SMELTE
          </L>
          <L x="700" y="136" fill="#fed7aa" size={11.5}>
            (Magma oppstår her:
          </L>
          <L x="700" y="151" fill="#fed7aa" size={11.5}>
            basaltisk smelte)
          </L>

          {/* FAST FELT (venstre for solidus) */}
          <L x="180" y="240" fill={C.cold} size={16} weight={800}>
            FAST BERGART
          </L>
          <L x="120" y="268" fill="#94a3b8" size={12}>
            Peridotitt i litosfære og astenosfære
          </L>

          {/* 1. TØRR PERIDOTITTSOLIDUS (RØD LINJE) */}
          <path d="M 450 60 L 720 390" stroke="#ef4444" strokeWidth="3.5" fill="none" />
          <L x="430" y="52" fill="#ef4444" size={13} weight={800}>
            Tørr peridotitt-solidus (smeltepunktet stiger med trykket!)
          </L>

          {/* 2. VÅT / HYDRATISERT SOLIDUS (FLUKSSMELTING - CYAN STIPLET) */}
          <path d="M 280 60 L 460 390" stroke="#38bdf8" strokeWidth="2.8" strokeDasharray="6 4" fill="none" />
          <L x="270" y="52" fill="#38bdf8" size={12} weight={700}>
            Våt solidus (med H₂O tilført)
          </L>

          {/* 3. NORMAL KONTINENTAL GEOTERM (GRØNN / GRÅ KURVE) */}
          <path d="M 90 60 C 220 120, 320 200, 420 390" stroke="#94a3b8" strokeWidth="2.2" strokeDasharray="3 3" fill="none" />
          <L x="410" y="375" fill="#94a3b8" size={11} weight={600} anchor="end">
            Normal kontinental geoterm
          </L>

          {/* 4. MEKANISME 1: DEKOMPRESJONSSMELTING (ORANSJE PIL OPP) */}
          <g>
            <Arrow d="M 600 340 L 530 80" marker={m.warm} color={C.warm} width={4} />
            <circle cx="560" cy="192" r="7" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
            <L x="630" y="188" fill="#f59e0b" size={13} weight={800}>
              1. Dekompresjon (Midthavsrygg / Rift)
            </L>
            <L x="630" y="204" fill="#fed7aa" size={11}>
              Mantel stiger nesten adiabatisk (uten varmetap).
            </L>
            <L x="630" y="218" fill="#cbd5e1" size={10}>
              Krysser solidus ved ca. 60 km dyp uten tilført varme!
            </L>
          </g>

          {/* 5. MEKANISME 2: FLUKSSMELTING (BLÅ PIL TIL VENSTRE) */}
          <g>
            <Arrow d="M 520 250 L 420 250" marker={m.teal} color={C.teal} width={3.6} />
            <circle cx="430" cy="250" r="7" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
            <L x="340" y="332" fill="#38bdf8" size={12.5} weight={800} anchor="end">
              2. Flukssmelting (Subduksjonssone)
            </L>
            <L x="340" y="348" fill="#bae6fd" size={11} anchor="end">
              Vann fra slab senker solidus mot venstre.
            </L>
            <L x="340" y="362" fill="#cbd5e1" size={10} anchor="end">
              Mantelen smelter ved uendret temperatur.
            </L>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 5. DecompressionMeltingDiagram:
 * Tverrsnitt av litosfære-fortynning, trykkfall og ekstraksjon av basaltisk smelte.
 */
export function DecompressionMeltingDiagram({ heading = "Trykkfall som drivstoff: Hvorfor skorpetynning smelter mantelen" }: { heading?: string } = {}) {
  return (
    <Diagram
      title="Dekompresjonssmelting ved tynning av jordskorpe og litosfære"
      heading={heading}
      caption="Under et stabilt kontinent kan litosfæren være opptil ca. 200 km tykk, og trykket på mantelen under er høyt. Selv om astenosfæren er 1300–1400 °C varm, hindrer trykket peridotitten i å smelte. Når jordskorpa og litosfæren strekkes og tynnes ved en rift eller midthavsrygg, minker vekten over brått. Astenosfæren stiger opp i tomrommet. Stein leder varme dårlig, så bergartene rekker ikke å avkjøles nevneverdig mens de stiger. Banen er nær adiabatisk. Ved rundt 60 kilometers dyp krysses solidus, og 10–20 prosent av mantelen smelter delvis. Den nydannede basaltiske magmaen har lavere tetthet og stiger til overflaten."
      viewBox="0 0 880 400"
      wide
    >
      {(m) => (
        <>
          {/* Før tynning (venstre panel, x=40 til x=420) */}
          <g transform="translate(40, 30)">
            <rect x="0" y="0" width="370" height="340" rx="8" fill="#0c161d" stroke="#1e2e38" />
            <L x="185" y="25" fill={C.fg} size={13} weight={700} anchor="middle">
              FØR TYNNING (Tykk kontinentallitosfære)
            </L>

            {/* Tykk skorpe (35 km) */}
            <rect x="20" y="45" width="330" height="65" fill="#4b5d52" stroke="#2d3d34" />
            <L x="185" y="75" fill="#fff" size={12.5} weight={700} anchor="middle">
              Kontinentalskorpe (30–50 km)
            </L>
            <L x="185" y="93" fill="#cbd5e1" size={10.5} anchor="middle">
              Massiv overliggende vekt → enormt litostatisk trykk
            </L>

            {/* Tykk litosfærisk stiv mantel (ned til 150 km) */}
            <rect x="20" y="110" width="330" height="95" fill="#1b2933" stroke="#121e25" />
            <L x="185" y="150" fill={C.cold} size={12} weight={700} anchor="middle">
              Litosfærisk mantel (opptil ca. 200 km)
            </L>
            <L x="185" y="168" fill="#94a3b8" size={10.5} anchor="middle">
              Holder astenosfæren nede på høyt trykk
            </L>

            {/* Astenosfære i bunn (fast peridotitt) */}
            <rect x="20" y="205" width="330" height="110" fill="#221e1a" stroke="#332a22" />
            <L x="185" y="250" fill={C.teal} size={13} weight={700} anchor="middle">
              Astenosfære (1300–1400 °C)
            </L>
            <L x="185" y="270" fill="#ef4444" size={11} weight={600} anchor="middle">
              FAST STOFF (T &lt; T_solidus)
            </L>
            <L x="185" y="286" fill="#94a3b8" size={10} anchor="middle">
              Trykket er for høyt til at det kan oppstå smelte
            </L>
          </g>

          {/* Etter tynning (høyre panel, x=470 til x=850) */}
          <g transform="translate(470, 30)">
            <rect x="0" y="0" width="370" height="340" rx="8" fill="#0c161d" stroke="#1e2e38" />
            <L x="185" y="25" fill="#f59e0b" size={13} weight={700} anchor="middle">
              ETTER TYNNING (Rift / Midthavsrygg)
            </L>

            {/* Tynn skorpe med sentral rift */}
            <path d="M 20 45 L 120 45 L 160 85 L 210 85 L 250 45 L 350 45 L 350 85 L 20 85 Z" fill="#4b5d52" stroke="#2d3d34" />
            <L x="185" y="70" fill="#f59e0b" size={11.5} weight={700} anchor="middle">
              Uttynnet skorpe / riftdal
            </L>

            {/* Tynnet litosfærisk mantel */}
            <path d="M 20 85 L 120 85 L 160 115 L 210 115 L 250 85 L 350 85 L 350 125 L 20 125 Z" fill="#1b2933" />

            {/* Astenosfære stiger opp i gapet */}
            <path d="M 20 125 L 140 125 L 185 85 L 230 125 L 350 125 L 350 315 L 20 315 Z" fill="#2a1f18" />

            {/* SMELTESONE MED MAGMAPLYM */}
            <ellipse cx="185" cy="140" rx="40" ry="24" fill="#f97316" opacity="0.85" />
            <Arrow d="M 185 240 L 185 165" marker={m.warm} color={C.warm} width={3.6} />
            <L x="185" y="135" fill="#fff" size={11.5} weight={800} anchor="middle">
              DELVIS SMELTE
            </L>
            <L x="185" y="150" fill="#fef08a" size={9.5} weight={700} anchor="middle">
              10–20 % smelte (basalt)
            </L>

            {/* Magmatilførsel opp til vulkan i riftdalen */}
            <path d="M 185 116 L 185 85" stroke="#ef4444" strokeWidth="3" markerEnd={`url(#${m.low})`} />

            <L x="185" y="270" fill="#f59e0b" size={12} weight={700} anchor="middle">
              Trykkfall senker solidus!
            </L>
            <L x="185" y="288" fill="#d1d5db" size={10} anchor="middle">
              Smelte uten at noe tilfører ekstra varme
            </L>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 6. BoundaryOverviewDiagram:
 * Visuell og pedagogisk oversikt over de tre hovedklassene plategrenser.
 */
export function BoundaryOverviewDiagram({ geografi = false, selected, heading }: { geografi?: boolean; selected?: GeografiPlategrense; heading?: string } = {}) {
  if (geografi) return (
    <FigureFrame heading={selected ? "Se bevegelse og følger sammen" : "Figur 2.4: Fire plategrensemiljøer"}
      caption="Tre hovedbevegelser, med subduksjon og kontinentkollisjon vist hver for seg. De tre første er skjematiske snitt; transformgrensen er sett ovenfra. Pilene viser relative retninger, ikke fart. Figurene har ingen felles målestokk (USGS, u.å.-h).">
      <div className={selected ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
        {GEOGRAFI_PLATEGRENSER.filter((item) => !selected || item.id === selected).map((item) => (
          <article key={item.id} className="rounded-xl border border-border bg-muted/30 p-5" data-geo-boundary={item.id}>
            <h3 className="font-semibold">{item.name}</h3>
            <svg viewBox="0 0 320 150" className="my-3 w-full" role="img" aria-label={`${item.name}: ${item.motion} Skjematisk ${item.id === "transform" ? "oversiktsbilde ovenfra" : "snitt"} uten målestokk.`}>
              <rect x="0" y="0" width="320" height="150" rx="6" fill={C.bg} />
              {item.id === "spredning" && <>
                <path d="M5 80 L130 80 L150 62 L150 125 L5 125 Z" fill={C.cold} />
                <path d="M315 80 L190 80 L170 62 L170 125 L315 125 Z" fill={C.cold} />
                <path d="M148 130 L160 58 L172 130 Z" fill={C.warm} />
              </>}
              {item.id === "subduksjon" && <>
                <path d="M5 70 L130 70 L235 130 L220 145 L120 90 L5 90 Z" fill={C.cold} />
                <path d="M150 70 L315 70 L315 96 L194 96 Z" fill={C.sand} />
                <path d="M222 70 L237 40 L252 70 Z" fill={C.warm} />
              </>}
              {item.id === "kollisjon" && <path d="M5 75 L125 75 L144 47 L158 66 L174 43 L195 75 L315 75 L315 110 L196 110 L164 139 L127 110 L5 110 Z" fill={C.sand} />}
              {item.id === "transform" && <>
                <path d="M5 35 H151 V135 H5 Z" fill={C.cold} />
                <path d="M169 35 H315 V135 H169 Z" fill={C.sand} />
                <path d="M160 35 V135" stroke={C.fg} strokeWidth="2" strokeDasharray="4 4" />
              </>}
              <text x="160" y="27" textAnchor="middle" fill={C.fg} fontSize="24" fontWeight="700">{item.arrows}</text>
            </svg>
            <p className="text-sm font-medium">{item.motion}</p>
            <p className="mt-2 text-sm text-muted-foreground">{item.result}</p>
            <p className="mt-3 text-sm">Eksempel: {item.example}.</p>
          </article>
        ))}
      </div>
    </FigureFrame>
  );
  return (
    <FigureFrame
      heading={heading ?? "Tre relative bevegelser, seks distinkte geologiske miljøer"}
      caption="Alt som foregår ved en plategrense er en direkte konsekvens av den relative bevegelsen mellom platene: fra hverandre (divergens), mot hverandre (konvergens), eller sidelengs (transform). Hvilke bergarter som dannes, jordskjelvdybden og om det oppstår vulkaner, avgjøres av om det er havbunn eller kontinent som møtes."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {/* Divergerende */}
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5 text-left">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-between rounded-full bg-amber-500/20 text-center font-bold text-amber-500 text-xs px-1.5">
              1
            </span>
            <p className="font-display text-base font-semibold text-amber-500">
              Divergerende grenser
            </p>
          </div>
          <p className="mt-1 text-xs font-semibold text-foreground">Platene glir FRA hverandre (strekk)</p>
          <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
            <li>
              <strong>Havbunnsspredning:</strong> Ny oseanisk litosfære dannes. Dekompresjonssmelting av mantel. Putelava og basalt (f.eks. Den midtatlantiske rygg).
            </li>
            <li>
              <strong>Kontinental rift:</strong> Kontinentet tynnes og sprekker opp. Graben-daler og vulkanisme (f.eks. Øst-Afrika, Oslofeltet i perm).
            </li>
            <li>
              <strong>Jordskjelv:</strong> Bare grunne skjelv (&lt; 20 km dyp).
            </li>
          </ul>
        </div>

        {/* Konvergerende */}
        <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-5 text-left">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-between rounded-full bg-sky-500/20 text-center font-bold text-sky-500 text-xs px-1.5">
              2
            </span>
            <p className="font-display text-base font-semibold text-sky-500">
              Konvergerende grenser
            </p>
          </div>
          <p className="mt-1 text-xs font-semibold text-foreground">Platene kolliderer (sammenpressing)</p>
          <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
            <li>
              <strong>Hav mot kontinent:</strong> Subduksjon, dyphavsgrop, flukssmelting og vulkansk fjellkjede (f.eks. Andesfjellene).
            </li>
            <li>
              <strong>Hav mot hav:</strong> Eldste plate subdueres. Vulkanøybuer og dype groper (f.eks. Mariana, Japan).
            </li>
            <li>
              <strong>Kontinent mot kontinent:</strong> Ingen subduksjon pga. lav tetthet. Skorpefortykning og skyvedekker (Himalaya, Kaledonidene).
            </li>
            <li>
              <strong>Jordskjelv:</strong> Langs plategrensen. Les mer om dybdefordelingen i kapitlet{" "}
              <Link to="/geofag-1/jordskjelv" className="font-medium text-primary underline underline-offset-2">
                Jordskjelv og jordas indre
              </Link>
              .
            </li>
          </ul>
        </div>

        {/* Transform */}
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-left">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-between rounded-full bg-emerald-500/20 text-center font-bold text-emerald-500 text-xs px-1.5">
              3
            </span>
            <p className="font-display text-base font-semibold text-emerald-500">
              Transformgrenser
            </p>
          </div>
          <p className="mt-1 text-xs font-semibold text-foreground">Platene glir SIDELENGS (skjærspenning)</p>
          <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
            <li>
              <strong>Konservative grenser:</strong> Litosfære verken nydannes eller destrueres.
            </li>
            <li>
              <strong>Ingen vulkanisme:</strong> Det skjer ingen mantelheving eller dehydrering, så det dannes ingen smelte.
            </li>
            <li>
              <strong>Jordskjelv:</strong> Svært kraftige, grunne jordskjelv der låste forkastningsblokker plutselig brister (f.eks. San Andreas, Jan Mayen-bruddsonen).
            </li>
          </ul>
        </div>
      </div>
    </FigureFrame>
  );
}

/**
 * 7. SpreadingDiagram & SeafloorSpreadingPaleomagDiagram:
 * Havbunnsspredning med lagdelt havbunnsskorpe, hydrotermale black smokers
 * og paleomagnetiske reverseringsbånd (jordens båndopptaker).
 */
export function SpreadingDiagram() {
  const motion = useAnimationPlaying();
  const isPlaying = motion.playing;
  const [rate, setRate] = useState(2.5);
  const scale = rate / 2.5;
  const bands = [
    { w: 64 * scale, fill: "#475569", name: "Revers", age: "1 Ma", ink: "#cbd5e1" },
    { w: 76 * scale, fill: "#2563eb", name: "Normal", age: "3 Ma", ink: "#fff" },
    { w: 92 * scale, fill: "#475569", name: "Revers", age: "5 Ma", ink: "#cbd5e1" },
    { w: 104 * scale, fill: "#2563eb", name: "Normal", age: "8 Ma", ink: "#fff" },
  ];
  const period = bands.reduce((sum, band) => sum + band.w, 0);
  const leftBands = [0, 1].flatMap((copy) => {
    let edge = 400 + copy * period;
    return bands.map((band, index) => {
      edge -= band.w;
      return { ...band, x: edge, key: `l-${copy}-${index}` };
    });
  });
  const rightBands = [0, 1].flatMap((copy) => {
    let x = 460 - copy * period;
    return bands.map((band, index) => {
      const item = { ...band, x, key: `r-${copy}-${index}` };
      x += band.w;
      return item;
    });
  });
  const halfLabel = nbNum(rate / 2, 2);
  const showBandLabel = (x: number, w: number, side: "left" | "right") => {
    const center = x + w / 2;
    if (w < 84) return false;
    return side === "left" ? center >= 96 && center <= 340 : center >= 520 && center <= 760;
  };

  return (
    <Diagram
      title="Havbunnsspredning, lagdelt havbunnsskorpe og paleomagnetiske striper"
      heading="Midthavsryggen: Havbunnsskorpens fødested og paleomagnetiske bånd"
      caption={
        <>
          Ved midthavsryggen dannes ny havbunnsskorpe kontinuerlig i et lagdelt system: 1) Dype marine
          sedimenter, 2) Putelava (pillow basalt) som bråkjøles mot sjøvannet, 3) Basaltganger (sheeted
          dykes) som tilførte magmaen, 4) Gabbro i det dype magmakammeret, og 5) Peridotitt under Moho.
          Når den samme lagrekken skyves på land, kalles den ofiolitt. Les mer i kapitlet{" "}
          <Link
            to="/geofag-1/norges-geologi"
            className="font-medium text-primary underline underline-offset-2"
          >
            Norges geologiske historie
          </Link>
          . Når basalten avkjøles under Curie-temperaturen (ca. 580 °C), orienterer jernmineralet
          magnetitt seg etter jordas magnetfelt og fryses fast. Fordi magnetfeltet jevnlig bytter
          polaritet, får havbunnen symmetriske striper av normal og reversert magnetisering på hver side
          av ryggen. Det var Vine–Matthews–Morley-hypotesen (1963), som beviste havbunnsspredning.
        </>
      }
      viewBox="0 0 940 520"
      wide
      scroll
      action={<PlayPauseToggle isPlaying={isPlaying} onToggle={motion.toggle} />}
      toolbar={
        <MiniSlider
          label="Full spredningsrate"
          min={1}
          max={12}
          step={0.5}
          value={rate}
          onChange={setRate}
          valueLabel={`${nbNum(rate, rate % 1 === 0 ? 0 : 1)} cm/år`}
        />
      }
    >
      {(m) => (
        <>
          <defs>
            <linearGradient id="sd-magma-glow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fed7aa" />
              <stop offset="40%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#c2410c" />
            </linearGradient>
            <clipPath id="sd-tape-clip-left">
              <rect x="40" y="32" width="360" height="64" />
            </clipPath>
            <clipPath id="sd-tape-clip-right">
              <rect x="460" y="32" width="360" height="64" />
            </clipPath>
          </defs>

          <style>{`
            @keyframes smoker-rise-1 {
              0% { transform: translateY(0) scale(0.8); opacity: 0.9; }
              50% { transform: translate(-3px, -18px) scale(1.3); opacity: 0.6; }
              100% { transform: translate(-6px, -36px) scale(1.9); opacity: 0; }
            }
            @keyframes smoker-rise-2 {
              0% { transform: translateY(0) scale(0.8); opacity: 0.9; }
              50% { transform: translate(3px, -18px) scale(1.3); opacity: 0.6; }
              100% { transform: translate(6px, -36px) scale(1.9); opacity: 0; }
            }
            @keyframes magma-pulse-sd {
              0%, 100% { transform: scale(0.97); opacity: 0.88; }
              50% { transform: scale(1.03); opacity: 1; }
            }
            @keyframes tape-move-left {
              from { transform: translateX(0); }
              to { transform: translateX(${-period}px); }
            }
            @keyframes tape-move-right {
              from { transform: translateX(0); }
              to { transform: translateX(${period}px); }
            }
            @keyframes axis-glow {
              0%, 100% { opacity: 0.85; filter: drop-shadow(0 0 3px #38bdf8); }
              50% { opacity: 1; filter: drop-shadow(0 0 8px #60a5fa); }
            }
            .smoker-plume-1, .smoker-plume-2 {
              transform-box: fill-box;
              transform-origin: center;
            }
            .smoker-plume-1 {
              animation: smoker-rise-1 2.2s cubic-bezier(0.2, 0.6, 0.4, 1) infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .smoker-plume-2 {
              animation: smoker-rise-2 2.6s cubic-bezier(0.2, 0.6, 0.4, 1) infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .sd-magma {
              transform-origin: 470px 155px;
              animation: magma-pulse-sd 2.5s ease-in-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .sd-axis-glow {
              animation: axis-glow 2s ease-in-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .sd-tape-left {
              animation: tape-move-left 12s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .sd-tape-right {
              animation: tape-move-right 12s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
          `}</style>
          <g className={motion.motionClass} data-playing={isPlaying ? "yes" : "no"}>

          {/* Havvann øverst */}
          <rect x="40" y="30" width="860" height="110" fill="#0a1e2c" />
          <L x="60" y="55" fill="#38bdf8" size={13} weight={600}>
            Atlanterhavet (vannsøyle ~2500–4000 meter)
          </L>

          {/* Midthavsrygg tverrsnitt */}
          {/* Riftdal i midten ved x=470 */}
          {/* Lag 1 & 2: Putelava og basalt (toppskorpe) */}
          <path
            d="M 40 140 L 380 100 L 440 85 L 455 100 L 485 100 L 500 85 L 560 100 L 900 140 L 900 165 L 560 125 L 495 110 L 445 110 L 380 125 L 40 165 Z"
            fill="#384941"
            stroke="#202c25"
            strokeWidth="1.2"
          />
          <L x="712" y="48" fill="#a7f3d0" size={11} weight={700}>
            Lag 2A: Putelava (pillow basalt, bråkjølt)
          </L>
          <polyline points="690,50 690,124" fill="none" stroke="#a7f3d0" strokeWidth="1.2" />
          <L x="720" y="136" fill="#a7f3d0" size={11} weight={700}>
            Putelava
          </L>

          {/* Lag 2B: Basaltganger (Sheeted dykes) */}
          <path
            d="M 40 165 L 380 125 L 445 110 L 495 110 L 560 125 L 900 165 L 900 200 L 560 160 L 495 145 L 445 145 L 380 160 L 40 200 Z"
            fill="#2c3a33"
            stroke="#1d2722"
          />
          <L x="712" y="70" fill="#cbd5e1" size={10.5}>
            Lag 2B: Tette basaltganger (sheeted dykes)
          </L>
          <polyline points="708,88 668,162" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />

          {/* Lag 3: Gabbro (dyp magmakammerbergart) */}
          <path
            d="M 40 200 L 380 160 L 445 145 L 495 145 L 560 160 L 900 200 L 900 245 L 560 205 L 495 190 L 445 190 L 380 205 L 40 245 Z"
            fill="#22302a"
            stroke="#16201b"
          />
          <L x="220" y="195" fill={C.sand} size={11} weight={700}>
            Lag 3: Gabbro (størknet i magmakammer)
          </L>

          {/* Moho-diskontinuiteten */}
          <path d="M 40 245 L 380 205 L 445 190 L 495 190 L 560 205 L 900 245" stroke="#ef4444" strokeWidth="1.8" strokeDasharray="4 2" fill="none" />

          {/* Lag 4: Mantelperidotitt under skorpen */}
          <path
            d="M 40 245 L 380 205 L 445 190 L 495 190 L 560 205 L 900 245 L 900 370 L 40 370 Z"
            fill="#172730"
          />
          <L x="890" y="268" fill="#ef4444" size={10} weight={700} anchor="end">
            MOHO (~6–7 km dyp)
          </L>
          <L x="180" y="280" fill={C.teal} size={12} weight={700}>
            Litosfærisk mantel (harzburgitt / serpentinisert peridotitt)
          </L>

          {/* Magmakammer i aksen (x=445 til x=495) med pulserende glød */}
          <ellipse cx="470" cy="155" rx="35" ry="25" fill="url(#sd-magma-glow)" className="sd-magma" />
          <L x="470" y="152" fill="#fff" size={10.5} weight={800} anchor="middle">
            Aksialt
          </L>
          <L x="470" y="165" fill="#fef08a" size={9.5} weight={700} anchor="middle">
            magmakammer
          </L>

          {/* Hydrotermale skorsteiner (Black smokers) i riftdalen med animert mineralrøyk */}
          <g transform="translate(458, 95)">
            <rect x="0" y="0" width="4" height="7" fill="#334155" />
            <line x1="2" y1="0" x2="2" y2="-18" stroke="#000" strokeWidth="2.5" />
            {/* Animert røyksøyle */}
            <circle cx="2" cy="-22" r="5" fill="#1e293b" className="smoker-plume-1" />
            <circle cx="1" cy="-28" r="6" fill="#334155" className="smoker-plume-2" />
          </g>
          <g transform="translate(478, 95)">
            <rect x="0" y="0" width="4" height="7" fill="#334155" />
            <line x1="2" y1="0" x2="2" y2="-18" stroke="#000" strokeWidth="2.5" />
            {/* Animert røyksøyle */}
            <circle cx="2" cy="-22" r="5" fill="#1e293b" className="smoker-plume-2" />
            <circle cx="3" cy="-28" r="6" fill="#334155" className="smoker-plume-1" />
          </g>
          <L x="470" y="70" fill="#f59e0b" size={10.5} weight={700} anchor="middle">
            Hydrotermale felt (&quot;Black smokers&quot; · 350 °C mineralrøyk)
          </L>

          {/* Spredningspiler */}
          <Arrow d="M 370 95 L 280 95" marker={m.teal} color={C.teal} width={3.2} />
          <L x="325" y="85" fill={C.teal} size={11} weight={700} anchor="middle">
            ← {halfLabel} cm/år
          </L>
          <Arrow d="M 570 95 L 660 95" marker={m.teal} color={C.teal} width={3.2} />
          <L x="615" y="85" fill={C.teal} size={11} weight={700} anchor="middle">
            {halfLabel} cm/år →
          </L>

          {/* ======================================================= */}
          {/* PALEOMAGNETISKE REVERSERINGSBÅND (BÅNDOPPTAKER)         */}
          {/* ======================================================= */}
          <g transform="translate(40, 385)">
            <rect x="0" y="0" width="860" height="100" rx="6" fill="#0b151f" stroke="#253a4b" strokeWidth="1.2" />
            <L x="430" y="20" fill={C.warm} size={12.5} weight={800} anchor="middle">
              PALEOMAGNETISK «BÅNDOPPTAKER»: Symmetrisk magnetisk havbunnshistorie (Vine-Matthews-Morley 1963)
            </L>

            <g clipPath="url(#sd-tape-clip-left)">
              <g className="sd-tape-left">
                {leftBands.map((band) => (
                  <g key={band.key}>
                    <rect x={band.x} y="32" width={band.w} height="30" fill={band.fill} />
                    <line x1={band.x + band.w / 2} y1="62" x2={band.x + band.w / 2} y2="72" stroke="#94a3b8" strokeWidth="1" />
                    {showBandLabel(band.x, band.w, "left") ? (
                      <>
                        <L x={band.x + band.w / 2} y="51" fill={band.ink} size={9} weight={700} anchor="middle">{band.name}</L>
                        <L x={band.x + band.w / 2} y="84" fill="#94a3b8" size={9} anchor="middle">{band.age}</L>
                      </>
                    ) : null}
                  </g>
                ))}
              </g>
            </g>

            <g clipPath="url(#sd-tape-clip-right)">
              <g className="sd-tape-right">
                {rightBands.map((band) => (
                  <g key={band.key}>
                    <rect x={band.x} y="32" width={band.w} height="30" fill={band.fill} />
                    <line x1={band.x + band.w / 2} y1="62" x2={band.x + band.w / 2} y2="72" stroke="#94a3b8" strokeWidth="1" />
                    {showBandLabel(band.x, band.w, "right") ? (
                      <>
                        <L x={band.x + band.w / 2} y="51" fill={band.ink} size={9} weight={700} anchor="middle">{band.name}</L>
                        <L x={band.x + band.w / 2} y="84" fill="#94a3b8" size={9} anchor="middle">{band.age}</L>
                      </>
                    ) : null}
                  </g>
                ))}
              </g>
            </g>

            {/* Senter-aksen (x=400 til 460): Aktiv dannelse med pulserende normal polaritet */}
            <rect x="400" y="30" width="60" height="34" rx="3" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.5" className="sd-axis-glow" />
            <L x="430" y="47" fill="#fff" size={9.5} weight={800} anchor="middle">
              Normal (N)
            </L>
            <L x="430" y="58" fill="#93c5fd" size={8} weight={700} anchor="middle">
              Nydannes nå
            </L>

            {/* Tidsskala (millioner år før nåtid) */}
            <L x="430" y="96" fill="#38bdf8" size={10} weight={700} anchor="middle">
              Ryggakse: 0 Ma · alder følger skorpen
            </L>
          </g>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 8. ContinentalRiftDiagram:
 * Viser utviklingen av en kontinental rift (horst og graben, riftinnsjø,
 * dekompresjonssmelting) som i Øst-Afrika og fortidens Oslofelt.
 */
export function ContinentalRiftDiagram() {
  const motion = useAnimationPlaying();
  const isPlaying = motion.playing;
  const [extension, setExtension] = useState(40);
  const centered = extension / 100 - 0.4;
  const spread = centered * 110;
  const drop = centered * 48;
  const thin = centered * 36;
  const xL = 280 - spread;
  const xR = 600 + spread;
  const xLf = 340 - spread * 0.45;
  const xRf = 540 + spread * 0.45;
  const yFloor = 145 + drop;
  const crust = Math.max(12, 20 - thin * 1.8);
  const yLith = yFloor + Math.max(8, crust * 0.5);
  const yAsth = yLith + 20;
  const yPlume = yLith + 10;
  const yMelt = yPlume + 55;
  const ySide = 165 + drop * 0.3;
  const xInL = 310 - spread;
  const xInR = 570 + spread;
  const xMohoL = 370 - spread * 0.35;
  const xMohoR = 510 + spread * 0.35;
  const volcanoX = xLf + 24;
  const lakeW = 120 + spread * 0.5;
  const lakeX = 440 - lakeW / 2;

  return (
    <Diagram
      title="Kontinental rifting: Fra innsynkningsdal til gryende havbasseng"
      heading="Kontinental rift: Når kontinentet rives i to av tektonisk strekk"
      caption="Når litosfæren utsettes for tektonisk strekk, reagerer den øvre, sprø jordskorpa med å sprekke opp langs steile forkastninger (normalforkastninger). Blokkene i midten sklir nedover og danner en langstrakt innsynkningsdal kalt en graben. De hevede blokkene på sidene danner riftskuldre (horster). Mantelen under stiger opp i det avlastede området, trykket faller, og dekompresjonssmelting produserer basaltiske vulkaner. Dette er tilstanden i Den østafrikanske riftdalen i dag. Oslofeltet var en tilsvarende aktiv rift for ca. 300 millioner år siden i perm. Hvis strekket vedvarer, flommer havet inn og danner et smalt havbasseng (som Rødehavet), før en ekte midthavsrygg etableres."
      action={<PlayPauseToggle isPlaying={isPlaying} onToggle={motion.toggle} />}
      toolbar={
        <MiniSlider
          label="Strekk"
          min={0}
          max={100}
          step={1}
          value={extension}
          onChange={setExtension}
          valueLabel={extension < 35 ? "lite" : extension > 70 ? "mye" : "rift"}
        />
      }
      viewBox="0 -110 880 700"
      wide
      scroll
    >
      {(m) => (
        <>
          <style>{`
            @keyframes rift-mantle-up {
              0% { stroke-dashoffset: 24; }
              100% { stroke-dashoffset: 0; }
            }
            @keyframes rift-magma-pulse {
              0%, 100% { transform: scale(1); opacity: 0.9; }
              50% { transform: scale(1.06); opacity: 1; filter: drop-shadow(0 0 8px #f97316); }
            }
            @keyframes rift-smoke {
              0% { transform: translate(0, 0) scale(0.8); opacity: 0.7; }
              100% { transform: translate(-4px, -18px) scale(1.5); opacity: 0; }
            }
            .rift-mantle-flow {
              stroke-dasharray: 6 4;
              animation: rift-mantle-up 1.8s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .rift-magma {
              transform-box: fill-box;
              transform-origin: center;
              animation: rift-magma-pulse 2.5s ease-in-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .rift-smoke-puff {
              transform-box: fill-box;
              transform-origin: center;
              animation: rift-smoke 2s ease-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
          `}</style>
          <g className={motion.motionClass} data-playing={isPlaying ? "yes" : "no"}>

          {/* Luft over landskapet */}
          <rect x="40" y="30" width="800" height="70" fill="#0a1520" />

          {/* Landoverflate med sentral riftdal (graben) */}
          <path
            d={`M 40 85 L ${xL} 85 L ${xLf} ${yFloor} L ${xRf} ${yFloor} L ${xR} 85 L 840 85 L 840 ${ySide} L ${xInR} ${175 + drop * 0.2} L ${xMohoR} ${yLith} L ${xMohoL} ${yLith} L ${xInL} ${175 + drop * 0.2} L 40 ${ySide} Z`}
            fill="#524a3c"
            stroke="#2d281f"
            strokeWidth="1.5"
          />

          <line x1={xL} y1="85" x2={xLf} y2={yFloor} stroke="#ef4444" strokeWidth="2.8" />
          <line x1={xR} y1="85" x2={xRf} y2={yFloor} stroke="#ef4444" strokeWidth="2.8" />

          <path d={`M ${xL + 18} ${85 + (yFloor - 85) * 0.28} L ${xL + 32} ${85 + (yFloor - 85) * 0.45}`} stroke="#fca5a5" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d={`M ${xR - 18} ${85 + (yFloor - 85) * 0.28} L ${xR - 32} ${85 + (yFloor - 85) * 0.45}`} stroke="#fca5a5" strokeWidth="1.5" strokeDasharray="3 2" />

          {/* Riftskuldre, graben, sjø og vulkan. Tekst og ledere tegnes etter lagene. */}

          <rect x={lakeX} y={yFloor - 7} width={lakeW} height="7" fill="#0284c7" />

          <path
            d={`M 40 ${ySide} L ${xInL} ${175 + drop * 0.2} L ${xMohoL} ${yLith} L ${xMohoR} ${yLith} L ${xInR} ${175 + drop * 0.2} L 840 ${ySide} L 840 240 L ${590 + spread * 0.2} ${yAsth + 25} L ${530 + spread * 0.15} ${yAsth} L ${350 - spread * 0.15} ${yAsth} L ${290 - spread * 0.2} ${yAsth + 25} L 40 240 Z`}
            fill="#1d2c36"
            stroke="#131e25"
          />

          {/* Varm astenosfære som velter opp under den tynnede skorpen */}
          <path
            d={`M 40 ${Math.max(220, yAsth + 40)} L ${290 - spread * 0.3} ${yAsth + 25} L ${350 - spread * 0.2} ${yAsth} L ${530 + spread * 0.2} ${yAsth} L ${590 + spread * 0.3} ${yAsth + 25} L 840 ${Math.max(220, yAsth + 40)} L 840 390 L 40 390 Z`}
            fill="#2c1f17"
          />
          <path
            d={`M ${320 - spread * 0.4} 390 C ${370 - spread * 0.2} 290, ${410 - spread * 0.15} ${yPlume + 35}, 440 ${yPlume} C ${470 + spread * 0.15} ${yPlume + 35}, ${510 + spread * 0.2} 290, ${560 + spread * 0.4} 390 Z`}
            fill="#7c2d12"
            opacity="0.8"
          />

          <path d={`M 360 380 C 372 300, 360 ${yMelt + 36}, 348 ${yMelt}`} fill="none" stroke="#f97316" strokeWidth="2.2" className="rift-mantle-flow" />
          <path d={`M 500 380 C 470 300, 430 ${yMelt + 24}, 408 ${yMelt}`} fill="none" stroke="#f97316" strokeWidth="2.2" className="rift-mantle-flow" />

          <ellipse cx="440" cy={yMelt} rx="42" ry="25" fill="#ea580c" className="rift-magma" />

          <path d={`M ${volcanoX} ${yMelt - 16} L ${volcanoX} ${yFloor}`} stroke="#ef4444" strokeWidth="3" />
          <polygon points={`${volcanoX - 10},${yFloor} ${volcanoX},${yFloor - 15} ${volcanoX + 10},${yFloor}`} fill="#dc2626" />
          <circle cx={volcanoX} cy={yFloor - 23} r="3.5" fill="#94a3b8" className="rift-smoke-puff" />
          <circle cx={volcanoX - 3} cy={yFloor - 29} r="4.5" fill="#64748b" className="rift-smoke-puff" style={{ animationDelay: "0.8s" }} />

          <g>
            <Arrow d={`M ${xL - 50} 110 L ${xL - 140} 110`} marker={m.warm} color={C.warm} width={3.6} />
          </g>
          <g>
            <Arrow d={`M ${xR + 50} 110 L ${xR + 140} 110`} marker={m.warm} color={C.warm} width={3.6} />
          </g>

          {/* Referanse til Oslofeltet. Gruppen skaleres så minste skrift blir 20 brukerenheter.
              Stedsnavn-linjen tegnes i etikettgruppen under, med samme transform. */}
          <g transform="translate(166, 430) scale(2.1053)">
          <g transform="translate(0, 0)">
            <rect x="0" y="0" width="260" height="60" rx="6" fill="#0c161f" stroke="#3b82f6" strokeWidth="1.2" opacity="0.95" />
            <L x="12" y="20" fill="#38bdf8" size={12} weight={800}>
              NORSK EKSEMPEL: OSLOFELTET
            </L>
            <L x="12" y="36" fill="#d1d5db" size={10}>
              Fossil paleorift. Vulkanisme 250–300 Ma.
            </L>
          </g>
          </g>
          <g data-etiketter="kontinental-rift">
            <L x="118" y="22" fill="#f8fafc" size={20} weight={700} anchor="middle">
              Horst (Riftskulder)
            </L>
            <L x="762" y="22" fill="#f8fafc" size={20} weight={700} anchor="middle">
              Horst (Riftskulder)
            </L>
            <L x="440" y="36" fill="#f59e0b" size={20} weight={800} anchor="middle">
              GRABEN (Innsunket riftdal)
            </L>
            <polyline
              points={`440,46 440,${yFloor - 12}`}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.5"
            />
            <L x={lakeX + 28} y={yFloor - 14} fill="#38bdf8" size={20} weight={700} anchor="middle">
              Riftsjø
            </L>
            <L x="500" y="74" fill="#38bdf8" size={20} weight={600}>
              (Tanganyikasjøen 1470 m dyp)
            </L>
            <polyline
              points={`500,83 470,83 470,${yFloor - 8}`}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.4"
            />
            <L x="150" y="348" fill="#94a3b8" size={20} weight={600} anchor="middle">
              Stiv kontinentallitosfære
            </L>
            <L x="700" y="348" fill="#94a3b8" size={20} weight={600} anchor="middle">
              Stiv kontinentallitosfære
            </L>
            <polyline
              points={`478,${yMelt} 500,268`}
              fill="none"
              stroke="#fef08a"
              strokeWidth="1.5"
            />
            <L x="508" y="282" fill="#fff" size={20} weight={800}>
              Dekompresjonssmelting
            </L>
            <L x="508" y="316" fill="#fef08a" size={20} weight={700}>
              (P faller under tynn skorpe)
            </L>
            <L x="600" y="-64" fill="#ef4444" size={20} weight={700}>
              Riftvulkan
            </L>
            <L x="600" y="-28" fill="#ef4444" size={20} weight={700}>
              (f.eks. Ol Doinyo Lengai)
            </L>
            <polyline
              points={`${volcanoX},${yFloor - 16} ${volcanoX},92 292,92 292,-8 612,-8 612,-16`}
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.5"
            />
            <rect x={xL - 146} y="118" width="102" height="34" rx="4" fill="#0c161f" />
            <L x={xL - 95} y="142" fill={C.warm} size={20} weight={800} anchor="middle">
              ← Strekk
            </L>
            <rect x={xR + 44} y="118" width="102" height="34" rx="4" fill="#0c161f" />
            <L x={xR + 95} y="142" fill={C.warm} size={20} weight={800} anchor="middle">
              Strekk →
            </L>
            <g transform="translate(166, 430) scale(2.1053)">
              <L x="12" y="50" fill="#94a3b8" size={9.5}>
                Langesund–Mjøsa (fortsetter i Skagerrak) · Rombeporfyr
              </L>
            </g>
          </g>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 9. SubductionDiagram:
 * Osean-kontinent subduksjon med dyphavsgrop, akkresjonskile,
 * mineraldehydrering og flukssmelting.
 */
export function SubductionDiagram() {
  const motion = useAnimationPlaying();
  const isPlaying = motion.playing;
  const [step, setStep] = useStepCycle(4, isPlaying, 2800);
  const stepLabels = ["1 Platen synker", "2 H₂O frigjøres", "3 Flukssmelting", "4 Magma til buen"];

  return (
    <Diagram
      title="Subduksjon hav mot kontinent: Dehydrering og flukssmelting"
      heading="Subduksjon: H₂O-frigjøring, flukssmelting og vulkanbue"
      caption={
        <>
          Når havbunnslitosfære subdueres under et kontinent (som Nazcaplaten under Sør-Amerika),
          presses den ned der trykk og temperatur øker. Ved dyphavsgropen dannes en akkresjonskile av
          sedimenter som skrapes av havbunnen. Mellom 80 og 150 km dyp brytes vannholdige mineraler som
          amfibol og serpentin ned og avgir overopphetet vann (dehydrering). Vannet stiger inn i
          mantelkilen av peridotitt over, bryter bindingene i bergarten og senker smeltepunktet. Mantelen
          smelter (flukssmelting). Magmaen stiger og
          bygger en eksplosiv vulkanbue (Andesfjellene). Les mer om jordskjelvene langs den synkende
          platen og Wadati-Benioff-sonen i kapitlet{" "}
          <Link to="/geofag-1/jordskjelv" className="font-medium text-primary underline underline-offset-2">
            Jordskjelv og jordas indre
          </Link>
          .
        </>
      }
      viewBox="0 0 940 520"
      wide
      scroll
      action={<PlayPauseToggle isPlaying={isPlaying} onToggle={motion.toggle} />}
      toolbar={
        <>
          <StepPicker labels={stepLabels} step={step} onStep={setStep} />
          <span className="text-xs text-muted-foreground">
            {isPlaying ? stepLabels[step - 1] : "Pause viser alle fire trinn"}
          </span>
        </>
      }
    >
      {(m) => (
        <>
          <style>{`
            @keyframes sub-h2o {
              0% { transform: translate(0, 0) scale(0.7); opacity: 0; }
              30% { opacity: 1; }
              100% { transform: translate(18px, -42px) scale(1.1); opacity: 0; }
            }
            @keyframes sub-melt-glow {
              0%, 100% { opacity: 0.8; filter: drop-shadow(0 0 4px #f97316); }
              50% { opacity: 1; filter: drop-shadow(0 0 12px #fb923c); }
            }
            @keyframes sub-magma-stream {
              to { stroke-dashoffset: -40; }
            }
            @keyframes sub-volcano-puff {
              0% { transform: translateY(0) scale(0.6); opacity: 0; }
              40% { opacity: 0.8; }
              100% { transform: translate(6px, -24px) scale(1.6); opacity: 0; }
            }
            @keyframes sub-quake-ring {
              0% { r: 5; opacity: 0.9; stroke-width: 2; }
              70% { r: 16; opacity: 0; stroke-width: 0.5; }
              100% { r: 5; opacity: 0; }
            }
            .sub-h2o-bubble, .sub-puff {
              transform-box: fill-box;
              transform-origin: center;
            }
            .sub-h2o-bubble {
              animation: sub-h2o 2.4s ease-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .sub-melt {
              animation: sub-melt-glow 2.5s ease-in-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .sub-magma-path {
              animation: sub-magma-stream 2s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .sub-puff {
              animation: sub-volcano-puff 3s ease-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .sub-quake {
              animation: sub-quake-ring 2.8s cubic-bezier(0.2, 0.8, 0.4, 1) infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
          `}</style>
          <g className={motion.motionClass} data-playing={isPlaying ? "yes" : "no"}>

          {/* Havvannslag til venstre */}
          <polygon points="40,80 430,80 380,130 40,110" fill="#0d283c" opacity="0.95" />
          <L x="140" y="98" fill="#38bdf8" size={12} weight={600}>
            Stillehavet (vannsøyle ~4 km)
          </L>

          {/* Dyphavsgrop (Trench) ved x=380 */}
          <path d="M 340 80 L 380 130 L 415 85" fill="#040e16" stroke="#38bdf8" strokeWidth="1.5" />
          <L x="380" y="70" fill="#38bdf8" size={12} weight={800} anchor="middle">
            Peru-Chile-gropen (Dyphavsgrop ~8000 m)
          </L>

          {/* Akkresjonskile (sedimenter skrapt av havbunnen) */}
          <polygon points="380,130 440,90 415,85" fill="#525745" stroke="#34382c" />
          <L x="425" y="112" fill="#d1d5db" size={9.5} weight={700} anchor="middle">
            Kile
          </L>

          {/* Kontinentalskorpe med Andesfjellene (høyre side) */}
          <path
            d="M 440 90 L 480 80 L 530 55 L 570 70 L 610 38 L 650 68 L 710 60 L 800 75 L 900 75 L 900 170 L 460 170 Z"
            fill="#4d5f53"
            stroke="#2b3b31"
            strokeWidth="1.5"
          />
          {/* Snødekte stratovulkaner */}
          <polygon points="600,40 610,25 620,40" fill="#fff" />
          {/* Vulkanutslipp / røyksky */}
          <circle cx="610" cy="20" r="5" fill="#94a3b8" className="sub-puff" />
          <L x="610" y="14" fill="#f8fafc" size={13} weight={800} anchor="middle">
            Andesfjellene (Stratovulkaner)
          </L>
          <L x="890" y="125" fill="#d1d5db" size={12} weight={700} anchor="end">
            Kontinentalskorpe (granittisk, 40–60 km)
          </L>

          {/* Stiv litosfærisk mantel under kontinentet */}
          <polygon points="460,170 900,170 900,245 520,245" fill="#1b2a33" stroke="#121e25" />
          <L x="750" y="210" fill="#94a3b8" size={11.5} weight={600} anchor="middle">
            Stiv litosfærisk mantel
          </L>

          {/* Subduserende oseanisk litosfære (skorpe + litosfærisk mantel som dykker) */}
          {/* Skorpe (basalt/gabbro som omdannes til eklogitt i dypet) */}
          <path
            d="M 40 110 L 380 130 L 680 470 L 635 485 L 350 150 L 40 130 Z"
            fill="#2f4237"
            stroke="#1d2a23"
            strokeWidth="1.5"
          />
          {/* Litosfærisk mantel under platen */}
          <path
            d="M 40 130 L 350 150 L 635 485 L 565 510 L 300 190 L 40 170 Z"
            fill="#162732"
            stroke="#0e1a22"
          />
          <L x="180" y="174" fill="#94a3b8" size={12} weight={700}>
            Nazcaplaten (Oseanisk litosfære) →
          </L>

          {/* Mantelkilen (wedge) mellom subduksjonsplaten og kontinentet */}
          <polygon points="430,140 520,245 665,430 460,260" fill="#16261d" opacity="0.4" />
          <L x="540" y="256" fill="#4ade80" size={12} weight={700} anchor="middle">
            MANTELKILEN
          </L>
          <L x="540" y="270" fill="#a7f3d0" size={10} anchor="middle">
            (Fast peridotitt)
          </L>

          {/* FLUKSSMELTING: VANNUTSLIPP OG MAGMAOPPSTIGNING */}
          {/* H2O frigjøres fra platen (dehydrering) med animerte partikler */}
          <g fill="#38bdf8" stroke="#38bdf8" opacity={stepOpacity(step, 2, isPlaying)}>
            <path d="M 490 260 L 510 220" strokeWidth="2.5" strokeDasharray="3 2" />
            <circle cx="510" cy="215" r="4" className="sub-h2o-bubble" />
            <path d="M 525 300 L 545 255" strokeWidth="2.5" strokeDasharray="3 2" />
            <circle cx="545" cy="250" r="4" className="sub-h2o-bubble" style={{ animationDelay: "0.8s" }} />
            <path d="M 560 340 L 580 295" strokeWidth="2.5" strokeDasharray="3 2" />
            <circle cx="580" cy="290" r="4" className="sub-h2o-bubble" style={{ animationDelay: "1.6s" }} />
          </g>

          <g opacity={stepOpacity(step, 3, isPlaying)}>
            <ellipse cx="560" cy="245" rx="42" ry="24" fill="#f97316" className="sub-melt" />
            <L x="560" y="242" fill="#fff" size={10.5} weight={800} anchor="middle">
              FLUKSSMELTING
            </L>
            <L x="560" y="255" fill="#fef08a" size={9} weight={700} anchor="middle">
              Solidus senket av vann
            </L>
          </g>

          <g opacity={stepOpacity(step, 4, isPlaying)}>
            <path
              d="M 560 221 C 570 170, 595 120, 610 50"
              stroke="#ef4444"
              strokeWidth="3.5"
              strokeDasharray="6 4"
              fill="none"
              className="sub-magma-path"
              markerEnd={`url(#${m.low})`}
            />
            <ellipse cx="605" cy="115" rx="20" ry="12" fill="#ef4444" opacity="0.9" />
            <L x="605" y="119" fill="#fff" size={9} weight={700} anchor="middle">
              Magmakammer
            </L>
          </g>

          {/* Jordskjelv langs plategrensen */}
          <g>
            <circle cx="420" cy="150" r="12" fill="none" stroke="#ef4444" className="sub-quake" />
            <circle cx="390" cy="125" r="5" fill="#ef4444" stroke="#fff" strokeWidth="1.2" />
            <circle cx="420" cy="150" r="5.5" fill="#ef4444" stroke="#fff" strokeWidth="1.2" />
            <circle cx="450" cy="180" r="5" fill="#ef4444" stroke="#fff" strokeWidth="1.2" />
            <circle cx="490" cy="230" r="5.5" fill="#ef4444" stroke="#fff" strokeWidth="1.2" />
            <path d="M 390 125 L 490 230" stroke="#ef4444" strokeWidth="1.5" strokeDasharray="5 4" fill="none" opacity="0.5" />

            <g transform="translate(680, 330)">
              <rect x="0" y="0" width="220" height="78" rx="6" fill="#080f16" stroke="#ef4444" strokeWidth="1.2" opacity="0.95" />
              <L x="12" y="18" fill="#ef4444" size={12} weight={800}>
                Jordskjelv langs slabben
              </L>
              <L x="12" y="34" fill="#d1d5db" size={10}>
                Fokus følger plategrensen.
              </L>
              <L x="12" y="52" fill="#94a3b8" size={9.5}>
                Les mer om dybdefordelingen
              </L>
              <L x="12" y="66" fill="#94a3b8" size={9.5}>
                i Jordskjelv og jordas indre.
              </L>
            </g>
          </g>

          <g transform="translate(620, 440)" opacity={stepOpacity(step, 1, isPlaying)}>
            <Arrow d="M 0 0 L 45 60" marker={m.teal} color={C.teal} width={4.5} />
            <L x="52" y="70" fill={C.teal} size={13} weight={800}>
              Platetrekk
            </L>
          </g>

          <g opacity={stepOpacity(step, 2, isPlaying)} data-label="h2o-release">
            <rect x="496" y="168" width="168" height="24" rx="4" fill="#071018" stroke="#38bdf8" strokeWidth="1" />
            <L x="506" y="184" fill="#38bdf8" size={12} weight={800}>
              H₂O frigjøres (dehydrering)
            </L>
            <polyline points="540,193 514,210" fill="none" stroke="#38bdf8" strokeWidth="1.2" />
          </g>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 10. OceanOceanSubductionDiagram:
 * Osean-osean subduksjon med vulkanøybue, Marianegropen og bakbuebasseng.
 */
export function OceanOceanSubductionDiagram() {
  const motion = useAnimationPlaying();
  const isPlaying = motion.playing;
  const [oldCold, setOldCold] = useState(true);
  const [step, setStep] = useStepCycle(3, isPlaying, 2600);
  const dip = oldCold ? 40 : 28;
  const rad = (dip * Math.PI) / 180;
  const pxX = 1.32;
  const pxY = 1.22;
  const trenchX = 292;
  const plainY = 122;
  const floorY = plainY + 46;
  const seaTop = 46;
  const arcDepthKm = 105;
  const toeKm = oldCold ? 172 : 150;
  const atDepth = (km: number) => ({
    x: trenchX + (km / Math.tan(rad)) * pxX,
    y: floorY + km * pxY,
  });
  const arcKm = arcDepthKm / Math.tan(rad);
  const arc = atDepth(arcDepthKm);
  const approach = [
    { x: 44, y: plainY },
    { x: trenchX - 96, y: plainY },
    { x: trenchX - 58, y: plainY - 7 },
    { x: trenchX - 34, y: plainY + 8 },
    { x: trenchX - 16, y: plainY + 26 },
    { x: trenchX, y: floorY },
  ];
  const dipPts = [0, 12, 28, 48, 70, 90, arcDepthKm, 128, toeKm].map((km) => atDepth(km));
  const top = [...approach, ...dipPts.slice(1)];
  const underside = top.map((p, i) => {
    const prev = top[Math.max(0, i - 1)];
    const next = top[Math.min(top.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    return { x: p.x + (-ty / len) * 34, y: p.y + (tx / len) * 34 };
  });
  const crustUnder = top.map((p, i) => {
    const prev = top[Math.max(0, i - 1)];
    const next = top[Math.min(top.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    return { x: p.x + (-ty / len) * 11, y: p.y + (tx / len) * 11 };
  });
  const toPath = (pts: { x: number; y: number }[]) => pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ");
  const slab = `M ${toPath(top)} L ${toPath([...underside].reverse())} Z`;
  const slabCrust = `M ${toPath(top)} L ${toPath([...crustUnder].reverse())} Z`;
  const backarcX = Math.min(800, arc.x + 78);
  const overrideTop = [
    { x: trenchX, y: floorY },
    { x: trenchX + 12, y: plainY - 2 },
    { x: trenchX + 26, y: plainY - 20 },
    { x: trenchX + 48, y: plainY - 6 },
    { x: arc.x - 46, y: plainY + 2 },
    { x: arc.x - 16, y: plainY - 2 },
    { x: arc.x + 22, y: plainY + 2 },
    { x: backarcX, y: plainY + 16 },
    { x: 824, y: plainY + 8 },
  ];
  const wedge = [
    { x: trenchX + 4, y: floorY - 2 },
    atDepth(18),
    atDepth(70),
    atDepth(arcDepthKm + 8),
    { x: arc.x + 36, y: plainY + 58 },
    { x: trenchX + 30, y: plainY + 24 },
  ];
  const melt = {
    x: arc.x - Math.sin(rad) * 8,
    y: arc.y - Math.cos(rad) * 22,
  };
  const drops = [86, 108].map(atDepth);
  const quakes = [22, 58, 96].map(atDepth);
  const h2o = drops[0];

  return (
    <Diagram
      title="Subduksjon hav mot hav: Vulkanøybue, Marianegropen og bakbuebasseng"
      heading="Hav mot hav: Den eldste, kaldeste platen må vike"
      caption="Når to oseaniske plater kolliderer, er det som regel den eldste, mest avkjølte og tetteste platen som tvinges ned i mantelen. Dette skaper jordas aller dypeste havgroper, som Marianegropen (Challengerdypet på ca. 10 935 m). På samme måte som ved Andesfjellene frigjør den synkende platen vann ved 100 km dyp, og flukssmelting i mantelkilen bygger opp en kjede av vulkanske øyer (en vulkanøybue) som Japan, Marianene eller De små antiller. Bak buen kan det oppstå et eget spredningssenter kalt et bakbuebasseng (back-arc basin)."
      action={<PlayPauseToggle isPlaying={isPlaying} onToggle={motion.toggle} />}
      toolbar={
        <>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Platen som synker">
            <button
              type="button"
              aria-pressed={oldCold}
              onClick={() => setOldCold(true)}
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${oldCold ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-muted/60"}`}
            >
              Gammel, kald plate
            </button>
            <button
              type="button"
              aria-pressed={!oldCold}
              onClick={() => setOldCold(false)}
              className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${!oldCold ? "border-primary bg-primary text-primary-foreground" : "border-border/80 bg-muted/60"}`}
            >
              Ung, varm plate
            </button>
          </div>
          <StepPicker
            labels={["1 Synker", "2 Vann", "3 Øybue"]}
            step={step}
            onStep={setStep}
          />
        </>
      }
      viewBox="0 0 880 430"
      wide
      scroll
    >
      {(m) => (
        <>
          <style>{`
            @keyframes oos-water {
              0% { transform: translate(0, 0); opacity: 0; }
              40% { opacity: 0.9; }
              100% { transform: translate(12px, -30px); opacity: 0; }
            }
            @keyframes oos-magma-pulse {
              0%, 100% { transform: scale(1); opacity: 0.85; }
              50% { transform: scale(1.08); opacity: 1; filter: drop-shadow(0 0 8px #f97316); }
            }
            @keyframes oos-smoke {
              0% { transform: translate(0, 0) scale(0.8); opacity: 0.7; }
              100% { transform: translate(6px, -18px) scale(1.4); opacity: 0; }
            }
            @keyframes oos-quake-pulse {
              0% { r: 4; opacity: 0.9; }
              70% { r: 12; opacity: 0; }
              100% { r: 4; opacity: 0.9; }
            }
            .oos-h2o, .oos-smoke-puff, .oos-magma {
              transform-box: fill-box;
              transform-origin: center;
            }
            .oos-h2o {
              animation: oos-water 2.5s ease-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .oos-magma {
              animation: oos-magma-pulse 2.8s ease-in-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .oos-smoke-puff {
              animation: oos-smoke 2.2s ease-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .oos-quake {
              animation: oos-quake-pulse 2s cubic-bezier(0.2, 0.8, 0.4, 1) infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
          `}</style>
          <g className={motion.motionClass} data-playing={isPlaying ? "yes" : "no"}>

          <rect x="36" y="28" width="812" height="378" rx="8" fill="#1a1814" />
          <path d={`M ${toPath(wedge)} Z`} fill="#6b3b28" opacity="0.96" />
          <path d={slab} fill="#16303a" stroke="#245066" strokeWidth={step === 1 && isPlaying ? 2.6 : 1.4} />
          <path d={slabCrust} fill="#1e3328" />

          <path
            d={`M ${toPath(overrideTop)} L 824 ${plainY + 52} L ${trenchX + 18} ${plainY + 28} Z`}
            fill="#2c3e34"
            stroke="#1b2822"
          />
          <path
            d={`M 44 ${seaTop} L 824 ${seaTop} L 824 ${plainY + 8} L ${toPath([...overrideTop].reverse())} L ${toPath([...approach].reverse())} Z`}
            fill="#091b29"
          />
          <path
            d={`M ${toPath(approach)} L ${trenchX + 12} ${plainY - 2}`}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1.7"
            data-trench-profile="yes"
          />
          <path
            d={`M ${trenchX} ${floorY} L ${trenchX + 13} ${plainY - 4} L ${trenchX + 32} ${plainY - 18} L ${trenchX + 20} ${plainY + 6} Z`}
            fill="#5b5346"
            stroke="#3f382e"
          />

          <path
            d={`M ${arc.x - 34} ${plainY} L ${arc.x - 8} ${seaTop - 16} L ${arc.x + 4} ${seaTop - 24} L ${arc.x + 16} ${plainY} Z`}
            fill="#38493f"
            stroke="#222f28"
          />
          <polygon points={`${arc.x - 5},${seaTop - 18} ${arc.x + 2},${seaTop - 28} ${arc.x + 8},${seaTop - 18}`} fill="#ef4444" />
          <circle cx={arc.x + 2} cy={seaTop - 34} r="3.2" fill="#94a3b8" className="oos-smoke-puff" />
          <circle cx={arc.x + 8} cy={seaTop - 40} r="4" fill="#64748b" className="oos-smoke-puff" style={{ animationDelay: "0.9s" }} />

          <g data-ocean-trench={trenchX} data-arc-km={arcKm.toFixed(0)} data-arc-x={arc.x.toFixed(0)}>
            <L x="58" y={seaTop + 16} fill="#38bdf8" size={12} weight={600}>
              Stillehavet
            </L>
            <L x={trenchX - 18} y={22} fill="#38bdf8" size={11} weight={800} anchor="end">
              Marianegropen
            </L>
            <L x={trenchX - 18} y={38} fill="#7dd3fc" size={10} weight={700} anchor="end">
              (~11 000 m dyp)
            </L>
            <L x={arc.x + 18} y={30} fill="#f8fafc" size={12} weight={800}>
              Vulkanøybue (Japan / Marianene)
            </L>
            <L x="78" y={plainY + 64} fill={C.cold} size={11} weight={700}>
              {oldCold ? "Eldste, kaldeste havbunn synker →" : "Yngre, varmere plate synker slakere →"}
            </L>
            <L x={Math.min(760, backarcX + 70)} y={plainY - 6} fill="#94a3b8" size={11} weight={600} anchor="middle">
              Bakbuebasseng
            </L>
            <L x={(trenchX + arc.x) / 2 - 10} y={(floorY + arc.y) / 2 - 36} fill="#fdba74" size={12} weight={800} anchor="middle">
              Mantelkile
            </L>
            <L x={trenchX + 28} y={plainY - 26} fill="#e7d7b8" size={10} weight={700} anchor="start">
              Akkresjonskile
            </L>
          </g>

          <g className="oos-h2o" opacity={stepOpacity(step, 2, isPlaying)}>
            {drops.map((drop) => (
              <circle key={`${drop.x}-${drop.y}`} cx={drop.x} cy={drop.y} r="3.2" fill="#38bdf8" />
            ))}
            <path
              d={`M ${h2o.x} ${h2o.y} L ${h2o.x + Math.sin(rad) * 16} ${h2o.y - Math.cos(rad) * 18}`}
              stroke="#38bdf8"
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />
            <L x={h2o.x + Math.sin(rad) * 20} y={h2o.y - Math.cos(rad) * 22} fill="#7dd3fc" size={11} weight={700}>
              H₂O frigjøres
            </L>
          </g>

          <g opacity={stepOpacity(step, 3, isPlaying)}>
            <ellipse cx={melt.x} cy={melt.y} rx="28" ry="14" fill="#f97316" className="oos-magma" />
            <Arrow d={`M ${melt.x} ${melt.y - 12} L ${arc.x} ${seaTop - 8}`} marker={m.low} color={C.low} width={3} />
            <L x={melt.x - 58} y={melt.y + 4} fill="#fff" size={10} weight={800} anchor="end">
              Flukssmelting
            </L>
          </g>

          {quakes.map((quake, index) => (
            <g key={`${quake.x}-${quake.y}`}>
              <circle cx={quake.x} cy={quake.y} r="4.5" fill="#ef4444" stroke="#fff" strokeWidth="1" />
              {index === 0 ? (
                <circle cx={quake.x} cy={quake.y} r="4" fill="none" stroke="#ef4444" strokeWidth="1.5" className="oos-quake" />
              ) : null}
            </g>
          ))}
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 11. CollisionDiagram:
 * Kontinent-kontinent-kollisjon med 70–80 km dyp skorperot, skyvedekker (Kaledonidene),
 * regional metamorfose og fravær av vulkanisme.
 */
export function CollisionDiagram() {
  const motion = useAnimationPlaying();
  const isPlaying = motion.playing;
  const [time, setTime] = useState(100);
  const t = time / 100;
  useEffect(() => {
    if (!isPlaying || time >= 100) return;
    const id = window.setInterval(() => setTime((value) => Math.min(100, value + 1)), 140);
    return () => window.clearInterval(id);
  }, [isPlaying, time]);
  const shoulder = mix(148, 130, t);
  const peak = mix(110, 35, t);
  const pL = mix(122, 50, t);
  const pR = mix(120, 55, t);
  const midL = mix(134, 80, t);
  const midR = mix(132, 75, t);
  const rootTop = mix(210, 310, t);
  const mohoL = mix(190, 270, t);
  const deep = mix(240, 365, t);
  const side = mix(200, 190, t);
  const rootKm = Math.round(mix(40, 75, t));

  return (
    <Diagram
      title="Kontinentalkollisjon: Fjellkjededannelse, skyvedekker og dyp skorperot"
      heading="Kontinent mot kontinent: Himalaya i dag og Kaledonidene i Norges fortid"
      caption="Når to kontinentale litosfæreplater møtes (som da India traff Asia for 50 mill. år siden, eller da Baltika og Laurentia kolliderte og dannet Kaledonidene for 400 mill. år siden), kan ingen av platene subdueres i dypet fordi kontinentalskorpen har for lav tetthet (~2,7 g/cm³). Resultatet er kolossal skorpeforkorting. Jordskorpa presses opp i svimlende fjellkjeder og stables i store flak som kalles skyvedekker (nappes), som ble skjøvet hundrevis av kilometer over grunnfjellet. Samtidig dannes en enorm jordskorperot som stikker 70–80 km ned i mantelen for å holde fjellene i isostatisk likevekt. Fordi det ikke lenger føres vannrik havbunn ned i mantelen, opphører vulkanismen nesten helt – men kollisjonen skaper voldsom regional metamorfose (gneis og glimmerskifer)."
      action={
        <PlayPauseToggle
          isPlaying={isPlaying}
          onToggle={() => {
            if (!isPlaying && time >= 100) setTime(0);
            motion.toggle();
          }}
        />
      }
      toolbar={
        <MiniSlider
          label="Forkorting"
          min={0}
          max={100}
          step={1}
          value={time}
          onChange={setTime}
          valueLabel={time < 35 ? "tidlig" : time < 75 ? "underveis" : "moden"}
        />
      }
      viewBox="0 0 940 480"
      wide
      scroll
    >
      {(m) => (
        <>
          <style>{`
            @keyframes nappe-dash {
              0% { stroke-dashoffset: 24; }
              100% { stroke-dashoffset: 0; }
            }
            @keyframes moho-root-glow {
              0%, 100% { opacity: 0.5; }
              50% { opacity: 1; filter: drop-shadow(0 0 5px #ef4444); }
            }
            .nappe-thrust {
              stroke-dasharray: 8 4;
              animation: nappe-dash 2s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .moho-root {
              animation: moho-root-glow 2.8s ease-in-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
          `}</style>
          <g className={motion.motionClass} data-playing={isPlaying ? "yes" : "no"}>

          <rect x="40" y="30" width="860" height="110" fill="#09141d" />

          <path
            d={`M 40 ${shoulder} L 240 ${shoulder} L 320 ${midL} L 390 ${pL} L 470 ${peak} L 550 ${pR} L 620 ${midR} L 700 ${shoulder} L 900 ${shoulder} L 900 ${side} L 720 ${mohoL} L 470 ${rootTop} L 250 ${mohoL} L 40 ${side} Z`}
            fill="#4d5e53"
            stroke="#28382e"
            strokeWidth="1.8"
          />

          <polygon points={`${470 - 10},${peak + 15} 470,${peak} ${470 + 10},${peak + 15}`} fill="#fff" />
          <polygon points={`${390 - 10},${pL + 15} 390,${pL} ${390 + 10},${pL + 15}`} fill="#fff" />
          <polygon points={`${550 - 10},${pR + 13} 550,${pR} ${550 + 10},${pR + 13}`} fill="#fff" />
          <L x="470" y="24" fill="#f8fafc" size={14} weight={800} anchor="middle">
            Himalaya (8848 moh.) / Kaledonidene i silur (ca. 9000 moh.)
          </L>

          {/* Kaledonske skyvedekker (stables langs basale skyveforkastninger) */}
          {t > 0.25 ? (
            <path d={`M 260 ${mix(200, 170, t)} C 340 ${mix(180, 135, t)}, 430 ${mix(150, 90, t)}, 520 ${mix(140, 80, t)}`} stroke="#f59e0b" strokeWidth="3" fill="none" className="nappe-thrust" />
          ) : null}
          {t > 0.55 ? (
            <path d={`M 300 ${mix(220, 205, t)} C 390 ${mix(200, 170, t)}, 490 ${mix(170, 125, t)}, 580 ${mix(155, 110, t)}`} stroke="#f59e0b" strokeWidth="3" fill="none" className="nappe-thrust" />
          ) : null}
          {t > 0.82 ? (
            <path d={`M 280 ${mix(230, 188, t)} C 380 ${mix(200, 155, t)}, 470 ${mix(175, 120, t)}, 560 ${mix(160, 102, t)}`} stroke="#f59e0b" strokeWidth="3" fill="none" className="nappe-thrust" />
          ) : null}
          <L x="48" y="52" fill="#f59e0b" size={12} weight={800}>
            Skyvedekker (Nappes, f.eks. Jotundekket i Norge)
          </L>
          <L x="48" y="72" fill="#fef08a" size={10}>
            Overskjøvet 100–400 km inn over Baltika
          </L>
          <polyline points="300,78 368,112" fill="none" stroke="#f59e0b" strokeWidth="1.4" />

          {/* KJEMPEROT (MOHO NEDTRYKT TIL 75 KM DYP) */}
          <path
            d={`M 40 ${side} L 250 ${mohoL} L 470 ${rootTop} L 720 ${mohoL} L 900 ${side} L 900 ${mix(220, 240, t)} L 750 ${mix(250, 320, t)} L 470 ${deep} L 220 ${mix(250, 320, t)} L 40 ${mix(220, 240, t)} Z`}
            fill="#23343e"
            stroke="#16232b"
            strokeWidth="1.5"
          />
          <path d={`M 40 ${side} L 250 ${mohoL} L 470 ${rootTop} L 720 ${mohoL} L 900 ${side}`} stroke="#ef4444" strokeWidth="2.5" strokeDasharray="4 2" fill="none" className="moho-root" />
          <L x="470" y={mix(228, 340, t)} fill="#38bdf8" size={13} weight={800} anchor="middle">
            SKORPEROT: Moho nedtrykt til ca. {rootKm} km dyp
          </L>
          <L x="470" y={deep + 22} fill="#d1d5db" size={10.5} anchor="middle">
            Isostasi (Airys modell): For hver 1000 meter fjell over havet, trengs ca. 8000 meter rot under!
          </L>

          {/* Regional metamorfose i dypet */}
          <g transform="translate(708, 40)">
            <rect x="0" y="0" width="180" height="35" rx="4" fill="#1b261e" stroke="#10b981" strokeWidth="1" />
            <L x="90" y="16" fill="#6ee7b7" size={10.5} weight={700} anchor="middle">
              Intens regional metamorfose
            </L>
            <L x="90" y="28" fill="#a7f3d0" size={9.5} anchor="middle">
              Gneis · Glimmerskifer · Amfibolitt
            </L>
          </g>

          {/* Kollisjonspiler med animasjon */}
          <g>
            <Arrow d="M 120 110 L 200 110" marker={m.low} color={C.low} width={4} />
            <L x="160" y="100" fill={C.low} size={12} weight={800} anchor="middle">
              India / Baltika (~5 cm/år) →
            </L>
          </g>
          <g>
            <Arrow d="M 820 110 L 740 110" marker={m.low} color={C.low} width={4} />
            <L x="780" y="100" fill={C.low} size={12} weight={800} anchor="middle">
              ← Asia / Laurentia
            </L>
          </g>

          {/* Fakta-advarsel om fravær av vulkanisme */}
          <g transform="translate(60, 395)">
            <rect x="0" y="0" width="820" height="42" rx="6" fill="#080f14" stroke="#ef4444" strokeWidth="1.2" />
            <L x="410" y="18" fill="#ef4444" size={11.5} weight={800} anchor="middle">
              VIKTIG SKILLE: Hvorfor har ikke Himalaya og Kaledonidene subduksjonsvulkaner?
            </L>
            <L x="410" y="32" fill="#d1d5db" size={10} anchor="middle">
              Ingen vannrik havbunnsslab føres ned i mantelen lenger → Ingen flukssmelting! Fjellene eroderer i stedet ned til grunnfjellet.
            </L>
          </g>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 12. TransformDiagram:
 * Viser transformforkastninger på land (San Andreas) og i havet (Jan Mayen-bruddsonen).
 */
export function TransformDiagram() {
  const motion = useAnimationPlaying();
  const isPlaying = motion.playing;

  return (
    <Diagram
      title="Transformforkastninger: Sidelengs bevegelse og elastisk spenningsutløsning"
      heading="Transformgrenser: Når litosfæreplater gnir sidelengs forbi hverandre"
      caption="Langs en transformforkastning glir to plater horisontalt forbi hverandre. Skorpe verken nydannes eller ødelegges, og fraværet av vertikal mantelbevegelse eller dehydrering gjør at det praktisk talt ikke oppstår vulkanisme. I stedet oppstår voldsom mekanisk friksjon: Bergartene henger seg opp i en «friksjonslås». Mens platene fortsetter å bevege seg med noen centimeter i året noen titalls kilometer unna, bøyes og deformeres bergartene elastisk over årtier. Når spenningen overstiger bergartens bruddstyrke, brister forkastningen plutselig i løpet av sekunder – et ødeleggende jordskjelv. På land forskyver dette elveløp og gjerder (San Andreas); på havbunn segmenterer transformforkastninger midthavsryggene (f.eks. Jan Mayen-bruddsonen)."
      viewBox="0 0 880 430"
      wide
      scroll
      action={<PlayPauseToggle isPlaying={isPlaying} onToggle={motion.toggle} />}
    >
      {(m) => (
        <>
          <style>{`
            @keyframes td-slip-north {
              from { transform: translateY(0); }
              to { transform: translateY(-24px); }
            }
            @keyframes td-slip-south {
              from { transform: translateY(0); }
              to { transform: translateY(24px); }
            }
            @keyframes td-quake-burst {
              0%, 82% { r: 6; opacity: 0; }
              88% { r: 16; opacity: 0.55; }
              92% { r: 40; opacity: 0.95; }
              98% { r: 52; opacity: 0; }
              100% { r: 6; opacity: 0; }
            }
            @keyframes td-elastic-strain {
              0% { opacity: 0.35; }
              86% { opacity: 1; filter: drop-shadow(0 0 6px #ef4444); }
              93% { opacity: 0.2; }
              100% { opacity: 0.35; }
            }
            @keyframes td-stress {
              0% { transform: scaleX(0.06); }
              88% { transform: scaleX(1); }
              93% { transform: scaleX(0.08); }
              100% { transform: scaleX(0.1); }
            }
            .td-slip-north {
              animation: td-slip-north 6s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .td-slip-south {
              animation: td-slip-south 6s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .td-anim-burst {
              animation: td-quake-burst 6s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .td-anim-strain {
              animation: td-elastic-strain 6s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .td-stress {
              transform-box: fill-box;
              transform-origin: left center;
              animation: td-stress 6s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
          `}</style>
          <g className={motion.motionClass} data-playing={isPlaying ? "yes" : "no"}>
          <defs>
            <clipPath id="td-clip-a"><rect x="82" y="122" width="346" height="196" /></clipPath>
            <clipPath id="td-clip-b"><rect x="452" y="82" width="346" height="196" /></clipPath>
          </defs>

          <path d="M 80 120 L 430 120 L 430 320 L 80 320 Z" fill="#2d4237" stroke="#1d2d25" strokeWidth="2" />
          <g clipPath="url(#td-clip-a)">
            <g className="td-slip-north">
              {Array.from({ length: 9 }, (_, i) => (
                <line key={`a-${i}`} x1="90" x2="420" y1={124 + i * 24} y2={124 + i * 24} stroke="#5eead4" strokeWidth="2" opacity="0.55" />
              ))}
            </g>
          </g>
          <L x="255" y="164" fill="#38bdf8" size={14} weight={800} anchor="middle">
            PLATE A (f.eks. Stillehavsplaten)
          </L>
          <Arrow d="M 255 300 L 255 188" marker={m.teal} color={C.teal} width={4.5} />
          <L x="240" y="232" fill="#38bdf8" size={12} weight={700} anchor="end">
            Nordover ~5 cm/år ↑
          </L>

          <path d="M 450 80 L 800 80 L 800 280 L 450 280 Z" fill="#3d372e" stroke="#28241e" strokeWidth="2" />
          <g clipPath="url(#td-clip-b)">
            <g className="td-slip-south">
              {Array.from({ length: 9 }, (_, i) => (
                <line key={`b-${i}`} x1="460" x2="790" y1={84 + i * 24} y2={84 + i * 24} stroke="#fbbf24" strokeWidth="2" opacity="0.55" />
              ))}
            </g>
          </g>
          <L x="625" y="98" fill={C.warm} size={14} weight={800} anchor="middle">
            PLATE B (f.eks. Nordamerikanske plate)
          </L>
          <Arrow d="M 625 140 L 625 230" marker={m.warm} color={C.warm} width={4.5} />
          <L x="640" y="192" fill={C.warm} size={12} weight={700}>
            ↓ Sørover (relativt)
          </L>

          {/* Selve forkastningssprekken i midten (San Andreas-sporet) */}
          <line x1="440" y1="35" x2="440" y2="318" stroke="#ef4444" strokeWidth="4" strokeDasharray="8 4" />
          <L x="440" y="24" fill="#ef4444" size={13} weight={800} anchor="middle">
            TRANSFORMFORKASTNING (San Andreas / Jan Mayen bruddsone)
          </L>

          {/* Forskjøvet elveleie (viser historisk forskyvning) */}
          <L x="455" y="125" fill="#38bdf8" size={10.5} weight={700}>
            Glidningen fortsetter samme vei. Elveløp forskyves sidelengs.
          </L>
          <g transform="translate(80, 332)">
            <rect x="0" y="0" width="720" height="14" rx="4" fill="#0f172a" stroke="#334155" />
            <rect className="td-stress" x="0" y="0" width="720" height="14" rx="4" fill="#ef4444" />
            <L x="360" y="11" fill="#fff" size={9} weight={700} anchor="middle">
              Spenning bygges opp og utløses i skjelvet
            </L>
          </g>

          {/* Låst sone / jordskjelvfokus med pulserende spenningsglød og seismisk burst */}
          <circle cx="440" cy="220" r="18" fill="#ef4444" className="td-anim-strain" />
          <circle cx="440" cy="220" r="10" fill="none" stroke="#ef4444" strokeWidth="2" className="td-anim-burst" />
          <circle cx="440" cy="220" r="6" fill="#ef4444" stroke="#fff" strokeWidth="2" />
          <L x="465" y="300" fill="#ef4444" size={12} weight={800}>
            Friksjonslås: Spenning bygges over 100–250 år!
          </L>
          <L x="465" y="316" fill="#fca5a5" size={10} weight={600}>
            Plutselig bruddutløsning (jordskjelv)
          </L>

          {/* Wilson-finesse forklaring nederst */}
          <g transform="translate(60, 365)">
            <rect x="0" y="0" width="760" height="45" rx="6" fill="#080e14" stroke="#334155" />
            <L x="380" y="18" fill="#38bdf8" size={11} weight={700} anchor="middle">
              J. Tuzo Wilsons geometriske finesse (1965):
            </L>
            <L x="380" y="32" fill="#cbd5e1" size={10} anchor="middle">
              KUN mellom de to forskjøvede spredningsryggene glir platene i motsatt retning (aktiv seismisitet). Utenfor ryggene beveger skorpen seg i samme retning (aseismiske arr).
            </L>
          </g>
          </g>
        </>
      )}
    </Diagram>
  );
}

/**
 * 13. HotspotPlumeDiagram:
 * Vises bare på Vulkaner (injeksjonen krever Eyjafjallajökull).
 * Kort Hawaii-kjede uten dybdetall som biblioteket ikke belegger.
 */
export function HotspotPlumeDiagram({ heading = "En varm sone under platen" }: { heading?: string } = {}) {
  const motion = useAnimationPlaying();
  const isPlaying = motion.playing;
  const [ageMa, setAgeMa] = useState(6);
  const plumeX = 700;
  const pxPerMa = (plumeX - 310) / 5.5;

  useEffect(() => {
    if (!isPlaying || ageMa >= 6) return;
    const id = window.setInterval(() => {
      setAgeMa((current) => Math.min(6, Math.round((current + 0.08) * 100) / 100));
    }, 90);
    return () => window.clearInterval(id);
  }, [ageMa, isPlaying]);

  const chain = [
    {
      id: "maui",
      formedAt: 6 - (plumeX - 560) / pxPerMa,
      label: "Maui",
      peak: 64,
      half: 62,
      fill: "#35352c",
    },
    {
      id: "oahu",
      formedAt: 6 - (plumeX - 435) / pxPerMa,
      label: "Oahu",
      peak: 60,
      half: 54,
      fill: "#2d3028",
    },
    {
      id: "kauai",
      formedAt: 0.5,
      label: "Kauai (ca. 5,5 mill. år)",
      peak: 57,
      half: 48,
      fill: "#252822",
    },
  ];

  return (
    <Diagram
      title="Hotspots og Hawaii-kjeden"
      heading={heading}
      caption="En hotspot er en langvarig, varm sone under platen. Platen glir over, og øyene blir eldre i bevegelsesretningen. Hvor dypt røttene sitter, er omdiskutert."
      viewBox="0 0 940 480"
      wide
      scroll
      toolbar={
        <>
          <MiniSlider
            label="Tid"
            min={0}
            max={6}
            step={0.1}
            value={ageMa}
            onChange={setAgeMa}
            valueLabel={`${nbNum(ageMa, 1)} Ma`}
          />
          <span className="text-xs text-muted-foreground">
            Plymen står stille. Platen glir mot nordvest, og kjeden bygges.
          </span>
        </>
      }
      action={
        <PlayPauseToggle
          isPlaying={isPlaying}
          onToggle={() => {
            if (!isPlaying && ageMa >= 6) setAgeMa(0);
            motion.toggle();
          }}
        />
      }
    >
      {(m) => (
        <g className={motion.motionClass} data-playing={isPlaying ? "yes" : "no"} data-hotspot-age={ageMa.toFixed(1)}>
          <style>{`
            @keyframes hp-plume-flow {
              to { stroke-dashoffset: -60; }
            }
            @keyframes hp-plume-pulse {
              0%, 100% { opacity: 0.85; filter: drop-shadow(0 0 4px #f97316); }
              50% { opacity: 1; filter: drop-shadow(0 0 12px #fb923c); }
            }
            @keyframes hp-vent-smoke {
              0% { transform: translate(0, 0) scale(1); opacity: 0.8; }
              100% { transform: translate(-8px, -20px) scale(1.5); opacity: 0.15; }
            }
            .hp-flow-line {
              animation: hp-plume-flow 2.5s linear infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .hp-head-glow {
              animation: hp-plume-pulse 2.8s ease-in-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
            .hp-smoke {
              transform-box: fill-box;
              transform-origin: center;
              animation: hp-vent-smoke 2.4s ease-out infinite;
              animation-play-state: ${isPlaying ? "running" : "paused"};
            }
          `}</style>

          <defs>
            <clipPath id="hp-plate-clip">
              <rect x="40" y="120" width="860" height="55" />
            </clipPath>
            <linearGradient id="hp-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0c1520" />
              <stop offset="1" stopColor="#1c2c38" />
            </linearGradient>
            <linearGradient id="hp-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1f6f98" />
              <stop offset="1" stopColor="#0b2a3e" />
            </linearGradient>
            <linearGradient id="hp-mantle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3a2a22" />
              <stop offset="0.5" stopColor="#4a2e22" />
              <stop offset="1" stopColor="#5c2a1c" />
            </linearGradient>
            <linearGradient id="hp-lith" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3b4a43" />
              <stop offset="1" stopColor="#2a3631" />
            </linearGradient>
            <linearGradient id="hp-plume" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#b8320e" />
              <stop offset="0.6" stopColor="#ea580c" />
              <stop offset="1" stopColor="#fb923c" />
            </linearGradient>
            <linearGradient id="hp-cmb" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7f1d1d" />
              <stop offset="1" stopColor="#991b1b" />
            </linearGradient>
            <linearGradient id="hp-island" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4d4843" />
              <stop offset="1" stopColor="#2c2926" />
            </linearGradient>
          </defs>

          {/* Lufta og havet: øyene stikker opp over havflaten */}
          <rect x="40" y="30" width="860" height="34" fill="url(#hp-sky)" />
          <rect x="40" y="64" width="860" height="56" fill="url(#hp-sea)" />

          {/* Oseanisk litosfære (skorpe og øvre mantel) som glir mot venstre, låst til tiden */}
          <rect x="40" y="120" width="860" height="55" fill="url(#hp-lith)" stroke="#18241f" strokeWidth="1.2" />
          <rect x="40" y="120" width="860" height="8" fill="#2b2f2c" />
          <g clipPath="url(#hp-plate-clip)">
            <g transform={`translate(${-((ageMa * pxPerMa) % 48)} 0)`}>
              {Array.from({ length: 22 }, (_, index) => (
                <line
                  key={index}
                  x1={20 + index * 48}
                  y1="132"
                  x2={38 + index * 48}
                  y2="168"
                  stroke="#4a5d53"
                  strokeWidth="2"
                />
              ))}
            </g>
          </g>
          <L x="60" y="166" fill="#cbd5e1" size={11} weight={600}>
            Litosfære
          </L>
          <Arrow d="M 450 148 L 360 148" marker={m.teal} color={C.teal} width={3.6} />

          {/* Eldre øyer: synker og eroderes etter hvert som platen fører dem bort */}
          {chain.map((island) => {
            if (ageMa + 0.02 < island.formedAt) return null;
            const x = plumeX - (ageMa - island.formedAt) * pxPerMa;
            const peakY = 120 - island.peak;
            const h = island.half;
            return (
              <g key={island.id} data-island={island.id}>
                <path
                  d={`M ${x - h} 120 C ${x - h * 0.55} ${peakY + (120 - peakY) * 0.3}, ${x - h * 0.3} ${peakY}, ${x} ${peakY} C ${x + h * 0.3} ${peakY}, ${x + h * 0.55} ${peakY + (120 - peakY) * 0.3}, ${x + h} 120 Z`}
                  fill="url(#hp-island)"
                  stroke="#1f1f1a"
                />
                <L
                  x={x > plumeX - 88 ? plumeX - 96 : x}
                  y={peakY - 8}
                  fill="#e2e8f0"
                  size={11}
                  weight={600}
                  anchor={x > plumeX - 88 ? "end" : "middle"}
                >
                  {island.label}
                </L>
              </g>
            );
          })}

          {ageMa > 5.7 ? (
            <g data-island="midway" opacity={Math.min(1, (ageMa - 5.7) / 0.3)}>
              <path d="M 128 120 C 145 96, 152 68, 165 68 C 178 68, 185 96, 202 120 Z" fill="url(#hp-island)" />
              <rect x="150" y="62" width="30" height="4" rx="2" fill="#d9c9a3" />
              <L x="165" y="54" fill="#cbd5e1" size={11} anchor="middle">
                Midway (atoll)
              </L>
            </g>
          ) : null}

          {/* Aktiv skjoldvulkan over den faste plymen: bred og slak */}
          <path
            d={`M ${plumeX - 100} 120 C ${plumeX - 60} 66, ${plumeX - 30} 38, ${plumeX} 38 C ${plumeX + 30} 38, ${plumeX + 60} 66, ${plumeX + 100} 120 Z`}
            fill="url(#hp-island)"
            stroke="#25211b"
            strokeWidth="1.5"
          />
          {/* Havet over de dykkede delene av øyene */}
          <rect x="40" y="64" width="860" height="56" fill="#0b3a55" opacity="0.38" />
          <line x1="40" y1="64" x2="900" y2="64" stroke="#7dd3fc" strokeWidth="1" opacity="0.7" />
          <L x="60" y="84" fill="#bae6fd" size={13} weight={600}>
            Stillehavet
          </L>
          <path d={`M ${plumeX - 22} 42 Q ${plumeX - 40} 52 ${plumeX - 58} 64`} stroke="#ff7a1a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <ellipse cx={plumeX} cy="39" rx="14" ry="3" fill="#ff8a2a" />
          <circle cx={plumeX + 4} cy="30" r="4.5" fill="#cbd5e1" opacity="0.7" className="hp-smoke" />
          <L x={plumeX} y="24" fill="#f8fafc" size={12} weight={800} anchor="middle">
            Hawaii (aktiv nå)
          </L>

          {/* Mantelen under litosfæren */}
          <rect x="40" y="175" width="860" height="255" fill="url(#hp-mantle)" />
          <L x="360" y="204" fill="#e5e7eb" size={12} weight={700}>
            Stillehavsplaten glir mot nordvest ←
          </L>

          {/* MANTELPLYM: smal stamme og et flatt hode som brer seg under platen */}
          <path
            d="M 686 430 L 687 232 C 684 210, 640 202, 612 190 Q 650 176 700 176 Q 750 176 788 190 C 760 202, 716 210, 713 232 L 714 430 Z"
            fill="url(#hp-plume)"
            opacity="0.95"
          />
          {/* Smelte som stiger gjennom litosfæren til vulkanen */}
          <path d={`M ${plumeX - 4} 178 L ${plumeX + 3} 160 L ${plumeX - 3} 142 L ${plumeX + 2} 124 L ${plumeX} 60`} stroke="#ff8a2a" strokeWidth="3" fill="none" strokeLinejoin="round" />
          <path d={`M ${plumeX + 10} 178 L ${plumeX + 14} 156 L ${plumeX + 8} 132`} stroke="#ff8a2a" strokeWidth="1.6" fill="none" opacity="0.8" />
          <ellipse cx={plumeX} cy="96" rx="16" ry="5" fill="#ff7a1a" opacity="0.85" />
          {/* Animerte oppstigende termiske strømmer inne i plymen */}
          <line
            x1="700"
            y1="420"
            x2="700"
            y2="190"
            stroke="#fed7aa"
            strokeWidth="3.5"
            strokeDasharray="8 6"
            className="hp-flow-line"
          />
          <line
            x1="693"
            y1="400"
            x2="693"
            y2="200"
            stroke="#fef08a"
            strokeWidth="2"
            strokeDasharray="6 4"
            className="hp-flow-line"
            style={{ animationDelay: "0.5s" }}
          />
          <line
            x1="707"
            y1="400"
            x2="707"
            y2="200"
            stroke="#fef08a"
            strokeWidth="2"
            strokeDasharray="6 4"
            className="hp-flow-line"
            style={{ animationDelay: "1s" }}
          />

          <ellipse cx="700" cy="182" rx="48" ry="7" fill="#fb923c" className="hp-head-glow" />
          <L x="648" y="348" fill="#fff" size={13} weight={800} anchor="end">
            MANTELPLYM (HOTSPOT)
          </L>
          <L x="648" y="366" fill="#fed7aa" size={11} weight={600} anchor="end">
            Stasjonær termisk oppstrøm
          </L>
          <L x="648" y="382" fill="#e5e7eb" size={11} anchor="end">
            Varm oppstrøm under platen
          </L>

          {/* Merknad om overhøyde: nede til venstre, synlig uten å sveipe på mobil, og tegnet etter øyene */}
          <L x="60" y="420" fill="#e5e7eb" size={11}>
            Høyden er sterkt overdrevet
          </L>

          {/* Kjerne-mantel-grensen nederst */}
          <rect x="40" y="430" width="860" height="25" fill="url(#hp-cmb)" />
          <L x="470" y="447" fill="#fef08a" size={11.5} weight={800} anchor="middle">
            Hvor dypt hotspots har røttene sine, er omdiskutert
          </L>

          <g transform="translate(60, 200)">
            <rect x="0" y="0" width="260" height="70" rx="6" fill="#080f14" stroke="#f59e0b" strokeWidth="1.2" opacity="0.95" />
            <L x="12" y="24" fill="#f59e0b" size={12} weight={800}>
              Eldre mot nordvest
            </L>
            <L x="12" y="44" fill="#d1d5db" size={11}>
              Kauai ca. 5,5 mill. år.
            </L>
            <L x="12" y="60" fill="#94a3b8" size={11}>
              Big Island yngre enn 0,7 mill. år.
            </L>
          </g>
        </g>
      )}
    </Diagram>
  );
}

/**
 * 14. WilsonCycleDiagram:
 * Viser superkontinent-syklusen (Wilsonsyklusen) i 6 pedagogiske trinn.
 */
export function WilsonCycleDiagram() {
  const [stage, setStage] = useState<number>(1);

  const stages = [
    {
      n: 1,
      title: "1. Kontinental rifting (Embryonisk stadium)",
      example: "Den østafrikanske riftdalen i dag; Oslofeltet i perm",
      desc: "Tektonisk strekk tynner kontinentet. Mantelen stiger, det oppstår grabener og vulkanisme. Kontinentet begynner å sprekke opp.",
    },
    {
      n: 2,
      title: "2. Ungt havbasseng (Juvenilt stadium)",
      example: "Rødehavet og Adenbukta",
      desc: "Kontinentene har glidd helt fra hverandre. Havet flommer inn i sprekken, og en begynnende midthavsrygg med basaltskorpe etableres.",
    },
    {
      n: 3,
      title: "3. Modent verdenshav (Modent stadium)",
      example: "Atlanterhavet i dag (med Norskehavet)",
      desc: "Havet har vokst til et bredt verdenshav med en fullt utviklet midthavsrygg og passive kontinentalmarginer uten subduksjon.",
    },
    {
      n: 4,
      title: "4. Subduksjonsstadium (Avtagende stadium)",
      example: "Stillehavet i dag (Ring of Fire)",
      desc: "Havbunnsskorpen blir så gammel, kald og tung at den begynner å synke under egen vekt. Subduksjonssoner og vulkanbuer spiser opp havbunnen raskere enn ny dannes.",
    },
    {
      n: 5,
      title: "5. Havlukking og kollisjon (Terminalt stadium)",
      example: "Middelhavet og India som treffer Eurasia (Himalaya)",
      desc: "Havbassenget lukkes nesten helt. Kontinentalmassene på hver side kolliderer; skorpen forkortes og foldes opp i en kjempefjellkjede.",
    },
    {
      n: 6,
      title: "6. Sutursone og peneplan (Gjenoppretting)",
      example: "Kaledonidene i Norge (erodert rot); Uralfjellene",
      desc: "De to kontinentene er sveiset sammen i en 'sutur'. Gjennom hundrevis av millioner år eroderes fjellene ned til en flat overflate (peneplan). Syklusen er klar til å gjentas!",
    },
  ];

  const current = stages[stage - 1];

  return (
    <FigureFrame
      heading="Wilsonsyklusen: Havbassengenes fødsel, vekst, lukking og død"
      caption="Superkontinenter som Pangea, Rodinia og Columbia er ikke evige. Gjennom en syklus på 400–600 millioner år – kalt Wilsonsyklusen etter den kanadiske geofysikeren J. Tuzo Wilson (1966) – sprekker kontinenter opp, nye verdenshav åpner seg, for deretter å subdueres og lukkes igjen i voldsomme kollisjoner. Klikk på de seks fasene nedenfor for å se livsløpet."
    >
      <div className="space-y-4">
        {/* Fanevelger for faser */}
        <div className="flex flex-wrap gap-2">
          {stages.map((s) => (
            <button
              key={s.n}
              type="button"
              onClick={() => setStage(s.n)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                stage === s.n
                  ? "bg-primary text-primary-foreground shadow"
                  : "border border-border bg-background text-muted-foreground hover:bg-muted"
              }`}
            >
              Fase {s.n}
            </button>
          ))}
        </div>

        {/* Informasjonskort for aktiv fase */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border/60 pb-3">
            <p className="font-display text-lg font-bold text-primary">{current.title}</p>
            <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
              Eksempel: {current.example}
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">{current.desc}</p>
        </div>
      </div>
    </FigureFrame>
  );
}

/**
 * 15. NorwayTectonicsHistoryDiagram:
 * Norges geologiske reise i et platetektonisk lys:
 * Fra grunnfjellet og Kaledonidene til Oslo-rifting, Norskehavets åpning og isostasi.
 * Kortene er HTML på alle bredder, så teksten holder minst 14 px og leses én gang.
 */
type NorwayEpochCard = {
  key: string;
  title: string;
  age: string;
  color: string;
  ageColor: string;
  headline: string;
  sub: string;
  bullets: { text: string; note?: string }[];
  today: [string, string];
};

const NORWAY_EPOCHS: NorwayEpochCard[] = [
  {
    key: "grunnfjell",
    title: "0. GRUNNFJELLET",
    age: "Opptil ca. 3000 mill. år siden",
    color: "#a78bfa",
    ageColor: "#ddd6fe",
    headline: "Prekambrium",
    sub: "Baltikas gamle kjerne",
    bullets: [
      { text: "Norges eldste berggrunn" },
      { text: "Underlaget som skyvedekkene", note: "senere ble skjøvet inn over" },
    ],
    today: ["Grunnfjellet er det eldste", "fjellet vi har i Norge."],
  },
  {
    key: "kaledonidene",
    title: "1. KALEDONIDENE",
    age: "ca. 425–405 mill. år siden (silur–devon)",
    color: "#f59e0b",
    ageColor: "#fed7aa",
    headline: "Iapetushavet lukkes",
    sub: "Baltika kolliderer med Laurentia",
    bullets: [
      { text: "Fjellkjeden kan ha vært", note: "like høy som Himalaya (usikkert)" },
      { text: "Skyvedekker skjøvet mot øst", note: "og sørøst (f.eks. Jotundekket)" },
      { text: "Gneis og glimmerskifer" },
    ],
    today: ["Berggrunnen er den eroderte", "roten av Kaledonidene."],
  },
  {
    key: "oslofeltet",
    title: "2. OSLOFELTET",
    age: "ca. 300–250 mill. år siden (sen karbon og perm)",
    color: "#ef4444",
    ageColor: "#fca5a5",
    headline: "Skorpa strekkes",
    sub: "Skorpen sprekker i en riftdal",
    bullets: [
      { text: "Graben fra Langesund til Mjøsa" },
      { text: "Mange vulkaner", note: "(Kolsås, Krokskogen)" },
      { text: "Rombeporfyr og larvikitt" },
    ],
    today: ["En uvirksom riftdal med", "byggeråstoff og naturstein"],
  },
  {
    key: "norskehavet",
    title: "3. NORSKEHAVET",
    age: "55 mill. år siden (eocen)",
    color: "#38bdf8",
    ageColor: "#bae6fd",
    headline: "Nord-Atlanteren åpnes",
    sub: "Norge skilles fra Grønland",
    bullets: [
      { text: "Passiv kontinentalmargin" },
      { text: "Ny havbunn dannes langs", note: "Den midtatlantiske ryggen" },
      { text: "Sedimenter bygger ut sokkelen" },
    ],
    today: ["Beerenberg på Jan Mayen er", "Norges eneste aktive vulkan"],
  },
  {
    key: "isostasi",
    title: "4. GLASIAL ISOSTASI",
    age: "Siste ca. 11 700 år til i dag",
    color: "#10b981",
    ageColor: "#a7f3d0",
    headline: "Landet hever seg",
    sub: "3 km innlandsis smeltet bort",
    bullets: [
      { text: "Litosfæren hever seg langsomt" },
      { text: "Havet sto opptil ca. 220 m høyere", note: "(marin grense, 221 m i Skådalen)" },
      { text: "Intraplate-jordskjelv" },
    ],
    today: ["Oslo hever seg ca. 5 mm/år.", "Marin leire kan noen steder bli kvikkleire"],
  },
];

function NorwayEpochIcon({ k, arrowMarker }: { k: string; arrowMarker: string }) {
  switch (k) {
    case "grunnfjell":
      return (
        <g>
          <path d="M 15 115 L 15 88 Q 60 80 100 86 T 170 84 L 170 115 Z" fill="#3f3a52" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M 20 ${94 + i * 6} Q 60 ${88 + i * 6} 100 ${94 + i * 6} T 165 ${92 + i * 6}`} fill="none" stroke="#a78bfa" strokeWidth="1.2" opacity="0.7" />
          ))}
        </g>
      );
    case "kaledonidene":
      return (
        <g>
          <path d="M 15 115 L 65 75 L 95 55 L 135 80 L 170 115 Z" fill="#4d5e53" />
          <path d="M 35 115 C 75 95, 115 70, 155 65" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
        </g>
      );
    case "oslofeltet":
      return (
        <g>
          <path d="M 15 80 L 55 80 L 75 115 L 115 115 L 135 80 L 170 80 L 170 120 L 15 120 Z" fill="#544c3d" />
          <polygon points="90,115 95,102 100,115" fill="#ef4444" />
        </g>
      );
    case "norskehavet":
      return (
        <g>
          <rect x="15" y="70" width="155" height="25" fill="#0284c7" opacity="0.6" />
          <path d="M 15 80 L 65 80 L 92 108 L 112 108 L 170 80 L 170 120 L 15 120 Z" fill="#2d3d34" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M 15 100 C 55 75, 125 75, 170 100 Z" fill="#4d5c55" />
          <Arrow d="M 92 125 L 92 75" marker={arrowMarker} color={C.teal} width={3.2} />
        </g>
      );
  }
}

export function NorwayTectonicsHistoryDiagram({ heading = "Norges geologiske reise: Grunnfjell, Kaledonidene, Oslofeltet og Norskehavet" }: { heading?: string } = {}) {
  const uid = useId().replace(/:/g, "");
  const caption =
    "Det eldste grunnfjellet i Norge er opptil ca. 3000 millioner år gammelt. For ca. 425–405 millioner år siden kolliderte Baltika med Laurentia, og den kaledonske fjellkjeden ble dannet. I sen karbon og perm, for ca. 300–250 millioner år siden, ble skorpa strukket og Oslo-riften dannet. For ca. 55 millioner år siden åpnet Norskehavet seg, og norskekysten ble en passiv kontinentalmargin. Etter siste istid sto havet opptil ca. 220 m høyere enn i dag i Oslo-området. Landet har hevet seg mer enn dette, fordi havnivået steg samtidig.";
  return (
    <FigureFrame heading={heading} caption={caption}>
      <ol className="grid list-none gap-3 p-0 sm:grid-cols-2" aria-label="Norges geologiske reise">
        {NORWAY_EPOCHS.map((card) => {
          const arrowMarker = `${uid}-${card.key}`;
          return (
            <li key={card.key} className="min-w-0 rounded-lg border bg-[#0d1822] p-3" style={{ borderColor: card.color }}>
              <svg viewBox="0 48 185 84" className="mb-2 h-14 w-full" aria-hidden="true" focusable="false">
                <defs>
                  <marker id={arrowMarker} viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto">
                    <path d="M0 1.5 L11 6 L0 10.5 z" fill={C.teal} />
                  </marker>
                </defs>
                <NorwayEpochIcon k={card.key} arrowMarker={arrowMarker} />
              </svg>
              <p className="text-sm font-extrabold tracking-wide" style={{ color: card.color }}>
                {card.title}
              </p>
              <p className="text-sm" style={{ color: card.ageColor }}>
                {card.age}
              </p>
              <p className="mt-2 text-sm font-bold text-slate-50">{card.headline}</p>
              <p className="text-sm text-slate-300">{card.sub}</p>
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-slate-300">
                {card.bullets.map((b) => (
                  <li key={b.text}>
                    {b.text}
                    {b.note ? ` ${b.note}` : ""}
                  </li>
                ))}
              </ul>
              <p className="mt-2 rounded bg-[#1b2832] px-2 py-1.5 text-sm text-slate-300">
                <span className="font-bold text-sky-400">I dag i Norge: </span>
                {card.today.join(" ")}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-sm text-muted-foreground">
        Fra kontinentkollisjon og riftdannelse til havbunnsspredning og landheving: Norge har opplevd alle faser i platetektonikken.
      </p>
    </FigureFrame>
  );
}

/** Snitt gjennom en ofiolitt slik lagene ligger på Leka (tykkelser fra teksten, midtverdier). */
export function OfiolittSnittDiagram({ heading = "Norges geologiske nasjonalmonument: Leka ofiolittkompleks" }: { heading?: string } = {}) {
  const uid = useId().replace(/:/g, "");
  const titleId = `${uid}-title`;
  const descId = `${uid}-desc`;
  // Skjematisk og omtrentlig: putelava ~1 km, ganger ~1,5 km, gabbro ~3 km.
  const layers = [
    { y0: 50, y1: 62, ly: 58, fill: "#6b7a8a", label: "Pelagiske sedimenter", note: "tynne lag av dyphavsslam", color: C.muted },
    { y0: 62, y1: 112, ly: 130, fill: "#3f5d4c", label: "Putelava (basalt)", note: "0,5–1,5 km", color: C.teal },
    { y0: 112, y1: 172, ly: 202, fill: "#3b4a52", label: "Plateformede ganger", note: "1–2 km loddrette basaltganger", color: C.cold },
    { y0: 172, y1: 282, ly: 274, fill: "#4a4f3c", label: "Gabbro", note: "2–4 km, lagdelt nederst", color: C.sand },
    { y0: 282, y1: 372, ly: 382, fill: "#7a6a3a", label: "Mantelperidotitt", note: "dunitt og harzburgitt", color: C.warm },
  ];
  const boundaries = [62, 112, 172, 282];
  const title =
    "Snitt gjennom en ofiolitt: pelagiske sedimenter, putelava, plateformede ganger, gabbro, Moho og mantelperidotitt";
  const description =
    "Havbunnen. Pelagiske sedimenter: tynne lag av dyphavsslam. Putelava (basalt): 0,5–1,5 km. Plateformede ganger: 1–2 km loddrette basaltganger. Gabbro: 2–4 km, lagdelt nederst. Moho: grensen skorpe–mantel. Mantelperidotitt: dunitt og harzburgitt. På Leka ligger lagene på siden, så du går bortover fra mantelperidotitt til putelava.";
  return (
    <FigureFrame
      heading={heading}
      caption="Leka-ofiolitten er en bit av havbunnsskorpe og øvre mantel fra Iapetushavet, dannet for ca. 497 millioner år siden (Dunning & Pedersen, 1988). Den ble trolig skjøvet opp på kanten av et kontinent for ca. 470 millioner år siden og senere ført inn over Baltika under den kaledonske fjellkjededannelsen. Lagpakken ble veltet over på siden, så i dag kan man gå bortover på øya fra mantelbergarter til putelava (Titus mfl., 2002; Leka steinsenter, u.å.; Trollfjell Geopark, u.å.). Figuren viser lagene slik de lå i havbunnen, før de ble veltet. Tykkelsene er omtrentlige."
    >
      <svg
        viewBox="0 0 460 528"
        className="mx-auto h-auto w-full max-w-xl"
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <title id={titleId}>{title}</title>
        <desc id={descId}>{description}</desc>
        <rect width="100%" height="100%" fill={C.bg} rx="10" />
        <g data-figur="ofiolitt-snitt">
          <L x="20" y="34" fill={C.cold} size={20} weight={700}>
            Havbunnen
          </L>
          {layers.map((l) => {
            const mid = (l.y0 + l.y1) / 2;
            return (
              <g key={l.label}>
                <rect x="20" y={l.y0} width="130" height={l.y1 - l.y0} fill={l.fill} />
                <polyline
                  points={`150,${mid} 164,${mid} 172,${l.ly - 24}`}
                  fill="none"
                  stroke={l.color}
                  strokeWidth="1.5"
                />
                <L x="172" y={l.ly} fill={l.color} size={20} weight={700}>
                  {l.label}
                </L>
                <L x="172" y={l.ly + 36} fill={C.muted} size={20}>
                  {l.note}
                </L>
              </g>
            );
          })}
          {boundaries.map((y) => (
            <line key={y} x1="20" y1={y} x2="150" y2={y} stroke="#f4f7f8" strokeWidth="3" />
          ))}
          {/* Puter i putelavaen. Åttende ellipse holdes innenfor søylen, klar av ledestrøken ved x=150. */}
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse
              key={i}
              cx={34 + (i % 4) * 30 + (i > 3 ? 8 : 0)}
              cy={i > 3 ? 96 : 76}
              rx="11"
              ry="8"
              fill="none"
              stroke="#7fb59a"
              strokeWidth="1.3"
            />
          ))}
          {/* Loddrette ganger */}
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={27 + i * 10.5} y1="114" x2={27 + i * 10.5} y2="170" stroke="#8eb4d4" strokeWidth="1.2" opacity="0.7" />
          ))}
          {/* Lagdelt gabbro nederst */}
          {Array.from({ length: 5 }, (_, i) => (
            <line key={i} x1="24" y1={242 + i * 8} x2="146" y2={242 + i * 8} stroke="#c9b896" strokeWidth="1.2" opacity="0.6" />
          ))}
          {/* Moho */}
          <line x1="12" y1="282" x2="160" y2="282" stroke={C.white} strokeWidth="2.2" strokeDasharray="8 5" />
          <polyline points="150,282 164,282 172,322" fill="none" stroke={C.white} strokeWidth="1.5" />
          <L x="172" y="346" fill={C.white} size={20} weight={700}>
            Moho: grensen skorpe–mantel
          </L>
          <L x="20" y="460" fill={C.muted} size={20}>
            På Leka ligger lagene på siden, så du går bortover
          </L>
          <L x="20" y="496" fill={C.muted} size={20}>
            fra mantelperidotitt til putelava.
          </L>
        </g>
      </svg>
    </FigureFrame>
  );
}
