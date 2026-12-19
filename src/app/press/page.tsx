import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { DeskPage, DeskSection, DetailsList } from "@/components/desk/DeskPage";
import camera from "@/components/desk/camera.webp";
import { brandAssets } from "@/lib/brand-assets";
import JsonLd from "@/components/seo/JsonLd";
import StoreLink from "@/components/seo/StoreLink";
import { publicPageMetadata } from "@/lib/seo";
import {
  CHROME_WEB_STORE_URL,
  LECTRA_APP_STORE_URL,
  LECTRA_DEFINITION,
  LECTRA_PRODUCT_NAME,
  SCOPE_DEFINITION,
  SCOPE_PRODUCT_NAME,
  SITE_URL,
  SUPPORT_EMAIL,
} from "@/lib/site";
import {
  LECTRA_APP_VERSION,
  SCOPE_EXTENSION_VERSION,
  STORE_FACTS_VERIFIED_ON,
} from "@/lib/siteRelease";
import { breadcrumbSchema } from "@/lib/structured-data";
import { LIVE_USERS, VERIFIED_ON, formatUsers } from "@/lib/usage";

export const metadata = publicPageMetadata({
  title: "Press Kit",
  description:
    "Facts, definitions, boilerplates, screenshots, and logos for writing about Scope for Canvas and Lectra Notes.",
  path: "/press",
});

/** "2026-08-27" becomes "August 27, 2026", the form every date on the site uses. */
function longDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

type Boilerplate = { words: number; text: string };

const scopeBoilerplates: Boilerplate[] = [
  {
    words: 25,
    text: "Scope for Canvas is a free Chrome extension that searches Canvas and Brightspace courses on the device and answers questions with citations to course materials.",
  },
  {
    words: 60,
    text: "Scope for Canvas is a free Chrome extension for students whose courses run on Canvas or Brightspace. It indexes assignments, files, pages, modules, and announcements on the student's computer, so previously indexed materials stay searchable when the learning-management system is down. Questions are answered from the materials instructors posted, with every answer linked to its source. There is no subscription.",
  },
  {
    words: 150,
    text: "Scope for Canvas is a free Chrome extension from Scope (formerly Canvascope) for students whose courses run on Canvas or Brightspace. It builds a searchable index of assignments, files, pages, modules, announcements, and PDFs, including scanned ones, on the student's computer, so a course can be searched in one place and previously indexed materials stay available when the learning-management system is down. Questions are answered from what instructors posted, with every answer linked to its source page or document. AI answers try Chrome's on-device model first, and when it is unavailable, an optional, clearly marked cloud fallback is used. The extension can draft a study plan from upcoming deadlines and send a PDF to Lectra Notes on an iPad in one tap. It does not take quizzes, write submissions, or interact with Canvas quiz logs. Scope for Canvas is free with no subscription, and was built by a UC Berkeley student.",
  },
];

const lectraBoilerplates: Boilerplate[] = [
  {
    words: 25,
    text: "Lectra Notes is a free iPad and iPhone app for handwritten notes and Apple Pencil PDF markup, with offline Python notebooks, a terminal, and Git.",
  },
  {
    words: 60,
    text: "Lectra Notes is a free iPad and iPhone app from Scope for students who take notes by hand and write code. It handles handwritten notebooks and Apple Pencil markup on PDFs, and adds a computing environment: Python notebooks, a code editor, a terminal, and Git, all running on the device without a network connection. No subscription, no tiers, no ads.",
  },
  {
    words: 150,
    text: "Lectra Notes is a free iPad and iPhone app from Scope (formerly Canvascope) for students who take notes by hand and write code. It covers the expected ground, with handwritten notebooks on lined, grid, dotted, and Cornell paper, Apple Pencil markup on PDFs, a document scanner, folders, tags, and search that reads handwriting. It also adds a computing environment that note-taking apps rarely have: Jupyter-compatible Python notebooks, a code editor, a terminal with Git, and remote development over SSH, running on the device and working offline. Exports keep the PDF's selectable text, and a hybrid export opens in any PDF reader and re-imports with editable ink. On supported devices, on-device study tools produce summaries, flashcards, and quizzes from a document. A free companion app, Lectra for Mac, lets the iPad see and control a Mac. Lectra Notes has no subscription, tiers, ads, or tracking, and was built by a UC Berkeley student.",
  },
];

type NamingRule = { name: string; rule: string };

