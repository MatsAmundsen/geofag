/**
 * Figur 7.3 (Naturfag, kapittel 7 Radioaktivitet): uran-238-serien fra uran til stabilt bly (stegfigur, 4 trinn).
 * Hovedveien i serien: 8 alfahenfall og 6 beta-minus-henfall. Halveringstidene er avrundet fra IAEA LiveChart
 * (hentet 10. desember 2026). Bred utforming: nukleontall bortover, atomnummer oppover. Smal utforming: én kjerne
 * per rad, forskjøvet etter atomnummer, så alfa (Z − 2) og beta (Z + 1) fortsatt ses som ulike sprang.
 */
import { NAT, NatStegFigur, Pil, T } from "./nat-kit";

const HEADING = "Figur 7.3 – Fra uran til bly: uran-238-serien";
const CAPTION =
  "Uran-238 blir til stabilt bly-206 gjennom åtte alfahenfall og seks beta-minus-henfall. Et alfahenfall gir fire lavere nukleontall og to lavere atomnummer, et beta-minus-henfall ett høyere atomnummer. Figuren viser hovedveien. Noen få kjerner tar en kort omvei, men ender også som bly-206. Halveringstidene er avrundet (IAEA Nuclear Data Section, u.å.; Statens strålevern, 2015).";
const TITLE =
  "Diagram med nukleontall bortover og atomnummer oppover. Uran-238 henfaller ved alfa til thorium-234, ved beta til protaktinium-234m og ved beta til uran-234. Så følger alfa til thorium-230 og alfa til radium-226. Radium-226 blir radon-222 ved alfa. Radon er en gass. Deretter alfa til polonium-218, beta til bly-214, beta til vismut-214, beta til polonium-214, alfa til bly-210, beta til vismut-210, beta til polonium-210 og alfa til stabilt bly-206. I alt åtte alfahenfall og seks betahenfall.";

const FASER = ["Uran til radium", "Radium blir radon", "Radondøtrene", "Stabilt bly"];
const STATUS = [
  "1. Uran-238 sender ut en alfapartikkel og blir thorium-234. Etter to betahenfall er kjernen uran igjen, nå uran-234. To nye alfahenfall gir radium-226.",
  "2. Radium-226 sender ut en alfapartikkel og blir radon-222. Radon er det eneste leddet i serien som er en gass.",
  "3. Radon-222 blir polonium-218. Datterproduktene polonium, bly og vismut har halveringstider fra minutter ned til under ett millisekund.",
  "4. Etter bly-210, vismut-210 og polonium-210 ender serien i stabilt bly-206. I alt er det åtte alfahenfall og seks betahenfall.",
];

type Nuk = { navn: string; a: number; z: number; t: string; gruppe: 1 | 2 | 3 | 4; henfall?: "α" | "β⁻" };
/** Hovedveien i rekkefølge. «henfall» er måten kjernen ble dannet på (fra forrige kjerne). */
const SERIE: Nuk[] = [
  { navn: "U-238", a: 238, z: 92, t: "4,5 mrd. år", gruppe: 1 },
  { navn: "Th-234", a: 234, z: 90, t: "24 døgn", gruppe: 1, henfall: "α" },
  { navn: "Pa-234m", a: 234, z: 91, t: "1,2 min", gruppe: 1, henfall: "β⁻" },
  { navn: "U-234", a: 234, z: 92, t: "245 000 år", gruppe: 1, henfall: "β⁻" },
  { navn: "Th-230", a: 230, z: 90, t: "76 000 år", gruppe: 1, henfall: "α" },
  { navn: "Ra-226", a: 226, z: 88, t: "1600 år", gruppe: 1, henfall: "α" },
  { navn: "Rn-222", a: 222, z: 86, t: "3,8 døgn", gruppe: 2, henfall: "α" },
  { navn: "Po-218", a: 218, z: 84, t: "3,1 min", gruppe: 3, henfall: "α" },
  { navn: "Pb-214", a: 214, z: 82, t: "27 min", gruppe: 3, henfall: "α" },
  { navn: "Bi-214", a: 214, z: 83, t: "20 min", gruppe: 3, henfall: "β⁻" },
  { navn: "Po-214", a: 214, z: 84, t: "0,16 ms", gruppe: 3, henfall: "β⁻" },
  { navn: "Pb-210", a: 210, z: 82, t: "22 år", gruppe: 4, henfall: "α" },
  { navn: "Bi-210", a: 210, z: 83, t: "5,0 døgn", gruppe: 4, henfall: "β⁻" },
  { navn: "Po-210", a: 210, z: 84, t: "138 døgn", gruppe: 4, henfall: "β⁻" },
  { navn: "Pb-206", a: 206, z: 82, t: "stabil", gruppe: 4, henfall: "α" },
];
const GRUNNSTOFF: Record<number, string> = { 92: "U", 91: "Pa", 90: "Th", 88: "Ra", 86: "Rn", 84: "Po", 83: "Bi", 82: "Pb" };

