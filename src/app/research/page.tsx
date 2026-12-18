import type { Metadata, Viewport } from "next";

import PageShell from "@/components/site/PageShell";
import fog from "./fog.webp";
import aerial from "./aerial.webp";
import LakeFlight from "./LakeFlight";
import "./research.css";

const title = "Scope Neuro";
const description = "We study how people learn.";
const images = [fog.src];

export const metadata: Metadata = {
  title: { absolute: title },
  applicationName: title,
  description,
  keywords: [],
  alternates: { canonical: "/research" },
  openGraph: { title, description, images, url: "/research" },
  twitter: { card: "summary_large_image", title, description, images },
};

export const viewport: Viewport = { themeColor: "#d2dbdf" };

export default function ResearchPage() {
  return (
    <PageShell standalone>
      <div
        id="join"
        className="neuro-scene"
        style={{ backgroundImage: `url(${fog.src})` }}
      >
        <div
          className="neuro-aerial"
          style={{ backgroundImage: `url(${aerial.src})` }}
        />
        <LakeFlight />
        <header className="neuro-header">
          <div>
            <h1 className="font-medium">{title}</h1>
            <p>{description}</p>
          </div>
          <a className="neuro-join" href="#join">
            Join us
          </a>
          <a className="neuro-back" href="#main">
            Back
          </a>
        </header>
      </div>
    </PageShell>
  );
}
