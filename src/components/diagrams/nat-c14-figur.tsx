/**
 * Figur 7.6 (Naturfag, kapittel 7 Radioaktivitet): C-14 – dannelse, opptak og henfall (stegfigur, 3 trinn).
 * Etikettene i tekstpanelet er ordrett fra figurbestillingen. Landskapet til venstre (øverst på mobil) er uten tekst,
 * så det kan skaleres. Søylene viser andelen som er igjen (alt, 1/2, 1/4 og 1/8) etter 0, 5730, 11 460 og 17 190 år (Mangerud, 2025).
 * Antallet prikker i stokken og molekylene i lufta er bare illustrasjon.
 */
import { useId, type ReactNode } from "react";
import { KuleGradient, Kjerne, NAT, NatStegFigur, Pil, T } from "./nat-kit";
import { nuklide } from "./nat-nuklide";
import { prng } from "./prosess-kit";

const HEADING = "Figur 7.6 – C-14: dannelse, opptak og henfall";
const CAPTION =
  "Karbon-14 dannes når nøytroner fra kosmisk stråling treffer nitrogen. Levende organismer tar opp C-14 gjennom fotosyntese og mat. Etter døden halveres andelen omtrent hvert 5730. år (Mangerud, 2025).";
const TITLE =
  "Et landskap med himmel, et tre, en sau og et menneske, og en stokk i jorda. Trinn 1, dannelse: Kosmisk stråling gir et nøytron høyt oppe i atmosfæren. Nøytronet treffer en nitrogen-14-kjerne: ¹⁴₇N + ¹₀n → ¹⁴₆C + ¹₁p. Trinn 2, opptak: C-14 blir del av CO₂ i lufta, planter tar det opp ved fotosyntese, og dyr og mennesker får det gjennom maten. Levende organismer har omtrent samme andel C-14 som atmosfæren. Trinn 3, henfall etter døden: Ikke noe nytt karbon tas opp. ¹⁴₆C → ¹⁴₇N + ⁰₋₁e + antinøytrino (β⁻). Søyler for andelen som er igjen: 0 år: alt, 5730 år: 1/2, 11 460 år: 1/4, 17 190 år: 1/8. Grense ca. 50 000 år.";

const FASER = ["Dannelse", "Opptak", "Henfall etter døden"];
const STATUS = [
  "1. Dannelse: Kosmisk stråling gir nøytroner høyt oppe i atmosfæren. Når et nøytron treffer en nitrogen-14-kjerne, dannes karbon-14 og et proton.",
  "2. Opptak: C-14 blir del av CO₂ i lufta. Planter tar det opp ved fotosyntese, og dyr og mennesker får det gjennom maten.",
  "3. Henfall etter døden: Ikke noe nytt karbon tas opp. C-14 henfaller til N-14, og andelen halveres omtrent hvert 5730. år.",
];
type S = { dan: number; opp: number; henf: number };
const BILDER: S[] = [
  { dan: 0, opp: 0, henf: 0 },
  { dan: 1, opp: 0, henf: 0 },
  { dan: 1, opp: 1, henf: 0 },
  { dan: 1, opp: 1, henf: 1 },
];

const SW = 560;
const SH = 540;
const r1 = (v: number) => Math.round(v * 10) / 10;
const C14 = "#ff9a5c";
const N14 = "#7cb7ff";

/** Faste stjerner og molekyler (samme på server og klient). */
const STJERNER = (() => {
  const r = prng(14);
  return Array.from({ length: 46 }, () => ({
    x: r() * SW,
    y: r() * 150,
    r: 0.6 + r() * 1.3,
    o: 0.35 + r() * 0.6,
  }));
})();
const MOLEKYLER = [
  { x: 52, y: 196, c14: false, v: 0.2 },
  { x: 236, y: 190, c14: true, v: 1.1 },
  { x: 372, y: 228, c14: false, v: 2.3 },
  { x: 470, y: 196, c14: false, v: 3.0 },
  { x: 300, y: 270, c14: false, v: 4.2 },
  { x: 262, y: 304, c14: false, v: 5.1 },
];
const STOKK = Array.from({ length: 12 }, (_, i) => ({
  x: 214 + (i % 6) * 18 + (Math.floor(i / 6) ? 9 : 0),
  y: 486 + Math.floor(i / 6) * 16,
  rang: (i * 7) % 12,
}));

