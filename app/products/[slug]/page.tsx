import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WorkDetail from "@/components/WorkDetail";
import {
  getNextWorkItem,
  getProducts,
  getWorkBySlug,
} from "@/data/work";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getProducts().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getWorkBySlug("product", slug);

  if (!item) {
    return {
      title: "Product not found",
      description: "The requested product could not be found.",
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

async function ProductDetailContent({ params }: Props) {
  const { slug } = await params;
  const item = getWorkBySlug("product", slug);

  if (!item) {
    notFound();
  }

  const nextItem = getNextWorkItem(item);
  return <WorkDetail item={item} nextItem={nextItem} />;
}

export default function ProductDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <ProductDetailContent params={params} />
    </Suspense>
  );
}