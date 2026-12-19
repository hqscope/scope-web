"use client";

import Link from "next/link";
import { TRADEMARK_DISCLAIMER } from "@/lib/site";

import { ChevronIcon } from "./Icons";
import { footerColumns } from "./nav";
import PreferredSource from "./PreferredSource";

export default function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1296px] px-5 sm:px-10">
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-5 py-6 text-[14px] tracking-[-0.01em] text-stone md:grid-cols-[1fr_auto_auto] md:gap-x-8 md:py-8">
        <p className="flex flex-wrap gap-x-1.5">
          © 2026 Scope<span className="hidden sm:inline">·</span>
          <Link href="/about" className="hidden hover:text-ink sm:inline">
            Made in Berkeley
          </Link>
        </p>
        <nav
          aria-label="Footer"
          className="flex items-center gap-6 max-md:row-start-2 max-md:col-span-2 md:gap-8"
        >
          <Link href="/about" className="py-2 hover:text-ink">
            About
          </Link>
          <Link href="/guides" className="py-2 hover:text-ink">
            Guides
          </Link>
          <Link href="/privacy" className="py-2 hover:text-ink">
            Privacy
          </Link>
          <Link href="/terms" className="py-2 hover:text-ink">
            Terms
          </Link>
        </nav>
        <details
          className="group contents [&::details-content]:col-span-full"
          onToggle={(event) => {
            if (event.currentTarget.open) {
              event.currentTarget.querySelector("summary")?.scrollIntoView({ block: "start" });
            }
          }}
        >
          <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1 hover:text-ink [&::-webkit-details-marker]:hidden">
            All links
            <ChevronIcon size={16} className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="col-span-full mt-6 border-t border-line pt-8">
            <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-5">
              {footerColumns.map((column) => (
                <div key={column.title}>
                  <h2 className="font-medium text-ink">{column.title}</h2>
                  <ul className="mt-3">
                    {column.links.map(({ href, label }) => (
                      <li key={href}>
                        {href.startsWith("/") ? (
                          <Link href={href} className="inline-block py-1.5 hover:text-ink">
                            {label}
                          </Link>
                        ) : (
                          <a href={href} className="inline-block py-1.5 hover:text-ink">
                            {label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-6">
              <p className="max-w-[76ch] text-[13px] leading-relaxed">
                Formerly Canvascope. {TRADEMARK_DISCLAIMER}
              </p>
              <PreferredSource label="Prefer Scope on Google" markedLabel="Preferred on Google" />
            </div>
          </div>
        </details>
      </div>
    </footer>
  );
}
