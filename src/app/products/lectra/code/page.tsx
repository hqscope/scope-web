import type { Metadata } from "next";
import Link from "next/link";

import { AppStoreButton } from "@/components/buttons";
import { DeskPage, DeskSection, DetailsList, ProductQuestions } from "@/components/desk/DeskPage";
import terminal from "@/components/desk/terminal.webp";
import JsonLd from "@/components/seo/JsonLd";
import type { FaqItem } from "@/components/site/FaqList";
import { breadcrumbSchema, faqSchema, lectraFeaturePageSchema } from "@/lib/structured-data";
import { products } from "@/lib/site";

import LectraScreen, { editorScreenshot } from "../LectraScreen";

const title = "Lectra Notes: Terminal, Git & Code Editor on iPad";

const description =
  "Lectra Notes puts a real terminal, on-device Git, a code editor, and SSH on your iPad, beside your notes and PDFs, and all of it works fully offline.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/products/lectra/code",
  },
  keywords: [
    "iPad terminal app",
    "git on iPad",
    "iPad code editor",
    "SSH client iPad",
    "run Python on iPad",
    "GitHub on iPad",
    "iPad coding app for students",
    "Lectra Notes code",
  ],
  openGraph: {
    title,
    description,
    type: "website",
    url: "/products/lectra/code",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

const features = [
  {
    title: "Terminal",
    body: "A POSIX-style shell built for iPad, with pipelines, redirection, globbing, and dozens of familiar commands, plus python and pip. There is no server behind it.",
  },
  {
    title: "Git on the device",
    body: "Clone, pull, commit, and push over HTTPS from the terminal or the Git panel. Your working tree lives on the iPad and works offline.",
  },
  {
    title: "GitHub",
    body: "Link your account to browse repositories and branches, pull files into a project, and push finished work back.",
  },
  {
    title: "Code editor",
    body: "Syntax highlighting for Python, JavaScript, C++, Rust, and more, with a command palette, a symbol outline, and project-wide search. Python also runs on the device.",
  },
  {
    title: "SSH",
    body: "Connect to any server with a full terminal emulator. Interactive, full-screen terminal apps render exactly as they do on a desktop.",
  },
  {
    title: "Offline work",
    body: "The shell, editor, local Git operations, and Python work offline. You’ll need a connection for SSH, pulling, and pushing.",
  },
];

const faqs: FaqItem[] = [
  {
    question: "Can I run git on an iPad?",
    answer:
      "Yes. Lectra Notes runs Git on the device itself, so you can clone, pull, commit, and push over HTTPS from the built-in terminal or the Git panel. No remote server or cloud IDE is involved.",
  },
  {
    question: "Does the terminal work offline?",
    answer:
      "Yes. The shell, its commands, the code editor, and on-device Python all work with no internet connection. You only need a connection to talk to a Git remote or an SSH server.",
  },
  {
    question: "Can I SSH into a server from Lectra Notes?",
    answer:
      "Yes. Lectra Notes includes an SSH client with a full terminal emulator and a real PTY, so interactive full-screen terminal apps behave exactly as they do in a desktop terminal.",
  },
  {
    question: "Which languages can I edit and run?",
    answer:
      "The editor highlights Python, JavaScript, C++, Rust, HTML, CSS, JSON, Markdown, and more. Python is the language that also runs on the iPad, with numpy, pandas, and matplotlib included.",
  },
  {
    question: "Is the coding workspace a paid feature?",
    answer:
      "No. Lectra Notes is free, with no tiers or subscriptions. The terminal, Git, the editor, SSH, and Python notebooks are all part of the free app.",
  },
];

export default function LectraCodePage() {
  return (
    <DeskPage
      active="lectra"
      id="hero"
      title="Coding on iPad"
      image={terminal}
      description="A code editor and terminal inside Lectra Notes. Work on a Git repository, run Python offline, or connect to a server over SSH."
      actions={
        <>
          <span id="download">
            <AppStoreButton variant="primary" />
          </span>
          <Link href={products.lectra.href} className="link text-[15px]">
            Lectra Notes
          </Link>
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Lectra", path: "/products/lectra" },
            { name: "Code", path: "/products/lectra/code" },
          ]),
          lectraFeaturePageSchema(title, "/products/lectra/code", description),
          faqSchema(faqs.map(({ question, answer }) => ({ question, answer }))),
        ]}
      />
      <LectraScreen screens={[editorScreenshot]} />
      <DeskSection id="features" title="Working on a project">
        <DetailsList items={features} />
      </DeskSection>
      <div id="why">
        <DeskSection id="why-title" title="From a lab to your iPad">
          <p className="max-w-[62ch] text-[17px] leading-relaxed text-stone">
            Clone a repository while you’re online, then edit files and commit changes on the way
            home. You can also run a{" "}
            <Link href="/products/lectra/notebooks" className="link">
              Jupyter notebook
            </Link>{" "}
            or open your desktop with{" "}
            <Link href="/mac" className="link">
              Lectra for Mac
            </Link>
            .
          </p>
        </DeskSection>
      </div>
      <div id="faq">
        <ProductQuestions id="faq-title" items={faqs} />
      </div>
    </DeskPage>
  );
}