const PANEL: { tittel: string; nuk: string[]; merk: string[] }[] = [
  { tittel: "Uran til radium", nuk: ["U-238", "Th-234", "Pa-234m", "U-234", "Th-230", "Ra-226"], merk: [] },
  { tittel: "Radium blir radon", nuk: ["Ra-226", "Rn-222"], merk: ["Radon er en gass og kan sive", "ut av berggrunnen og jorda."] },
  { tittel: "Radondøtrene", nuk: ["Po-218", "Pb-214", "Bi-214", "Po-214"], merk: ["Kortlivede metaller som kan", "feste seg i lungene."] },
  { tittel: "Stabilt bly", nuk: ["Pb-210", "Bi-210", "Po-210", "Pb-206"], merk: ["I alt åtte alfahenfall og", "seks betahenfall."] },
];

type S = { g1: number; g2: number; g3: number; g4: number };
const BILDER: S[] = [
  { g1: 0, g2: 0, g3: 0, g4: 0 },
  { g1: 1, g2: 0, g3: 0, g4: 0 },
  { g1: 1, g2: 1, g3: 0, g4: 0 },
  { g1: 1, g2: 1, g3: 1, g4: 0 },
  { g1: 1, g2: 1, g3: 1, g4: 1 },
];

const GASS = NAT.gul;
const STABIL = NAT.gronn;

/** Synlighet: grupper som ikke er vist ennå, er skjult; tidligere grupper er dempet. */
function synlig(n: Nuk, s: S, fase: number) {
  const v = [s.g1, s.g2, s.g3, s.g4][n.gruppe - 1];
  const demp = n.gruppe < fase ? 0.55 : 1;
  return Math.max(0, Math.min(1, v)) * demp;
}

function Boks({
  n,
  x,
  y,
  w,
  h,
  scale,
  size,
}: {
  n: Nuk;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  size: number;
}) {
  const gass = n.navn === "Rn-222";
  const stabil = n.t === "stabil";
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={7}
        fill={gass ? "#3a3618" : stabil ? "#143323" : NAT.flate2}
        stroke={gass ? GASS : stabil ? STABIL : NAT.dempet}
        strokeWidth={stabil ? 3.2 : 1.6}
        strokeDasharray={gass ? "5 3" : undefined}
      />
      <T x={x + w / 2} y={y + h / 2 + size * 0.36} size={size} weight={800} anchor="middle" scale={scale}>
        {n.navn}
      </T>
    </g>
  );
}

/** Pil for ett henfall: heltrukket for alfa, stiplet for beta. */
function Henfall({ x1, y1, x2, y2, type }: { x1: number; y1: number; x2: number; y2: number; type: "α" | "β⁻" }) {
  return type === "α" ? (
    <Pil x1={x1} y1={y1} x2={x2} y2={y2} farge={NAT.alfa} bredde={3} spiss={11} />
  ) : (
    <Pil x1={x1} y1={y1} x2={x2} y2={y2} farge={NAT.beta} bredde={2.6} spiss={10} dash="5 4" />
  );
}

/* ---------- bred utforming ---------- */
const BW = 72;
const BH = 30;
const kol = (a: number) => 136 + ((238 - a) / 4) * 92;
const rad = (z: number) => 100 + (92 - z) * 50;

