import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ThemeToggle } from "@/components/theme-toggle";
import { Kildeliste } from "@/components/kildeliste";
import { PosterBody } from "@/components/poster-body";
import { NaturfagInnhold } from "@/components/naturfag/innhold-nav";
import { sliceGeografiUnderkapittel } from "@/lib/geografi-seksjon";
import { KILDER_NATURFAG } from "@/lib/kilder-naturfag";
import {
  NATURFAG_BILDER,
  NATURFAG_KAPITLER,
  naturfagAksentStil,
  naturfagHeadingAliases,
  type NaturfagKapittel,
  type NaturfagUnderkapittel,
} from "@/lib/naturfag-kapitler";
import { getPost, type Post } from "@/lib/posts";

/**
 * Kapittelside for Naturfag, samme mal som GeografiKapittelSide (PR #319/#323):
 * header med aksentfarge, innholdsnavigasjon, PosterBody med Innblikk-bokser og
 * overskriftsankere, kildeliste og forrige/neste. Naturfag har ennå ikke bannerfoto,
 * så headeren er en rolig gradient i kapittelfargen.
 */
export function NaturfagKapittelSide({
  kapittel,
  underkapittel,
  initialPost = null,
}: {
  kapittel: NaturfagKapittel;
  underkapittel?: NaturfagUnderkapittel;
  initialPost?: Post | null;
}) {
  const index = NATURFAG_KAPITLER.findIndex((k) => k.path === kapittel.path);
  const kapNr = kapittel.nr;
  const underIndex = underkapittel
    ? kapittel.underkapitler.findIndex((u) => u.id === underkapittel.id)
    : -1;
  const forrigeUnder = underIndex > 0 ? kapittel.underkapitler[underIndex - 1] : undefined;
  const nesteUnder =
    underIndex >= 0 && underIndex < kapittel.underkapitler.length - 1
      ? kapittel.underkapitler[underIndex + 1]
      : undefined;
  const prev = index > 0 ? NATURFAG_KAPITLER[index - 1] : undefined;
  const next =
    index >= 0 && index < NATURFAG_KAPITLER.length - 1 ? NATURFAG_KAPITLER[index + 1] : undefined;
  const kilder = KILDER_NATURFAG[kapittel.slug] ?? [];

  const [post, setPost] = useState<Post | null>(initialPost);
  useEffect(() => {
    if (initialPost) setPost(initialPost);
  }, [initialPost]);
  useEffect(() => {
    let cancelled = false;
    void getPost({ data: kapittel.slug }).then((fresh) => {
      if (cancelled || !fresh) return;
      setPost((current) =>
        current &&
        current.bodyMarkdown === fresh.bodyMarkdown &&
        current.updatedAt === fresh.updatedAt
          ? current
          : fresh,
      );
    });
    return () => {
      cancelled = true;
    };
  }, [kapittel.slug]);

  const body = post?.bodyMarkdown
    ? underkapittel
      ? (sliceGeografiUnderkapittel(post.bodyMarkdown, underkapittel.title)
          ?.replace(/^## .*\n+/, "")
          .replace(/^(#{3,6})(?=[ \t])/gm, (hashes) => hashes.slice(1)) ?? null)
      : post.bodyMarkdown
    : null;
  const mangler = Boolean(post?.bodyMarkdown) && body === null;

  useEffect(() => {
    if (!body || typeof window === "undefined" || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [body]);

  return (
    <div className="kapittel-lys geo-aksent flex min-h-dvh flex-col" style={naturfagAksentStil(kapittel)}>
      <a
        href="#innhold"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Hopp til innhold
      </a>
      <SiteHeader />
      <main id="innhold" className="flex-1">
        <header className="relative isolate min-h-[23rem] overflow-hidden sm:min-h-[27rem]">
          {/* Banner: midlertidig plassholder-SVG til DesignBOT leverer naturfag-banner.svg (samme filnavn).
              Samme overlegg som Geografi-kapitlene, så tittelen er lesbar i både lyst og mørkt tema. */}
          <img
            src={NATURFAG_BILDER.banner}
            alt=""
            width={1792}
            height={1008}
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-background/25 lys:from-background lys:from-25% lys:via-background/88 lys:to-background/30" />
          <div className="relative mx-auto flex min-h-[23rem] max-w-4xl flex-col px-4 pb-12 pt-3 sm:min-h-[27rem] sm:px-6 sm:pt-4">
            <div className="flex shrink-0 justify-end">
              <ThemeToggle />
            </div>
            <div className="mt-auto pt-6">
              {underkapittel ? (
                <nav aria-label="Brødsmuler" className="self-start">
                  <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2 rounded-md bg-background px-2 py-0.5 text-xs font-medium uppercase tracking-wider text-[var(--kap-aksent)]">
                    <li>
                      <Link to="/naturfag" className="inline-flex min-h-6 items-center underline-offset-4 hover:underline">
                        Naturfag
                      </Link>
                    </li>
                    <li aria-hidden="true">·</li>
                    <li>
                      <Link
                        to="/naturfag/$kapittel"
                        params={{ kapittel: kapittel.path }}
                        className="inline-flex min-h-6 items-center underline-offset-4 hover:underline"
                      >
                        Kapittel {kapNr}: {kapittel.title}
                      </Link>
                    </li>
                    <li aria-hidden="true">·</li>
                    <li aria-current="page">
                      {kapNr}.{underIndex + 1}
                    </li>
                  </ol>
                </nav>
              ) : (
                <p className="inline-flex items-center gap-1.5 self-start rounded-md bg-background px-2 py-0.5 text-xs font-medium uppercase tracking-wider text-[var(--kap-aksent)]">
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--kap-aksent)]" />
                  Naturfag · Kapittel {kapNr} · {kapittel.kicker}
                </p>
              )}
              <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
                {underkapittel ? underkapittel.title : kapittel.title}
              </h1>
              {underkapittel ? null : (
                <p className="mt-4 max-w-2xl text-base text-foreground/90 sm:text-lg">{kapittel.blurb}</p>
              )}
              <p className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">
                NAT01-05 · {kapittel.maal.join(" · ")}
                {kapittel.status === "utkast" ? " · utkast" : ""}
              </p>
            </div>
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-[var(--kap-aksent)]" />
        </header>

        <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          {kapittel.tekstKlar ? <NaturfagInnhold kapittel={kapittel} aktiv={underkapittel?.id} /> : null}

          {mangler ? (
            <p className="mt-10 rounded-2xl border border-border bg-card p-5 text-sm">
              Fant ikke denne delen i kapittelteksten.{" "}
              <Link
                to="/naturfag/$kapittel"
                params={{ kapittel: kapittel.path }}
                className="text-primary underline underline-offset-4"
              >
                Les hele kapitlet
              </Link>
              .
            </p>
          ) : null}

          {body ? (
            <section className="prose-geofag mt-10">
              <PosterBody headingAnchors innblikk headingIdAlias={naturfagHeadingAliases(kapittel)}>
                {body}
              </PosterBody>
            </section>
          ) : null}

          {kilder.length > 0 ? (
            <section className="mt-10">
              <Kildeliste kilder={kilder} />
            </section>
          ) : null}

          {underkapittel ? (
            <nav
              className="mt-12 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between"
              aria-label="Underkapittelnavigasjon"
            >
              {forrigeUnder ? (
                <Link
                  to="/naturfag/$kapittel/$under"
                  params={{ kapittel: kapittel.path, under: forrigeUnder.id }}
                  className="inline-flex items-center gap-2 text-sm text-primary"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Forrige: {forrigeUnder.title}
                </Link>
              ) : (
                <Link
                  to="/naturfag/$kapittel"
                  params={{ kapittel: kapittel.path }}
                  className="inline-flex items-center gap-2 text-sm text-primary"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Til kapitlet: {kapittel.title}
                </Link>
              )}
              {nesteUnder ? (
                <Link
                  to="/naturfag/$kapittel/$under"
                  params={{ kapittel: kapittel.path, under: nesteUnder.id }}
                  className="inline-flex items-center gap-2 text-sm text-primary sm:ml-auto"
                >
                  Neste: {nesteUnder.title}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link
                  to="/naturfag/$kapittel"
                  params={{ kapittel: kapittel.path }}
                  hash="oppsummering"
                  className="inline-flex items-center gap-2 text-sm text-primary sm:ml-auto"
                >
                  Oppsummering og oppgaver
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </nav>
          ) : (
            <nav
              className="mt-12 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between"
              aria-label="Kapittelnavigasjon"
            >
              {prev ? (
                <Link
                  to="/naturfag/$kapittel"
                  params={{ kapittel: prev.path }}
                  className="inline-flex items-center gap-2 text-sm text-primary"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Forrige: {prev.title}
                </Link>
              ) : (
                <Link to="/naturfag" className="inline-flex items-center gap-2 text-sm text-primary">
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Til oversikten
                </Link>
              )}
              {next ? (
                <Link
                  to="/naturfag/$kapittel"
                  params={{ kapittel: next.path }}
                  className="inline-flex items-center gap-2 text-sm text-primary sm:ml-auto"
                >
                  Neste: {next.title}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link to="/naturfag" className="inline-flex items-center gap-2 text-sm text-primary sm:ml-auto">
                  Til oversikten
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
