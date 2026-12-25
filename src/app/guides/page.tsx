import Link from "next/link";

import { DeskPage } from "@/components/desk/DeskPage";
import books from "@/components/desk/guides.webp";
import ReadingList from "@/components/desk/ReadingList";
import JsonLd from "@/components/seo/JsonLd";
import { guidePath, guides } from "@/lib/guides";
import { DOCS_URL } from "@/lib/site";
import { publicPageMetadata } from "@/lib/seo";
import { breadcrumbSchema, itemListSchema } from "@/lib/structured-data";

const description =
  "Step-by-step guides for students on Canvas and iPad: how to search every course, what to check before installing a Canvas extension, and how to annotate lecture slides with Apple Pencil.";

export const metadata = publicPageMetadata({
  title: "Guides for Canvas and iPad Note-Taking",
  description,
  path: "/guides",
  keywords: [
    "how to search in Canvas",
    "are Canvas extensions safe",
    "annotate lecture slides iPad",
    "Canvas tips for students",
    "iPad note-taking guide",
  ],
});

export default function GuidesPage() {
  return (
    <DeskPage
      active="guides"
      title="Guides"
      id="guides-title"
      image={books}
      description="Find a file in Canvas, check an extension’s permissions, or take lecture slides to your iPad. Each guide starts with what you can do on your own."
      actions={
        <>
          <a className="link" href={DOCS_URL}>
            Scope documentation
          </a>
          <Link className="link" href="/compare">
            Compare apps
          </Link>
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
          ]),
          itemListSchema(
            "Scope guides",
            "/guides",
            guides.map((guide) => ({
              name: guide.title,
              path: guidePath(guide),
            })),
          ),
        ]}
      />

      <section aria-labelledby="all-guides-title">
        <h2 id="all-guides-title" className="sr-only">
          All guides
        </h2>
        <ReadingList items={guides.map((guide) => ({ ...guide, href: guidePath(guide) }))} />
      </section>
    </DeskPage>
  );
}
