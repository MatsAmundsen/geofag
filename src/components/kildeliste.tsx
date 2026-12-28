import type { Kilde } from "@/lib/kilder";

/** APA: samme forfatter sorteres alfabetisk, og u.å. kommer før daterte verk. */
function sammenlignKilder(a: Kilde, b: Kilde): number {
  const nokkel = (kilde: Kilde): [string, string, string] => {
    const i = kilde.prefix.search(/\s\((?:u\.å\.|\d{4})/);
    const forfatter = i === -1 ? kilde.prefix : kilde.prefix.slice(0, i);
    const rest = i === -1 ? "" : kilde.prefix.slice(i);
    return [forfatter, rest.startsWith(" (u.å.") ? `0${rest}` : `1${rest}`, kilde.italic];
  };
  const x = nokkel(a);
  const y = nokkel(b);
  for (let n = 0; n < 3; n++) {
    const c = x[n]!.localeCompare(y[n]!, "nb", { sensitivity: "base" });
    if (c !== 0) return c;
  }
  return 0;
}

export function Kildeliste({
  kilder,
  bilde,
  sorter = true,
}: {
  kilder: readonly Kilde[];
  /** Kreditt for sidens bannerbilde, under lista. */
  bilde?: { tekst: string; href?: string };
  /** Når false, vises lista i den rekkefølgen kildene er gitt. */
  sorter?: boolean;
}) {
  if (kilder.length === 0) return null;

  const sorted = sorter ? [...kilder].sort(sammenlignKilder) : [...kilder];

  return (
    <section className="mt-14 border-t border-border pt-8" aria-labelledby="kildeliste-heading">
      <h2 id="kildeliste-heading" className="font-display text-2xl font-medium tracking-tight">
        Kildeliste
      </h2>
      <ol className="mt-5 list-none space-y-3 text-sm leading-relaxed text-foreground/90">
        {sorted.map((kilde) => (
          <li key={`${kilde.prefix}${kilde.italic}`} className="pl-8 -indent-8">
            {kilde.prefix}
            <span className="italic">{kilde.italic}</span>
            {kilde.suffix}
            {kilde.href ? (
              <>
                {" "}
                <a
                  href={kilde.href}
                  className="break-all text-primary underline decoration-1 underline-offset-[0.18em] hover:decoration-2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {kilde.href}
                </a>
              </>
            ) : null}
          </li>
        ))}
      </ol>
      {bilde ? (
        <p className="mt-6 pl-8 -indent-8 text-sm leading-relaxed text-foreground/90">
          {bilde.tekst}
          {bilde.href ? (
            <>
              {" "}
              <a
                href={bilde.href}
                className="break-all text-primary underline decoration-1 underline-offset-[0.18em] hover:decoration-2"
                target="_blank"
                rel="noopener noreferrer"
              >
                {bilde.href}
              </a>
            </>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}
