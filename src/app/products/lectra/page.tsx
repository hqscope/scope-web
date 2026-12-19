import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import Link from "next/link";
import { AppStoreButton } from "@/components/buttons";
import {
  DeskPage,
  DeskSection,
  DetailsList,
  GuideLink,
  ProductQuestions,
} from "@/components/desk/DeskPage";
import notebook from "@/components/desk/notebook.webp";
import { publicPageMetadata } from "@/lib/seo";
import { products, site } from "@/lib/site";
import {
  breadcrumbSchema,
  faqSchema,
  lectraSoftwareSchema,
  type FaqEntry,
} from "@/lib/structured-data";

import LectraPreview from "./LectraPreview";

const PAGE_PATH = "/products/lectra";

// Open Graph and Twitter images come from the sibling opengraph-image.tsx and
// twitter-image.tsx routes, which take precedence over config metadata.
export const metadata: Metadata = {
  ...publicPageMetadata({
    title: "Lectra Notes: Free iPad Note-Taking App for Students",
    description:
      "Lectra Notes is a free iPad note-taking app: Apple Pencil markup for lecture slides and PDFs, an offline library, plus Python notebooks, a terminal, and Git. No subscription.",
    path: PAGE_PATH,
    keywords: [
      "Lectra Notes",
      "Scope Lectra",
      "Lectra App Store",
      "Apple Pencil PDF annotation",
      "iPad Python notebook",
      "Jupyter iPad",
      "iPad terminal",
      "git on iPad",
      "Lectra on-device AI",
      "Attach from Lectra",
      "student PDF annotation",
      "iPad study companion",
      "iPad PDF editor",
      "handwritten notes iPad",
      "local-first document reader",
      "DropBridge v3",
      "iPad note-taking app for students",
      "free note taking app iPad",
      "annotate lecture slides iPad",
    ],
  }),
  // Safari's Smart App Banner on iPhone and iPad. The id is the one in
  // LECTRA_APP_STORE_URL; the argument sends the banner tap back here.
  itunes: {
    appId: "6759754531",
    appArgument: "https://www.canvascope.org/products/lectra",
  },
};

const features = [
  {
    id: "from-chrome",
    title: "Start with a reading",
    body: (
      <>
        Scan a handout, import a PDF, or send one straight to your iPad from{" "}
        <Link className="link" href={products.extension.href}>
          Scope for Canvas
        </Link>
        . It lands in your Scope Inbox.
      </>
    ),
  },
  {
    title: "Take notes",
    body: "Choose blank, lined, grid, dotted, or Cornell paper. Record a lecture while you write, then tap a note to hear that moment again.",
  },
  {
    title: "Work through a lab",
    body: (
      <>
        Run a{" "}
        <Link className="link" href="/products/lectra/notebooks">
          Jupyter notebook
        </Link>{" "}
        offline or open the{" "}
        <Link className="link" href="/products/lectra/code">
          editor and terminal
        </Link>
        . For work on your computer, connect with{" "}
        <Link className="link" href={products.mac.href}>
          Lectra for Mac
        </Link>
        .
      </>
    ),
  },
  {
    id: "hand-in",
    title: "Hand it in",
    body: "Export a PDF with your writing on it. In Chrome, use Select from Lectra to attach your work on Canvas or Gradescope. You decide when to submit.",
  },
  {
    id: "requirements",
    title: "What you need",
    body: "An iPad with iPadOS 18 or later, or an iPhone with iOS 18 or later. Use an Apple Pencil on a compatible iPad, or write with your finger.",
  },
];

const faqs: FaqEntry[] = [
  {
    question: "Do I need an account?",
    answer:
      "No. Choose Sign in later and everything stays on your iPad. Sign in if you want a backup copy of your pages or want to receive PDFs from Chrome.",
  },
  {
    question: "Do my notes sync between devices?",
    answer:
      "No. When you're signed in, Lectra Notes keeps a backup copy of your pages with your markup drawn on them. Your editable ink stays on your iPad.",
  },
  {
    question: "Do I need Apple Intelligence?",
    answer:
      "Only for summaries and answers about your documents. Everything else works on any supported iPad.",
  },
  {
    question: "Why is it called Lectra Notes on the App Store?",
    answer: "That's its full name. Search the App Store for Lectra Notes to find it.",
  },
];

export default function LectraPage() {
  return (
    <DeskPage
      active="lectra"
      title={products.lectra.name}
      image={notebook}
      description="A free notebook for your iPad. Write on lecture slides, record as you take notes, and run Python offline."
      actions={
        <>
          <AppStoreButton variant="primary" />
          <GuideLink href={`${site.docsUrl}/lectra/overview`} />
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Lectra Notes", path: PAGE_PATH },
          ]),
          lectraSoftwareSchema(),
          faqSchema(faqs),
        ]}
      />
      <LectraPreview />
      <DeskSection id="coursework" title="Using Lectra for class">
        <DetailsList items={features} />
      </DeskSection>
      <ProductQuestions items={faqs} />
    </DeskPage>
  );
}
