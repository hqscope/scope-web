"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { CheckIcon, KindBadge, SearchIcon } from "@/components/icons";
import { sampleAnswer, search, type CourseItem } from "@/components/sample-courses";
import { CloseIcon } from "@/components/site/Icons";

type Preview = { item: CourseItem; sent?: boolean } | "answer";

export function CommandPaletteDemo() {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("midterm");
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<Preview | null>(null);
  const results = search(query);
  const ask = query.trim().length > 0;
  const count = results.length + Number(ask);
  const answer = sampleAnswer(query);

  function update(value: string) {
    setQuery(value);
    setActive(0);
    setPreview(null);
  }

  function select(index: number) {
    setActive(index);
    setPreview(index === results.length ? "answer" : { item: results[index] });
    input.current?.focus();
  }

  function back() {
    setPreview(null);
    input.current?.focus();
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setPreview(null);
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActive((active + delta + count) % count);
    } else if (event.key === "Enter") {
      event.preventDefault();
      select(active);
    } else if (event.key === "Escape" && (preview || query)) {
      event.preventDefault();
      if (preview) back();
      else update("");
    }
  }

  const rowStyle =
    "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[15px] aria-selected:bg-wash sm:px-4";

  return (
    <div className="overflow-hidden rounded-[20px] border border-line bg-paper shadow-[0_8px_36px_#241e1808]">
      <div className="flex items-center gap-3 border-b border-line px-4 focus-within:border-red focus-within:shadow-[inset_0_-1px_var(--color-red)] sm:px-6">
        <SearchIcon className="size-5 shrink-0 text-stone" />
        <input
          ref={input}
          aria-label="Search the sample courses"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={!preview}
          aria-activedescendant={preview ? undefined : `${listId}-${active}`}
          autoComplete="off"
          spellCheck={false}
          maxLength={120}
          value={query}
          placeholder="Search your courses"
          onKeyDown={handleKey}
          onChange={(event) => update(event.target.value)}
          className="h-16 min-w-0 flex-1 text-[17px] placeholder:text-stone focus:outline-none"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            className="grid size-10 cursor-pointer place-items-center text-stone hover:text-ink"
            onClick={() => {
              update("");
              input.current?.focus();
            }}
          >
            <CloseIcon size={18} />
          </button>
        )}
      </div>
      <ul id={listId} role="listbox" aria-label="Results" className="p-2" hidden={!!preview}>
        {results.map((item, index) => (
          <li
            key={item.title}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={active === index}
            onPointerMove={() => setActive(index)}
            onClick={() => select(index)}
            className={rowStyle}
          >
            <KindBadge kind={item.kind} />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{item.title}</span>
              <span className="block text-[13px] text-stone sm:hidden">{item.course}</span>
            </span>
            <span className="hidden shrink-0 text-sm text-stone sm:block">{item.course}</span>
          </li>
        ))}
        {ask && (
          <li
            id={`${listId}-${results.length}`}
            role="option"
            aria-selected={active === results.length}
            onPointerMove={() => setActive(results.length)}
            onClick={() => select(results.length)}
            className={rowStyle}
          >
            <span className="w-11 shrink-0 text-center text-sm font-medium text-red">Ask</span>
            <span className="truncate">Ask Scope about “{query.trim()}”</span>
          </li>
        )}
      </ul>
      {preview ? (
        <div className="px-5 py-5 sm:px-6" aria-live="polite">
          <button type="button" className="link cursor-pointer text-sm" onClick={back}>
            Back to results
          </button>
          {preview === "answer" ? (
            <>
              <p className="mt-4 max-w-[54ch]">
                {answer?.text ??
                  "This demo can answer questions about the midterm, office hours, or what’s due."}
              </p>
              {answer?.sources.map((source) => (
                <button
                  type="button"
                  key={source.title}
                  onClick={() => {
                    setPreview({ item: source });
                    input.current?.focus();
                  }}
                  className="mt-3 block cursor-pointer text-left text-sm font-medium text-red hover:underline"
                >
                  {source.title}
                </button>
              ))}
            </>
          ) : (
            <>
              <p className="mt-5 text-sm text-stone">
                {preview.item.course} · {preview.item.meta}
              </p>
              <p className="mt-1 font-medium">{preview.item.title}</p>
              <p className="mt-2 max-w-[58ch] leading-relaxed text-stone">{preview.item.excerpt}</p>
              {preview.item.kind === "pdf" &&
                (preview.sent ? (
                  <p role="status" className="mt-4 flex items-center gap-1.5 text-sm">
                    <CheckIcon className="size-4" /> In your sample Lectra inbox
                  </p>
                ) : (
                  <button
                    type="button"
                    className="mt-4 cursor-pointer rounded-full bg-ink px-4 py-2 text-sm text-white"
                    onClick={() => setPreview({ item: preview.item, sent: true })}
                  >
                    Send to iPad
                  </button>
                ))}
            </>
          )}
        </div>
      ) : (
        !results.length && (
          <p role="status" className="px-5 pb-4 text-sm text-stone">
            No matching files. Try “midterm” or “lab”.
          </p>
        )
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-5 py-3 text-[13px] text-stone sm:px-6">
        <span>4 sample courses</span>
        {["midterm", "office hours", "lab"].map((term) => (
          <button
            key={term}
            type="button"
            className="min-h-6 min-w-6 cursor-pointer font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
            onClick={() => {
              update(term);
              input.current?.focus();
            }}
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
