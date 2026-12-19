import Link from "next/link";

import { DeskPage, DeskSection } from "@/components/desk/DeskPage";
import envelope from "@/components/desk/envelope.webp";
import JsonLd from "@/components/seo/JsonLd";
import StoreLink from "@/components/seo/StoreLink";
import FaqList from "@/components/site/FaqList";
import { publicPageMetadata } from "@/lib/seo";
import { CHROME_WEB_STORE_URL, products, SUPPORT_EMAIL } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata = publicPageMetadata({
  title: "Support",
  description:
    "Get help with Scope for Canvas, Lectra Notes, Agent Workspace, and your Scope account. Email canvascopeextension@gmail.com and a person will read it.",
  path: "/support",
});

const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=Scope%20support`;

const topics = [
  {
    question: "I can’t find a course or file",
    answer:
      "Open the course in Canvas or Brightspace and let Scope finish indexing. Try the search again. If a file is still missing, tell us your school and course.",
    href: products.extension.href,
    label: "Scope for Canvas",
  },
  {
    question: "I need to reinstall or update Scope",
    answer: "Use the Chrome Web Store on your computer, then reload your course page.",
    href: CHROME_WEB_STORE_URL,
    label: "Chrome Web Store",
  },
  {
    question: "I’m having trouble with a PDF in Lectra",
    answer:
      "Check that the file is a PDF and try opening it from Files. If you sent it from Chrome, check that both apps are signed in to the same account.",
    href: "/support/lectra",
    label: "Lectra Notes support",
  },
  {
    question: "My Mac isn’t showing up on my iPad",
    answer:
      "Open Lectra Receiver on your Mac and check its menu bar status. Make sure both devices use the same Google account.",
    href: "/mac#setup",
    label: "Mac setup",
  },
  {
    question: "I have a question about Polya",
    answer:
      "For questions about study modes or sources, tell us which mode you’re using and what you expected Polya to do.",
    href: products.polya.href,
    label: "How Polya works",
  },
  {
    question: "I need help with my account or data",
    answer:
      "Email us for sign-in or account deletion help. You can also disconnect Scope from within your Google Account.",
    href: "/privacy",
    label: "Privacy policy",
  },
  {
    question: "I’m testing Agent Workspace",
    answer:
      "If you’re in early access, include your build number and the steps that led to the issue in your email.",
    href: products.agentWorkspace.href,
    label: "Agent Workspace",
  },
];

export default function SupportPage() {
  return (
    <DeskPage
      active="support"
      title="Support"
      image={envelope}
      description="The people who build Scope read these emails. Tell us what happened and we’ll usually reply within a day or two."
      actions={
        <a href={mailtoHref} className="link text-[17px] wrap-anywhere">
          {SUPPORT_EMAIL}
        </a>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Support", path: "/support" },
          ]),
        ]}
      />

      <DeskSection id="product-title" title="Common questions">
        <FaqList
          items={topics.map(({ question, answer, href, label }) => ({
            question,
            answer,
            body: (
              <>
                <p>{answer}</p>
                {href === CHROME_WEB_STORE_URL ? (
                  <StoreLink store="chrome-web-store" href={href} className="link">
                    {label}
                  </StoreLink>
                ) : (
                  <Link href={href} className="link">
                    {label}
                  </Link>
                )}
              </>
            ),
          }))}
        />
      </DeskSection>
      <DeskSection id="email-title" title="What to include">
        <div className="max-w-[62ch] space-y-4 text-[17px] leading-relaxed text-stone">
          <p>
            Tell us which app and device you’re using, what you tried, and what happened instead.
            For search issues, include the school and course.
          </p>
          <p>
            A screenshot helps. Please hide personal information and leave out passwords and login
            details.
          </p>
          <a
            id="closing-title"
            className="link inline-flex min-h-11 items-center"
            href={mailtoHref}
          >
            Email support
          </a>
        </div>
      </DeskSection>
    </DeskPage>
  );
}