function Bred({ scale, s, fase }: { scale: number; s: S; fase: number }) {
  const panel = PANEL[Math.max(1, fase) - 1];
  const finn = (navn: string) => SERIE.find((n) => n.navn === navn)!;
  return (
    <>
      <rect x={8} y={8} width={944} height={624} rx={14} fill={NAT.flate} />
      <T x={504} y={40} size={16} weight={700} anchor="middle" fill={NAT.dempet} scale={scale}>
        Nukleontall A
      </T>
      <T x={24} y={70} size={16} weight={700} fill={NAT.dempet} scale={scale}>
        Z
      </T>
      {[238, 234, 230, 226, 222, 218, 214, 210, 206].map((a) => (
        <T key={a} x={kol(a)} y={70} size={15} weight={700} anchor="middle" fill={NAT.dempet} scale={scale}>
          {a}
        </T>
      ))}
      {Array.from({ length: 11 }, (_, i) => 92 - i).map((z) => (
        <g key={z}>
          <line x1={92} x2={930} y1={rad(z)} y2={rad(z)} stroke={NAT.kant} strokeWidth={1} strokeDasharray="2 6" />
          <T x={24} y={rad(z) + 5} size={15} weight={GRUNNSTOFF[z] ? 800 : 600} fill={GRUNNSTOFF[z] ? NAT.tekst : NAT.dempet} scale={scale}>
            {GRUNNSTOFF[z] ? z + " " + GRUNNSTOFF[z] : String(z)}
          </T>
        </g>
      ))}
      {/* tegnforklaring oppe til høyre (tomt område i diagrammet) */}
      <rect x={566} y={82} width={378} height={150} rx={10} fill={NAT.halo} stroke={NAT.kant} />
      <T x={584} y={110} size={16} weight={800} scale={scale}>
        Slik leser du diagrammet
      </T>
      <Henfall x1={590} y1={128} x2={616} y2={162} type="α" />
      <T x={632} y={152} size={16} weight={700} fill={NAT.alfa} scale={scale}>
        α-henfall: A − 4 og Z − 2
      </T>
      <Henfall x1={603} y1={216} x2={603} y2={180} type="β⁻" />
      <T x={632} y={204} size={16} weight={700} fill={NAT.beta} scale={scale}>
        β⁻-henfall: Z + 1, samme A
      </T>
      {/* pilene */}
      {SERIE.slice(1).map((n, i) => {
        const fra = SERIE[i];
        const o = synlig(n, s, fase);
        if (o <= 0.02) return null;
        const x0 = kol(fra.a);
        const y0 = rad(fra.z);
        const x1 = kol(n.a);
        const y1 = rad(n.z);
        return (
          <g key={"p" + n.navn} opacity={o < 1 ? o : undefined}>
            {n.henfall === "α" ? (
              <>
                <Henfall x1={x0 + 20} y1={y0 + BH / 2} x2={x1 - 20} y2={y1 - BH / 2} type="α" />
                <T x={(x0 + x1) / 2} y={(y0 + y1) / 2 + 5} size={15} weight={800} anchor="middle" fill={NAT.alfa} scale={scale}>
                  α
                </T>
              </>
            ) : (
              <>
                <Henfall x1={x0 - 12} y1={y0 - BH / 2} x2={x1 - 12} y2={y1 + BH / 2} type="β⁻" />
                <T x={x0 + 2} y={(y0 + y1) / 2 + 5} size={14} weight={800} fill={NAT.beta} scale={scale}>
                  β⁻
                </T>
              </>
            )}
          </g>
        );
      })}
      {SERIE.map((n) => {
        const o = synlig(n, s, fase);
        if (o <= 0.02) return null;
        return (
          <g key={n.navn} opacity={o < 1 ? o : undefined}>
            <Boks n={n} x={kol(n.a) - BW / 2} y={rad(n.z) - BH / 2} w={BW} h={BH} scale={scale} size={15} />
          </g>
        );
      })}
      {/* infopanel nede til venstre (tomt område i diagrammet) */}
      {fase > 0 ? (
        <g>
          <rect x={96} y={378} width={300} height={246} rx={10} fill={NAT.halo} stroke={NAT.kant} />
          <T x={114} y={406} size={17} weight={800} scale={scale}>
            {fase + ". " + panel.tittel}
          </T>
          {panel.nuk.map((navn, i) => {
            const n = finn(navn);
            const farge = n.navn === "Rn-222" ? GASS : n.t === "stabil" ? STABIL : NAT.tekst;
            return (
              <g key={navn}>
                <T x={114} y={436 + i * 25} size={15} weight={800} fill={farge} scale={scale}>
                  {navn}
                </T>
                <T x={380} y={436 + i * 25} size={15} weight={600} anchor="end" fill={NAT.dempet} scale={scale}>
                  {n.t === "stabil" ? "stabil" : "T½ " + n.t}
                </T>
              </g>
            );
          })}
          {panel.merk.map((l, i) => (
            <T key={l} x={114} y={436 + panel.nuk.length * 25 + 10 + i * 22} size={15} weight={600} fill={NAT.dempet} scale={scale}>
              {l}
            </T>
          ))}
        </g>
      ) : null}
    </>
  );
}

