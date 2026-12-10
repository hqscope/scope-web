import Image from "next/image";

import { ButtonLink, buttonClasses } from "@/components/buttons";
import { ClosingCta } from "@/components/page-parts";
import JsonLd from "@/components/seo/JsonLd";
import FaqList from "@/components/site/FaqList";
import { DownloadIcon } from "@/components/site/Icons";
import PageShell from "@/components/site/PageShell";
import {
  breadcrumbSchema,
  faqSchema,
  lectraMacSoftwareSchema,
  type FaqEntry,
} from "@/lib/structured-data";
import { LECTRA_MAC_DOWNLOAD_URL } from "@/lib/site";

import MacPlatformNotice from "./MacPlatformNotice";
import MirrorScene from "./MirrorScene";

const capabilities = [
  {
    title: "See and control your Mac",
    copy:
      "Open your Mac's screen in Lectra on your iPad. Click, type, and scroll with touch, a trackpad, or a keyboard connected to your iPad.",
  },
  {
    title: "Move between displays",
    copy:
      "If your Mac has more than one display, switch between them from your iPad. You see one display at a time.",
  },
  {
    title: "Send files to your Mac",
    copy:
      "During a session, send files from your iPad to your Mac. They land in a Lectra folder in Downloads, or in a folder you choose.",
  },
  {
    title: "Copy text across",
    copy:
      "Copy text on your Mac and paste it on your iPad, or send what you copied on your iPad to the Mac. Only text comes across, not images or files.",
  },
  {
    title: "Wake it from your iPad",
    copy:
      "Left your Mac asleep? Your iPad can wake it so you can connect. A Mac that's shut down still needs you to turn it on.",
  },
  {
    title: "Stays out of your way",
    copy:
      "It lives in the menu bar with no window or Dock icon. Turn off sharing whenever you want your Mac to yourself.",
  },
];

