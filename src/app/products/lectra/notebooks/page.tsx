import type { Metadata } from "next";
import Link from "next/link";

import { AppStoreButton } from "@/components/buttons";
import { DeskPage, DeskSection, DetailsList, ProductQuestions } from "@/components/desk/DeskPage";
import notebook from "@/components/desk/notebook.webp";
import JsonLd from "@/components/seo/JsonLd";
import type { FaqItem } from "@/components/site/FaqList";
import {
  breadcrumbSchema,
  faqSchema,
  howToSchema,
  lectraFeaturePageSchema,
} from "@/lib/structured-data";
import { products } from "@/lib/site";

import NotebookExample from "./NotebookExample";

const title = "Lectra Notes: Jupyter Notebooks on iPad, Offline";

const description =
  "Lectra Notes runs real Jupyter .ipynb notebooks on iPad, with on-device Python, numpy, pandas, and matplotlib. There is no cloud kernel, and it works fully offline.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/products/lectra/notebooks",
  },
  keywords: [
    "iPad Python notebook",
    "Jupyter iPad",
    "run ipynb on iPad",
    "Python on iPad offline",
    "iPad data science app",
    "numpy pandas matplotlib iPad",
    "Jupyter notebook app for students",
    "Lectra Notes notebooks",
  ],
  openGraph: {
    title,
    description,
    type: "website",
    url: "/products/lectra/notebooks",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

const features = [
  {
    title: ".ipynb files",
    body: "Import a notebook from class and export it with its cells, outputs, and metadata intact.",
  },
  {
    title: "Python kernel",
    body: "Code cells run real CPython on the device, and state persists across cells, so a variable you define in one cell is there in the next.",
  },
  {
    title: "Inline charts",
    body: "numpy, pandas, matplotlib, and Pillow ship built in. Plots render inline in the notebook and are computed entirely on the iPad.",
  },
  {
    title: "Extra packages",
    body: "Install many pure-Python packages from PyPI in a cell. Installs are kept locally, so the notebook still runs next time, offline.",
  },
  {
    title: "Offline work",
    body: "Run your notebook in airplane mode, even if you’ve never signed in.",
  },
  {
    title: "Beside your handwriting",
    body: "Notebooks live in the same library as your PDFs and Pencil notes, so the reading, the derivation, and the computation stay together.",
  },
];

const faqs: FaqItem[] = [
  {
    question: "Can I run Jupyter notebooks on an iPad?",
    answer:
      "Yes. Lectra Notes opens and runs real .ipynb notebooks with an on-device Python kernel. You get markdown and code cells, persistent state, and inline plots, with no cloud kernel behind it.",
  },
  {
    question: "Does it need an internet connection?",
    answer:
      "No. Python runs entirely on the iPad, so notebooks execute offline. You only need a connection at the moment you install a new package from PyPI, and after that the install is kept locally.",
  },
  {
    question: "Which packages are included?",
    answer:
      "numpy, pandas, matplotlib, and Pillow ship with the app, and many pure-Python packages can be installed from PyPI inside a notebook cell.",
  },
  {
    question: "Is it real Python?",
    answer:
      "Yes. It is real CPython running on the device. It is not a subset or a remote interpreter, and the same code that runs in class runs in Lectra Notes.",
  },
  {
    question: "Are notebooks a paid feature?",
    answer:
      "No. Lectra Notes is free with no tiers or subscriptions. Notebooks, the terminal, Git, and the code editor are all part of the free app.",
  },
];

const howToSteps = [
  {
    name: "Get Lectra Notes",
    text: "Download Lectra Notes free from the App Store on your iPad.",
  },
  {
    name: "Open a notebook",
    text: "Import an .ipynb file through the Files app or the share sheet, or create a new notebook in the library.",
  },
  {
    name: "Run the cells",
    text: "Tap run. Code executes in on-device Python with numpy, pandas, and matplotlib available, and plots render inline.",
  },
  {
    name: "Hand it back",
    text: "Export the notebook as a standard .ipynb with its cells, outputs, and metadata intact, and share it anywhere.",
  },
];

export default function LectraNotebooksPage() {
  return (
    <DeskPage
      active="lectra"
      id="hero"
      title="Jupyter on iPad"
      image={notebook}
      description="Open a class notebook in Lectra Notes and run Python right on your iPad. Your code, plots, and notes travel in the same file."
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
            { name: "Notebooks", path: "/products/lectra/notebooks" },
          ]),
          lectraFeaturePageSchema(title, "/products/lectra/notebooks", description),
          faqSchema(faqs.map(({ question, answer }) => ({ question, answer }))),
          howToSchema(
            "How to run a Jupyter notebook on an iPad",
            "/products/lectra/notebooks",
            "Run a real .ipynb notebook with on-device Python using Lectra Notes, free on the App Store.",
            howToSteps,
          ),
        ]}
      />
      <NotebookExample />
      <DeskSection id="features" title="Inside a notebook">
        <DetailsList items={features} />
      </DeskSection>
      <div id="how">
        <DeskSection id="how-title" title="Run your first notebook">
          <DetailsList items={howToSteps.map(({ name, text }) => ({ title: name, body: text }))} />
          <p className="mt-7 text-stone">
            For Python scripts and Git, open the{" "}
            <Link href="/products/lectra/code" className="link">
              editor and terminal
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
