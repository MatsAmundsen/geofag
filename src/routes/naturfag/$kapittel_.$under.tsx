import { createFileRoute, notFound } from "@tanstack/react-router";
import { NaturfagKapittelSide } from "@/components/naturfag/kapittel-side";
import { naturfagKapittel, naturfagUnderkapittel } from "@/lib/naturfag-kapitler";
import { getPost } from "@/lib/posts";
import { topicHead } from "@/lib/seo";

/** `/naturfag/<kapittel>/<underkapittel>`: én H2-blokk fra kapittelteksten, som i Geografi. */
export const Route = createFileRoute("/naturfag/$kapittel_/$under")({
  loader: async ({ params }) => {
    const kap = naturfagKapittel(params.kapittel);
    return { post: kap ? await getPost({ data: kap.slug }) : null };
  },
  head: ({ params }) => {
    const kap = naturfagKapittel(params.kapittel);
    const under = kap ? naturfagUnderkapittel(kap, params.under) : undefined;
    if (!kap || !under) {
      return topicHead({
        title: "Underkapittel ikke funnet · Naturfag",
        description: "Ukjent underkapittel i Naturfag.",
        path: `/naturfag/${params.kapittel}/${params.under}`,
        robots: "noindex",
      });
    }
    const nr = kap.underkapitler.findIndex((u) => u.id === under.id) + 1;
    return topicHead({
      title: `${under.title} · ${kap.title} · Naturfag`,
      description: `${kap.nr}.${nr} ${under.title}: del av Naturfag Vg1, kapitlet «${kap.title}».`,
      path: `/naturfag/${kap.path}/${under.id}`,
    });
  },
  component: NaturfagUnderkapittelRoute,
});

function NaturfagUnderkapittelRoute() {
  const { kapittel, under } = Route.useParams();
  const { post } = Route.useLoaderData();
  const kap = naturfagKapittel(kapittel);
  const u = kap ? naturfagUnderkapittel(kap, under) : undefined;
  if (!kap || !u) throw notFound();
  return <NaturfagKapittelSide kapittel={kap} underkapittel={u} initialPost={post} />;
}
