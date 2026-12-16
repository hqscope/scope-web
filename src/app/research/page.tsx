import type { Metadata, Viewport } from "next";

import PageShell from "@/components/site/PageShell";
import fog from "./fog.webp";
import LakeFlight from "./LakeFlight";

const title = "Scope Neuro";
const description = "We study how people learn.";
const images = [fog.src];

const subject = "Scope Neuro Research Interest - [INSERT FULL NAME]";
const body = [
  "Hi,",
  "My name is [NAME]. I’m [your role or field of study] at [school, lab, or company].",
  "I’m interested in Scope Neuro because [what draws you to this work]. I’d like to explore [a question or area of research].",
  "I could help with [skills you’d bring]. For example, [describe a project, what you did, and what you learned].",
  "I can start [date] and contribute [number] hours a week.",
  "[Optional — add a link to your CV, GitHub, portfolio, or a paper.]",
  "Best,\r\n[NAME]",
].join("\r\n\r\n");
const joinHref = `mailto:noel@canvascope.org?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const metadata: Metadata = {
  title: { absolute: title },
  applicationName: title,
  description,
  keywords: [],
  alternates: { canonical: "/research" },
  openGraph: { title, description, images, url: "/research" },
  twitter: { card: "summary_large_image", title, description, images },
};

export const viewport: Viewport = { themeColor: "#d2dbdf" };

export default function ResearchPage() {
  return (
    <PageShell standalone>
      <div
        className="relative isolate flex min-h-dvh items-start justify-between gap-4 bg-[#dce3e6] bg-cover bg-center p-6 font-[Helvetica_Neue,Helvetica,Arial,sans-serif] text-[15px] leading-[1.45] tracking-[-0.015em] text-[#20292c] selection:bg-[#b8cace] sm:p-10"
        style={{ backgroundImage: `url(${fog.src})` }}
      >
        <div>
          <h1 className="font-medium">{title}</h1>
          <p className="text-[#3c484e]">{description}</p>
        </div>
        <a
          className="-mx-2 -my-3 shrink-0 px-2 py-3 underline decoration-current/40 underline-offset-4 transition-colors hover:decoration-current focus-visible:outline-current"
          href={joinHref}
        >
          Join us
        </a>
        <LakeFlight />
      </div>
    </PageShell>
  );
}
