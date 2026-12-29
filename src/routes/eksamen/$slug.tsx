import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronDown, ExternalLink } from "lucide-react";
import { Suspense, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Callout } from "@/components/callout";
import { SolutionView } from "@/components/exam/solution-view";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { V2026TaskFigure } from "@/components/exam/v2026/task-figure";
import { H2026_FIGURE_TASKS, H2026TaskFigureLazy } from "@/components/exam/h2026";
import { LosningMarkdown } from "@/components/exam/losning-markdown";
import { NedtrekkPrompt } from "@/components/exam/nedtrekk-prompt";
import "@/components/exam/losning-panel.css";
import { displayPrompt, taskHeading } from "@/lib/eksamen/display";
import { loadExamSet } from "@/lib/eksamen/load";
import type { ExamTask } from "@/lib/eksamen/types";
import type { Solution } from "@/lib/eksamen/solution-types";
import type { ExamLosning } from "@/lib/eksamen/load";
import { v2026FigureBadge, v2026HasFigure } from "@/lib/eksamen/figures/v2026/registry";
import { topicHead } from "@/lib/seo";

type View = "oppgaver" | "losningsforslag";

type ExamSearch = {
  vis?: View;
};

export const Route = createFileRoute("/eksamen/$slug")({
  validateSearch: (search: Record<string, unknown>): ExamSearch => ({
    vis: search.vis === "losningsforslag" ? "losningsforslag" : undefined,
  }),
  loader: async ({ params }) => {
    const data = await loadExamSet(params.slug);
    if (!data) throw notFound();
    return data;
  },
  staleTime: Infinity,
  head: ({ loaderData, params }) => {
    const set = loaderData?.set;
    return topicHead({
      title: set ? `${set.label} · Eksamen` : "Eksamen",
      description: set
        ? set.slug === "v2026"
          ? "Geofag 2 vår 2026: oppgaver med originalfigurer der lisensen tillater det, og egne figurer ellers."
          : `Geofag 2 ${set.label}: oppgaver og løsningsforslag med figurer. Udirs figurer åpnes hos Udir.`
        : "Eksamenssett for Geofag 2.",
      path: `/eksamen/${params.slug}`,
      robots: "noindex, nofollow",
    });
  },
  component: ExamSetPage,
});

