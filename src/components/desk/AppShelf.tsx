import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppleIcon, ArrowUpRightIcon, ChromeIcon } from "@/components/icons";
import StoreLink from "@/components/seo/StoreLink";
import SendToLaptop from "@/components/SendToLaptop";
import { SITE_URL, products } from "@/lib/site";

import notebook from "./notebook.webp";
import problem from "./problem.webp";
import shortcut from "./shortcut.webp";
import "./shelf.css";

const apps = [
  {
    id: "scope",
    product: products.extension,
    image: shortcut,
    description: "Search all your Canvas and Brightspace courses. For Chrome on a computer.",
    action: (
      <StoreLink
        store="chrome-web-store"
        href={products.extension.storeUrl}
        className="desk-action desk-install"
      >
        <ChromeIcon className="size-4" />
        Add to Chrome
      </StoreLink>
    ),
  },
  {
    id: "lectra",
    product: products.lectra,
    image: notebook,
    description: "Write on PDFs and take notes on your iPad or iPhone.",
    action: (
      <StoreLink store="app-store" href={products.lectra.storeUrl} className="desk-action">
        <AppleIcon className="size-4 -translate-y-px" />
        Get Lectra Notes
      </StoreLink>
    ),
  },
  {
    id: "polya",
    product: products.polya,
    image: problem,
    description: "Get hints from your own course materials, in any browser.",
    action: (
      <a
        href={products.polya.appUrl}
        target="_blank"
        rel="noreferrer"
        className="desk-action"
      >
        Open Polya
        <ArrowUpRightIcon className="size-4" />
      </a>
    ),
  },
];

export default function AppShelf({
  subtitle,
  path,
  children,
}: {
  subtitle: string;
  path: string;
  children: ReactNode;
}) {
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
            {id === "scope" && (
              <div className="desk-send">
                <SendToLaptop url={`${SITE_URL}${path}#scope`} className="desk-action" />
              </div>
            )}
          </article>
        ))}
      </div>
      <div className="desk-more">{children}</div>
    </section>
  );
}
