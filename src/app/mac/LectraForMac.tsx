import Link from "next/link";

import { buttonClasses } from "@/components/buttons";
import { DeskPage, DeskSection, DetailsList, ProductQuestions } from "@/components/desk/DeskPage";
import mirror from "@/components/desk/mirror.webp";
import JsonLd from "@/components/seo/JsonLd";
import { DownloadIcon } from "@/components/site/Icons";
import {
  breadcrumbSchema,
  faqSchema,
  lectraMacSoftwareSchema,
  type FaqEntry,
} from "@/lib/structured-data";
import { products } from "@/lib/site";

import MacPlatformNotice from "./MacPlatformNotice";

const steps = [
  {
    title: "Install Lectra Receiver",
    body: "On your Mac, drag Lectra Receiver into Applications and open it. Look for its icon in the menu bar.",
  },
  {
    title: "Sign in with Google",
    body: "Use the same Google account on your Mac and in Lectra Notes on your iPad.",
  },
  {
    title: "Allow access",
    body: "Grant Screen Recording and Accessibility access on your Mac. When the menu says Ready, open Mac in the Lectra sidebar on your iPad and tap Connect.",
  },
];

const capabilities = [
  {
    title: "Control your screen",
    body: "Click, type, and scroll with touch, a trackpad, or a keyboard. If your Mac has multiple displays, switch between them on your iPad.",
  },
  {
    title: "Send files",
    body: "Files you send from the iPad land in the Lectra folder in Downloads on your Mac, or in a folder you choose.",
  },
  {
    title: "Copy and paste",
    body: "Copy text on one device and paste it on the other. Images and files stay on the original device.",
  },
  {
    title: "Wake your Mac",
    body: "Wake a sleeping Mac from your iPad. If the Mac is shut down, someone has to turn it on first.",
  },
  {
    title: "Stop sharing",
    body: "Turn off sharing from the menu bar whenever you like. The Mac app has no window or Dock icon.",
  },
];

const faqs: FaqEntry[] = [
  {
    question: "Is this the full Lectra app for Mac?",
    answer:
      "No. Lectra for Mac is a companion that connects your Mac to Lectra on your iPad. It doesn't open, mark up, or store documents, and it doesn't include notebooks, Python, or the terminal. You do that work in Lectra on your iPad.",
  },
  {
    question: "Why is it called Lectra Receiver on my Mac?",
    answer:
      "That's the app's name on macOS. Lectra on your iPad calls it Lectra for Mac, and they're the same app. The Chrome extension named Lectra Receiver is a different app.",
  },
  {
    question: "Do I need an iPad?",
    answer:
      "Yes. The Mac app has nothing to show on its own. It's there so Lectra on your iPad can reach your Mac.",
  },
  {
    question: "How do I open my Mac from my iPad?",
    answer:
      "In Lectra on your iPad, open the Mac section in the sidebar, find your Mac, and tap Connect.",
  },
  {
    question: "Which account do I sign in with?",
    answer:
      "The same Google account you use for Lectra on your iPad. The Mac app signs in with Google only, so if you signed in on your iPad with Apple, it can't reach that account yet.",
  },
  {
    question: "Why does it ask for Screen Recording and Accessibility?",
    answer:
      "macOS doesn't let any app show or control your screen without your say-so. Screen Recording lets your iPad see the Mac, and Accessibility lets it click and type. Your iPad can't control the Mac until both are on.",
  },
  {
    question: "Do my documents sync between my iPad and my Mac?",
    answer:
      "No. Your Lectra library stays in Lectra on your iPad. To put a file on your Mac, send it during a session.",
  },
  {
    question: "Is Lectra for Mac free?",
    answer: "Yes. It's free, with nothing to buy.",
  },
  {
    question: "What do I need to run it?",
    answer:
      "A Mac with macOS 13 Ventura or later, on Apple silicon or Intel. It's a direct download from this page, signed and notarized by Apple, and it isn't on the Mac App Store.",
  },
];

export default function LectraForMac() {
  return (
    <DeskPage
      active="mac"
      title={products.mac.name}
      id="mac-title"
      image={mirror}
      description="Open your Mac’s screen on your iPad. Use your desktop apps, send files, and copy text between devices."
      actions={
        <>
          <a
            id="download"
            href={products.mac.downloadUrl}
            download
            className={buttonClasses("primary", "lg")}
          >
            <DownloadIcon size={18} />
            Download for Mac
          </a>
          <Link
            className="inline-flex min-h-11 items-center text-[15px] font-medium text-stone hover:text-ink"
            href={products.lectra.href}
          >
            Lectra for iPad
          </Link>
          <MacPlatformNotice />
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Lectra", path: "/products/lectra" },
            { name: "Lectra for Mac", path: "/mac" },
          ]),
          lectraMacSoftwareSchema(),
          faqSchema(faqs),
        ]}
      />

      <section
        id="receiver"
        aria-labelledby="receiver-title"
        className="rounded-[18px] bg-wash px-6 py-6 sm:px-8 sm:py-7"
      >
        <h2 id="receiver-title" className="font-[550] tracking-[-0.02em]">
          The download is called Lectra Receiver.
        </h2>
        <p className="mt-2 max-w-[76ch] leading-relaxed text-stone">
          It’s the free menu bar companion to Lectra Notes on iPad. Your documents, notebooks, and
          code stay in the iPad app. The Mac app requires macOS 13 or later and is signed and
          notarized by Apple.
        </p>
      </section>
      <div id="setup">
        <DeskSection id="setup-title" title="Connect your iPad">
          <ol className="space-y-6">
            {steps.map((step, index) => (
              <li key={step.title} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-wash text-[15px] font-medium"
                >
                  {index + 1}
                </span>
                <div className="pt-1">
                  <h3 className="font-[550]">{step.title}</h3>
                  <p className="mt-1 max-w-[64ch] leading-relaxed text-stone">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </DeskSection>
      </div>
      <div id="capabilities">
        <DeskSection id="capabilities-title" title="While connected">
          <DetailsList items={capabilities} />
        </DeskSection>
      </div>
      <div id="faq">
        <ProductQuestions id="faq-title" items={faqs} />
      </div>
    </DeskPage>
  );
}