function ExamSetPage() {
  const { vis } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { set, solutions, losning } = Route.useLoaderData();
  const view: View = vis === "losningsforslag" ? "losningsforslag" : "oppgaver";

  function setView(next: View) {
    void navigate({
      search: { vis: next === "losningsforslag" ? "losningsforslag" : undefined },
      replace: true,
    });
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex-1">
        <header className="border-b border-border bg-card">
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
            <p className="text-xs font-medium uppercase tracking-wider text-primary">
              <Link to="/eksamen" reloadDocument className="hover:underline">
                Eksamen
              </Link>
              {" · "}
              REA3043
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
              {set.label}
            </h1>
            <p className="mt-4 max-w-2xl text-base text-muted-foreground">
              {set.themes.join(" · ")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {set.officialUrl ? (
                <Button asChild>
                  <a href={set.officialUrl} target="_blank" rel="noreferrer">
                    Åpne hos Udir
                    <ExternalLink className="size-4" />
                  </a>
                </Button>
              ) : null}
              <Button asChild variant="secondary">
                <Link to="/eksamen" reloadDocument>Alle sett</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Visning">
              <Button
                type="button"
                variant={view === "oppgaver" ? "default" : "secondary"}
                onClick={() => setView("oppgaver")}
                aria-pressed={view === "oppgaver"}
              >
                Oppgaver
              </Button>
              <Button
                type="button"
                variant={view === "losningsforslag" ? "default" : "secondary"}
                onClick={() => setView("losningsforslag")}
                aria-pressed={view === "losningsforslag"}
              >
                Løsningsforslag
              </Button>
            </div>
          </div>
        </header>

        <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          {set.officialUrl ? (
            <Callout title="Figurer og fasit">
              <p>
                {/* GeoBOT2 8.12.2026: H2026 og V2026 har egne figurer; de seks eldre settene viser ingen figurer. */}
                {set.slug === "h2026"
                  ? "Figurene i oppgavene er tegnet på nytt etter Udirs eksamensmateriell, og kilden står ved hver figur."
                  : set.slug === "v2026"
                    ? "Figurene er hentet fra Udirs eksamenssett, og kilden står ved hver figur."
                    : "Figurene fra Udir er ikke gjengitt her. Åpne settet hos Udir for å se dem."}
              </p>
              <p>
                {set.fasitSource === "udir"
                  ? "Interaktive nøkler og skrivepunkter er sjekket mot Udirs forhåndssensur og sensorveiledning. Teksten er omskrevet — last ned originalen hos Udir hvis du skal sensurere."
                  : "Udir har ikke lagt ut sensorveiledning for dette settet. Løsningsforslagene er våre egne."}
              </p>
            </Callout>
          ) : (
            <Callout title="Eget øvesett">
              <p>
                Dette settet er skrevet baklengs fra kompetansemålene. Ingen Udir-figur og ingen
                offisiell sensorveiledning. Fasiten er eget forslag, knyttet til kapitlene i
                kartet på eksamensforsiden.
              </p>
            </Callout>
          )}

          {!set.complete ? (
            <Callout title="Ufullstendig sett">
              <p>
                Dette uttrekket dekker ikke alle sidene i Udirs spiller. Resten åpner du i lenken
                over.
              </p>
            </Callout>
          ) : null}

          {view === "oppgaver" ? (
            <>
              {set.intro ? (
                <section className="mt-10 rounded-2xl border border-border bg-card p-5 sm:p-6" aria-labelledby="sett-info">
                  <h2 id="sett-info" className="font-display text-2xl font-medium tracking-tight">
                    Om eksamen
                  </h2>
                  <LosningMarkdown markdown={set.intro} className="mt-3" tableLabel="Om eksamen" />
                </section>
              ) : null}
              {losning ? (
                <p className="mt-8 max-w-2xl text-sm text-muted-foreground">
                  Trykk «Vis løsningsforslag» under en oppgave for å se forslaget til den. Innledning,
                  vekting og kilder står i visningen Løsningsforslag.
                </p>
              ) : null}
              <ol className="mt-10 space-y-8">
                {set.tasks.map((task: ExamTask) => (
                  <TaskCard
                    key={task.number}
                    slug={set.slug}
                    setLabel={set.label}
                    officialUrl={set.officialUrl}
                    task={task}
                    solution={solutions[task.number]}
                    losningMd={losning?.perTask[task.number]}
                  />
                ))}
              </ol>
              {set.sources ? (
                <section className="mt-10" aria-labelledby="sett-kilder">
                  <h2 id="sett-kilder" className="font-display text-2xl font-medium tracking-tight">
                    Kilder i oppgavesettet
                  </h2>
                  <LosningMarkdown markdown={set.sources} className="mt-3 text-sm" tableLabel="Kilder i oppgavesettet" />
                </section>
              ) : null}
            </>
          ) : losning ? (
            <FullLosning losning={losning} label={set.label} />
          ) : (
            <section className="mt-10">
              <h2 className="font-display text-3xl font-medium tracking-tight">Løsningsforslag</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">
                Hver oppgave vises med spørsmålet først, deretter fasit, forklaring og figurer.
              </p>
              <ol className="mt-8 space-y-10">
                {set.tasks.map((task: ExamTask) => (
                  <SolutionCard
                    key={task.number}
                    slug={set.slug}
                    setLabel={set.label}
                    officialUrl={set.officialUrl}
                    task={task}
                    solution={solutions[task.number]}
                  />
                ))}
              </ol>
            </section>
          )}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}

function TaskCard({
  slug,
  setLabel,
  officialUrl,
  task,
  solution,
  losningMd,
}: {
  slug: string;
  setLabel: string;
  officialUrl: string;
  task: ExamTask;
  solution: Solution | undefined;
  losningMd?: string;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  // Nettleserens «finn på siden» åpner et panel med hidden=until-found (beforematch).
  // Da følger knappen etter, slik at aria-expanded stemmer.
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const onMatch = () => setOpen(true);
    el.addEventListener("beforematch", onMatch);
    return () => el.removeEventListener("beforematch", onMatch);
  }, []);
  // React 19 skriver hidden som boolsk attributt (hidden=""), og da skjuler Tailwinds preflight
  // panelet med display:none !important, slik at verken «finn på siden» eller utskrift kan vise det.
  // Derfor settes hidden="until-found" direkte på elementet etter hver rendering når panelet er lukket.
  useLayoutEffect(() => {
    const el = panelRef.current;
    if (el && !open && el.getAttribute("hidden") !== "until-found") el.setAttribute("hidden", "until-found");
  });
  const baseId = useId();
  const buttonId = `${baseId}-knapp`;
  const panelId = `${baseId}-losning`;
  // GeoBOT2 8.12.2026: title-feltet er overskriften i alle sett.
  const heading = task.title.trim() || taskHeading(task.prompt, task.title);

  return (
    <li className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      {task.themeIntro ? (
        <div className="mb-5 rounded-xl border border-primary/30 bg-primary/8 px-4 py-3 text-sm">
          <LosningMarkdown markdown={task.themeIntro} baseLevel={3} tableLabel="Tema" />
        </div>
      ) : null}
      <TaskMeta slug={slug} task={task} heading={heading} />
      <TaskPrompt slug={slug} task={task} officialUrl={officialUrl} />
      <TaskSupplement task={task} sourceLabel={setLabel} />
      <div className="mt-5">
        <Button
          id={buttonId}
          type="button"
          variant="secondary"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Skjul løsningsforslag" : "Vis løsningsforslag"}
          {/* DesignSjekk 8.12.2026: visuelt skjult oppgavenummer gjør knappens og panelets
              tilgjengelige navn unike, også når flere oppgaver har samme tematittel. */}
          <span className="sr-only"> for oppgave {task.number}</span>
          <ChevronDown aria-hidden="true" className={`size-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </Button>
        {/* Løsningen er alltid i DOM. Lukket: skjult med CSS ([hidden] og .losning-panel), slik at
            nettleserens «finn på siden» kan åpne den i nettlesere som støtter hidden=until-found,
            og slik at den vises ved utskrift. */}
        <div
          id={panelId}
          ref={panelRef}
          role="region"
          aria-labelledby={buttonId}
          className="losning-panel"
          {...(open ? {} : ({ hidden: "until-found" } as Record<string, string>))}
        >
          {losningMd ? (
            <LosningBlock markdown={losningMd} tableLabel={`løsningsforslag, oppgave ${task.number}`} />
          ) : (
            <SolutionBlock solution={solution} />
          )}
        </div>
      </div>
    </li>
  );
}

function LosningBlock({ markdown, tableLabel }: { markdown: string; tableLabel?: string }) {
  return (
    <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 px-4 py-4 sm:px-5">
      <p className="text-xs font-medium uppercase tracking-wider text-primary">Løsningsforslag</p>
      {/* DesignSjekk 8.12.2026: «### Oppgave …» i løsnings-md ble h4 rett under oppgavens h2.
          overskriftene løftes ett nivå uten å endre utseendet. */}
      <LosningMarkdown markdown={markdown} baseLevel={3} headingShift={-1} className="mt-2" tableLabel={tableLabel} />
    </div>
  );
}

function FullLosning({ losning, label }: { losning: ExamLosning; label: string }) {
  const title = losning.full.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? "Løsningsforslag";
  return (
    <section className="mt-10" aria-labelledby="losning-tittel">
      <h2 id="losning-tittel" className="font-display text-3xl font-medium tracking-tight">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Vil du se oppgave og løsning sammen, velg Oppgaver og trykk «Vis løsningsforslag» under
        oppgaven.
      </p>
      <div className="mt-8 sm:rounded-2xl sm:border sm:border-border sm:bg-card sm:p-6">
        <LosningMarkdown markdown={losning.full} skipTitle baseLevel={3} tableLabel={label} />
      </div>
    </section>
  );
}

function TaskPrompt({ slug, task, officialUrl }: { slug: string; task: ExamTask; officialUrl: string }) {
  if (!task.prompt.trim()) return <TaskFigure slug={slug} task={task} officialUrl={officialUrl} />;
  if (task.format === "md") {
    const [before, ...rest] = task.prompt.split(FIGURE_MARKER);
    const after = rest.join("\n");
    const figure = <TaskFigure slug={slug} task={task} officialUrl={officialUrl} />;
    return (
      <>
        <LosningMarkdown markdown={before} baseLevel={3} className="mt-4" tableLabel={`oppgave ${task.number}`} />
        {figure}
        {after.trim() ? <LosningMarkdown markdown={after} baseLevel={3} className="mt-4" tableLabel={`oppgave ${task.number}`} /> : null}
      </>
    );
  }
  const preClass =
    "mt-4 whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-sans text-sm leading-relaxed text-foreground/95";
  // V2024 oppgave 2: nedtrekksalternativene vises som en tydelig valgliste (bare visning, teksten er uendret).
  if (task.promptFormat === "nedtrekk") {
    return (
      <>
        <NedtrekkPrompt text={displayPrompt(task.prompt)} className={preClass} />
        <TaskFigure slug={slug} task={task} officialUrl={officialUrl} />
      </>
    );
  }
  return (
    <>
      <pre className={preClass}>{displayPrompt(task.prompt)}</pre>
      <TaskFigure slug={slug} task={task} officialUrl={officialUrl} />
    </>
  );
}

function TaskSupplement({ task, sourceLabel }: { task: ExamTask; sourceLabel: string }): ReactNode {
  if (!task.supplement) return null;
  const whole = task.supplementPart ? task.supplementPart === "hel" : !task.prompt.trim();
  const heading = whole ? "Oppgaveteksten fra Udir" : "Resten av oppgaveteksten fra Udir";
  return (
    <section
      className="mt-5 rounded-xl border border-border bg-muted/40 px-4 py-3"
      aria-label={`${heading}, oppgave ${task.number}`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{heading}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Kilde: Utdanningsdirektoratet, eksamen REA3043 {sourceLabel}
      </p>
      <LosningMarkdown
        markdown={task.supplement}
        figurkort
        className="mt-3 text-sm [overflow-wrap:anywhere]"
        tableLabel={`oppgave ${task.number}`}
      />
    </section>
  );
}

const FIGURE_MARKER = "{{figur}}";

function SolutionCard({
  slug,
  setLabel,
  officialUrl,
  task,
  solution,
}: {
  slug: string;
  setLabel: string;
  officialUrl: string;
  task: ExamTask;
  solution: Solution | undefined;
}) {
  // GeoBOT2 8.12.2026: title-feltet er overskriften i alle sett.
  const heading = task.title.trim() || taskHeading(task.prompt, task.title);

  return (
    <li className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <TaskMeta slug={slug} task={task} heading={heading} />
      <TaskPrompt slug={slug} task={task} officialUrl={officialUrl} />
      <TaskSupplement task={task} sourceLabel={setLabel} />
      <SolutionBlock solution={solution} />
    </li>
  );
}

function TaskMeta({ slug, task, heading }: { slug: string; task: ExamTask; heading: string }) {
  const figureNote =
    slug === "v2026"
      ? v2026FigureBadge(task.number)
      : slug === "h2026" && H2026_FIGURE_TASKS.has(task.number)
        ? " · egen figur"
        : task.needsFigure
          ? " · figur hos Udir"
          : "";
  return (
    <>
      <p className="text-xs uppercase tracking-wider text-muted-foreground">
        Oppgave {task.number}
        {/* Nedtrekksoppgaven vises her bare som statisk valgliste, så «interaktiv» utelates. */}
        {task.promptFormat === "nedtrekk" ? "" : task.kind === "skrive" ? " · skrive" : " · interaktiv"}
        {figureNote}
      </p>
      <h2 className="mt-1 font-display text-2xl font-medium tracking-tight">{heading}</h2>
    </>
  );
}

function TaskFigure({ slug, task, officialUrl }: { slug: string; task: ExamTask; officialUrl: string }) {
  if (slug === "v2026" && v2026HasFigure(task.number)) {
    return <V2026TaskFigure number={task.number} officialUrl={officialUrl} />;
  }
  if (slug === "h2026" && H2026_FIGURE_TASKS.has(task.number)) {
    return (
      <Suspense fallback={<p className="my-8 text-sm text-muted-foreground">Laster figur …</p>}>
        <H2026TaskFigureLazy number={task.number} />
      </Suspense>
    );
  }
  return <FigureHint needsFigure={task.needsFigure} officialUrl={officialUrl} />;
}

function FigureHint({ needsFigure, officialUrl }: { needsFigure: boolean; officialUrl: string }) {
  if (!needsFigure) return null;
  return (
    <p className="mt-3 text-sm text-muted-foreground">
      Udirs figur er ikke lagret her.{" "}
      <a
        href={officialUrl}
        target="_blank"
        rel="noreferrer"
        className="text-primary underline-offset-4 hover:underline"
      >
        Åpne settet hos Udir
      </a>
      .
    </p>
  );
}

function SolutionBlock({ solution }: { solution: Solution | undefined }) {
  return (
    <div className="mt-4">
      {solution ? (
        <SolutionView solution={solution} />
      ) : (
        <p className="rounded-xl border border-border bg-muted/60 px-4 py-3 text-sm">
          Løsningsforslag er ikke skrevet ennå. Bruk temasidene og det offisielle settet.
        </p>
      )}
    </div>
  );
}
