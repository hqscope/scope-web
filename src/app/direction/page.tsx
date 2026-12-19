import Link from "next/link";

import { DeskPage, DeskSection, DetailsList } from "@/components/desk/DeskPage";
import compass from "@/components/desk/compass.webp";
import JsonLd from "@/components/seo/JsonLd";
import { publicPageMetadata } from "@/lib/seo";
import { products } from "@/lib/site";
import { breadcrumbSchema, itemListSchema } from "@/lib/structured-data";

export const metadata = publicPageMetadata({
  title: "Direction",
  description:
    "Learning management systems became systems of record: files in, grades out. The actual work of learning happens somewhere else. We think the course itself should be the workspace, and we're building toward that in the open.",
  path: "/direction",
  keywords: [
    "Scope direction",
    "Scope mission",
    "next LMS",
    "course-grounded AI",
    "local-first student software",
    "LMS replacement",
  ],
});

const stages = [
  {
    id: "today",
    title: "Today",
    body: (
      <>
        <Link href={products.extension.href} className="link">
          Scope for Canvas
        </Link>{" "}
        finds course materials. You can send them to{" "}
        <Link href={products.lectra.href} className="link">
          Lectra Notes
        </Link>{" "}
        to write or code, and ask{" "}
        <Link href={products.polya.href} className="link">
          Polya
        </Link>{" "}
        for a hint while you work.
      </>
    ),
  },
  {
    id: "next",
    title: "Next",
    body: "We’re designing a way for instructors to publish assignments and give feedback in the same place students work. For now, instructors still run the class in the school’s system.",
  },
  {
    id: "eventually",
    title: "Longer term",
    body: "Our goal is for a school to run an entire course in Scope, from enrollment to final grades.",
  },
];

export default function DirectionPage() {
  return (
    <DeskPage
      active="direction"
      title="Where we’re going"
      image={compass}
      description="You open a course to find an assignment. We want you to be able to do the work right there, too."
      actions={
        <>
          <Link href="/about" className="link">
            About Scope
          </Link>
          <Link href="/newsroom" className="link">
            Latest updates
          </Link>
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Direction", path: "/direction" },
          ]),
          itemListSchema(
            "What Scope is building",
            "/direction",
            stages.map(({ id, title }) => ({ name: title, path: "/direction#" + id })),
          ),
        ]}
      />
      <DeskSection id="wedge-title" title="One assignment">
        <p className="max-w-[62ch] text-[17px] leading-relaxed text-stone">
          Say your instructor posts a problem set as a PDF. You find it in a module, move it to your
          iPad, work through it, and send it back to your laptop to submit. We started with those
          trips between devices.
        </p>
      </DeskSection>
      <DeskSection id="path-title" title="What we’re building">
        <DetailsList items={stages} />
      </DeskSection>
      <DeskSection id="rules-title" title="What matters to us">
        <DetailsList
          items={[
            { title: "Free for students", body: "You can use any of our study apps for free." },
            {
              title: "Local search",
              body: "Your browser indexes and searches your courses on your computer.",
            },
            {
              title: "Sources you can check",
              body: "You should be able to see which page or passage an answer came from.",
            },
            {
              title: "Your work travels",
              body: "You can export your work in standard formats and keep it when you leave.",
            },
          ]}
        />
      </DeskSection>
      <Link className="link inline-block" id="closing-title" href="/">
        See the apps
      </Link>
    </DeskPage>
  );
}
