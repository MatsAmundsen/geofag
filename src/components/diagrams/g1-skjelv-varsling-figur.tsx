/**
 * Geofag 1, «Jordskjelv og jordas indre»: tidlig varsling av jordskjelv i fire trinn, og blindsonen.
 *
 * Kart med episenter, seismografer nær skjelvet, et datasenter og en by ca. 100 km unna. P-bølgen (ca. 6 km/s)
 * når stasjonene først. Datamaskiner anslår magnitude og plassering, og varselet går med nettverket, nesten med
 * lysets fart, til mobiltelefoner og tog. S-bølgen (ca. 3,5 km/s) bruker ca. 29 sekunder til byen. Nær
 * episenteret kommer rystelsene før varselet (blindsone). Trinnene følger kapitlet og USGS (u.å.-g, ShakeAlert).
 * Tidslinjen er skjematisk; hvor raskt varselet går ut, varierer fra skjelv til skjelv.
 */
import { type Def, type Lab } from "./steg-figur";
import { lagFigur, r1 } from "./steg-kit";
import { Pil } from "./klima-modell-kit";
import { op, type P } from "./klima-modell-geo";
import { Stjerne } from "./indre-kit";
import { GK, Stasjon } from "./g1-fare-kit";
import { Varsel } from "./naturfare-kit";

const ID = "g1va";
const KM = 7;
const E: P = [110, 190];
const BY: P = [E[0] + 100 * KM, 190];
const ST: P[] = [[160, 140], [180, 240], [70, 250]];
const DATA: P = [300, 74];
const TL = { x0: 70, x1: 900, y: 452, maks: 35 };
const tx = (sek: number) => r1(TL.x0 + (sek / TL.maks) * (TL.x1 - TL.x0));
const S_BY = 100 / 3.5;

/** Nettverket (data og varsel) får en egen farge, så det ikke forveksles med P-bølgen. */
const NETT = "#67e8f9";
type S = { t: number; data: number; varsel: number; blind: number; tid: number };

const L = (text: string, x: number, y: number, extra: Partial<Lab> = {}): Lab => ({ text, x, y, anchor: "middle", color: GK.tekst, weight: 700, size: 14, halo: "#0b1620", ...extra });
const BYL = L("by ca. 100 km unna", BY[0], BY[1] + 64, { color: "#e2e8f0", at: [BY[0], BY[1] + 30], badge: [BY[0] + 40, BY[1] + 60] });
const EPL = L("episenter", E[0], E[1] - 30, { color: GK.skjelv, size: 13, at: E, badge: [E[0] - 40, E[1] - 70] });
const TLL = L("tid etter at bruddet startet (sekunder, skjematisk)", 480, 512, { color: GK.dempet, size: 13, badge: [480, 512] });

const etiketter: Lab[][] = [
  [BYL, EPL, TLL, L("P-bølgen når de nærmeste stasjonene", 360, 300, { color: GK.pbolge, weight: 800, at: ST[0], badge: [360, 300] })],
  [BYL, EPL, TLL, L("datamaskiner anslår magnitude og plassering", 520, 60, { color: NETT, weight: 800, at: [DATA[0] + 22, DATA[1]], badge: [520, 60] })],
  [BYL, EPL, TLL, L("varselet går nesten med lysets fart", 520, 60, { color: NETT, weight: 800, at: [560, 120], badge: [520, 60] }), L("S-bølgen er ennå langt unna byen", 470, 300, { color: GK.sbolge, size: 13, at: [E[0] + 30 * KM, E[1] + 40], badge: [470, 300] })],
  [BYL, EPL, TLL, L("S-bølgen når byen etter ca. 29 s", 560, 300, { color: GK.sbolge, weight: 800, at: [BY[0] - 10, BY[1] + 20], badge: [560, 300] }), L("tid til å bremse tog og søke dekning", tx((10 + S_BY) / 2), 412, { color: NETT, size: 13, at: [tx((10 + S_BY) / 2), TL.y - 8], badge: [tx((10 + S_BY) / 2), 412] })],
  [BYL, EPL, TLL, L("blindsone: rystelsene kommer før varselet", 330, 330, { color: "#fca5a5", weight: 800, at: [E[0] + 40, E[1] + 50], badge: [330, 330] })],
];

