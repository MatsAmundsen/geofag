/**
 * Figur 7.1 (Naturfag, kapittel 7 Radioaktivitet): isotopnotasjon og de tre karbonisotopene.
 * Etiketter og tall er ordrett fra figurbestillingen (/workspace/naturfag/figurbestillinger/kap07-radioaktivitet.md).
 * Kjernene er skjematiske: kulene viser antall protoner og nøytroner, ikke den virkelige formen på kjernen.
 */
import { useId } from "react";
import { KuleGradient, Kjerne, Linjer, NAT, NatFigur, Pil, T } from "./nat-kit";
import { nuklide } from "./nat-nuklide";

const HEADING = "Figur 7.1 – Isotopnotasjon og karbonisotopene";
const CAPTION =
  "Isotopnotasjonen viser nukleontallet øverst og atomnummeret nederst. De tre karbonisotopene har alle seks protoner, men seks, sju og åtte nøytroner. Bare karbon-14 er radioaktiv (IAEA Nuclear Data Section, u.å.).";
const TITLE =
  "Til venstre står isotopnotasjonen for karbon-14: et stort C med 14 oppe til venstre og 6 nede til venstre. Piler forklarer at 14 er nukleontallet A (protoner + nøytroner), 6 er atomnummeret Z (antall protoner) og C er grunnstoffsymbolet for karbon. Under står: Antall nøytroner N = A − Z = 14 − 6 = 8. Til høyre står tre kjerner som kuler: karbon-12 med 6 protoner og 6 nøytroner, stabil; karbon-13 med 6 protoner og 7 nøytroner, stabil; karbon-14 med 6 protoner og 8 nøytroner, radioaktiv med halveringstid ca. 5730 år. Protonene er oransje og merket med pluss, nøytronene er grå.";

const A_FARGE = NAT.gul;
const Z_FARGE = NAT.protonLys;
const C_FARGE = "#8fdde2";

const ISOTOPER = [
  { navn: "¹²₆C: 6 p + 6 n", a: "12", info: "stabil", n: 6 },
  { navn: "¹³₆C: 6 p + 7 n", a: "13", info: "stabil", n: 7 },
  { navn: "¹⁴₆C: 6 p + 8 n", a: "14", info: "radioaktiv, T½ ca. 5730 år", n: 8 },
];

