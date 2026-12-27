import { createFileRoute } from "@tanstack/react-router";
import { TopicLayout } from "@/components/topic-layout";
import { CHAPTER_INGRESS } from "@/lib/chapter-ingress";
import { KILDER } from "@/lib/kilder";
import { GF2_THEMES } from "@/lib/nav";
import { topicHead } from "@/lib/seo";

const tema = GF2_THEMES.find((t) => t.to === "/tema/coriolis")!;

export const Route = createFileRoute("/tema/coriolis")({
  loader: async () => {
    const { loadChapterPost } = await import("@/lib/chapter-posts");
    return { post: await loadChapterPost("coriolis") };
  },
  head: () =>
    topicHead({
      title: `${tema.title} · Geofag 2`,
      description: tema.blurb,
      path: "/tema/coriolis",
    }),
  component: CoriolisPage,
});

function CoriolisPage() {
  const { post } = Route.useLoaderData();
  return (
    <TopicLayout
      kicker="Atmosfæren og havets dynamikk"
      title="Corioliseffekten"
      banner="/images/banner-coriolis.jpg"
      bannerAlt="Jorda med spiralformede syklonskyer"
      prev={{ to: "/tema/vindsystemet", label: "Forrige: Det globale vindsystemet" }}
      next={{ to: "/tema/vaerkart", label: "Neste: Værkart" }}
      kilder={KILDER.coriolis}
      lead={CHAPTER_INGRESS["coriolis"]}
      posterSlug="coriolis"
      post={post}
      bodyMode="poster"
    >
      {null}
    </TopicLayout>
  );
}
