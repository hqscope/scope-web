import type { Metadata, Viewport } from "next";

import PageShell from "@/components/site/PageShell";
import dawn from "./dawn.webp";
import LakeFlight from "./LakeFlight";

const title = "Research";
const description = "We’re studying the moment an idea clicks.";
const images = [dawn.src];

export const metadata: Metadata = {
  title: { absolute: title },
  applicationName: title,
  description,
  keywords: [],
  alternates: { canonical: "/research" },
  openGraph: { title, description, images, url: "/research" },
  twitter: { card: "summary_large_image", title, description, images },
};

export const viewport: Viewport = { themeColor: "#aec4d1" };

export default function ResearchPage() {
  return (
    <PageShell standalone>
      <div
        className="relative grid min-h-dvh place-items-center bg-[#dae3e6] bg-cover bg-center px-8 pb-[49dvh] text-center text-[#283f4f] selection:bg-[#c2d6df]"
        style={{ backgroundImage: `url(${dawn.src})` }}
      >
        <LakeFlight />
        <h1 className="relative font-serif text-[clamp(1.5rem,2.55vw,2.5rem)] leading-[1.24] tracking-[-0.03em] text-balance">
          {description}
        </h1>
      </div>
    </PageShell>
  );
}
