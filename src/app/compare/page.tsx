import Link from "next/link";

import { DeskPage, DeskSection } from "@/components/desk/DeskPage";
import ReadingList from "@/components/desk/ReadingList";
import ruler from "@/components/desk/ruler.webp";
import JsonLd from "@/components/seo/JsonLd";
import { comparePath, comparisons, comparisonsFor } from "@/lib/compare";
import { publicPageMetadata } from "@/lib/seo";
import { breadcrumbSchema, itemListSchema } from "@/lib/structured-data";

const description =
  "Honest comparisons of Scope for Canvas with BetterCampus and Tasks for Canvas, and of Lectra Notes with Goodnotes, Notability, and the iPad Python notebook apps, including where each competitor is stronger.";

export const metadata = publicPageMetadata({
  title: "Compare Scope and Lectra Notes",
  description,
  path: "/compare",
  keywords: [
    "Scope vs Better Canvas",
    "Scope vs Tasks for Canvas",
    "best Canvas Chrome extensions",
    "Lectra Notes vs Goodnotes",
    "Lectra Notes vs Notability",
    "free Goodnotes alternatives",
    "iPad Python notebook apps",
  ],
});

/* Where the other apps win, each one taken from its comparison page. */
export default function ComparePage() {
  const scopeComparisons = comparisonsFor("scope");
  const lectraComparisons = comparisonsFor("lectra");

  return (
    <DeskPage
      active="compare"
      title="Compare apps"
      id="compare-title"
      image={ruler}
      description="See how Scope for Canvas and Lectra Notes compare with other apps, from finding assignments to recording a lecture."
      actions={
        <>
          <a className="link" href="#scope">
            Canvas extensions
          </a>
          <a className="link" href="#lectra">
            iPad apps
          </a>
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Compare", path: "/compare" },
          ]),
          itemListSchema(
            "Scope and Lectra Notes comparisons",
            "/compare",
            comparisons.map((item) => ({
              name: item.title,
              path: comparePath(item),
            })),
          ),
        ]}
      />

      <div id="scope">
        <DeskSection id="scope-title" title="Canvas extensions">
          <ReadingList
            items={scopeComparisons.map((item) => ({ ...item, href: comparePath(item) }))}
          />
        </DeskSection>
      </div>
      <div id="lectra">
        <DeskSection id="lectra-title" title="iPad apps">
          <ReadingList
            items={lectraComparisons.map((item) => ({ ...item, href: comparePath(item) }))}
          />
        </DeskSection>
      </div>
      <Link id="guides-title" className="link inline-block" href="/guides">
        Read the guides
      </Link>
    </DeskPage>
  );
}
