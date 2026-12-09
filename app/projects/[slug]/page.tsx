import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WorkDetail from "@/components/WorkDetail";
import {
  getNextWorkItem,
  getProjects,
  getWorkBySlug,
} from "@/data/work";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getProjects().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getWorkBySlug("project", slug);

  if (!item) {
    return {
      title: "Project not found",
      description: "The requested project could not be found.",
    };
  }

  return {
    title: item.title,
    description: item.tagline,
    openGraph: {
      title: `${item.title} — Yash Oberoi`,
      description: item.tagline,
      images: item.cover ? [item.cover] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = getWorkBySlug("project", slug);

  if (!item) {
    notFound();
  }

  const nextItem = getNextWorkItem(item);
  return <WorkDetail item={item} nextItem={nextItem} />;
}
