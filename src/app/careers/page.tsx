import type { Metadata } from "next";

import { buttonClasses } from "@/components/buttons";
import { ArrowUpRightIcon } from "@/components/site/Icons";
import { DeskPage, DeskSection } from "@/components/desk/DeskPage";
import folder from "@/components/desk/folder.webp";
import { publicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = publicPageMetadata({
  title: "Careers",
  description:
    "Open internships at Scope in software engineering, AI/ML engineering, and growth and marketing. Flexible hours, reviewed on a rolling basis.",
  path: "/careers",
});

// /apply redirects to the application form (next.config.ts). Every role uses
// the same form, which asks the applicant to pick a role. Keep these in step
// with the roles that form lists. Links to it are plain <a>, not next/link, so
// the router never prefetches a redirect to another site.
const APPLY_PATH = "/apply";

const roles = [
  {
    title: "Software Engineering Intern",
    body: "Help build Scope's web apps, Chrome extension, and iPad app.",
  },
  {
    title: "AI/ML Engineering Intern",
    body: "Work on AI agents, tutoring systems, and AI-powered study workflows.",
  },
  {
    title: "Growth & Marketing Intern",
    body: "Grow Scope through campus partnerships, campaigns, and outreach to students.",
  },
];

const asks = [
  "Your name, email, school, major, and expected graduation.",
  "A link to your resume, plus a LinkedIn, GitHub, or portfolio link if you have one.",
  "Which roles you're applying for and how many hours a week you can give.",
  "Why you want to work on Scope, and what you'd want to work on.",
  "Something you've built, made, or led. It doesn't have to be technical.",
];

export default function CareersPage() {
  return (
    <DeskPage
      active={null}
      title="Careers"
      image={folder}
      description="Work on the apps students use for class. Our internships are unpaid, with flexible hours. We review applications as they come in."
      actions={
        <a href={APPLY_PATH} className={buttonClasses("primary", "lg")}>
          Apply for an internship <ArrowUpRightIcon size={17} />
        </a>
      }
    >
      <DeskSection id="roles" title="Open roles">
        <ul className="divide-y divide-line border-y border-line">
          {roles.map((role) => (
            <li key={role.title}>
              <a href={APPLY_PATH} className="group flex items-center justify-between gap-6 py-6">
                <div>
                  <h3 className="text-xl font-[550] tracking-[-0.03em] group-hover:text-red">
                    {role.title}
                  </h3>
                  <p className="mt-1.5 leading-relaxed text-stone">{role.body}</p>
                </div>
                <ArrowUpRightIcon size={20} className="shrink-0 text-stone group-hover:text-red" />
              </a>
            </li>
          ))}
        </ul>
      </DeskSection>
      <DeskSection id="application" title="What to have ready">
        <p className="max-w-[60ch] leading-relaxed text-stone">
          One application covers all three roles and takes about ten minutes. Students of any
          background or experience level can apply.
        </p>
        <ul className="mt-5 max-w-[62ch] list-disc space-y-2 pl-5 leading-relaxed marker:text-stone">
          {asks.map((ask) => (
            <li key={ask}>{ask}</li>
          ))}
        </ul>
        <a className="link mt-6 inline-flex min-h-11 items-center gap-1" href={APPLY_PATH}>
          Open the application <ArrowUpRightIcon size={16} />
        </a>
      </DeskSection>
    </DeskPage>
  );
}