const def: Def<S> = {
  id: "g1-skjelv-varsling",
  tekst: {
    heading: "Tidlig varsling: noen sekunder kan redde liv",
    title:
      "Kart med et episenter til venstre, tre seismografer like ved, et datasenter og en by ca. 100 km til høyre. Under kartet er en tidslinje. Først når P-bølgen de nærmeste stasjonene. Så sender stasjonene data til datasenteret, der datamaskiner anslår magnitude og plassering. Deretter går varselet nesten med lysets fart til byen, mens S-bølgen fortsatt er langt unna. S-bølgen når byen etter ca. 29 sekunder, og tidslinjen viser tiden folk har til å handle. Til slutt vises en rød sone rundt episenteret der rystelsene kommer før varselet.",
    caption: "",
  },
  faser: ["P når stasjonene", "Datamaskiner regner", "Varselet går ut", "S når byen", "Blindsonen"],
  status: [
    "1. Seismografene nærmest episenteret registrerer de første P-bølgene. P-bølgen er raskest, men den rister minst.",
    "2. Stasjonene sender data til et datasenter. Datamaskiner anslår raskt magnitude og plassering ut fra de første sekundene med data.",
    "3. Varselet sendes ut til mobiltelefoner, tog og fabrikker. Signalene i nettverket går nesten med lysets fart, mens jordskjelvbølgene går noen kilometer i sekundet.",
    "4. S-bølgene og overflatebølgene, som gir de kraftigste rystelsene, kommer fram etter varselet. Med ca. 3,5 km/s bruker S-bølgen ca. 29 sekunder på 100 km. Folk rekker å bremse tog, stoppe heiser og søke dekning.",
    "5. Nærmest episenteret kommer rystelsene før varselet er klart. Der får folk nesten ingen varsel. Derfor er byggeskikk fortsatt det viktigste vernet.",
  ],
  bilder: [
    { t: 0, data: 0, varsel: 0, blind: 0, tid: 0 },
    { t: 2.6, data: 0, varsel: 0, blind: 0, tid: 0 },
    { t: 6, data: 1, varsel: 0, blind: 0, tid: 0 },
    { t: 9, data: 1, varsel: 1, blind: 0, tid: 0 },
    { t: S_BY, data: 0.3, varsel: 1, blind: 0, tid: 1 },
    { t: 9, data: 0.3, varsel: 1, blind: 1, tid: 1 },
  ],
  etiketter,
  keys: [
    { text: "P-bølgefront (ca. 6 km/s)", color: GK.pbolge, kind: "line" },
    { text: "S-bølgefront (ca. 3,5 km/s)", color: GK.sbolge, kind: "dash" },
    { text: "data og varsel i nettverket", color: NETT, kind: "line" },
    { text: "blindsone", color: "#fca5a5", kind: "fill" },
  ],
  notes: ["Kartet er i målestokk, tidslinjen er skjematisk", "Bølgefartene gjelder jordskorpa"],
  viewBox: "0 0 960 540",
  tegn: (s, { sek }) => {
    const rp = 6 * s.t * KM;
    const rs = 3.5 * s.t * KM;
    const pulse = (sek * 1.2) % 1;
    return (
      <>
        <defs>
          <clipPath id={`${ID}-kart`}>
            <rect x={14} y={14} width={932} height={346} rx={10} />
          </clipPath>
        </defs>
        <rect x={0} y={0} width={960} height={540} fill="#0f1c29" data-nocheck="" />
        <g clipPath={`url(#${ID}-kart)`}>
          <rect x={14} y={14} width={932} height={346} fill="#3e5a3c" data-nocheck="" />
          {/* jernbane til byen */}
          <path d={`M300 ${BY[1] + 70} L${BY[0] + 120} ${BY[1] + 70}`} stroke="#1f2937" strokeWidth={6} />
          <path d={`M300 ${BY[1] + 70} L${BY[0] + 120} ${BY[1] + 70}`} stroke="#9ca3af" strokeWidth={2} strokeDasharray="3 9" />
          {/* blindsone */}
          <circle cx={E[0]} cy={E[1]} r={r1(3.5 * 9 * KM)} fill="#ef4444" fillOpacity={0.28} stroke={GK.sbolge} strokeWidth={3} strokeDasharray="8 5" opacity={op(s.blind)} />
          {/* bølgefronter */}
          {rp > 4 ? <circle cx={E[0]} cy={E[1]} r={r1(rp)} fill="none" stroke={GK.pbolge} strokeWidth={4} opacity={op(1 - s.blind * 0.7)} /> : null}
          {rs > 4 ? <circle cx={E[0]} cy={E[1]} r={r1(rs)} fill={GK.sbolge} fillOpacity={0.1} stroke={GK.sbolge} strokeWidth={4} strokeDasharray="10 6" opacity={op(1 - s.blind * 0.7)} /> : null}
          {/* by */}
          {[[-40, 0, 30], [-8, -10, 44], [22, 4, 26], [48, -4, 36]].map(([dx, dy, h], i) => (
            <rect key={i} x={BY[0] + dx - 12} y={BY[1] + dy - h + 20} width={24} height={h} fill="#cbd5e1" stroke="#1e293b" strokeWidth={1.4} />
          ))}
          {/* tog */}
          <g transform={`translate(${r1(BY[0] - 120 + (1 - s.tid) * 60)} ${BY[1] + 60})`}>
            <rect x={0} y={0} width={70} height={18} rx={5} fill="#e11d48" stroke="#1f2937" strokeWidth={1.4} />
            <rect x={6} y={4} width={12} height={7} fill="#e0f2fe" data-nocheck="" />
            <rect x={24} y={4} width={12} height={7} fill="#e0f2fe" data-nocheck="" />
          </g>
          {/* data fra stasjonene til datasenteret */}
          <g opacity={op(s.data)}>
            {ST.map((p, i) => (
              <line key={i} x1={p[0]} y1={p[1]} x2={DATA[0]} y2={DATA[1]} stroke={NETT} strokeWidth={2.5} strokeDasharray="6 5" strokeDashoffset={r1(-pulse * 22)} />
            ))}
          </g>
          {/* varsel ut */}
          <g opacity={op(s.varsel)}>
            <Pil pts={[[DATA[0] + 20, DATA[1]], [BY[0] - 40, BY[1] - 60]]} farge={NETT} w={4} />
            <Varsel x={BY[0] + 80} y={BY[1] + 24} farge={NETT} />
          </g>
        </g>
        <rect x={14} y={14} width={932} height={346} rx={10} fill="none" stroke="#64748b" strokeWidth={1.5} />
        {ST.map((p, i) => (
          <Stasjon key={i} x={p[0]} y={p[1]} farge={s.t * 6 * KM > Math.hypot(p[0] - E[0], p[1] - E[1]) ? GK.pbolge : "#e2e8f0"} />
        ))}
        <rect x={DATA[0] - 16} y={DATA[1] - 14} width={32} height={28} rx={4} fill="#1e3a8a" stroke={NETT} strokeWidth={2} />
        <path d={`M${DATA[0] - 9} ${DATA[1] - 5} h18 M${DATA[0] - 9} ${DATA[1] + 1} h18 M${DATA[0] - 9} ${DATA[1] + 7} h18`} stroke={NETT} strokeWidth={2} data-nocheck="" />
        <Stjerne x={E[0]} y={E[1]} r={14} fase={(sek * 0.6) % 1} />
        {/* tidslinje */}
        <g>
          <line x1={TL.x0} y1={TL.y} x2={TL.x1} y2={TL.y} stroke="#94a3b8" strokeWidth={2} />
          {[0, 5, 10, 15, 20, 25, 30, 35].map((v) => (
            <line key={v} x1={tx(v)} y1={TL.y - 6} x2={tx(v)} y2={TL.y + 6} stroke="#94a3b8" strokeWidth={1.5} />
          ))}
          <rect x={TL.x0} y={TL.y - 5} width={r1(tx(Math.min(s.t, TL.maks)) - TL.x0)} height={10} rx={4} fill="#475569" />
          <circle cx={tx(2)} cy={TL.y} r={8} fill={GK.pbolge} stroke="#0b1620" strokeWidth={2} opacity={op(s.t > 1.5 ? 1 : 0)} />
          <rect x={tx(6) - 7} y={TL.y - 7} width={14} height={14} fill={NETT} stroke="#0b1620" strokeWidth={2} opacity={op(s.data)} />
          <polygon points={`${tx(9)},${TL.y - 10} ${tx(9) + 9},${TL.y + 7} ${tx(9) - 9},${TL.y + 7}`} fill={NETT} stroke="#0b1620" strokeWidth={2} opacity={op(s.varsel)} />
          <circle cx={tx(S_BY)} cy={TL.y} r={9} fill={GK.sbolge} stroke="#0b1620" strokeWidth={2} opacity={op(s.tid)} />
          <rect x={tx(9)} y={TL.y - 30} width={r1(tx(S_BY) - tx(9))} height={8} rx={3} fill={NETT} opacity={op(s.tid * 0.85)} />
        </g>
      </>
    );
  },
};

export const G1SkjelvVarslingFigur = lagFigur(def);
