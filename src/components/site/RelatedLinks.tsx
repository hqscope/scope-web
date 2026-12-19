import type { ReactNode } from "react";

import { DeskSection } from "@/components/desk/DeskPage";
import ReadingList from "@/components/desk/ReadingList";

export type RelatedLink = {
  href: string;
  label: string;
  copy: string;
};

export default function RelatedLinks({ title, links }: { title: string; links: RelatedLink[] }) {
  if (links.length === 0) return null;

  return (
    <div className="reading-width">
      <DeskSection title={title} id="related">
        <ReadingList items={links.map(({ href, label, copy }) => ({ href, title: label, copy }))} />
      </DeskSection>
    </div>
  );
}

export function ArticleClosing({
  title,
  children,
  actions,
}: {
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <section
      className="reading-width grid items-center gap-6 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12"
      aria-labelledby="closing-title"
    >
      <div>
        <h2
          id="closing-title"
          className="text-[clamp(1.6rem,3.2vw,2rem)] leading-tight font-[550] tracking-[-0.04em] text-balance"
        >
          {title}
        </h2>
        <div className="mt-4 max-w-[60ch] space-y-4 text-[16px] leading-relaxed text-stone">
          {children}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 lg:max-w-[22rem] lg:justify-end">
        {actions}
      </div>
    </section>
  );
}