const namingRules: NamingRule[] = [
  {
    name: "Scope for Canvas",
    rule: "The Chrome extension. Use the full name on first mention, and “Scope” or “the Scope extension” after that. It works with Canvas and Brightspace even though only Canvas is in the name.",
  },
  {
    name: "Lectra Notes",
    rule: "The iPad and iPhone app. Always write “Lectra Notes” and never “Lectra” on its own, because the bare word is shared with unrelated apps and with Lectra SA, the French fashion-technology software company, which has no connection to us.",
  },
  {
    name: "Lectra for Mac",
    rule: "The free Mac companion app that lets Lectra Notes on iPad see and control a Mac. On the Mac it appears as Lectra Receiver. Write “Lectra for Mac” in new writing.",
  },
  {
    name: "Scope (formerly Canvascope)",
    rule: "The company, on first mention where the old name matters, for example when linking to coverage from before July 2026. Otherwise just “Scope”. Scope is not incorporated; it is run by Noel Jubil Sason.",
  },
  {
    name: "Polya",
    rule: "The web tutor. One word, capital P, no article.",
  },
  {
    name: "Canvas, Brightspace",
    rule: "Canvas belongs to Instructure and Brightspace to D2L. Scope is not affiliated with or endorsed by either. No app syncs with Canvas automatically.",
  },
];

const mailto = `mailto:${SUPPORT_EMAIL}`;

