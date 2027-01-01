import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

type Fane = "bakke" | "celler";
type Halvkule = "nord" | "sor";
type Rute = "passat" | "vest" | "polar";
type Punkt = [number, number];

const RUTER: Rute[] = ["passat", "vest", "polar"];

const BANER: Record<Rute, { lat0: number; lat1: number; lon0: number; dlon: number }> = {
  passat: { lat0: 26, lat1: 4, lon0: 20, dlon: -45 },
  vest: { lat0: 34, lat1: 55, lon0: -40, dlon: 50 },
  polar: { lat0: 84, lat1: 65, lon0: 30, dlon: -70 },
};

const VINDETIKETT: Record<Rute, { y: number; anker: Punkt }> = {
  passat: { y: 420, anker: [722, 420] },
  vest: { y: 285, anker: [660, 250] },
  polar: { y: 175, anker: [690, 135] },
};

const VINDER: Record<
  Halvkule,
  Record<Rute, { navn: string; fra: string; utenFra: string; retning: string; side: string }>
> = {
  nord: {
    passat: { navn: "Nordøstpassat", fra: "nordøst", utenFra: "nord", retning: "sørover", side: "vest" },
    vest: { navn: "Vestavind", fra: "sørvest", utenFra: "sør", retning: "nordover", side: "øst" },
    polar: { navn: "Polar østavind", fra: "nordøst", utenFra: "nord", retning: "sørover", side: "vest" },
  },
  sor: {
    passat: { navn: "Sørøstpassat", fra: "sørøst", utenFra: "sør", retning: "nordover", side: "vest" },
    vest: { navn: "Vestavind", fra: "nordvest", utenFra: "nord", retning: "sørover", side: "øst" },
    polar: { navn: "Polar østavind", fra: "sørøst", utenFra: "sør", retning: "nordover", side: "vest" },
  },
};

const CSS = `
.gwm-rot .gwm-start { cursor: pointer; outline: none; }
.gwm-rot .gwm-ring { opacity: 0; }
.gwm-rot .gwm-start:hover .gwm-ring { opacity: 0.6; }
.gwm-rot .gwm-start:focus-visible .gwm-ring { opacity: 1; }
`;

const FOKUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-400";

const STIGER = "#fb923c";
const SYNKER = "#38bdf8";
const VANNRETT = "#e2e8f0";

const RAD = Math.PI / 180;
const GLOBUS = { cx: 580, cy: 340, r: 310, speil: 525, syn: 30 };

function knapp(valgt: boolean): string {
  const farger = valgt
    ? "bg-sky-400 text-slate-950 border-sky-400"
    : "bg-slate-800 text-slate-100 border-slate-600 hover:bg-slate-700";
  return `rounded-lg border px-3 py-2 text-sm font-medium ${FOKUS} ${farger}`;
}

function formater(verdi: number, desimaler = 0): string {
  const tall = Math.abs(verdi).toFixed(desimaler);
  const minus = verdi < 0 && Number(tall) !== 0 ? "−" : "";
  return minus + tall.replace(".", ",");
}

function spiss(x: number, y: number, vx: number, vy: number, lengde = 14, bredde = 8): string {
  const n = Math.hypot(vx, vy) || 1;
  const ux = vx / n;
  const uy = vy / n;
  return `${x + ux * lengde},${y + uy * lengde} ${x - uy * bredde},${y + ux * bredde} ${x + uy * bredde},${y - ux * bredde}`;
}

function strek(punkter: Punkt[]): string {
  return punkter.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
}

function Pil({ x1, y1, x2, y2, farge }: { x1: number; y1: number; x2: number; y2: number; farge: string }) {
  const n = Math.hypot(x2 - x1, y2 - y1) || 1;
  const bx = x2 - ((x2 - x1) / n) * 12;
  const by = y2 - ((y2 - y1) / n) * 12;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={farge} strokeWidth={4} />
      <polygon points={spiss(bx, by, x2 - x1, y2 - y1, 12, 8)} fill={farge} />
    </g>
  );
}

function BuetPil({ punkter, farge, bredde, stiplet }: { punkter: Punkt[]; farge: string; bredde: number; stiplet?: boolean }) {
  const slutt = punkter[punkter.length - 1];
  const for_ = punkter[punkter.length - 2];
  return (
    <g>
      <path
        d={strek(punkter)}
        fill="none"
        stroke={farge}
        strokeWidth={bredde}
        strokeLinejoin="round"
        strokeDasharray={stiplet ? "10 7" : undefined}
      />
      <polygon points={spiss(slutt[0], slutt[1], slutt[0] - for_[0], slutt[1] - for_[1], 16, 10)} fill={farge} />
    </g>
  );
}

