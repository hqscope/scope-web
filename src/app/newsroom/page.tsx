import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "@/components/seo/JsonLd";
import NewsList from "@/components/site/NewsList";
import { DeskPage } from "@/components/desk/DeskPage";
import newspaper from "@/components/desk/newspaper.webp";
import PreferredSource from "@/components/site/PreferredSource";
import { breadcrumbSchema, itemListSchema, newsroomCollectionSchema } from "@/lib/structured-data";
import { articlePath, newsroomArticles } from "@/lib/newsroom";

export const metadata: Metadata = {
  title: "Scope Newsroom",
  description:
    "Product updates, engineering notes, launch milestones, and release updates for Scope, Lectra, DropBridge, local-first LMS search, and cited AI study workflows.",
  alternates: {
    canonical: "/newsroom",
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  keywords: [
    "Scope blog",
    "Scope newsroom",
    "Lectra updates",
    "Canvas LMS search",
    "Brightspace search",
    "DropBridge",
    "on-device AI",
    "student productivity",
  ],
  openGraph: {
    title: "Scope Newsroom",
    description: "Product updates and engineering notes from the team behind Scope and Lectra.",
    type: "website",
    url: "/newsroom",
  },
  twitter: {
    card: "summary_large_image",
    title: "Scope Newsroom",
    description: "Product updates, engineering notes, and milestones from Scope and Lectra.",
  },
};

const categories = Array.from(new Set(newsroomArticles.map((article) => article.category)));

export default async function NewsroomPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = category && categories.includes(category) ? category : null;

  const visibleArticles = activeCategory
    ? newsroomArticles.filter((article) => article.category === activeCategory)
    : newsroomArticles;

  return (
    <DeskPage
      active="newsroom"
      title="Newsroom"
      description="Release notes, engineering stories, and ideas we’re trying out at Scope."
      image={newspaper}
      actions={
        <>
          <a className="link text-[15px]" href="/feed.xml">
            Subscribe by RSS
          </a>
          <PreferredSource label="Prefer Scope on Google" markedLabel="Preferred on Google" />
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Newsroom", path: "/newsroom" },
          ]),
          newsroomCollectionSchema(newsroomArticles),
          itemListSchema(
            "Scope newsroom posts",
            "/newsroom",
            newsroomArticles.slice(0, 12).map((article) => ({
              name: article.title,
              path: articlePath(article),
            })),
          ),
        ]}
      />

      <section aria-labelledby="archive-title">
        <h2 id="archive-title" className="sr-only">
          {activeCategory ?? "All posts"}
        </h2>
        <nav
          aria-label="Filter posts by topic"
          className="flex flex-wrap gap-x-5 border-b border-line pb-4 sm:gap-x-7"
        >
          {[null, ...categories].map((name) => (
            <Link
              key={name ?? "all"}
              href={name ? `/newsroom?category=${encodeURIComponent(name)}` : "/newsroom"}
              aria-current={name === activeCategory ? "page" : undefined}
              scroll={false}
              className="inline-flex min-h-10 items-center text-[15px] font-medium tracking-[-0.015em] text-stone decoration-red decoration-2 underline-offset-[7px] hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline"
            >
              {name ?? "All posts"}
            </Link>
          ))}
        </nav>
        {visibleArticles.length ? (
          <NewsList articles={visibleArticles} featureFirst />
        ) : (
          <p className="py-10 text-stone">There are no posts yet.</p>
        )}
      </section>
    </DeskPage>
  );
}
