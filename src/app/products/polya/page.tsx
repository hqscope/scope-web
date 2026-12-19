import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import Link from "next/link";
import { PolyaButton } from "@/components/buttons";
import {
  DeskPage,
  DeskSection,
  DetailsList,
  GuideLink,
  ProductQuestions,
} from "@/components/desk/DeskPage";
import problem from "@/components/desk/problem.webp";
import { publicPageMetadata } from "@/lib/seo";
import { products, site } from "@/lib/site";
import { breadcrumbSchema, faqSchema, type FaqEntry } from "@/lib/structured-data";

import StudyModes from "./StudyModes";

export const metadata: Metadata = publicPageMetadata({
  title: "Polya, a tutor that knows the course",
  description:
    "Polya grounds every hint in your actual course materials and cites the page, slide, or lecture moment it came from. It is Socratic by default, with guided help that gets you to the answer and stops there.",
  path: "/products/polya",
  keywords: [
    "Polya",
    "Scope Polya",
    "AI tutor",
    "course-grounded AI",
    "cited AI answers",
    "Socratic tutoring",
    "study help",
  ],
});

const features = [
  {
    title: "Add a course",
    body: (
      <>
        Bring in a Canvas course with{" "}
        <Link className="link" href={products.extension.href}>
          Scope for Canvas
        </Link>
        , link a class website, or upload slides, photos, and lecture transcripts.
      </>
    ),
  },
  {
    title: "Choose how to study",
    body: "Set a mode for each course and tell Polya which methods your instructor wants you to use. You can change the mode at any time.",
  },
  {
    title: "Check the source",
    body: "Select a citation to open the page or passage behind an answer. Polya can make mistakes, so you can check what the instructor actually said.",
  },
  {
    title: "Study for an exam",
    body: "Add the exam date, pick topics to review, and practice with questions based on your course.",
  },
  {
    title: "ChatGPT and Claude",
    body: "Connect Polya to search your materials and share the study mode you chose with either assistant.",
  },
  {
    id: "requirements",
    title: "What you need",
    body: "Sign in with Google in a browser on your computer, tablet, or phone. Polya is free.",
  },
];

const faqs: FaqEntry[] = [
  {
    question: "Can Polya be wrong?",
    answer:
      "Yes. Polya is an AI tutor, and its answers can be wrong. Every answer that uses your course shows its sources, so you can open the page and check.",
  },
  {
    question: "Will Polya just give me the answers?",
    answer:
      "Not by default. In Guided mode, Polya starts with hints and holds the full solution until you've had a go. You choose each course's mode, and your syllabus and your school's honor code decide what help is allowed.",
  },
  {
    question: "Can my instructor set the study mode?",
    answer: "No. Study modes are your own choice for each course.",
  },
  {
    question: "Does ChatGPT or Claude have to follow my study mode?",
    answer:
      "Polya tells the assistant which mode you chose and asks it to check again for each new question. Polya can't force another company's assistant to follow it, so if one goes past your mode, remind it to check the course's study rules.",
  },
];

export default function PolyaPage() {
  return (
    <DeskPage
      active="polya"
      title={products.polya.name}
      image={problem}
      description="An AI tutor that reads along with you. Ask about a slide, get a hint on a problem, or practice for an exam."
      actions={
        <>
          <PolyaButton variant="primary" />
          <GuideLink href={`${site.docsUrl}/polya/overview`} />
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Polya", path: "/products/polya" },
          ]),
          faqSchema(faqs),
        ]}
      />
      <DeskSection id="modes" title="Try the same problem four ways">
        <StudyModes />
      </DeskSection>
      <DeskSection id="features" title="Studying with Polya">
        <DetailsList items={features} />
      </DeskSection>
      <ProductQuestions items={faqs} />
    </DeskPage>
  );
}
