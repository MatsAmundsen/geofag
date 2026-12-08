import { createFileRoute, notFound } from "@tanstack/react-router";
import { NaturfagKapittelSide } from "@/components/naturfag/kapittel-side";
import { naturfagKapittel } from "@/lib/naturfag-kapitler";
import { getPost } from "@/lib/posts";
import { topicHead } from "@/lib/seo";

export const Route = createFileRoute("/naturfag/$kapittel")({
  // SSR: fagteksten skal stå i HTML-en. Ukjent kapittel → null.
  loader: async ({ params }) => {
    const kap = naturfagKapittel(params.kapittel);
    return { post: kap ? await getPost({ data: kap.slug }) : null };
  },
  head: ({ params }) => {
    const kap = naturfagKapittel(params.kapittel);
    if (!kap) {
      return topicHead({
        title: "Kapittel ikke funnet · Naturfag",
        description: "Ukjent Naturfag-kapittel.",
        path: `/naturfag/${params.kapittel}`,
        robots: "noindex",
      });
    }
    return topicHead({
      title: `${kap.title} · Naturfag`,
      description: kap.blurb,
      path: `/naturfag/${kap.path}`,
    });
  },
  component: NaturfagKapittelRoute,
});

function NaturfagKapittelRoute() {
  const { kapittel } = Route.useParams();
  const { post } = Route.useLoaderData();
  const kap = naturfagKapittel(kapittel);
  if (!kap) throw notFound();
  return <NaturfagKapittelSide kapittel={kap} initialPost={post} />;
}