function punktPaSloyfe(punkter: Punkt[], t: number): Punkt {
  const lengder = punkter.map((p, i) => {
    const q = punkter[(i + 1) % punkter.length];
    return Math.hypot(q[0] - p[0], q[1] - p[1]);
  });
  let rest = (t % 1) * lengder.reduce((a, b) => a + b, 0);
  for (let i = 0; i < punkter.length; i++) {
    if (rest <= lengder[i]) {
      const p = punkter[i];
      const q = punkter[(i + 1) % punkter.length];
      const andel = lengder[i] > 0 ? rest / lengder[i] : 0;
      return [p[0] + (q[0] - p[0]) * andel, p[1] + (q[1] - p[1]) * andel];
    }
    rest -= lengder[i];
  }
  return punkter[0];
}

/* Kloden sett fra 30° bredde. Sørlig halvkule er speilet loddrett, så øst er fortsatt til høyre. */
function globus(lat: number, lon: number, sor: boolean): Punkt {
  const f = lat * RAD;
  const l = lon * RAD;
  const v = GLOBUS.syn * RAD;
  const x = GLOBUS.cx + GLOBUS.r * Math.cos(f) * Math.sin(l);
  const y = GLOBUS.cy - GLOBUS.r * (Math.cos(v) * Math.sin(f) - Math.sin(v) * Math.cos(f) * Math.cos(l));
  return [x, sor ? GLOBUS.speil - y : y];
}

function synlig(lat: number, lon: number): boolean {
  const v = GLOBUS.syn * RAD;
  return Math.sin(v) * Math.sin(lat * RAD) + Math.cos(v) * Math.cos(lat * RAD) * Math.cos(lon * RAD) >= -1e-9;
}

function breddesirkel(lat: number, sor: boolean): Punkt[] {
  const grense = Math.acos(Math.max(-1, -Math.tan(GLOBUS.syn * RAD) * Math.tan(lat * RAD))) / RAD;
  return Array.from({ length: 73 }, (_, i) => globus(lat, -grense + (2 * grense * i) / 72, sor));
}

function lengdegrad(lon: number, sor: boolean): Punkt[] {
  return Array.from({ length: 31 }, (_, i) => i * 3)
    .filter((lat) => synlig(lat, lon))
    .map((lat) => globus(lat, lon, sor));
}

function banepunkt(rute: Rute, t: number, boyd: boolean, sor: boolean): Punkt {
  const b = BANER[rute];
  return globus(b.lat0 + (b.lat1 - b.lat0) * t, b.lon0 + (boyd ? b.dlon * t * t : 0), sor);
}

function banepunkter(rute: Rute, boyd: boolean, sor: boolean): Punkt[] {
  return Array.from({ length: 41 }, (_, i) => banepunkt(rute, i / 40, boyd, sor));
}

/* Tverrsnittet. Vinkelen følger breddegraden langs den krumme jordoverflaten. */
const BUE = { cx: 580, cy: 1050, halv: 34, bakke: 680, topp: 960 };

function vinkel(lat: number): number {
  return (-BUE.halv + (lat / 90) * 2 * BUE.halv) * RAD;
}

function buepunkt(v: number, r: number, sor: boolean): Punkt {
  const x = BUE.cx + r * Math.sin(v);
  return [sor ? 1160 - x : x, BUE.cy - r * Math.cos(v)];
}

function bue(r: number, lat0: number, lat1: number, sor: boolean): Punkt[] {
  return Array.from({ length: 61 }, (_, i) => buepunkt(vinkel(lat0 + ((lat1 - lat0) * i) / 60), r, sor));
}

function celleform(indeks: number, sor: boolean): { sider: Punkt[][]; sloyfe: Punkt[] } {
  const va = vinkel(indeks * 30 + 2.5);
  const vb = vinkel(indeks * 30 + 27.5);
  const lav = 750;
  const hoy = 925;
  const radius = 36;
  const dv = radius / 837;
  const hjorner = [
    { v: va + dv, r: hoy - radius, start: 180 },
    { v: vb - dv, r: hoy - radius, start: 90 },
    { v: vb - dv, r: lav + radius, start: 0 },
    { v: va + dv, r: lav + radius, start: 270 },
  ];
  const hjorne = (k: number, f0: number, f1: number): Punkt[] =>
    Array.from({ length: 7 }, (_, i) => {
      const h = hjorner[k];
      const a = (h.start - 90 * (f0 + ((f1 - f0) * i) / 6)) * RAD;
      return [h.v + dv * Math.cos(a), h.r + radius * Math.sin(a)];
    });
  const rett = (k: number): Punkt[] => {
    const fra = hjorne((k + 3) % 4, 0, 1)[6];
    const til = hjorne(k, 0, 1)[0];
    return Array.from({ length: 17 }, (_, i) => [
      fra[0] + ((til[0] - fra[0]) * i) / 16,
      fra[1] + ((til[1] - fra[1]) * i) / 16,
    ]);
  };
  const tegn = ([v, r]: Punkt) => buepunkt(v, r, sor);
  return {
    sider: [0, 1, 2, 3].map((k) => [...hjorne((k + 3) % 4, 0.72, 1), ...rett(k), ...hjorne(k, 0, 0.33)].map(tegn)),
    sloyfe: [0, 1, 2, 3].flatMap((k) => [...rett(k).slice(1, -1), ...hjorne(k, 0, 1)]).map(tegn),
  };
}

