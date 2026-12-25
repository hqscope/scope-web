"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { Logo } from "@/components/logo";
import StoreLink from "@/components/seo/StoreLink";
import SiteSearch from "./SiteSearch";
import { ChevronIcon } from "./Icons";
import { appLinks, earlyLinks, headerLinks, type HeaderCta, type NavSection } from "./nav";

export default function Header({ active, cta }: { active: NavSection; cta?: HeaderCta }) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      const panel = menu.current;
      if (panel?.open && event.target instanceof Node && !panel.contains(event.target)) {
        panel.open = false;
      }
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  function closeMenu() {
    if (menu.current) menu.current.open = false;
  }

  const pages = headerLinks.map(({ href, label, section }) => (
    <Link
      key={href}
      href={href}
      onClick={closeMenu}
      aria-current={active === section ? "page" : undefined}
      className="flex min-h-11 items-center transition-colors hover:text-ink aria-[current=page]:text-ink max-md:px-3"
    >
      {label}
    </Link>
  ));

  return (
    <header className="relative z-30">
      <div className="mx-auto flex h-[72px] max-w-[1296px] items-center justify-between px-5 sm:px-10 md:h-20">
        <Link href="/" aria-label="Scope home" className="inline-flex items-center py-2">
          <Logo />
        </Link>
        <nav
          aria-label="Main"
          className="flex items-center gap-4 text-[15px] font-medium tracking-[-0.02em] text-stone md:gap-9"
        >
          <details
            ref={menu}
            className="group relative"
            onKeyDown={(event) => {
              if (event.key === "Escape" && event.currentTarget.open) {
                event.currentTarget.open = false;
                event.currentTarget.querySelector("summary")?.focus();
              }
            }}
            onBlur={(event) => {
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                event.currentTarget.open = false;
              }
            }}
          >
            <summary
              className={`flex min-h-11 cursor-pointer list-none items-center gap-1 transition-colors group-open:text-ink hover:text-ink [&::-webkit-details-marker]:hidden ${appLinks.some((item) => item.section === active) ? "text-ink" : ""}`}
            >
              <span className="hidden md:inline">Apps</span>
              <span className="md:hidden">Menu</span>
              <ChevronIcon size={16} className="transition-transform group-open:rotate-180" />
            </summary>
            <div className="absolute top-full -right-2 max-h-[calc(100dvh-5rem)] w-[min(18rem,90vw)] overflow-y-auto rounded-[18px] border border-line bg-paper p-2 shadow-[0_12px_40px_rgba(36,30,24,0.09)] md:-left-4">
              {appLinks.map(({ href, name, section, platform }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={closeMenu}
                  aria-current={active === section ? "page" : undefined}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-[10px] px-3 text-ink hover:bg-wash aria-[current=page]:bg-wash"
                >
                  {name}
                  <span className="text-[13px] font-normal text-stone">{platform}</span>
                </Link>
              ))}
              <div className="mt-2 border-t border-line pt-2">
                {earlyLinks.map(({ href, name, description, status }) => (
                  <a
                    key={href}
                    href={href}
                    onClick={closeMenu}
                    className="block rounded-[10px] px-3 py-2 text-ink hover:bg-wash"
                  >
                    <span className="flex items-center justify-between gap-3">
                      {name}
                      <span className="text-[13px] font-normal text-stone">{status}</span>
                    </span>
                    <span className="block text-[13px] font-normal text-stone">{description}</span>
                  </a>
                ))}
              </div>
              <div className="mt-2 border-t border-line pt-2 md:hidden">{pages}</div>
            </div>
          </details>
          <div className="hidden items-center gap-9 md:flex">{pages}</div>
          {active !== "home" && (
            <div className="order-first md:order-none md:-ml-4">
              <SiteSearch compact />
            </div>
          )}
          {cta && (
            <div className="max-md:order-first max-[450px]:hidden">
              <StoreLink
                store={cta.store}
                href={cta.href}
                className="inline-flex min-h-9 items-center rounded-full bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-ink-soft"
              >
                {cta.label}
              </StoreLink>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
