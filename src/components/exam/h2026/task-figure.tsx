import { useId } from "react";
import { FigureFrame } from "@/components/figure-frame";
import { H2026_FIGURES, type H2026Svg } from "@/components/exam/h2026/figurer.generated";

/** Kildelinjene fra side 30 i Udirs oppgavesett H2026, ordrett. */
const UDIR_SOURCE: Record<number, string> = {
  3: "Pennsylvania State University (u.å.). Albedo. https://courses.ems.psu.edu/earth103/node/1002",
  5: "Earth nullschool net. (07.04.2026)",
  6: "Globalbedo.org. (08.04.2026)",
  8: "climate-data.org",
  9: "Barthel, K. (2024). Stillehavet. https://snl.no/Stillehavet (10.04.2026)",
  12: "The Geospatial Information Authority of Japan. https://www.gsi.go.jp/ENGLISH/ (15.06.2026)",
  13: "Utdanningsdirektoratet (2026)",
  18: "NASA (2015). The Sunspot Cycle. (27.03.2026)",
  19: "ERC (2026). Progression of solar cycle 25. https://helioforecast.space/solarcycle (27.03.2026)",
  21: "Utdanningsdirektoratet (2026)",
  22: "Utdanningsdirektoratet (2026), foto",
  24: "Kartverket. https://snl.no/Nordland (13.06.2026). Modifisert av Udir. NLOD.",
};
/** Figurer med kart bruker Natural Earth-kystlinjer. */
const USES_MAP = new Set(["h2026-3", "h2026-5", "h2026-6", "h2026-8", "h2026-9a", "h2026-12a", "h2026-12b", "h2026-12c", "h2026-12d", "h2026-12e", "h2026-13", "h2026-24"]);
const EXTRA_NOTE: Record<string, string> = {
  "h2026-8": "Bokstavene A–F er lagt til av Geofag.com. I diagram B–F er kurvene mellom de avleste største og minste verdiene glattet, så måneder uten avlest verdi er omtrentlige. I diagram A (Bluff) er nedbøren jevn hele året; den skraverte toppen av søylene viser spennet mellom laveste og høyeste avleste nedbør, uten sesong.",
  "h2026-9c": "Isopyknalene er regnet ut med tilstandslikningen for sjøvann (EOS-80) ved overflatetrykk.",
  "h2026-12c": "Bare trykksentre med kjent plassering er tegnet. Stasjonsplott og isobarer er ikke med.",
  "h2026-12d": "Bare trykksentre med kjent plassering er tegnet. Isobarer er ikke med.",
  "h2026-12e": "Bare trykksentre med kjent plassering er tegnet. Isobarer er ikke med.",
  "h2026-18": "Kurven er skjematisk: Den går gjennom de avleste toppene og bruker en jevn 11-årssyklus mellom dem. Årene før 1645 er ikke avlest.",
};

const linkify = (s: string) => {
  const m = s.match(/https?:\/\/\S+/);
  if (!m) return s;
  const [url] = m;
  const i = s.indexOf(url);
  return (
    <>
      {s.slice(0, i)}
      <a href={url} target="_blank" rel="noreferrer" className="text-primary underline decoration-1 underline-offset-2 hover:decoration-2 break-words">
        {url}
      </a>
      {s.slice(i + url.length)}
    </>
  );
};

function Svg({ fig }: { fig: H2026Svg }) {
  const uid = useId().replace(/:/g, "");
  const titleId = `${uid}-t`;
  const descId = `${uid}-d`;
  // ID-ene inne i SVG-en (mønstre, klipp) gjøres unike per forekomst.
  const body = fig.body.replace(/id="([^"]+)"/g, `id="${uid}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${uid}-$1)`);
  return (
    <svg
      viewBox={`0 0 ${fig.w} ${fig.h}`}
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      className="mx-auto block h-auto w-full"
      style={{ minWidth: fig.minWidth, maxWidth: fig.w * 1.25 }}
    >
      <title id={titleId}>{fig.title}</title>
      <desc id={descId}>{fig.desc}</desc>
      <g dangerouslySetInnerHTML={{ __html: body }} />
    </svg>
  );
}

export function H2026TaskFigure({ number }: { number: number }) {
  const list = H2026_FIGURES[number];
  if (!list?.length) return null;
  return (
    <>
      {list.map((fig) => (
        <FigureFrame
          key={fig.id}
          heading={`Figur til oppgave ${number}: ${fig.heading}`}
          scroll
          caption={
            <>
              {fig.id === "h2026-22"
                ? "Egen illustrasjon, tegnet av Geofag.com ut fra beskrivelsen av Udirs foto. Dette er ikke Udirs foto. "
                : "Egen figur, tegnet på nytt av Geofag.com fra verdier avlest i Udirs figur. Dette er ikke Udirs figur. "}
              {EXTRA_NOTE[fig.id] ? `${EXTRA_NOTE[fig.id]} ` : ""}
              <span className="mt-2 block">Kilde (Udir-settet): {linkify(UDIR_SOURCE[number] ?? "Utdanningsdirektoratet (2026)")}</span>
              {USES_MAP.has(fig.id) ? (
                <span className="mt-1 block">
                  Kart: Natural Earth (u.å.), offentlig eiendom, bearbeidet av Geofag.com.
                </span>
              ) : null}
            </>
          }
        >
          <Svg fig={fig} />
        </FigureFrame>
      ))}
    </>
  );
}