function Co2({ x, y, c14 }: { x: number; y: number; c14: boolean }) {
  return (
    <g>
      <circle cx={r1(x - 11)} cy={r1(y)} r={6.5} fill="#e05a4f" stroke={NAT.halo} strokeWidth={1} />
      <circle cx={r1(x + 11)} cy={r1(y)} r={6.5} fill="#e05a4f" stroke={NAT.halo} strokeWidth={1} />
      <circle
        cx={r1(x)}
        cy={r1(y)}
        r={7.5}
        fill={c14 ? C14 : "#4b5563"}
        stroke={c14 ? "#fff1e6" : NAT.halo}
        strokeWidth={c14 ? 2 : 1}
      />
    </g>
  );
}

function Scene({ s, sek, fase, id }: { s: S; sek: number; fase: number; id: string }) {
  const levende = fase === 3 ? 0.5 : 1;
  const nede = fase === 1 ? 0.55 : 1;
  const drift = (v: number) => Math.sin(sek * 0.8 + v) * 6;
  const igjen = s.henf > 0 ? 12 * Math.pow(0.5, s.henf * 2) : 12;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-klipp`}>
          <rect x={0} y={0} width={SW} height={SH} rx={12} />
        </clipPath>
        <linearGradient id={`${id}-himmel`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#060b1c" />
          <stop offset="0.35" stopColor="#0f1f3d" />
          <stop offset="0.75" stopColor="#25496a" />
          <stop offset="1" stopColor="#3b6680" />
        </linearGradient>
        <linearGradient id={`${id}-fjell`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3a4f62" />
          <stop offset="1" stopColor="#24313d" />
        </linearGradient>
        <linearGradient id={`${id}-gress`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4f7a3a" />
          <stop offset="1" stopColor="#2f4d24" />
        </linearGradient>
        <linearGradient id={`${id}-jord`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#4a3626" />
          <stop offset="1" stopColor="#2a1e15" />
        </linearGradient>
        <radialGradient id={`${id}-krone`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#7fb069" />
          <stop offset="0.6" stopColor="#3f6b35" />
          <stop offset="1" stopColor="#24401f" />
        </radialGradient>
        <radialGradient id={`${id}-ull`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#f8f5ee" />
          <stop offset="1" stopColor="#b9b2a3" />
        </radialGradient>
        <linearGradient id={`${id}-stokk`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8a6a4a" />
          <stop offset="1" stopColor="#4d3825" />
        </linearGradient>
        <linearGradient id={`${id}-straale`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#c4b5fd" stopOpacity="0" />
          <stop offset="1" stopColor="#ede9fe" stopOpacity="1" />
        </linearGradient>
        <KuleGradient id={`${id}-p`} lys={NAT.protonLys} farge={NAT.proton} mork={NAT.protonMork} />
        <KuleGradient
          id={`${id}-n`}
          lys={NAT.noytronLys}
          farge={NAT.noytron}
          mork={NAT.noytronMork}
        />
        <KuleGradient id={`${id}-c`} lys="#ffe3cf" farge={C14} mork="#9a3412" />
      </defs>
      <g clipPath={`url(#${id}-klipp)`}>
        <rect x={0} y={0} width={SW} height={SH} fill={`url(#${id}-himmel)`} />
        {STJERNER.map((st, i) => (
          <circle
            key={i}
            cx={r1(st.x)}
            cy={r1(st.y)}
            r={r1(st.r)}
            fill="#e2e8f0"
            opacity={r1(st.o * 100) / 100}
          />
        ))}
        {/* øvre atmosfære */}
        <rect
          x={0}
          y={0}
          width={SW}
          height={160}
          fill="#8b5cf6"
          opacity={fase === 1 ? 0.1 : 0.04}
        />
        <line
          x1={0}
          x2={SW}
          y1={160}
          y2={160}
          stroke="#a78bfa"
          strokeOpacity={0.35}
          strokeDasharray="4 8"
          strokeWidth={1.5}
        />
        {/* kosmisk stråling og reaksjonen */}
        <g opacity={fase === 1 ? 1 : 0.45}>
          {[
            [30, -10, 250, 108],
            [130, -10, 210, 60],
            [430, -10, 520, 70],
          ].map(([x1, y1, x2, y2], i) => (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={`url(#${id}-straale)`}
              strokeWidth={i ? 2 : 3.5}
              strokeLinecap="round"
            />
          ))}
          <Pil
            x1={256}
            y1={110}
            x2={r1(256 + 40 * Math.min(1, s.dan * 1.4))}
            y2={r1(110 + 10 * Math.min(1, s.dan * 1.4))}
            farge="#e2e8f0"
            bredde={2}
            spiss={8}
          />
          {s.dan < 0.6 ? (
            <Kjerne
              cx={318}
              cy={122}
              p={7}
              n={7}
              r={5.2}
              pId={`${id}-p`}
              nId={`${id}-n`}
              scale={1}
              merke={false}
            />
          ) : (
            <>
              <circle cx={330} cy={128} r={30} fill={C14} opacity={0.18} />
              <Kjerne
                cx={330}
                cy={128}
                p={6}
                n={8}
                r={5.2}
                pId={`${id}-c`}
                nId={`${id}-n`}
                scale={1}
                merke={false}
              />
              <circle
                cx={r1(330 + 70 * s.dan)}
                cy={r1(128 - 40 * s.dan)}
                r={6}
                fill={`url(#${id}-p)`}
                stroke={NAT.halo}
              />
              <Pil
                x1={346}
                y1={118}
                x2={r1(326 + 64 * s.dan)}
                y2={r1(130 - 38 * s.dan)}
                farge={NAT.protonLys}
                bredde={2}
                spiss={8}
                opacity={0.8}
              />
            </>
          )}
        </g>
        {/* fjell i bakgrunnen */}
        <path
          d="M0 400 L60 352 L110 372 L180 318 L240 360 L300 330 L370 372 L430 336 L500 366 L560 344 L560 420 L0 420 Z"
          fill={`url(#${id}-fjell)`}
        />
        <path
          d="M168 330 L180 318 L194 332 L186 330 L180 336 Z M290 338 L300 330 L310 340 Z"
          fill="#cbd5e1"
          opacity={0.7}
        />
        {/* CO₂ i lufta */}
        <g opacity={fase === 1 ? 0.35 : 1}>
          {MOLEKYLER.map((m, i) => (
            <Co2 key={i} x={m.x} y={r1(m.y + drift(m.v))} c14={m.c14} />
          ))}
        </g>
        {/* bakke og jord */}
        <rect x={0} y={418} width={SW} height={30} fill={`url(#${id}-gress)`} />
        <rect x={0} y={446} width={SW} height={SH - 446} fill={`url(#${id}-jord)`} />
        {Array.from({ length: 18 }, (_, i) => (
          <ellipse
            key={i}
            cx={(i * 131) % SW}
            cy={462 + ((i * 37) % 70)}
            rx={6 + (i % 4) * 2}
            ry={3 + (i % 3)}
            fill="#5c4733"
            opacity={0.6}
          />
        ))}
        {Array.from({ length: 40 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 14 + 4} 422 l${-3 + (i % 3) * 3} -10`}
            stroke="#6b9a4b"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        ))}
        {/* treet */}
        <g opacity={levende * nede}>
          <path
            d="M140 420 C146 380 142 340 150 300 L162 300 C168 340 166 384 176 420 Z"
            fill="#5b4332"
          />
          <path
            d="M152 330 C138 312 126 300 110 292 M160 318 C176 300 190 292 206 286"
            stroke="#5b4332"
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
          {[
            [156, 250, 70, 56],
            [112, 280, 44, 34],
            [204, 276, 46, 36],
            [150, 212, 48, 36],
            [186, 236, 40, 32],
            [124, 238, 40, 32],
          ].map(([cx, cy, rx, ry], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id}-krone)`} />
          ))}
        </g>
        {/* sauen */}
        <g opacity={levende * nede} transform="translate(318 396)">
          {[
            [0, 0, 22],
            [20, -4, 20],
            [38, 2, 18],
            [10, 10, 18],
            [30, 12, 17],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}-ull)`} />
          ))}
          <ellipse cx={-22} cy={-4} rx={11} ry={14} fill="#2b2622" transform="rotate(-20 -22 -4)" />
          <ellipse cx={-28} cy={-14} rx={4} ry={7} fill="#2b2622" transform="rotate(-60 -28 -14)" />
          {[-4, 8, 26, 38].map((x) => (
            <rect key={x} x={x} y={20} width={5} height={22} rx={2} fill="#2b2622" />
          ))}
        </g>
        {/* mennesket */}
        <g opacity={levende * nede} transform="translate(448 316)">
          <circle cx={0} cy={0} r={13} fill="#d6b49a" />
          <path d="M-12 -4 C-12 -18 12 -18 12 -4 C8 -12 -8 -12 -12 -4 Z" fill="#3b2a20" />
          <path d="M-18 22 C-18 14 18 14 18 22 L16 64 L-16 64 Z" fill="#3f7ea6" />
          <path
            d="M-18 24 L-26 62 M18 24 L26 62"
            stroke="#3f7ea6"
            strokeWidth={8}
            strokeLinecap="round"
          />
          <path
            d="M-12 64 L-12 102 M12 64 L12 102"
            stroke="#2b3440"
            strokeWidth={10}
            strokeLinecap="round"
          />
        </g>
        {/* trinn 2: opptak */}
        <g opacity={Math.min(1, s.opp) * (fase === 3 ? 0.45 : 1)}>
          <path
            d="M236 200 C220 214 200 222 186 234"
            fill="none"
            stroke={NAT.teal}
            strokeWidth={3}
            strokeDasharray="7 5"
            strokeLinecap="round"
          />
          <Pil x1={196} y1={228} x2={180} y2={240} farge={NAT.teal} bredde={3} spiss={11} />
          <path
            d="M222 300 C256 312 276 344 296 370"
            fill="none"
            stroke={NAT.teal}
            strokeWidth={3}
            strokeDasharray="7 5"
            strokeLinecap="round"
          />
          <Pil x1={290} y1={362} x2={300} y2={376} farge={NAT.teal} bredde={3} spiss={11} />
          <path
            d="M366 378 C392 366 410 352 424 340"
            fill="none"
            stroke={NAT.teal}
            strokeWidth={3}
            strokeDasharray="7 5"
            strokeLinecap="round"
          />
          <Pil x1={416} y1={346} x2={428} y2={336} farge={NAT.teal} bredde={3} spiss={11} />
        </g>
        {/* trinn 3: stokken i jorda */}
        <g opacity={fase === 3 ? 1 : 0.4}>
          <rect
            x={200}
            y={472}
            width={130}
            height={46}
            rx={22}
            fill={`url(#${id}-stokk)`}
            stroke="#2a1e15"
            strokeWidth={2}
          />
          <ellipse
            cx={322}
            cy={495}
            rx={12}
            ry={22}
            fill="#b08b62"
            stroke="#2a1e15"
            strokeWidth={2}
          />
          <ellipse
            cx={322}
            cy={495}
            rx={6}
            ry={12}
            fill="none"
            stroke="#7a5c3d"
            strokeWidth={1.5}
          />
          {STOKK.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={5}
              fill={p.rang < igjen ? C14 : N14}
              stroke={NAT.halo}
              strokeWidth={1.2}
            />
          ))}
          {fase === 3 ? (
            <g>
              <path
                d="M40 250 C80 330 160 420 214 470"
                fill="none"
                stroke="#94a3b8"
                strokeWidth={2.5}
                strokeDasharray="6 6"
              />
              <path
                d="M106 362 l16 16 M122 362 l-16 16"
                stroke={NAT.rod}
                strokeWidth={4}
                strokeLinecap="round"
              />
            </g>
          ) : null}
        </g>
      </g>
      <rect
        x={0}
        y={0}
        width={SW}
        height={SH}
        rx={12}
        fill="none"
        stroke={NAT.kant}
        strokeWidth={2}
      />
    </g>
  );
}