/* ---------- smal utforming ---------- */
const SBW = 92;
const SBH = 30;
const sx = (z: number) => 14 + (92 - z) * 15;
const sy = (i: number) => 70 + i * 52;

function Smal({ scale, s, fase }: { scale: number; s: S; fase: number }) {
  return (
    <>
      <rect x={4} y={4} width={352} height={852} rx={12} fill={NAT.flate} />
      <T x={14} y={26} size={14} weight={700} fill={NAT.dempet} scale={scale}>
        Atomnummer Z
      </T>
      {[92, 90, 88, 86, 84, 82].map((z) => (
        <g key={z}>
          <line x1={sx(z) + SBW / 2} x2={sx(z) + SBW / 2} y1={52} y2={846} stroke={NAT.kant} strokeWidth={1} strokeDasharray="2 6" />
          <T x={sx(z) + SBW / 2} y={48} size={13} weight={700} anchor="middle" fill={NAT.dempet} scale={scale}>
            {z}
          </T>
        </g>
      ))}
      {SERIE.slice(1).map((n, i) => {
        const fra = SERIE[i];
        const o = synlig(n, s, fase);
        if (o <= 0.02) return null;
        const x0 = sx(fra.z) + SBW / 2;
        const x1 = sx(n.z) + SBW / 2;
        const y0 = sy(i) + SBH;
        const y1 = sy(i + 1);
        return (
          <g key={"p" + n.navn} opacity={o < 1 ? o : undefined}>
            <Henfall x1={x0} y1={y0 + 1} x2={x1} y2={y1 - 1} type={n.henfall!} />
            <T
              x={Math.min(x0, x1) - 8}
              y={(y0 + y1) / 2 + 5}
              size={13}
              weight={800}
              anchor="end"
              fill={n.henfall === "α" ? NAT.alfa : NAT.beta}
              scale={scale}
            >
              {n.henfall}
            </T>
          </g>
        );
      })}
      {SERIE.map((n, i) => {
        const o = synlig(n, s, fase);
        if (o <= 0.02) return null;
        return (
          <g key={n.navn} opacity={o < 1 ? o : undefined}>
            <Boks n={n} x={sx(n.z)} y={sy(i)} w={SBW} h={SBH} scale={scale} size={15} />
            <T x={sx(n.z) + SBW + 8} y={sy(i) + SBH / 2 + 5} size={14} weight={600} fill={NAT.dempet} scale={scale}>
              {n.t === "stabil" ? "stabil" : n.t}
            </T>
          </g>
        );
      })}
    </>
  );
}

export function NatUranserieFigur({
  heading = HEADING,
  caption = CAPTION,
}: {
  heading?: string;
  caption?: string;
}) {
  return (
    <NatStegFigur
      id="nat-uranserie"
      heading={heading}
      caption={caption}
      title={TITLE}
      faser={FASER}
      status={STATUS}
      bilder={BILDER}
      bred="0 0 960 640"
      smal="0 0 360 860"
      keys={[
        { text: "alfahenfall (heltrukket pil)", color: NAT.alfa, kind: "line" },
        { text: "beta-minus-henfall (stiplet pil)", color: NAT.beta, kind: "dash" },
        { text: "radon, en gass (stiplet ramme)", color: GASS, kind: "fill" },
        { text: "stabil kjerne (tykk ramme)", color: STABIL, kind: "fill" },
      ]}
      notes={["Hovedveien i serien. Halveringstidene er avrundet."]}
    >
      {({ small, scale, s, fase }) =>
        small ? <Smal scale={scale} s={s} fase={fase} /> : <Bred scale={scale} s={s} fase={fase} />
      }
    </NatStegFigur>
  );
}
