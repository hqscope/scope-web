import { comparePath, comparisons } from "../compare.ts";
import { guidePath, guides } from "../guides.ts";
import { articlePath, articlePlainText, newsroomArticles } from "../newsroom.ts";
import { publicPages } from "../public-pages.ts";
import { DOCS_URL } from "../site.ts";

import docs from "./docs.json" with { type: "json" };
import { links } from "./links.ts";
import content from "./pages.json" with { type: "json" };
import { prepareSearch, type SearchEntry } from "./rank.ts";

const byPath = new Map(content.map((page) => [page.path, page]));

const pages: SearchEntry[] = publicPages.map(({ path, title, keywords, aliases }) => ({
  href: path,
  title,
  keywords,
  aliases,
  group: "Pages",
  text: byPath.get(path)?.words,
}));

const reading: SearchEntry[] = [
  ...guides.map((guide) => ({ ...guide, href: guidePath(guide) })),
  ...comparisons.map((item) => ({ ...item, href: comparePath(item) })),
].map(({ href, title, keywords, description, copy }) => ({
  title,
  href,
  group: "Pages",
  keywords: keywords.join(" "),
  text: [copy, description, byPath.get(href)?.words].join(" "),
}));

const sections: SearchEntry[] = [...pages, ...reading].flatMap(({ href, title }) =>
  (byPath.get(href)?.sections ?? []).map(({ id, label, words }) => ({
    href: href + "#" + id,
    title: label,
    sectionOf: title,
    group: "Pages" as const,
    keywords: id.includes("delet") ? "delete my account remove erase" : undefined,
    text: words,
  })),
);

const documentation: SearchEntry[] = docs
  .filter(({ path }) => path !== "/")
  .map(({ path, title, description }) => ({
    href: DOCS_URL + path,
    title,
    group: "Docs",
    keywords: path.startsWith("/chrome/")
      ? "scope for canvas extension"
      : path.startsWith("/lectra/")
        ? "iphone ipad notes"
        : undefined,
    text: description,
  }));

const news: SearchEntry[] = newsroomArticles.map((article) => ({
  title: article.title,
  href: articlePath(article),
  group: "News",
  keywords: [article.category, article.date, ...article.keywords].join(" "),
  text: [article.description, article.lede, articlePlainText(article)].join(" "),
}));

export const searchSite = prepareSearch([
  ...pages,
  ...links,
  ...reading,
  ...documentation,
  ...sections,
  ...news,
]);
