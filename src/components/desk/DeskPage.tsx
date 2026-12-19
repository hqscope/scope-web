import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

import { ArrowUpRightIcon } from "@/components/icons";
import FaqList, { type FaqItem } from "@/components/site/FaqList";
import PageShell from "@/components/site/PageShell";
import type { NavSection } from "@/components/site/nav";

type DeskPageProps = {
  active: NavSection;
  title: string;
  id?: string;
  description: ReactNode;
  image: StaticImageData;
  actions?: ReactNode;
  children: ReactNode;
};

export function DeskPage({
  active,
  title,
  id,
  description,
  image,
  actions,
  children,
}: DeskPageProps) {
  return (
    <PageShell active={active}>
      <div className="mx-auto max-w-[980px] px-5 pb-16 sm:px-10 sm:pb-24">
        <header className="flex flex-col-reverse items-center gap-4 pt-4 pb-12 text-center md:grid md:grid-cols-[3fr_2fr] md:gap-6 md:py-16 md:text-left">
          <div>
            <h1
              id={id}
              className="text-[clamp(2.25rem,5.3vw,3.5rem)] leading-[1.06] font-[550] tracking-[-0.055em] text-balance"
            >
              {title}
            </h1>
            <div className="mx-auto mt-4 max-w-[43ch] text-[17px] leading-relaxed tracking-[-0.015em] text-pretty text-stone md:mx-0 md:text-[18px]">
              {description}
            </div>
            {actions && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 md:justify-start">
                {actions}
              </div>
            )}
          </div>
          <Image
            src={image}
            alt=""
            sizes="(max-width: 767px) 200px, (max-width: 980px) 37vw, 360px"
            loading="eager"
            quality={90}
            className="h-auto w-[min(56vw,200px)] md:w-full"
          />
        </header>
        <div className="space-y-16 md:space-y-20">{children}</div>
      </div>
    </PageShell>
  );
}

export function DeskSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id}>
      <h2
        id={id}
        className="mb-6 text-[clamp(1.5rem,3.2vw,2rem)] leading-tight font-[550] tracking-[-0.04em] text-balance"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

export function DetailsList({
  items,
}: {
  items: { id?: string; title: string; body: ReactNode }[];
}) {
  return (
    <dl className="space-y-5">
      {items.map(({ id, title, body }) => (
        <div
          key={title}
          id={id}
          className="grid gap-x-8 gap-y-1 text-[16px] leading-[1.65] sm:grid-cols-[minmax(10rem,1fr)_2.6fr]"
        >
          <dt className="font-[550] tracking-[-0.015em]">{title}</dt>
          <dd className="max-w-[64ch] text-stone">{body}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProductQuestions({ items, id = "questions" }: { items: FaqItem[]; id?: string }) {
  return (
    <DeskSection id={id} title="Questions">
      <FaqList items={items} />
    </DeskSection>
  );
}

export function GuideLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="inline-flex min-h-11 items-center gap-1 text-[15px] font-medium tracking-[-0.015em] text-stone hover:text-ink"
    >
      Read the guide <ArrowUpRightIcon className="size-4" />
    </a>
  );
}
