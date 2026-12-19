import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppleIcon, ArrowUpRightIcon, ChromeIcon } from "@/components/icons";
import StoreLink from "@/components/seo/StoreLink";
import { products } from "@/lib/site";

import notebook from "./notebook.webp";
import problem from "./problem.webp";
import shortcut from "./shortcut.webp";
import "./shelf.css";

const apps = [
  {
    id: "scope",
    product: products.extension,
    image: shortcut,
    description: "Search Canvas and Brightspace.",
    action: (
      <StoreLink store="chrome-web-store" href={products.extension.storeUrl}>
        <ChromeIcon className="size-4" />
        Add to Chrome
      </StoreLink>
    ),
  },
  {
    id: "lectra",
    product: products.lectra,
    image: notebook,
    description: "Take notes on your iPad.",
    action: (
      <StoreLink store="app-store" href={products.lectra.storeUrl}>
        <AppleIcon className="size-4 -translate-y-px" />
        Get Lectra Notes
      </StoreLink>
    ),
  },
  {
    id: "polya",
    product: products.polya,
    image: problem,
    description: "Get a hint from your course notes.",
    action: (
      <a href={products.polya.appUrl} target="_blank" rel="noreferrer">
        Open Polya
        <ArrowUpRightIcon className="size-4" />
      </a>
    ),
  },
];

export default function AppShelf({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  return (
      <section className="study-desk" aria-labelledby="apps-heading">
        <header>
          <h1 id="apps-heading">Study with Scope.</h1>
          <p>{subtitle}</p>
        </header>
        <div className="desk-apps">
          {apps.map(({ id, product, image, description, action }) => (
            <article id={id} key={id}>
              <Link href={product.href} className="desk-product">
                <Image
                  src={image}
                  alt=""
                  sizes="(max-width: 767px) 38vw, (max-width: 1140px) 32vw, 360px"
                  loading="eager"
                  quality={90}
                />
                <h2>{product.name}</h2>
                <p>{description}</p>
              </Link>
              {action}
            </article>
          ))}
        </div>
        <div className="desk-demo">
          {children}
        </div>
      </section>
  );
}