export function NatIsotopFigur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const pId = `${uid}-p`;
  const nId = `${uid}-n`;
  const gløtt = `${uid}-glo`;
  return (
    <NatFigur
      id="nat-isotop"
      heading={heading}
      caption={caption}
      title={TITLE}
      bred="0 0 960 480"
      smal="0 0 360 770"
    >
      {({ small, scale }) => (
        <>
          <defs>
            <KuleGradient id={pId} lys={NAT.protonLys} farge={NAT.proton} mork={NAT.protonMork} />
            <KuleGradient
              id={nId}
              lys={NAT.noytronLys}
              farge={NAT.noytron}
              mork={NAT.noytronMork}
            />
            <radialGradient id={gløtt} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ff7a45" stopOpacity="0.32" />
              <stop offset="0.7" stopColor="#ff7a45" stopOpacity="0.08" />
              <stop offset="1" stopColor="#ff7a45" stopOpacity="0" />
            </radialGradient>
          </defs>
          {small ? (
            <>
              {/* notasjonen */}
              <rect x={8} y={8} width={344} height={352} rx={12} fill={NAT.flate} />
              <Linjer
                x={180}
                y={36}
                lh={22}
                linjer={["Nukleontall A = 14", "(protoner + nøytroner)"]}
                anchor="middle"
                size={16}
                weight={700}
                fill={A_FARGE}
                scale={scale}
              />
              <Pil x1={146} y1={66} x2={146} y2={102} farge={A_FARGE} bredde={2.5} spiss={10} />
              <T x={168} y={140} size={50} weight={700} anchor="end" fill={A_FARGE} scale={scale}>
                14
              </T>
              <T x={168} y={206} size={50} weight={700} anchor="end" fill={Z_FARGE} scale={scale}>
                6
              </T>
              <T x={174} y={204} size={132} weight={700} fill={C_FARGE} scale={scale}>
                C
              </T>
              <Pil x1={104} y1={240} x2={146} y2={214} farge={Z_FARGE} bredde={2.5} spiss={10} />
              <Pil x1={262} y1={238} x2={232} y2={210} farge={C_FARGE} bredde={2.5} spiss={10} />
              <Linjer
                x={16}
                y={258}
                lh={22}
                linjer={["Atomnummer Z = 6", "(antall protoner)"]}
                size={16}
                weight={700}
                fill={Z_FARGE}
                scale={scale}
              />
              <Linjer
                x={344}
                y={258}
                lh={22}
                linjer={["Grunnstoffsymbol:", "C = karbon"]}
                anchor="end"
                size={16}
                weight={700}
                fill={C_FARGE}
                scale={scale}
              />
              <rect
                x={20}
                y={298}
                width={320}
                height={52}
                rx={8}
                fill={NAT.flate2}
                stroke={NAT.kant}
              />
              <Linjer
                x={180}
                y={319}
                lh={22}
                linjer={["Antall nøytroner:", "N = A − Z = 14 − 6 = 8"]}
                anchor="middle"
                size={16}
                weight={700}
                scale={scale}
              />
              {/* de tre kjernene */}
              {ISOTOPER.map((iso, i) => {
                const y0 = 376 + i * 112;
                return (
                  <g key={iso.navn}>
                    <rect x={8} y={y0} width={344} height={102} rx={12} fill={NAT.flate} />
                    {iso.n === 8 ? (
                      <circle cx={66} cy={y0 + 51} r={58} fill={`url(#${gløtt})`} />
                    ) : null}
                    <Kjerne
                      cx={66}
                      cy={y0 + 51}
                      p={6}
                      n={iso.n}
                      r={10.5}
                      pId={pId}
                      nId={nId}
                      scale={scale}
                    />
                    <T x={132} y={y0 + 44} size={20} weight={800} scale={scale}>
                      {nuklide(iso.a, "6", "C", 20, scale)}: 6 p + {iso.n} n
                    </T>
                    <T
                      x={132}
                      y={y0 + 70}
                      size={16}
                      weight={600}
                      fill={iso.n === 8 ? NAT.protonLys : NAT.dempet}
                      scale={scale}
                    >
                      {iso.info}
                    </T>
                  </g>
                );
              })}
              <Forklaring x={24} y={735} pId={pId} nId={nId} scale={scale} small />
            </>
          ) : (
            <>
              <rect x={12} y={12} width={412} height={456} rx={14} fill={NAT.flate} />
              <rect x={436} y={12} width={512} height={456} rx={14} fill={NAT.flate} />
              {/* notasjonen */}
              <T x={32} y={58} size={18} weight={700} fill={A_FARGE} scale={scale}>
                Nukleontall A = 14 (protoner + nøytroner)
              </T>
              <Pil x1={108} y1={72} x2={158} y2={150} farge={A_FARGE} bredde={3} spiss={13} />
              <T x={404} y={104} size={18} weight={700} anchor="end" fill={C_FARGE} scale={scale}>
                Grunnstoffsymbol: C = karbon
              </T>
              <Pil x1={318} y1={116} x2={286} y2={162} farge={C_FARGE} bredde={3} spiss={13} />
              <T x={206} y={222} size={72} weight={700} anchor="end" fill={A_FARGE} scale={scale}>
                14
              </T>
              <T x={206} y={314} size={72} weight={700} anchor="end" fill={Z_FARGE} scale={scale}>
                6
              </T>
              <T x={214} y={312} size={196} weight={700} fill={C_FARGE} scale={scale}>
                C
              </T>
              <Pil x1={120} y1={352} x2={166} y2={326} farge={Z_FARGE} bredde={3} spiss={13} />
              <T x={32} y={374} size={18} weight={700} fill={Z_FARGE} scale={scale}>
                Atomnummer Z = 6 (antall protoner)
              </T>
              <rect
                x={32}
                y={398}
                width={372}
                height={50}
                rx={8}
                fill={NAT.flate2}
                stroke={NAT.kant}
              />
              <T x={218} y={429} size={18} weight={700} anchor="middle" scale={scale}>
                Antall nøytroner: N = A − Z = 14 − 6 = 8
              </T>
              {/* de tre kjernene */}
              {ISOTOPER.map((iso, i) => {
                const cx = 524 + i * 168;
                return (
                  <g key={iso.navn}>
                    {iso.n === 8 ? (
                      <circle cx={cx} cy={186} r={96} fill={`url(#${gløtt})`} />
                    ) : null}
                    <Kjerne
                      cx={cx}
                      cy={186}
                      p={6}
                      n={iso.n}
                      r={15}
                      pId={pId}
                      nId={nId}
                      scale={scale}
                    />
                    <T x={cx} y={306} size={19} weight={800} anchor="middle" scale={scale}>
                      {nuklide(iso.a, "6", "C", 19, scale)}: 6 p + {iso.n} n
                    </T>
                    <T
                      x={i === 2 ? 940 : cx}
                      y={332}
                      size={16}
                      weight={600}
                      anchor={i === 2 ? "end" : "middle"}
                      fill={iso.n === 8 ? NAT.protonLys : NAT.dempet}
                      scale={scale}
                    >
                      {iso.info}
                    </T>
                  </g>
                );
              })}
              <line x1={460} x2={924} y1={372} y2={372} stroke={NAT.kant} strokeWidth={1.5} />
              <Forklaring x={470} y={420} pId={pId} nId={nId} scale={scale} />
            </>
          )}
        </>
      )}
    </NatFigur>
  );
}

/** Forklaring: kule med pluss = proton, kule uten = nøytron (farge og merke). */
function Forklaring({
  x,
  y,
  pId,
  nId,
  scale,
  small,
}: {
  x: number;
  y: number;
  pId: string;
  nId: string;
  scale: number;
  small?: boolean;
}) {
  const r = small ? 11 : 14;
  const gap = small ? 170 : 220;
  return (
    <g>
      <Kjerne cx={x + r} cy={y} p={1} n={0} r={r} pId={pId} nId={nId} scale={scale} />
      <T x={x + 2 * r + 10} y={y + 6} size={17} weight={700} scale={scale}>
        p = proton
      </T>
      <Kjerne cx={x + gap + r} cy={y} p={0} n={1} r={r} pId={pId} nId={nId} scale={scale} />
      <T x={x + gap + 2 * r + 10} y={y + 6} size={17} weight={700} scale={scale}>
        n = nøytron
      </T>
    </g>
  );
}
