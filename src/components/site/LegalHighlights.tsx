import { DetailsList } from "@/components/desk/DeskPage";
import { SUPPORT_EMAIL } from "@/lib/site";

import { ChevronIcon } from "./Icons";

export default function LegalHighlights({ items }: { items: { title: string; copy: string }[] }) {
  return (
    <div className="reading-width">
      <details className="group border-t border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-[550] tracking-[-0.015em] [&::-webkit-details-marker]:hidden">
          At a glance
          <ChevronIcon className="transition-transform group-open:rotate-180" />
        </summary>
        <div className="pt-2 pb-9">
          <DetailsList
            items={items.map(({ title, copy }) => ({
              title,
              body:
                copy === SUPPORT_EMAIL ? (
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="link wrap-anywhere">
                    {SUPPORT_EMAIL}
                  </a>
                ) : (
                  copy
                ),
            }))}
          />
        </div>
      </details>
    </div>
  );
}
