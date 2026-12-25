import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

import "./support/app-modules.mts";

const src = new URL("../src/", import.meta.url);
const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter(
  (path) => /\.tsx?$/.test(path) && !/lib\/(newsroom|siteRelease)\.ts$/.test(path),
);
const { headerLinks } = await import("../src/components/site/nav.ts");
const { products } = await import("../src/lib/site.ts");
const { links } = await import("../src/lib/search/links.ts");
const { brandAssets } = await import("../src/lib/brand-assets.ts");
const { lectraSoftwareSchema, lectraMacSoftwareSchema } = await import(
  "../src/lib/structured-data.ts"
);

function filesMatching(pattern: RegExp) {
  return files.filter((path) =>
    pattern.test(readFileSync(new URL(path, src), "utf8").replace(/\s+/g, " ")),
  );
}

test("store listing figures live in siteRelease.ts only", () => {
  assert.deepEqual(filesMatching(/94 users|5\.0 (stars )?from [67] ratings|11\.0\.5/), []);
});

test("no page says Scope leaves Canvas's appearance alone", () => {
  assert.deepEqual(
    filesMatching(
      /changes nothing about how Canvas looks|does not change how Canvas looks|does not restyle Canvas|No dark mode, no themes/i,
    ),
    [],
  );
});

test("no page says Lectra keeps documents in iCloud", () => {
  assert.deepEqual(filesMatching(/optional iCloud mirror/), []);
});

test("Polya opens on its home page, where a problem works without signing in", () => {
  assert.equal(products.polya.appUrl, "https://askpolya.com");
});

test("site search lists each destination once", () => {
  const hrefs = links.map(({ href }) => href);
  assert.deepEqual(
    hrefs.filter((href, index) => hrefs.indexOf(href) !== index),
    [],
  );
});

test("the previous company wordmark is not offered or used for Lectra", () => {
  const used = [
    ...brandAssets.map(({ path }) => path),
    lectraSoftwareSchema().image,
    lectraMacSoftwareSchema().image,
  ];
  assert.deepEqual(
    used.filter((path) => path.includes("lectra-canvascope-lockup")),
    [],
  );
  assert.deepEqual(filesMatching(/lectra-canvascope-lockup/), []);
});