const steps = [
  {
    title: "Install and open",
    copy:
      "Drag Lectra Receiver into your Applications folder and open it. Its icon appears in the menu bar at the top of your screen.",
  },
  {
    title: "Sign in with Google",
    copy:
      "Use the same Google account you use for Lectra on your iPad. That's how your iPad finds this Mac.",
  },
  {
    title: "Allow access, once",
    copy:
      "macOS asks before any app can show or control your screen. Grant both permissions from the menu. When it says Ready, open the Mac section in Lectra on your iPad.",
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

// A plain <a>, not next/link: the URL is a redirect to the current .dmg.
function DownloadButton({ onDark = false }: { onDark?: boolean }) {
  return (
    <a
      href={LECTRA_MAC_DOWNLOAD_URL}
      download
      className={buttonClasses(onDark ? "inverted" : "primary", "lg")}
    >
      <DownloadIcon size={18} />
      Download for Mac
    </a>
  );
}

const sectionTitle =
  "text-[clamp(1.9rem,4vw,3rem)] font-semibold leading-[1.03] tracking-[-0.04em]";

/**
 * The Lectra for Mac page body. The download is the menu-bar companion that
 * appears on macOS as Lectra Receiver, so the copy describes only that app.
 *
 * Rendered at /mac (canonical) and at /receiver, which shipped Receiver builds
 * and the iPad app link to and therefore has to keep returning a page.
 */
export default function LectraForMac() {
  return (
    <PageShell
      active="mac"
      cta={{ label: "Download for Mac", href: LECTRA_MAC_DOWNLOAD_URL }}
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

      {/* Hero, with the Mac and iPad scene beside it. */}
      <section
        aria-labelledby="mac-title"
        className="mx-auto max-w-[1200px] px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-20"
      >
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <header className="min-w-0">
            <Image
              src="/brand/lectra-mark.png"
              alt="Lectra logo"
              width={56}
              height={56}
              className="size-14 rounded-[13px]"
              priority
            />
            <p className="mt-6 text-[15px] font-medium text-stone">Lectra for Mac, free</p>
            <h1
              id="mac-title"
              className="mt-4 max-w-[14ch] text-[clamp(2.6rem,6vw,4.75rem)] font-semibold leading-[0.97] tracking-[-0.046em]"
            >
              Your Mac, on your iPad.
            </h1>
            <p className="mt-6 max-w-[48ch] text-[18px] leading-[1.55] text-ink-soft">
              Lectra for Mac is a small companion app for Lectra on your iPad. Install it
              on your Mac, and your iPad can open the Mac&apos;s screen, control it, send
              it files, and copy text to it.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <DownloadButton />
              <ButtonLink href="/products/lectra" variant="secondary" size="lg">
                Lectra for iPad
              </ButtonLink>
            </div>
            <p className="mt-4 text-[14px] text-stone">
              Free. Signed and notarized by Apple. Needs macOS 13 or later and Lectra on
              your iPad.
            </p>
            <MacPlatformNotice />
          </header>
          <div className="min-w-0">
            <MirrorScene caption="Your Mac's screen in Lectra on your iPad, with touch, a trackpad, or a keyboard." />
          </div>
        </div>
      </section>

      {/* What the download is, and what it is not. */}
      <section id="receiver" aria-labelledby="receiver-title" className="bg-wash">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="text-[15px] font-medium text-stone">What you&apos;re downloading</p>
            <h2 id="receiver-title" className={`mt-4 max-w-[18ch] ${sectionTitle}`}>
              A companion for Lectra on your iPad.
            </h2>
            <p className="mt-5 max-w-[50ch] text-[17px] leading-[1.65] text-stone">
              Lectra for Mac sits in your menu bar, where it shows up as Lectra
              Receiver. It has no window of its own. Its job is to keep your Mac within
              reach of your iPad.
            </p>
          </div>
          <div className="rounded-[22px] bg-paper p-7 ring-1 ring-line sm:p-8 lg:mt-10">
            <h3 className="text-[20px] font-semibold tracking-[-0.02em]">What it doesn&apos;t do</h3>
            <p className="mt-2 text-[16px] leading-[1.6] text-stone">
              It doesn&apos;t open or mark up documents, and it doesn&apos;t include
              notebooks, Python, or the terminal. Those live in Lectra on your iPad.
            </p>
          </div>
        </div>
      </section>

      {/* What it does. */}
      <section
        id="capabilities"
        aria-labelledby="capabilities-title"
        className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <h2 id="capabilities-title" className={`max-w-[16ch] ${sectionTitle}`}>
            Your Mac, a tap away.
          </h2>
          <dl className="divide-y divide-line border-y border-line">
            {capabilities.map((item) => (
              <div key={item.title} className="grid gap-1.5 py-5 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-8">
                <dt className="text-[16.5px] font-semibold tracking-[-0.015em]">{item.title}</dt>
                <dd className="text-[15.5px] leading-[1.6] text-stone">{item.copy}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Setup. */}
      <section id="setup" aria-labelledby="setup-title" className="bg-wash">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 id="setup-title" className={`max-w-[18ch] ${sectionTitle}`}>
              A couple of minutes, and you&apos;re connected.
            </h2>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-[1.65] text-stone">
              Install it on the Mac you want to reach. After that, it waits quietly in the
              menu bar until your iPad connects.
            </p>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {steps.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 py-6">
                <span aria-hidden="true" className="text-[26px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-ink">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold tracking-[-0.015em]">{step.title}</h3>
                  <p className="mt-1.5 text-[15.5px] leading-[1.6] text-stone">{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Questions. */}
      <section
        id="faq"
        aria-labelledby="faq-title"
        className="mx-auto max-w-[1200px] px-5 py-20 sm:px-8 sm:py-24"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <h2
            id="faq-title"
            className="max-w-[16ch] text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-[1.1] tracking-[-0.035em]"
          >
            What people ask about Lectra for Mac.
          </h2>
          <FaqList items={faqs} />
        </div>
      </section>

      {/* Close. */}
      <div id="download">
        <ClosingCta
          title="Put your Mac in reach."
          body="One small download for the Mac you want to reach. Then open it from Lectra on your iPad."
          actions={<DownloadButton onDark />}
        />
      </div>
    </PageShell>
  );
}
