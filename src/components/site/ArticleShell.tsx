"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { ChevronIcon } from "./Icons";

export type OutlineItem = { id: string; label: string };

export default function ArticleShell({
  outline,
  children,
}: {
  outline: OutlineItem[];
  children: ReactNode;
}) {
  const [current, setCurrent] = useState(outline[0]?.id);
  const navigation = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const headings = outline
      .map(({ id }) => document.getElementById(id))
      .filter((heading) => heading !== null);

    function trackSection() {
      const bottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const section = bottom
        ? headings.at(-1)
        : headings.findLast((heading) => heading.getBoundingClientRect().top <= 104);
      setCurrent((section ?? headings[0])?.id);
    }

    trackSection();
    window.addEventListener("scroll", trackSection, { passive: true });
    window.addEventListener("resize", trackSection);
    return () => {
      window.removeEventListener("scroll", trackSection);
      window.removeEventListener("resize", trackSection);
    };
  }, [outline]);

  useEffect(() => {
    const list = navigation.current;
    const link = list?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!list || !link) return;
    if (link.offsetTop < list.scrollTop) list.scrollTop = link.offsetTop;
    if (link.offsetTop + link.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = link.offsetTop + link.offsetHeight - list.clientHeight;
    }
  }, [current]);

  const links = outline.map(({ id, label }) => (
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={current === id ? "location" : undefined}
        onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
        className="relative block py-2 pl-4 text-[15px] leading-snug text-stone hover:text-ink aria-[current=location]:text-ink lg:py-1.5 lg:text-[14px]"
      >
        {current === id && (
          <span className="absolute top-[1.08em] left-px size-1.5 rounded-full bg-red lg:top-[0.9em]" />
        )}
        {label}
      </a>
    </li>
  ));

  return (
    <div className="reading-width pb-14 md:pb-20">
      <div className="grid gap-y-8 border-t border-line pt-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start lg:gap-x-16 lg:pt-12">
        <details className="group border-b border-line pb-5 lg:hidden">
          <summary className="flex min-h-8 cursor-pointer list-none items-center justify-between text-[15px] font-medium [&::-webkit-details-marker]:hidden">
            On this page
            <ChevronIcon className="transition-transform group-open:rotate-180" />
          </summary>
          <ol className="mt-3">{links}</ol>
        </details>
        <div className="prose-scope min-w-0">{children}</div>
        <nav aria-label="On this page" className="sticky top-12 hidden lg:block">
          <p className="mb-3 pl-4 text-[14px] font-[550]">On this page</p>
          <ol className="relative max-h-[calc(100dvh-8rem)] overflow-y-auto pr-1" ref={navigation}>
            {links}
          </ol>
        </nav>
      </div>
    </div>
  );
}