function SkyMedRegn({ className }: { className?: string }) {
  return (
    <svg viewBox="-28 -24 56 54" className={className} aria-hidden="true">
      <g fill="#e2e8f0">
        <circle cx={-16} cy={0} r={11} />
        <circle cx={0} cy={-6} r={15} />
        <circle cx={17} cy={0} r={11} />
        <rect x={-16} y={-1} width={33} height={12} />
      </g>
      {[-14, 0, 14].map((x) => (
        <line key={x} x1={x} y1={16} x2={x - 4} y2={27} stroke="#60a5fa" strokeWidth={3} strokeLinecap="round" />
      ))}
    </svg>
  );
}

export function GlobalWindInteractiveModel() {
  const id = useId().replace(/:/g, "");
  const [fane, setFane] = useState<Fane>("bakke");
  const [halvkule, setHalvkule] = useState<Halvkule>("nord");
  const [rute, setRute] = useState<Rute>("passat");
  const [coriolis, setCoriolis] = useState(true);
  const [spiller, setSpiller] = useState(false);
  const [posisjon, setPosisjon] = useState(0);
  const [fase, setFase] = useState(0);
  const posisjonRef = useRef(0);

  useEffect(() => {
    if (!spiller) return;
    let ramme = 0;
    let forrige: number | null = null;
    const steg = (tid: number) => {
      const delta = forrige === null ? 0 : Math.min(tid - forrige, 100);
      forrige = tid;
      if (fane === "celler") {
        setFase((f) => (f + delta / 9000) % 1);
      } else {
        const neste = Math.min(1, posisjonRef.current + delta / 4000);
        posisjonRef.current = neste;
        setPosisjon(neste);
        if (neste >= 1) {
          setSpiller(false);
          return;
        }
      }
      ramme = requestAnimationFrame(steg);
    };
    ramme = requestAnimationFrame(steg);
    return () => cancelAnimationFrame(ramme);
  }, [spiller, fane]);

  const settPosisjon = (verdi: number) => {
    setSpiller(false);
    posisjonRef.current = verdi;
    setPosisjon(verdi);
  };

  const velgRute = (ny: Rute) => {
    settPosisjon(0);
    setRute(ny);
  };

  const velgBelte = (grad: number) => {
    if (grad === 90) velgRute("polar");
    else if (grad === 30) velgRute(rute === "passat" ? "vest" : "passat");
    else if (grad === 0) velgRute("passat");
    else velgRute(rute === "vest" ? "polar" : "vest");
  };

  const spillAv = () => {
    if (!spiller && fane === "bakke" && posisjonRef.current >= 1) {
      posisjonRef.current = 0;
      setPosisjon(0);
    }
    setSpiller(!spiller);
  };

  const startPaNytt = () => {
    settPosisjon(0);
    setFase(0);
  };

  const sor = halvkule === "sor";
  const H = sor ? "S" : "N";
  const polnavn = sor ? "Sørpolen" : "Nordpolen";
  const vind = VINDER[halvkule][rute];
  const speil = (y: number) => (sor ? GLOBUS.speil - y : y);
  const [partikkelX, partikkelY] = banepunkt(rute, posisjon, coriolis, sor);
  const kompassY = sor ? 470 : 75;

  const ruteTekst: Record<Rute, string> = {
    passat: `30° ${H} → ekvator (passat)`,
    vest: `30° ${H} → 60° ${H} (vestavind)`,
    polar: `90° ${H} → 60° ${H} (polar østavind)`,
  };

  const velgMedTast = (e: KeyboardEvent<SVGGElement>, handling: () => void) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handling();
    }
  };

  const belter = [
    { grad: 0, tittel: "Ekvator · lavtrykk", linjer: ["varm luft stiger"], farge: STIGER, y: 418, lon: -60 },
    { grad: 30, tittel: `30° ${H} · høytrykk`, linjer: ["luft synker"], farge: SYNKER, y: 215, lon: -90 },
    { grad: 60, tittel: `60° ${H} · lavtrykk`, linjer: ["varmere og kaldere luft", "møtes og stiger"], farge: STIGER, y: 135, lon: -90 },
    { grad: 90, tittel: `90° ${H} · høytrykk`, linjer: ["kald luft synker"], farge: SYNKER, y: 62, lon: 0 },
  ];

  const ekvator = breddesirkel(0, sor);
  const klode = `${strek(ekvator)} A ${GLOBUS.r} ${GLOBUS.r} 0 0 ${sor ? 1 : 0} ${ekvator[0][0]} ${ekvator[0][1]} Z`;
  const pol = globus(90, 0, sor);

  const celler = [
    { navn: "Hadley-cellen", omrade: `0–30° ${H}`, medUrviseren: true, linjer: ["Varm luft stiger ved ekvator", "og synker ved 30°."] },
    { navn: "Ferrel-cellen", omrade: `30–60° ${H}`, medUrviseren: false, linjer: ["Drives indirekte", "av nabocellene."] },
    { navn: "Polarcellen", omrade: `60–90° ${H}`, medUrviseren: true, linjer: ["Kald luft synker", "ved polen."] },
  ];

  const grenser = [
    { lat: 0, navn: "Ekvator", trykk: "Lavtrykk", klima: "Tropisk regnklima", farge: STIGER },
    { lat: 30, navn: `30° ${H}`, trykk: "Høytrykk", klima: "Tørt subtropisk klima", farge: SYNKER },
    { lat: 60, navn: `60° ${H}`, trykk: "Lavtrykk", klima: "Skiftende og ofte fuktig vær", farge: STIGER },
    { lat: 90, navn: polnavn, trykk: "Høytrykk", klima: "Kaldt og tørt polarklima", farge: SYNKER },
  ];

  const vaer = (lat: number, r: number) => {
    const v = vinkel(lat);
    const [x, y] = buepunkt(v, r, sor);
    return `translate(${x} ${y}) rotate(${(sor ? -v : v) / RAD})`;
  };

  const KartFigur = ({ viewBox, suffix }: { viewBox: string; suffix: string }) => (
            <svg viewBox={viewBox} className="block h-auto w-full max-w-full" preserveAspectRatio="xMidYMid meet" role="group" aria-labelledby={`${id}-kart${suffix}`}>
              <title id={`${id}-kart${suffix}`}>
                {`Klode med vinder ved bakken på ${sor ? "den sørlige" : "den nordlige"} halvkulen`}
              </title>
              <defs>
                <radialGradient id={`${id}-hav${suffix}`} cx="0.42" cy={sor ? "0.62" : "0.38"} r="0.7">
                  <stop offset="0" stopColor="#1d4f7c" />
                  <stop offset="1" stopColor="#102a4a" />
                </radialGradient>
              </defs>
              <rect width={1160} height={545} fill="#0f172a" />

              <path d={klode} fill={`url(#${id}-hav${suffix})`} stroke="#7dd3fc" strokeWidth={2} />

              <g fill="none" stroke="#64748b" strokeWidth={1.2} opacity={0.6}>
                {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180].map((lon) => (
                  <path key={lon} d={strek(lengdegrad(lon, sor))} />
                ))}
              </g>

              {belter.map((b) => {
                const anker = globus(b.grad, b.lon, sor);
                const y = speil(b.y);
                const tittelY = y - 4 - (b.linjer.length - 1) * 10;
                const d = b.grad === 90 ? "" : strek(breddesirkel(b.grad, sor));
                return (
                  <g key={b.grad}>
                    <g onClick={() => velgBelte(b.grad)} style={{ cursor: "pointer" }}>
                      {b.grad === 90 ? (
                        <circle cx={pol[0]} cy={pol[1]} r={15} fill={b.farge} fillOpacity={0.3} stroke={b.farge} strokeWidth={2} />
                      ) : (
                        <>
                          <path d={d} fill="none" stroke={b.farge} strokeWidth={18} opacity={0.22} pointerEvents="stroke" />
                          <path d={d} fill="none" stroke={b.farge} strokeWidth={2.5} />
                        </>
                      )}
                    </g>
                    {b.grad === 90 ? (
                      <>
                        <line x1={215} y1={y} x2={pol[0] - 16} y2={pol[1]} stroke={b.farge} strokeWidth={1.5} opacity={0.8} />
                        <text x={pol[0] + 22} y={pol[1] - 16} textAnchor="start" fill="#e0f2fe" stroke="#102a4a" strokeWidth={5} paintOrder="stroke" strokeLinejoin="round" fontSize={16} fontWeight={600} pointerEvents="none">
                          {sor ? "Sørpolen" : "Nordpolen"}
                        </text>
                      </>
                    ) : (
                      <line x1={215} y1={y} x2={anker[0]} y2={anker[1]} stroke={b.farge} strokeWidth={1.5} opacity={0.8} />
                    )}
                    <circle cx={anker[0]} cy={anker[1]} r={4} fill={b.farge} />
                    <g
                      className="gwm-start"
                      role="button"
                      tabIndex={0}
                      aria-label={`${b.tittel}. Velg vindbelte ved dette trykkbeltet`}
                      onClick={() => velgBelte(b.grad)}
                      onKeyDown={(e) => velgMedTast(e, () => velgBelte(b.grad))}
                    >
                      <rect x={6} y={y - 34} width={204} height={68} rx={8} fill="transparent" />
                      <rect className="gwm-ring" x={6} y={y - 34} width={204} height={68} rx={8} fill="none" stroke="#facc15" strokeWidth={2} />
                      <text x={16} y={tittelY} fill="#f8fafc" fontSize={18} fontWeight={700}>
                        {b.tittel}
                      </text>
                      {b.linjer.map((linje, i) => (
                        <text key={linje} x={16} y={tittelY + 22 + i * 19} fill="#cbd5e1" fontSize={16}>
                          {linje}
                        </text>
                      ))}
                    </g>
                  </g>
                );
              })}

              <g>
                <Pil x1={1085} y1={kompassY} x2={1085} y2={kompassY - 30} farge="#cbd5e1" />
                <line x1={1085} y1={kompassY} x2={1085} y2={kompassY + 30} stroke="#cbd5e1" strokeWidth={3} />
                <line x1={1055} y1={kompassY} x2={1115} y2={kompassY} stroke="#cbd5e1" strokeWidth={3} />
                <g fill="#f8fafc" fontSize={17} fontWeight={700} textAnchor="middle">
                  <text x={1085} y={kompassY - 37}>N</text>
                  <text x={1085} y={kompassY + 49}>S</text>
                  <text x={1042} y={kompassY + 6}>V</text>
                  <text x={1128} y={kompassY + 6}>Ø</text>
                </g>
              </g>

              {RUTER.map((r) => {
                const aktiv = r === rute;
                return (
                  <g key={r} pointerEvents="none">
                    {(aktiv || !coriolis) && (
                      <g opacity={aktiv ? (coriolis ? 0.85 : 1) : 0.72}>
                        <BuetPil punkter={banepunkter(r, false, sor)} farge="#f8fafc" bredde={aktiv && !coriolis ? 6 : 3} stiplet />
                      </g>
                    )}
                    {(aktiv || coriolis) && (
                      <g opacity={aktiv ? (coriolis ? 1 : 0.7) : 0.72}>
                        <BuetPil punkter={banepunkter(r, true, sor)} farge="#34d399" bredde={aktiv && coriolis ? 6 : 3} />
                      </g>
                    )}
                  </g>
                );
              })}

              {RUTER.map((r) => {
                const [x, y] = banepunkt(r, 0, coriolis, sor);
                return (
                  <g
                    key={r}
                    className="gwm-start"
                    role="button"
                    tabIndex={0}
                    aria-pressed={r === rute}
                    aria-label={`Startpunkt for ${ruteTekst[r]}`}
                    onClick={() => velgRute(r)}
                    onKeyDown={(e) => velgMedTast(e, () => velgRute(r))}
                  >
                    <circle cx={x} cy={y} r={18} fill="transparent" />
                    <circle className="gwm-ring" cx={x} cy={y} r={17} fill="none" stroke="#facc15" strokeWidth={3} />
                    <circle cx={x} cy={y} r={11} fill={r === rute ? "#38bdf8" : "#1e293b"} stroke="#f8fafc" strokeWidth={3} />
                  </g>
                );
              })}

              <circle cx={partikkelX} cy={partikkelY} r={9} fill="#facc15" stroke="#0f172a" strokeWidth={3} pointerEvents="none" />

              {RUTER.map((r) => {
                const e = VINDETIKETT[r];
                const y = speil(e.y);
                const v = VINDER[halvkule][r];
                const aktiv = r === rute;
                return (
                  <g key={r} onClick={() => velgRute(r)} style={{ cursor: "pointer" }}>
                    <line x1={912} y1={y} x2={e.anker[0]} y2={speil(e.anker[1])} stroke={aktiv ? "#38bdf8" : "#94a3b8"} strokeWidth={1.5} />
                    <circle cx={e.anker[0]} cy={speil(e.anker[1])} r={4} fill={aktiv ? "#38bdf8" : "#94a3b8"} />
                    <rect
                      x={912}
                      y={y - 31}
                      width={236}
                      height={62}
                      rx={10}
                      fill="#020617"
                      stroke={aktiv ? "#38bdf8" : "#334155"}
                      strokeWidth={2}
                    />
                    <text x={926} y={y - 6} fill={aktiv ? "#f8fafc" : "#cbd5e1"} fontSize={19} fontWeight={700}>
                      {coriolis ? v.navn : "Uten avbøyning"}
                    </text>
                    <text x={926} y={y + 19} fill="#cbd5e1" fontSize={16}>
                      {`kommer fra ${coriolis ? v.fra : v.utenFra}`}
                    </text>
                  </g>
                );
              })}

              <text x={580} y={532} fill="#cbd5e1" fontSize={17} textAnchor="middle">
                {sor ? "Sørlig halvkule sett på skrå" : "Nordlig halvkule sett på skrå"}
              </text>
            </svg>
  );

  const CelleFigur = ({ suffix }: { suffix: string }) => (
            <svg viewBox="0 0 1160 590" className="block h-auto w-full max-w-full" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby={`${id}-celler${suffix}`}>
              <title id={`${id}-celler${suffix}`}>
                {`Tverrsnitt av Hadley-cellen, Ferrel-cellen og polarcellen mellom ekvator og ${polnavn.toLowerCase()}`}
              </title>
              <rect width={1160} height={590} fill="#0f172a" />

              <path
                d={`${strek([...bue(BUE.topp, -1.5, 91.5, sor), ...bue(BUE.bakke, 91.5, -1.5, sor)])} Z`}
                fill="#13233d"
              />
              <text x={580} y={48} fill="#f8fafc" fontSize={18} textAnchor="middle">
                Tropopausen er grensen mellom troposfæren og stratosfæren
              </text>
              <path d={strek(bue(BUE.topp, -1.5, 91.5, sor))} fill="none" stroke="#cbd5e1" strokeWidth={3} strokeDasharray="12 8" />

              {celler.map((c, indeks) => {
                const form = celleform(indeks, sor);
                const lop = c.medUrviseren ? form.sloyfe : [...form.sloyfe].reverse();
                const farger = [
                  c.medUrviseren ? STIGER : SYNKER,
                  VANNRETT,
                  c.medUrviseren ? SYNKER : STIGER,
                  VANNRETT,
                ];
                return (
                  <g key={c.navn}>
                    {form.sider.map((side, i) => (
                      <BuetPil key={i} punkter={c.medUrviseren ? side : [...side].reverse()} farge={farger[i]} bredde={7} />
                    ))}
                    <g transform={`translate(${buepunkt(vinkel(indeks * 30 + 15), 840, sor).join(" ")})`} textAnchor="middle">
                      <text y={-42} fill="#f8fafc" fontSize={22} fontWeight={700}>{c.navn}</text>
                      <text y={-16} fill="#cbd5e1" fontSize={17}>{c.omrade}</text>
                      {c.linjer.map((linje, i) => (
                        <text key={linje} y={20 + i * 23} fill="#f8fafc" fontSize={16}>{linje}</text>
                      ))}
                    </g>
                    {[0, 1, 2].map((i) => {
                      const [px, py] = punktPaSloyfe(lop, fase + i / 3 + 0.05);
                      return <circle key={i} cx={px} cy={py} r={7} fill="#facc15" stroke="#0f172a" strokeWidth={2} />;
                    })}
                  </g>
                );
              })}

              {[1.5, 60].map((lat) => (
                <g key={lat} transform={vaer(lat, 720)}>
                  <g fill="#e2e8f0">
                    <circle cx={-16} cy={0} r={11} />
                    <circle cx={0} cy={-6} r={15} />
                    <circle cx={17} cy={0} r={11} />
                    <rect x={-16} y={-1} width={33} height={12} />
                  </g>
                  {[-14, 0, 14].map((x) => (
                    <line key={x} x1={x} y1={16} x2={x - 4} y2={27} stroke="#60a5fa" strokeWidth={3} strokeLinecap="round" />
                  ))}
                </g>
              ))}

              {[30, 88.5].map((lat) => (
                <g key={lat} transform={vaer(lat, 718)}>
                  <circle r={10} fill="#facc15" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                    <line key={a} x1={0} y1={-14} x2={0} y2={-21} transform={`rotate(${a})`} stroke="#facc15" strokeWidth={3} strokeLinecap="round" />
                  ))}
                </g>
              ))}

              <path d={strek(bue(BUE.bakke, -1.5, 91.5, sor))} fill="none" stroke="#64748b" strokeWidth={14} />
              <text x={580} y={405} fill="#cbd5e1" fontSize={17} textAnchor="middle">Bakken</text>
              {grenser.map((g) => {
                const [x, y] = buepunkt(vinkel(g.lat), BUE.bakke, sor);
                return (
                  <g key={g.lat} textAnchor="middle">
                    <circle cx={x} cy={y} r={4} fill="#f8fafc" />
                    <text x={x} y={y + 34} fill="#f8fafc" fontSize={18} fontWeight={700}>{g.navn}</text>
                    <text x={x} y={y + 57} fill={g.farge} fontSize={17}>{g.trykk}</text>
                    <text x={x} y={y + 80} fill="#cbd5e1" fontSize={16}>{g.klima}</text>
                  </g>
                );
              })}
            </svg>
  );

  return (
    <div
      id="modell-c"
      className="gwm-rot modell-mork-lerret my-8 w-full min-w-0 max-w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-slate-100 sm:p-6"
      style={{ fontFamily: '"Source Sans 3", "Source Sans Fallback", ui-sans-serif, system-ui, sans-serif' }}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-medium" style={{ fontFamily: "Fraunces, ui-serif, Georgia, serif" }}>
          Figur 3.8 – Jordas globale vinder
        </h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Velg visning">
          {([["bakke", "Vinder ved bakken"], ["celler", "Trecellemodellen"]] as const).map(([verdi, tekst]) => (
            <button
              key={verdi}
              type="button"
              aria-pressed={fane === verdi}
              className={knapp(fane === verdi)}
              onClick={() => {
                setSpiller(false);
                setFane(verdi);
              }}
            >
              {tekst}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Velg halvkule">
          {([["nord", "Nordlig halvkule"], ["sor", "Sørlig halvkule"]] as const).map(([verdi, tekst]) => (
            <button
              key={verdi}
              type="button"
              aria-pressed={halvkule === verdi}
              className={knapp(halvkule === verdi)}
              onClick={() => {
                settPosisjon(0);
                setHalvkule(verdi);
              }}
            >
              {tekst}
            </button>
          ))}
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button type="button" className={knapp(false)} onClick={spillAv}>
            {spiller ? "Pause" : "Spill av"}
          </button>
          <button type="button" className={knapp(false)} onClick={startPaNytt}>
            Start på nytt
          </button>
        </div>
      </div>

      {fane === "bakke" ? (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Velg vindbelte">
              {RUTER.map((r) => (
                <button key={r} type="button" aria-pressed={rute === r} className={knapp(rute === r)} onClick={() => velgRute(r)}>
                  {ruteTekst[r]}
                </button>
              ))}
            </div>
            <div className="ml-auto flex flex-wrap gap-2" role="group" aria-label="Corioliseffekt">
              {[true, false].map((pa) => (
                <button
                  key={String(pa)}
                  type="button"
                  aria-pressed={coriolis === pa}
                  className={knapp(coriolis === pa)}
                  onClick={() => {
                    settPosisjon(0);
                    setCoriolis(pa);
                  }}
                >
                  {pa ? "Corioliseffekt på" : "Corioliseffekt av"}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 hidden min-w-0 overflow-hidden rounded-xl border border-slate-700 md:block">
            <KartFigur viewBox="0 0 1160 545" suffix="" />
          </div>
          <div className="mt-3 grid min-w-0 gap-3 md:hidden">
            <div className="overflow-hidden rounded-xl border border-slate-700">
              <KartFigur viewBox="248 18 664 520" suffix="-m" />
            </div>
            <div className="grid gap-2">
              {belter.map((b) => (
                <button
                  key={b.grad}
                  type="button"
                  className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-left"
                  onClick={() => velgBelte(b.grad)}
                >
                  <p className="font-semibold text-slate-50">{b.tittel}</p>
                  {b.linjer.map((linje) => (
                    <p key={linje} className="text-sm text-slate-300">{linje}</p>
                  ))}
                </button>
              ))}
            </div>
            <div className="grid gap-2">
              {RUTER.map((r) => {
                const v = VINDER[halvkule][r];
                const aktiv = r === rute;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={aktiv}
                    className={`rounded-xl border px-3 py-2 text-left ${aktiv ? "border-sky-400 bg-slate-950" : "border-slate-700 bg-slate-950"}`}
                    onClick={() => velgRute(r)}
                  >
                    <p className="font-semibold text-slate-50">{coriolis ? v.navn : "Uten avbøyning"}</p>
                    <p className="text-sm text-slate-300">{`kommer fra ${coriolis ? v.fra : v.utenFra}`}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex min-w-0 flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block w-8 border-t-4 border-emerald-400" />
              Bane med Corioliseffekt
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-block w-8 border-t-4 border-dashed border-slate-400" />
              Bane uten Corioliseffekt
            </span>
            <label className="flex w-full min-w-0 flex-col gap-2 md:ml-auto md:w-auto md:min-w-64 md:flex-1 md:flex-row md:items-center md:gap-3 md:max-w-md">
              <span className="md:whitespace-nowrap">Posisjon langs banen</span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(posisjon * 100)}
                aria-valuetext={`${formater(posisjon * 100)} prosent`}
                className={`w-full min-w-0 accent-sky-400 ${FOKUS}`}
                onChange={(e) => settPosisjon(Number(e.target.value) / 100)}
              />
            </label>
          </div>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
              <p className="font-semibold">{coriolis ? vind.navn : "Bane uten avbøyning"}</p>
              <p>
                {coriolis
                  ? `Lufta går ${vind.retning} og avbøyes mot ${vind.side}. Vinden kommer fra ${vind.fra}.`
                  : `Uten Corioliseffekten ville lufta gått rett ${vind.retning} og kommet fra ${vind.utenFra}.`}{" "}
                En vind får navn etter retningen den kommer fra.
                {rute === "passat" && " Passat er en stabil vind som blåser mot ekvator."}
              </p>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-950 p-3">
              <p className="font-semibold">Corioliseffekten</p>
              <p>
                Fordi jorda roterer, avbøyes luft som beveger seg. På den {sor ? "sørlige" : "nordlige"} halvkulen skjer det mot{" "}
                {sor ? "venstre" : "høyre"} i fartsretningen. Et trykkbelte er en sone rundt jorda med høyt eller lavt
                lufttrykk. Ved bakken går lufta fra høytrykk mot lavtrykk.
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="mt-3 min-w-0 overflow-hidden rounded-xl border border-slate-700">
            <CelleFigur suffix="" />
          </div>
          <div className="mt-3 grid gap-2 md:hidden">
            {celler.map((c) => (
              <div key={c.navn} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2">
                <p className="font-semibold text-slate-50">{c.navn}</p>
                <p className="text-sm text-slate-300">{c.omrade}</p>
                {c.linjer.map((linje) => (
                  <p key={linje} className="text-sm text-slate-100">{linje}</p>
                ))}
              </div>
            ))}
            {grenser.map((g) => (
              <div key={g.lat} className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2">
                <p className="font-semibold text-slate-50">{g.navn}</p>
                <p className="text-sm" style={{ color: g.farge }}>{g.trykk}</p>
                <p className="text-sm text-slate-300">{g.klima}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {[
              { farge: "#fb923c", tegn: "↑", tekst: "Stigende, relativt varm luft" },
              { farge: "#38bdf8", tegn: "↓", tekst: "Synkende, relativt kald luft" },
              { farge: "#e2e8f0", tegn: "↔", tekst: "Horisontal luftstrøm" },
              { farge: "#facc15", tegn: "☀", tekst: "Klar himmel der lufta synker" },
            ].map((f) => (
              <span key={f.tekst} className="flex items-center gap-2">
                <span aria-hidden="true" className="rounded bg-slate-950 px-2 text-lg font-bold" style={{ color: f.farge }}>
                  {f.tegn}
                </span>
                {f.tekst}
              </span>
            ))}
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="inline-flex rounded bg-slate-950 px-1 py-0.5">
                <SkyMedRegn className="h-7 w-8" />
              </span>
              Skyer og regn der lufta stiger
            </span>
          </div>

          <p className="mt-3 rounded-xl border border-slate-700 bg-slate-950 p-3">
            En celle er en sluttet sirkulasjon av luft i troposfæren, det nederste laget i atmosfæren. Lufta som stiger ved
            60°, er varmere enn polarlufta den møter, selv om den er kjøligere enn lufta ved ekvator. Ferrel-cellen drives
            av vandrende lavtrykk og høytrykk, og den drives indirekte av nabocellene.
          </p>
        </>
      )}

      <details className="mt-3 rounded-xl border border-slate-700 bg-slate-950 p-3">
        <summary className={`cursor-pointer font-medium ${FOKUS}`}>Dybdeforklaring</summary>
        <p className="mt-2">
          Corioliseffekten er null ved ekvator og øker mot polene. Figurene er forenklet og viser et hovedmønster. I
          virkeligheten flytter trykkbeltene seg med årstidene, og fordelingen av land og hav påvirker vindene. Banene på
          kloden viser retningen på avbøyningen, ikke nøyaktig hvor langt lufta flytter seg.
        </p>
      </details>
    </div>
  );
}

export default GlobalWindInteractiveModel;
