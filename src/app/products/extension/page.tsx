import type { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";
import { ChromeStoreButton, buttonClasses } from "@/components/buttons";
import SendToLaptop from "@/components/SendToLaptop";
import { CommandPaletteDemo } from "@/components/command-palette-demo";
import SearchShortcut from "@/components/site/SearchShortcut";
import {
  DeskPage,
  DeskSection,
  DetailsList,
  GuideLink,
  ProductQuestions,
} from "@/components/desk/DeskPage";
import shortcut from "@/components/desk/shortcut.webp";
import { publicPageMetadata } from "@/lib/seo";
import { DOCS_URL, SITE_URL, TRADEMARK_DISCLAIMER, products } from "@/lib/site";
import {
  breadcrumbSchema,
  canvascopeSoftwareSchema,
  faqSchema,
  type FaqEntry,
} from "@/lib/structured-data";

export const metadata: Metadata = publicPageMetadata({
  title: "Scope for Canvas: Chrome Extension That Searches Every Course",
  absoluteTitle: true,
  description:
    "Scope for Canvas is a free Chrome extension that searches every file, page, and assignment across your Canvas and Brightspace courses. It is indexed on your device, and answers are cited to the source.",
  path: "/products/extension",
  keywords: [
    "Scope extension",
    "Scope for Canvas",
    // Retained so people still searching the former name find us.
    "Canvascope",
    "Canvascope extension",
    "Canvas LMS search",
    "Brightspace search",
    "Attach from Lectra",
    "student productivity extension",
    "LMS search extension",
    "Canvas Chrome extension",
    "search Canvas",
    "best Canvas extension",
    "Canvas search extension",
  ],
});

const features = [
  {
    id: "agenda",
    title: "One agenda",
    body: "See due dates across courses, set reminders, and add dates from a syllabus to Google Calendar.",
  },
  {
    title: "Ask Scope",
    body: "Ask when the midterm is or what the late policy says. Follow the citation back to the page your instructor posted.",
  },
  {
    title: "Study sessions",
    body: "Set aside time around deadlines, start a focus timer, or quiz yourself on the readings.",
  },
  {
    title: "PDFs on your iPad",
    body: "Send a PDF from Chrome to Lectra Notes. Attach your marked-up copy in Canvas or Gradescope, then press submit yourself.",
  },
];

const faqs: FaqEntry[] = [
  {
    question: "Does my instructor need to set anything up?",
    answer:
      "No. Scope works with the course you already have. Open your school's Canvas or Brightspace site once, and Scope finds your courses.",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. You can search your courses and see what's due without signing in. Signing in with Google adds Ask Scope, your calendar, and sending PDFs to your iPad.",
  },
  {
    question: "Will Scope do my assignments?",
    answer:
      "No. Scope finds materials, tracks deadlines, and attaches files you choose. It isn't set up to do graded work for you, and it never submits anything. Your instructor's rules and your school's academic-integrity policy apply to how you use any study tool.",
  },
  {
    question: "Is Scope part of Canvas?",
    answer: `No. Scope is an independent extension. ${TRADEMARK_DISCLAIMER}`,
  },
  {
    question: "Is this the same extension as Canvascope?",
    answer:
      "Yes. Canvascope is Scope's former name. On the Chrome Web Store, it's listed as Scope.",
  },
];

export default function ExtensionPage() {
  return (
    <DeskPage
      active="extension"
      title={products.extension.name}
      image={shortcut}
      description={
        <>
          Press <SearchShortcut /> to search all your Canvas and Brightspace courses. Find a
          reading, a deadline, or last week’s lecture video.
        </>
      }
      actions={
        <>
          <div className="pointer-coarse:hidden">
            <ChromeStoreButton />
          </div>
          <div className="hidden pointer-coarse:block">
            <SendToLaptop
              url={`${SITE_URL}/products/extension`}
              className={`cursor-pointer ${buttonClasses("primary", "lg")}`}
            />
            <p className="mt-2 text-[14px] text-stone">For Chrome on a computer</p>
          </div>
          <GuideLink href={`${DOCS_URL}/chrome/overview`} />
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Extension", path: "/products/extension" },
          ]),
          canvascopeSoftwareSchema(),
          faqSchema(faqs),
        ]}
      />

      <DeskSection id="search" title="Try a search">
        <CommandPaletteDemo />
      </DeskSection>
      <DeskSection id="features" title="Beyond search">
        <DetailsList items={features} />
      </DeskSection>
      <DeskSection id="where" title="What works at your school">
        <DetailsList
          items={[
            {
              title: "Canvas & Brightspace",
              body: "Search, pins, your agenda, and study tools work on both. Ask Scope has less course detail on Brightspace.",
            },
            {
              title: "Canvas only",
              body: "Change how Canvas looks, check your grades, open a course in Polya, and send or attach PDFs directly from course pages.",
            },
            {
              title: "Other sites",
              body: "You can also send PDFs to Lectra from the web, Google Docs, Slides, and Sheets.",
            },
            {
              id: "requirements",
              title: "What you need",
              body: "Chrome 116 or newer on a computer. The extension is free, works in English and Spanish, and keeps the search index on your device.",
            },
          ]}
        />
      </DeskSection>
      <ProductQuestions items={faqs} />
    </DeskPage>
  );
}
