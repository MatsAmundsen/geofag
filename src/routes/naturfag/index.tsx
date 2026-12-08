import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  NATURFAG_BILDER,
  NATURFAG_KAPITLER,
  NATURFAG_PLANLAGT,
  naturfagAksentStil,
} from "@/lib/naturfag-kapitler";
import { topicHead } from "@/lib/seo";

export const Route = createFileRoute("/naturfag/")({
  head: () =>
    topicHead({
      title: "Naturfag",
      description:
        "Naturfag Vg1 studieforberedende (LK20): radioaktivitet, bølger, arv, bioteknologi, kjemi, helse og naturvitenskapelige arbeidsmåter, med fagtekst, figurer og oppgaver med fasit.",
      path: "/naturfag",
    }),
  component: NaturfagOversikt,
});

function NaturfagOversikt() {
  type Rad = {
    nr: number;
    kap?: (typeof NATURFAG_KAPITLER)[number];
    plan?: (typeof NATURFAG_PLANLAGT)[number];
  };
  const alle: Rad[] = [
    ...NATURFAG_KAPITLER.map((k): Rad => ({ nr: k.nr, kap: k })),
    ...NATURFAG_PLANLAGT.map((p): Rad => ({ nr: p.nr, plan: p })),
  ].sort((a, b) => a.nr - b.nr);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#kapitler"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Hopp til kapitler
      </a>
      <SiteHeader />
      <main className="flex-1">
        <section className="relative isolate min-h-[64vh] overflow-hidden">
          {/* Banner: midlertidig plassholder-SVG til DesignBOT leverer naturfag-banner.svg (samme filnavn). */}
          <img
            src={NATURFAG_BILDER.banner}
            alt=""
            width={1792}
            height={1008}
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
          <div className="relative mx-auto flex min-h-[64vh] max-w-6xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">
              Naturfag · NAT01-05 · Vg1 studieforberedende · LK20
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium tracking-tight sm:text-6xl">
              Fra atomkjernen til livets byggesteiner.
            </h1>
            <p className="mt-5 max-w-2xl text-base text-foreground/90 sm:text-lg">
              Naturfag handler om å forstå naturen med modeller, målinger og forsøk. Her bygger vi opp
              kapitler for Naturfag Vg1 med fagtekst, figurer, Innblikk-bokser og oppgaver med fasit.
              Vi starter med radioaktivitet, og flere kapitler kommer.
            </p>
          </div>
        </section>

        <section aria-labelledby="slik-arbeider-vi" className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <div className="max-w-2xl">
            <h2 id="slik-arbeider-vi" className="font-display text-3xl font-medium tracking-tight">
              Slik arbeider vi i naturfag
            </h2>
            <p className="mt-3 text-muted-foreground">
              Vi stiller spørsmål, lager hypoteser og tester dem mot målinger. Tall og enheter henter vi
              fra faglige kilder som DSA, Store norske leksikon og internasjonale databaser, og hver
              påstand har en kilde. Kildelista står nederst i hvert kapittel.
            </p>
          </div>
        </section>

        <section id="kapitler" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-medium tracking-tight">Kapitler</h2>
            <p className="mt-3 text-muted-foreground">
              Hvert kapittel starter med kompetansemålene og en konkret fortelling. Kapitlet avsluttes
              med oppsummering, begreper, spørsmål, oppgaver med fasit og quiz.
            </p>
          </div>

          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {alle.map((rad) =>
              rad.kap ? (
                <li key={rad.kap.path} className="geo-aksent" style={naturfagAksentStil(rad.kap)}>
                  <Link
                    to="/naturfag/$kapittel"
                    params={{ kapittel: rad.kap.path }}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40"
                  >
                    <div className="relative aspect-photo overflow-hidden">
                      <img
                        src={rad.kap.kortbilde}
                        alt={rad.kap.kortbildeAlt}
                        width={1600}
                        height={900}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div aria-hidden="true" className="h-1 bg-[var(--kap-aksent)]" />
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">
                        <span className="font-medium text-[var(--kap-aksent)]">Kapittel {rad.nr}</span>
                        {" · "}
                        {rad.kap.kicker} · {rad.kap.maal.join(", ")}
                      </p>
                      <h3 className="font-display text-2xl font-medium tracking-tight">{rad.kap.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{rad.kap.blurb}</p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-3 text-sm text-primary">
                        Åpne kapittel
                        <ArrowRight className="size-4" />
                      </span>
                    </div>
                  </Link>
                </li>
              ) : rad.plan ? (
                <li
                  key={`plan-${rad.nr}`}
                  className="flex flex-col gap-2 rounded-2xl border border-dashed border-border bg-card/50 p-5"
                >
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">
                    Kapittel {rad.nr} · kommer · {rad.plan.maal.join(", ")}
                  </p>
                  <h3 className="font-display text-xl font-medium tracking-tight text-foreground/80">
                    {rad.plan.title}
                  </h3>
                </li>
              ) : null,
            )}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
