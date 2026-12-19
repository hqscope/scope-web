import type { ReactNode } from "react";

import books from "@/components/desk/guides.webp";
import ArticleShell, { type OutlineItem } from "@/components/site/ArticleShell";
import PageHead from "@/components/site/PageHead";

export default function GuideArticle({
  context,
  title,
  lede,
  outline,
  children,
  end,
}: {
  context: ReactNode;
  title: ReactNode;
  lede: ReactNode;
  outline: OutlineItem[];
  children: ReactNode;
  end?: ReactNode;
}) {
  return (
    <article aria-labelledby="guide-title">
      <PageHead
        image={books}
        section={{ href: "/guides", label: "Guides" }}
        context={context}
        title={<span id="guide-title">{title}</span>}
        lede={lede}
      />
      <ArticleShell outline={outline}>{children}</ArticleShell>
      {end}
    </article>
  );
}

/**
 * A top-level part of a guide: an H2 the outline points at, and its content.
 * The heading carries the outline id, so `#id` links land on it.
 */
export function GuideSection({
  id,
  title,
  children,
}: {
  id: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-12 first:mt-0 sm:mt-14">
      <h2 id={id} className="mt-0">
        {title}
      </h2>
      {children}
    </section>
  );
}

export type GuideListItem = { title: ReactNode; copy: ReactNode };

/**
 * A list of short titles with a sentence or two each: checklists, tips, and
 * what-you-get lists. `terms` sets the title beside its copy on wider
 * screens, for lists whose titles are one or two words.
 */
export function GuideList({ items, terms = false }: { items: GuideListItem[]; terms?: boolean }) {
  return (
    <ul className="my-8 list-none divide-y divide-line border-y border-line pl-0">
      {items.map((item, index) => (
        <li
          key={index}
          className={`m-0 grid gap-1.5 px-0 py-5 ${
            terms ? "sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6" : ""
          }`}
        >
          <strong className="text-[16.5px] font-semibold leading-[1.4] tracking-[-0.01em] text-ink">
            {item.title}
          </strong>
          <span className="text-[16px] leading-[1.65] text-ink-soft">{item.copy}</span>
        </li>
      ))}
    </ul>
  );
}
