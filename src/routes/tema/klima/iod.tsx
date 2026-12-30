import { createFileRoute } from "@tanstack/react-router";
import { TopicLayout } from "@/components/topic-layout";
import { KILDER } from "@/lib/kilder";
import { topicHead } from "@/lib/seo";

const LEAD =
  "IOD er den vedvarende forskjellen i havtemperatur mellom vest og øst i den tropiske delen av Det indiske hav. I positiv fase er vest varmere og øst kjøligere.";

export const Route = createFileRoute("/tema/klima/iod")({
  loader: async () => {
    const { loadChapterPost } = await import("@/lib/chapter-posts");
    return { post: await loadChapterPost("iod") };
  },
  head: () =>
    topicHead({
      title: "IOD: Den indiske hav-dipolen · Geofag 2",
      description:
        "Den indiske hav-dipolen: positiv og negativ fase, virkninger rundt Det indiske hav og koblingen til jetstrømmene.",
      path: "/tema/klima/iod",
    }),
  component: IodPage,
});

function IodPage() {
  const { post } = Route.useLoaderData();
  return (
    <TopicLayout
      kicker="Geofag 2 · Klimasystemet"
      title="IOD: Den indiske hav-dipolen"
      lead={LEAD}
      banner="/images/banner-hav.jpg"
      bannerAlt="Havoverflate sett ovenfra"
      prev={{ to: "/tema/klima/nao", label: "Forrige: NAO" }}
      next={{ to: "/tema/klima/amoc", label: "Neste: AMOC" }}
      kilder={KILDER.iod}
      kilderSorter={false}
      posterSlug="iod"
      post={post}
      bodyMode="poster"
    >
      {null}
    </TopicLayout>
  );
}