/** Tekstpanelet (bredde 352 enheter), samme i bred og smal utforming. */
function Panel({ fase, scale, id }: { fase: number; scale: number; id: string }) {
  const fs = 16;
  let innhold: ReactNode;
  if (fase === 1)
    innhold = (
      <>
        <T x={0} y={30} size={20} weight={800} fill="#c4b5fd" scale={scale}>
          Dannelse
        </T>
        <T x={0} y={74} size={fs} weight={700} scale={scale}>
          Kosmisk stråling → nøytron
        </T>
        <rect x={0} y={96} width={352} height={62} rx={10} fill={NAT.flate2} stroke={NAT.kant} />
        <T x={176} y={138} size={20} weight={800} anchor="middle" scale={scale}>
          {nuklide("14", "7", "N", 20, scale, "a")} + {nuklide("1", "0", "n", 20, scale, "b")} →{" "}
          {nuklide("14", "6", "C", 20, scale, "c")} + {nuklide("1", "1", "p", 20, scale, "d")}
        </T>
        <T x={0} y={196} size={fs} weight={700} fill="#c4b5fd" scale={scale}>
          høyt oppe i atmosfæren
        </T>
      </>
    );
  else if (fase === 2)
    innhold = (
      <>
        <T x={0} y={30} size={20} weight={800} fill={NAT.teal} scale={scale}>
          Opptak
        </T>
        {["C-14 blir del av CO₂ i lufta", "planter: fotosyntese", "dyr og mennesker: maten"].map(
          (t, i) => (
            <g key={t}>
              <rect
                x={0}
                y={50 + i * 58}
                width={300}
                height={38}
                rx={9}
                fill={NAT.flate2}
                stroke={NAT.teal}
                strokeOpacity={0.6}
              />
              <T x={14} y={75 + i * 58} size={fs} weight={700} scale={scale}>
                {t}
              </T>
              {i < 2 ? (
                <Pil
                  x1={40}
                  y1={90 + i * 58}
                  x2={40}
                  y2={106 + i * 58}
                  farge={NAT.teal}
                  bredde={2.5}
                  spiss={9}
                />
              ) : null}
            </g>
          ),
        )}
        <T x={0} y={248} size={fs} weight={600} fill={NAT.dempet} scale={scale}>
          Levende organismer har omtrent samme
        </T>
        <T x={0} y={270} size={fs} weight={600} fill={NAT.dempet} scale={scale}>
          andel C-14 som atmosfæren.
        </T>
      </>
    );
  else {
    const rader = [
      { t: "0 år: alt", a: 1 },
      { t: "5730 år: 1/2", a: 0.5 },
      { t: "11 460 år: 1/4", a: 0.25 },
      { t: "17 190 år: 1/8", a: 0.125 },
    ];
    innhold = (
      <>
        <T x={0} y={30} size={20} weight={800} fill={C14} scale={scale}>
          Henfall etter døden
        </T>
        <T x={0} y={62} size={fs} weight={700} scale={scale}>
          Ikke noe nytt karbon tas opp
        </T>
        <rect x={0} y={78} width={352} height={50} rx={10} fill={NAT.flate2} stroke={NAT.kant} />
        <T x={176} y={112} size={17} weight={800} anchor="middle" scale={scale}>
          {nuklide("14", "6", "C", 17, scale, "a")} → {nuklide("14", "7", "N", 17, scale, "b")} +{" "}
          {nuklide("0", "−1", "e", 17, scale, "c")} + antinøytrino (β⁻)
        </T>
        {rader.map((r, i) => (
          <g key={r.t}>
            <T x={136} y={163 + i * 30} size={15} weight={700} anchor="end" scale={scale}>
              {r.t}
            </T>
            <rect
              x={146}
              y={148 + i * 30}
              width={r1(200 * r.a)}
              height={20}
              rx={4}
              fill={`url(#${id}-soyle)`}
            />
          </g>
        ))}
        <T x={0} y={290} size={15} weight={700} fill={NAT.dempet} scale={scale}>
          Grense ca. 50 000 år
        </T>
      </>
    );
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-soyle`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#c2410c" />
          <stop offset="1" stopColor={C14} />
        </linearGradient>
      </defs>
      {innhold}
    </g>
  );
}

export function NatC14Figur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <NatStegFigur
      id="nat-c14"
      heading={heading}
      caption={caption}
      title={TITLE}
      faser={FASER}
      status={STATUS}
      bilder={BILDER}
      bred="0 0 960 564"
      smal="0 0 360 670"
      keys={[
        { text: "C-14", color: C14, kind: "fill" },
        { text: "N-14 (etter henfall)", color: N14, kind: "fill" },
        { text: "CO₂ med vanlig karbon", color: "#4b5563", kind: "fill" },
      ]}
      notes={["Skjematisk, ikke i målestokk"]}
    >
      {({ small, scale, s, sek, fase }) => (
        <>
          <g transform={small ? "translate(4 4) scale(0.62857)" : "translate(12 12)"}>
            <Scene s={s} sek={sek} fase={fase} id={id} />
          </g>
          <g transform={small ? "translate(6 356)" : "translate(596 120)"}>
            <Panel fase={fase} scale={scale} id={id} />
          </g>
        </>
      )}
    </NatStegFigur>
  );
}
