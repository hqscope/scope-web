import { comparePath, comparisons } from "../compare";
import { guidePath, guides } from "../guides";
import { privacyOutline, termsOutline } from "../legal-outlines";
import { articlePath, articlePlainText, newsroomArticles } from "../newsroom";
import { publicPages } from "../public-pages";
import { DOCS_URL } from "../site";
import docs from "./docs.json";
import { links } from "./links";
import { prepareSearch, type SearchEntry } from "./rank";

const pages: SearchEntry[] = publicPages.map(({ path, title, keywords }) => ({
  href: path, title, keywords, group: "Pages",
}));

const sections: SearchEntry[] = [
  { path: "/privacy", outline: privacyOutline },
  { path: "/terms", outline: termsOutline },
].flatMap(({path, outline}) => outline.map(({ id, label }) => ({
  href: path + "#" + id,
  title: label,
  group: "Pages" as const,
  keywords: id.includes("delet") ? "delete my account remove erase" : undefined,
})));

const documentation: SearchEntry[] = docs.filter(({ path }) => path !== "/").map(({ path, title, description }) => ({
  href: DOCS_URL + path,
  title,
  group: "Docs",
  keywords: path.startsWith("/chrome/") ? "scope for canvas extension" : path.startsWith("/lectra/") ? "iphone ipad notes" : undefined,
  text: description,
}));

const reading: SearchEntry[] = [
  ...guides.map((guide) => ({...guide, href: guidePath(guide)})),
  ...comparisons.map((item) => ({...item, href: comparePath(item)})),
].map(({href, title, keywords, description, copy}) => ({
  title, href, group: "Pages", keywords: keywords.join(" "), text: copy + " " + description,
}));

const news: SearchEntry[] = newsroomArticles.map((article) => ({
  title: article.title,
  href: articlePath(article),
  group: "News",
  keywords: [article.category, article.date, ...article.keywords].join(" "),
  text: [article.description, article.lede, articlePlainText(article)].join(" "),
}));

export const searchSite = prepareSearch([...pages, ...links, ...reading, ...documentation, ...sections, ...news]);
