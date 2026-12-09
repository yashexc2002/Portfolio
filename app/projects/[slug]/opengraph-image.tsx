import { getProjects, getWorkBySlug } from "@/data/work";
import { OG_SIZE, renderComicOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getProjects().map((item) => ({ slug: item.slug }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = getWorkBySlug("project", slug);

  return renderComicOgImage({
    title: item ? item.title : "Project",
    subtitle: item ? item.tagline : "Built by Yash Oberoi",
    badge: "Project",
  });
}
