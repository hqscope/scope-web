import type { Metadata } from "next";

import Link from "next/link";
import { DeskPage, DeskSection, DetailsList } from "@/components/desk/DeskPage";
import notebook from "@/components/desk/notebook.webp";
import JsonLd from "@/components/seo/JsonLd";
import StoreLink from "@/components/seo/StoreLink";
import { publicPageMetadata } from "@/lib/seo";
import { LECTRA_APP_STORE_URL, products, SUPPORT_EMAIL } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  ...publicPageMetadata({
    title: "Lectra Notes Support",
    description:
      "Support information for Lectra Notes, the Scope App Store app for reading, annotating, organizing, and handing off PDFs on iPhone and iPad.",
    path: "/support/lectra",
  }),
  // Safari's Smart App Banner on iPhone and iPad. The id is the one in
  // LECTRA_APP_STORE_URL; the argument sends the banner tap back here.
  itunes: {
    appId: "6759754531",
    appArgument: "https://www.canvascope.org/support/lectra",
  },
};

const topics = [
  {
    title: "Import a PDF",
    body: "Open the file in Files, tap Share, and choose Lectra Notes. If it doesn’t appear, check that the document is a PDF and try importing it inside Lectra.",
  },
  {
    title: "Find a file from Chrome",
    body: "Use the same account for Scope in Chrome and Lectra Notes. Open the Scope Inbox in your library. A large PDF can take a moment to arrive.",
  },
  {
    title: "Export your writing",
    body: "If your notes are missing from an exported PDF, reopen the document in Lectra Notes, let it finish saving, then export it again.",
  },
  {
    title: "Delete your account",
    body: (
      <>
        You can delete your account in Lectra Notes. The{" "}
        <Link href="/privacy" className="link">
          privacy policy
        </Link>{" "}
        explains what happens to your data.
      </>
    ),
  },
];

export default function LectraSupportPage() {
  return (
    <DeskPage
      active="support"
      title="Lectra Notes support"
      image={notebook}
      description="For help on iPhone or iPad, email us with your device model, software version, and what went wrong."
      actions={
        <a
          className="link text-[17px] wrap-anywhere"
          href={`mailto:${SUPPORT_EMAIL}?subject=Lectra%20Notes%20support`}
        >
          {SUPPORT_EMAIL}
        </a>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Support", path: "/support" },
            { name: "Lectra Notes support", path: "/support/lectra" },
          ]),
        ]}
      />

      <DeskSection id="topics-title" title="Troubleshooting">
        <DetailsList items={topics} />
      </DeskSection>
      <nav
        id="closing-title"
        aria-label="Lectra Notes links"
        className="flex flex-wrap gap-x-6 gap-y-4"
      >
        <Link className="link" href={products.lectra.href}>
          About Lectra Notes
        </Link>
        <StoreLink className="link" store="app-store" href={LECTRA_APP_STORE_URL}>
          App Store
        </StoreLink>
        <Link className="link" href="/support">
          Scope support
        </Link>
        <Link className="link" href="/terms">
          Terms
        </Link>
      </nav>
    </DeskPage>
  );
}
