import type { Metadata } from "next";
import AppShelf from "@/components/desk/AppShelf";
import JsonLd from "@/components/seo/JsonLd";
import PageShell from "@/components/site/PageShell";
import { earlyLinks } from "@/components/site/nav";
import { publicPageMetadata } from "@/lib/seo";
import { breadcrumbSchema, canvascopeSoftwareSchema } from "@/lib/structured-data";

export const metadata: Metadata = publicPageMetadata({
  title: "Study with Scope | Free apps for students",
  absoluteTitle: true,
  description:
    "Search Canvas and Brightspace with Scope for Canvas, write on PDFs with Lectra Notes, and get hints from your course materials with Polya.",
  path: "/",
});

export default function HomePage() {
  return (
    <PageShell active="home">
      <JsonLd
        data={[breadcrumbSchema([{ name: "Home", path: "/" }]), canvascopeSoftwareSchema()]}
      />
      <AppShelf subtitle="Three free apps for your courses." path="/">
        <ul className="desk-early" aria-label="Early apps">
          {earlyLinks.map(({ href, name, description, status }) => (
            <li key={href}>
              <a href={href}>
                <strong>{name}</strong> <span>{status}</span>
                <p>{description}</p>
              </a>
            </li>
          ))}
        </ul>
      </AppShelf>
    </PageShell>
  );
}
