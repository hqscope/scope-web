"use client";

import Link from "next/link";
import {
  memo,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import StoreLink from "@/components/seo/StoreLink";
import type { SearchEntry } from "@/lib/search/rank";
import { products, SITE_URL } from "@/lib/site";

import { ArrowUpRightIcon, CloseIcon, DownloadIcon, SearchIcon } from "./Icons";
import SearchShortcut from "./SearchShortcut";

const filters = ["All", "Pages", "Sites", "Downloads", "Docs", "News"] as const;
type Filter = (typeof filters)[number];
type Catalog = typeof import("@/lib/search/catalog");

function destination(href: string) {
  return (href.startsWith("/") ? SITE_URL + href : href)
    .replace(/^(https:\/\/(www\.)?|mailto:)/, "")
    .replace(/\/$/, "");
}

const Result = memo(function Result({
  item,
  id,
  index,
  selected,
  highlight,
  close,
}: {
  item: SearchEntry;
  id: string;
  selected: boolean;
  index: number;
  highlight: (index: number) => void;
  close: () => void;
}) {
  const { href, title, group } = item;
  const external = href.startsWith("https:");
  const download = href === products.mac.downloadUrl || href.startsWith("/brand/");
  const props = {
    id,
    href,
    role: "option",
    tabIndex: -1,
    "aria-selected": selected,
    onPointerMove: (event: React.PointerEvent) => {
      if (!selected && event.pointerType === "mouse") highlight(index);
    },
    onClick: close,
    className:
      "flex min-h-15 items-center gap-4 rounded-xl px-3 py-2 aria-selected:bg-wash sm:px-4",
  };
  const label = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium tracking-[-0.015em]">{title}</span>
        <span className="mt-0.5 block truncate text-[13px] text-stone">
          {item.sectionOf ?? destination(href)}
        </span>
      </span>
      {download ? (
        <DownloadIcon size={16} className="text-stone" />
      ) : external ? (
        <ArrowUpRightIcon size={16} className="text-stone" />
      ) : (
        <span className="text-[13px] text-stone">{group === "Pages" ? "→" : group}</span>
      )}
    </>
  );

  if (href === products.extension.storeUrl || href === products.lectra.storeUrl) {
    return (
      <StoreLink
        {...props}
        store={href === products.extension.storeUrl ? "chrome-web-store" : "app-store"}
      >
        {label}
      </StoreLink>
    );
  }
  if (external || href.startsWith("mailto:") || href === "/apply" || href.includes(".")) {
    return (
      <a
        {...props}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        download={download}
      >
        {label}
      </a>
    );
  }

  return (
    <Link {...props} prefetch={false}>
      {label}
    </Link>
  );
});