export default function PressPage() {
  const peopleCount = formatUsers(LIVE_USERS);
  const countedOn = longDate(VERIFIED_ON);
  const storeFactsOn = longDate(STORE_FACTS_VERIFIED_ON);

  return (
    <DeskPage
      active={null}
      title="Press kit"
      image={camera}
      description="Logos, screenshots, and background for anyone writing about Scope. For questions or an interview, email us."
      actions={
        <>
          <a className="link" href="#assets">
            Browse assets
          </a>
          <a className="link wrap-anywhere" href={mailto}>
            {SUPPORT_EMAIL}
          </a>
        </>
      }
    >
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Press kit", path: "/press" },
        ])}
      />

      <div id="assets">
        <DeskSection id="assets-title" title="Logos and screenshots">
          <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3">
            {brandAssets.map((asset) => (
              <li className="min-w-0" key={asset.path}>
                <a href={asset.path} download className="group block">
                  <div
                    className={`flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[18px] p-7 ${asset.dark ? "bg-ink" : "bg-wash"}`}
                  >
                    <Image
                      src={asset.path}
                      alt=""
                      width={asset.width}
                      height={asset.height}
                      sizes="(max-width: 640px) 85vw, (max-width: 768px) 45vw, 275px"
                      unoptimized={asset.path.endsWith(".svg")}
                      className="h-full w-full object-contain transition-transform group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-3 block text-[15px] font-medium wrap-anywhere group-hover:text-red">
                    {asset.title}{" "}
                    <span className="text-[13px] text-stone">
                      {asset.path.endsWith(".svg") ? "SVG" : "PNG"}
                    </span>
                  </span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-stone">
                    {asset.description}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </DeskSection>
      </div>
      <div id="facts">
        <DeskSection id="facts-title" title="Fact sheet">
          <dl
            className="divide-y divide-line border-y border-line"
            aria-label={`Scope fact sheet, checked ${storeFactsOn}`}
          >
            <FactRow term="Operator">
              Noel Jubil Sason, an individual developer. Scope is not incorporated. Formerly
              Canvascope, renamed July 2026.{" "}
              <Link href="/newsroom/canvascope-is-now-scope" className="link">
                Read the announcement
              </Link>
              .
            </FactRow>
            <FactRow term="Founder">Noel Jubil Sason, UC Berkeley.</FactRow>
            <FactRow term="Products">
              <ul className="list-disc space-y-1.5 pl-5 marker:text-stone">
                <li>
                  <Link href="/products/extension" className="link">
                    {SCOPE_PRODUCT_NAME}
                  </Link>
                  , the free Chrome extension, version {SCOPE_EXTENSION_VERSION}.
                </li>
                <li>
                  <Link href="/products/lectra" className="link">
                    {LECTRA_PRODUCT_NAME}
                  </Link>
                  , the free iPad and iPhone app, version {LECTRA_APP_VERSION}.
                </li>
                <li>
                  <Link href="/mac" className="link">
                    Lectra for Mac
                  </Link>
                  , the free Mac app.
                </li>
                <li>
                  <Link href="/products/polya" className="link">
                    Polya
                  </Link>
                  , on the web.
                </li>
              </ul>
              <p className="mt-3 text-[14px] leading-[1.55] text-stone">
                Versions as listed on the Chrome Web Store and the App Store on {storeFactsOn}.
              </p>
            </FactRow>
            <FactRow term="People using it">
              {peopleCount} across Scope and {LECTRA_PRODUCT_NAME}, counted by hand on {countedOn}.{" "}
              <Link href="/newsroom/how-we-count-people-using-scope" className="link">
                How we count
              </Link>
              .
            </FactRow>
            <FactRow term="Store listings">
              The{" "}
              <StoreLink store="chrome-web-store" href={CHROME_WEB_STORE_URL} className="link">
                Chrome Web Store
              </StoreLink>{" "}
              showed 94 users and 5.0 from 6 ratings, and the{" "}
              <StoreLink store="app-store" href={LECTRA_APP_STORE_URL} className="link">
                App Store
              </StoreLink>{" "}
              showed 5.0 from 7 ratings. Both as of {storeFactsOn}.
            </FactRow>
            <FactRow term="Works with">
              Canvas and Brightspace. No app syncs with Canvas automatically.
            </FactRow>
            <FactRow term="Pricing">Free. No subscription.</FactRow>
            <FactRow term="Privacy">
              Search and indexing run entirely on your device. Optional cloud features are clearly
              marked.{" "}
              <Link href="/privacy" className="link">
                Privacy policy
              </Link>
              .
            </FactRow>
            <FactRow term="Contact">
              <a href={mailto} className="link break-words">
                {SUPPORT_EMAIL}
              </a>
            </FactRow>
            <FactRow term="Site">
              <a href={SITE_URL} className="link break-words">
                {SITE_URL}
              </a>
            </FactRow>
          </dl>
        </DeskSection>
      </div>
      <div id="definitions">
        <DeskSection id="definitions-title" title="Product descriptions">
          <DetailsList
            items={[
              { title: SCOPE_PRODUCT_NAME, body: SCOPE_DEFINITION },
              { title: LECTRA_PRODUCT_NAME, body: LECTRA_DEFINITION },
            ]}
          />
        </DeskSection>
      </div>
      <div id="boilerplates">
        <DeskSection id="boilerplates-title" title="Boilerplates">
          <BoilerplateGroup
            id="boilerplates-scope"
            name={SCOPE_PRODUCT_NAME}
            items={scopeBoilerplates}
          />
          <BoilerplateGroup
            id="boilerplates-lectra"
            name={LECTRA_PRODUCT_NAME}
            items={lectraBoilerplates}
          />
        </DeskSection>
      </div>
      <div id="naming">
        <DeskSection id="naming-title" title="Names and trademarks">
          <DetailsList items={namingRules.map(({ name, rule }) => ({ title: name, body: rule }))} />
        </DeskSection>
      </div>
      <div id="coverage">
        <DeskSection id="coverage-title" title="Coverage and corrections">
          <p className="max-w-[62ch] text-[17px] leading-relaxed text-stone">
            We don’t pay for coverage, exchange links, or offer review copies in return for a
            particular verdict. Our{" "}
            <Link href="/compare" className="link">
              comparisons
            </Link>{" "}
            include sources and dates. If you spot a mistake,{" "}
            <a href={mailto} className="link">
              let us know
            </a>{" "}
            so we can correct it.
          </p>
          <p id="contact" className="mt-6 text-[15px]">
            <a id="contact-title" className="link" href={mailto}>
              Contact Scope
            </a>
            {" · "}
            <Link href="/newsroom" className="link">
              Newsroom
            </Link>
          </p>
        </DeskSection>
      </div>
    </DeskPage>
  );
}

function FactRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-[15px] font-semibold">{term}</dt>
      <dd className="min-w-0 text-[15.5px] leading-[1.6] text-ink-soft">{children}</dd>
    </div>
  );
}

function BoilerplateGroup({ id, name, items }: { id: string; name: string; items: Boilerplate[] }) {
  return (
    <div className="mt-8">
      <h3 id={id} className="mb-3 text-[19px] font-[550] tracking-[-0.02em]">
        {name}
      </h3>
      <div className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <details key={item.words} className="group">
            <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between text-[15px] font-medium text-stone group-open:text-ink hover:text-ink [&::-webkit-details-marker]:hidden">
              {item.words} words
              <span aria-hidden="true" className="text-xl group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="max-w-[70ch] pb-6 text-[16px] leading-relaxed text-ink-soft">
              {item.text}
            </p>
          </details>
        ))}
      </div>
    </div>
  );
}
