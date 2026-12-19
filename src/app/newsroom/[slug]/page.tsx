import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import JsonLd from "@/components/seo/JsonLd";
import NewsList from "@/components/site/NewsList";
import PageShell from "@/components/site/PageShell";
import PreferredSource from "@/components/site/PreferredSource";
import { articleSchema, breadcrumbSchema, itemListSchema } from "@/lib/structured-data";
import {
  articlePath,
  articleReadingMinutes,
  formatArticleDate,
  getNewsroomArticle,
  newsroomArticles,
} from "@/lib/newsroom";

type NewsroomArticlePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return newsroomArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: NewsroomArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getNewsroomArticle(slug);

  if (!article) {
    return {};
  }

  const path = articlePath(article);

  return {
    title: article.title,
    description: article.description,
    alternates: {
      canonical: path,
      types: {
        "application/rss+xml": "/feed.xml",
      },
    },
    keywords: [...article.keywords, article.category, "Scope", "Lectra"],
    openGraph: {
      title: article.title,
      description: article.description,
      type: "article",
      url: path,
      publishedTime: article.date,
      modifiedTime: article.date,
      section: article.category,
      tags: article.keywords,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
    },
  };
}

export default async function NewsroomArticlePage({ params }: NewsroomArticlePageProps) {
  const { slug } = await params;
  const article = getNewsroomArticle(slug);

  if (!article) {
    notFound();
  }

  const relatedArticles = newsroomArticles
    .filter((candidate) => candidate.slug !== article.slug)
    .filter((candidate) => candidate.category === article.category)
    .slice(0, 3);

  const fallbackRelatedArticles = newsroomArticles
    .filter((candidate) => candidate.slug !== article.slug)
    .slice(0, 3);

  const surfacedRelatedArticles =
    relatedArticles.length > 0 ? relatedArticles : fallbackRelatedArticles;

  const readingMinutes = articleReadingMinutes(article);

  return (
    <PageShell active="newsroom">
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Newsroom", path: "/newsroom" },
            { name: article.title, path: articlePath(article) },
          ]),
          articleSchema(article),
          itemListSchema(
            `Related Scope updates for ${article.title}`,
            articlePath(article),
            surfacedRelatedArticles.map((relatedArticle) => ({
              name: relatedArticle.title,
              path: articlePath(relatedArticle),
            })),
          ),
        ]}
      />

      <article
        aria-labelledby="post-title"
        className="mx-auto max-w-[780px] px-5 py-12 sm:px-10 md:py-20"
      >
        <header className="mb-10">
          <nav className="flex flex-wrap gap-2 text-[15px] text-stone" aria-label="Breadcrumb">
            <Link href="/newsroom" className="hover:text-ink">
              Newsroom
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/newsroom?category=${encodeURIComponent(article.category)}`}
              className="hover:text-ink"
            >
              {article.category}
            </Link>
          </nav>
          <h1
            id="post-title"
            className="mt-6 text-[clamp(2rem,4.6vw,3rem)] leading-[1.1] font-[550] tracking-[-0.046em] text-pretty"
          >
            {article.title}
          </h1>
          <p className="mt-5 text-[19px] leading-relaxed tracking-[-0.015em] text-pretty text-stone">
            {article.lede ?? article.description}
          </p>
          <p className="mt-6 border-b border-line pb-6 text-sm text-stone">
            <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
            {" · "}
            {readingMinutes} min read
          </p>
        </header>
        <div className="prose-scope">
          {article.body.map((block, index) => {
            if (block.type === "list") {
              return (
                <ul key={index}>
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              );
            }

            return <p key={index}>{block.text}</p>;
          })}
        </div>
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-6">
          <Link className="link text-[15px]" href="/newsroom">
            Back to the newsroom
          </Link>
          <PreferredSource label="Prefer Scope on Google" markedLabel="Preferred on Google" />
        </footer>
      </article>
      {surfacedRelatedArticles.length > 0 && (
        <section
          aria-labelledby="post-more-title"
          className="mx-auto max-w-[980px] px-5 pt-8 pb-20 sm:px-10"
        >
          <h2 id="post-more-title" className="mb-4 text-[26px] font-[550] tracking-[-0.04em]">
            {relatedArticles.length > 0 ? `More in ${article.category}` : "More from the newsroom"}
          </h2>
          <NewsList articles={surfacedRelatedArticles} />
          <a href="/feed.xml" className="link mt-6 inline-block text-[15px]">
            Subscribe by RSS
          </a>
        </section>
      )}
    </PageShell>
  );
}