export default function SiteSearch({ compact = false }: { compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [active, setActive] = useState(0);

  const close = useCallback(() => {
    dialog.current?.close();
    setOpen(false);
    setFailed(false);
    setQuery("");
    setFilter("All");
    setActive(0);
    list.current?.scrollTo({ top: 0 });
  }, []);

  function show() {
    setOpen(true);
    dialog.current?.showModal();
    input.current?.focus();
    input.current?.select();
  }

  useEffect(() => {
    function handleShortcut(event: globalThis.KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" || event.isComposing)
        return;
      event.preventDefault();
      show();
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (open && !catalog) {
      import("@/lib/search/catalog").then(setCatalog, () => setFailed(true));
    }
  }, [open, catalog]);

  const results = useMemo(
    () => (open && catalog ? catalog.searchSite(query, filter === "All" ? undefined : filter) : []),
    [open, catalog, query, filter],
  );
  const current = results[active];

  function resetSelection() {
    setActive(0);
    list.current?.scrollTo({ top: 0 });
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (!current || event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      document.getElementById(`${listId}-${active}`)?.click();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (active + (event.key === "ArrowUp" ? -1 : 1) + results.length) % results.length;
      setActive(next);
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={compact ? "Search Scope" : undefined}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        className={
          compact
            ? "inline-flex size-10 cursor-pointer items-center justify-center rounded-full hover:bg-wash hover:text-ink"
            : "inline-flex min-h-10 cursor-pointer items-center gap-2 text-[14px] text-stone hover:text-ink"
        }
      >
        {compact ? (
          <SearchIcon size={19} />
        ) : (
          <>
            Search Scope
            <span
              aria-hidden="true"
              className="hidden rounded-md border border-line px-1.5 py-0.5 text-[13px] sm:inline"
            >
              <SearchShortcut />
            </span>
            <SearchIcon size={16} className="sm:hidden" />
          </>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-label="Search Scope"
        className="mx-auto mt-[min(12dvh,7rem)] w-[min(40rem,94vw)] overflow-hidden rounded-[22px] bg-paper text-left font-normal tracking-normal text-ink shadow-[0_20px_80px_#241e1821] backdrop:bg-ink/20 backdrop:backdrop-blur-sm max-sm:mt-[4dvh]"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
      >
        <div className="flex h-[min(36rem,79dvh)] flex-col max-sm:h-[min(36rem,72dvh)]">
          <div className="flex items-center gap-3 px-4 py-2 has-[input:focus-visible]:[&>svg]:text-red sm:px-5">
            <SearchIcon size={21} className="text-stone" />
            <input
              ref={input}
              type="text"
              inputMode="search"
              enterKeyHint="go"
              autoComplete="off"
              spellCheck={false}
              role="combobox"
              aria-label="Search Scope"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-expanded={!!current}
              aria-activedescendant={current ? `${listId}-${active}` : undefined}
              placeholder="Search Scope…"
              value={query}
              maxLength={180}
              onKeyDown={handleKey}
              onChange={(event) => {
                setQuery(event.target.value);
                resetSelection();
              }}
              className="h-12 min-w-0 flex-1 text-[18px] tracking-[-0.015em] placeholder:text-stone focus:outline-none"
            />
            <button
              type="button"
              aria-label="Close search"
              className="grid size-10 cursor-pointer place-items-center rounded-full text-stone hover:bg-wash hover:text-ink"
              onClick={close}
            >
              <CloseIcon size={18} />
            </button>
          </div>
          <div
            role="group"
            aria-label="Search in"
            className="flex justify-between gap-1 border-b border-line px-2 text-[12px] min-[370px]:px-4 min-[370px]:text-[13px] sm:justify-start sm:gap-6 sm:px-6 sm:text-[14px]"
          >
            {filters.map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={filter === name}
                onClick={() => {
                  setFilter(name);
                  resetSelection();
                  input.current?.focus();
                }}
                className="min-h-10 cursor-pointer border-b-2 border-transparent font-medium text-stone hover:text-ink aria-pressed:border-red aria-pressed:text-ink"
              >
                {name}
              </button>
            ))}
          </div>
          <div
            ref={list}
            id={listId}
            role="listbox"
            aria-label="Search results"
            hidden={!current}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
          >
            {results.map((item, index) => (
              <Result
                key={item.href}
                item={item}
                id={`${listId}-${index}`}
                index={index}
                selected={active === index}
                highlight={setActive}
                close={close}
              />
            ))}
          </div>
          {!current && (
            <div className="grid flex-1 place-items-center px-6 text-center text-[15px] text-stone">
              {failed ? (
                <p>
                  Search couldn’t load.{" "}
                  <Link href="/support" className="link">
                    Get support
                  </Link>
                </p>
              ) : !catalog ? (
                <p>Loading links…</p>
              ) : (
                <div>
                  <p>
                    No matches
                    {filter === "All" ? ". Try a product name or website." : " in " + filter + "."}
                  </p>
                  <button
                    className="link mt-3 cursor-pointer"
                    type="button"
                    onClick={() => {
                      if (filter === "All") setQuery("");
                      setFilter("All");
                      resetSelection();
                      input.current?.focus();
                    }}
                  >
                    {filter === "All" ? "Show all links" : "Search everywhere"}
                  </button>
                </div>
              )}
            </div>
          )}
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-[13px] text-stone sm:px-6">
            <span role="status">
              {catalog && `${results.length} ${results.length === 1 ? "link" : "links"}`}
            </span>
            <span aria-hidden="true" className="hidden sm:block">
              ↑ ↓ Navigate　↵ Open　Esc Close
            </span>
          </div>
        </div>
      </dialog>
    </>
  );
}
