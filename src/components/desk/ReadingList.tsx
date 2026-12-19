import Link from "next/link";

import { formatArticleDate } from "@/lib/newsroom";

type Reading = {
  href: string;
  title: string;
  copy: string;
  dateModified?: string;
};

export default function ReadingList({ items }: { items: Reading[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map(({ href, title, copy, dateModified }) => (
        <li key={href}>
          <Link
            href={href}
            className="group grid items-baseline gap-x-10 gap-y-2 py-6 md:grid-cols-[5fr_7fr]"
          >
            <span className="text-[19px] leading-snug font-[550] tracking-[-0.025em] text-pretty transition-colors group-hover:text-red">
              {title}
            </span>
            <span className="text-[16px] leading-relaxed text-stone">
              {copy}
              {dateModified && (
                <time className="mt-2 block text-[14px]" dateTime={dateModified}>
                  Updated {formatArticleDate(dateModified)}
                </time>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
