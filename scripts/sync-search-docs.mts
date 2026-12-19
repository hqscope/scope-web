import { writeFile } from "node:fs/promises";

import { DOCS_URL } from "../src/lib/site.ts";

async function readIndex(path: string) {
  const response = await fetch(DOCS_URL + path, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(path + " returned " + response.status);
  return response.text();
}

const [catalog, sitemap] = await Promise.all([readIndex("/llms.txt"), readIndex("/sitemap.xml")]);
const expected = new Set(
  Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, href]) => new URL(href).href),
);
const entries = [];

for (const [, title, markdown, description] of catalog.matchAll(
  /^- \[(.+?)\]\((https:\/\/[^)]+)\.md\): (.+)$/gm,
)) {
  const url = new URL(markdown);
  const path = url.pathname === "/index" ? "/" : url.pathname;
  const href = DOCS_URL + path;
  if (url.origin !== DOCS_URL || !expected.delete(href)) {
    throw new Error("Unexpected documentation link " + markdown);
  }
  entries.push({ path, title, description });
}

if (!entries.length || expected.size) {
  throw new Error(
    "Documentation index does not match its sitemap. Missing " + [...expected].join(", "),
  );
}

await writeFile(
  new URL("../src/lib/search/docs.json", import.meta.url),
  JSON.stringify(entries, null, 2) + "\n",
);
console.log("Indexed", entries.length, "documentation pages.");
