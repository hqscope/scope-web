import { writeFile } from "node:fs/promises";

import { comparePath, comparisons } from "../src/lib/compare.ts";
import { guidePath, guides } from "../src/lib/guides.ts";
import { publicPages } from "../src/lib/public-pages.ts";
import { normalize } from "../src/lib/search/rank.ts";

const origin = new URL(process.argv[2] ?? "http://localhost:3000");
const indexes = new Set(["/guides", "/compare", "/newsroom"]);
const articles = [...guides.map(guidePath), ...comparisons.map(comparePath)];
const outlined = new Set(["/privacy", "/terms", ...articles]);
const pages = [
  ...publicPages.map(({ path }) => path).filter((path) => !indexes.has(path)),
  ...articles,
];

function plainText(markup: string) {
  return markup
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function vocabulary(markup: string) {
  return Array.from(new Set(normalize(plainText(markup)).split(" "))).join(" ");
}

async function readPage(path: string) {
  const response = await fetch(new URL(path, origin), {
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(path + " returned " + response.status);

  const html = await response.text();
  const main = html
    .match(/<main\b[^>]*>([\s\S]+?)<\/main>/)?.[1]
    .replace(/<(script|style|svg|dialog)\b[^>]*>[\s\S]*?<\/\1>/g, "");
  if (!main || !main.includes("<h1")) throw new Error("Missing page content at " + path);

  const outline = main.match(/<nav aria-label="On this page"[^>]*>([\s\S]*?)<\/nav>/);
  if (!outline) {
    if (outlined.has(path)) throw new Error("Missing article outline at " + path);
    return { path, words: vocabulary(main), sections: [] };
  }

  const body = main.slice(0, outline.index);
  const anchors = Array.from(
    outline[1].matchAll(/<a href="#([^"]+)"[^>]*>([\s\S]+?)<\/a>/g),
    ([, id, label]) => {
      const location = body.indexOf(' id="' + id + '"');
      if (location < 0) throw new Error("Missing section " + path + "#" + id);
      return { id, label: plainText(label), offset: body.lastIndexOf("<", location) };
    },
  );
  if (!anchors.length) throw new Error("Missing section links at " + path);
  const sections = anchors.map(({ id, label, offset }, index) => {
    const end = anchors[index + 1]?.offset ?? body.length;
    if (offset < 0 || offset >= end)
      throw new Error("Missing or out of order section " + path + "#" + id);
    return { id, label, words: vocabulary(body.slice(body.indexOf(">", offset) + 1, end)) };
  });
  const introduction = body
    .slice(0, anchors[0].offset)
    .replace(/<details\b[^>]*>[\s\S]+?<\/details>/g, (group) =>
      group.includes("On this page") ? "" : group,
    );
  return { path, words: vocabulary(introduction), sections };
}

const entries = [];
for (const path of pages) entries.push(await readPage(path));

await writeFile(
  new URL("../src/lib/search/pages.json", import.meta.url),
  JSON.stringify(entries, null, 2) + "\n",
);
console.log(
  "Indexed",
  entries.length,
  "pages with",
  entries.flatMap((page) => page.sections).length,
  "sections.",
);
