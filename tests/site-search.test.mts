import assert from "node:assert/strict";
import test from "node:test";

import { brandAssets } from "../src/lib/brand-assets.ts";
import { CAMPUS_LINKS, campusLandingPath } from "../src/lib/campus-links.ts";
import { comparePath, comparisons } from "../src/lib/compare.ts";
import { guidePath, guides } from "../src/lib/guides.ts";
import { privacyOutline, termsOutline } from "../src/lib/legal-outlines.ts";
import { articlePath, newsroomArticles } from "../src/lib/newsroom.ts";
import { publicPages } from "../src/lib/public-pages.ts";
import { searchSite } from "../src/lib/search/catalog.ts";
import docs from "../src/lib/search/docs.json" with { type: "json" };
import { DOCS_URL, products } from "../src/lib/site.ts";
import { additionalSites } from "../src/lib/sites.ts";

test("the catalog includes every published page and download once", () => {
  const entries = searchSite("");
  const links = new Set(entries.map(({ href }) => href));
  assert.equal(links.size, entries.length);
  const expected = [
    ...publicPages.map((page) => page.path),
    ...comparisons.map(comparePath),
    ...guides.map(guidePath),
    ...newsroomArticles.map(articlePath),
    ...CAMPUS_LINKS.map(campusLandingPath),
    ...privacyOutline.map(({ id }) => "/privacy#" + id),
    ...termsOutline.map(({ id }) => "/terms#" + id),
    ...brandAssets.map(({ path }) => path),
    ...additionalSites.map(({ href }) => href),
    ...docs.map(({ path }) => (path === "/" ? DOCS_URL : DOCS_URL + path)),
    products.mac.downloadUrl,
    products.extension.storeUrl,
    products.lectra.storeUrl,
    products.polya.appUrl,
  ];
  for (const href of expected) assert.ok(links.has(href), href);
});

test("only public destinations appear and campus links never count scans", () => {
  for (const { href } of searchSite("")) {
    assert.match(href, /^(?:https:\/\/|mailto:|\/(?!\/))/);
    assert.doesNotMatch(href, /^\/(?:auth|api|app|go)(?:\/|$)/);
  }
});

test("a product opens its page and an install query opens its download", () => {
  for (const [query, expected] of [
    ["lectra", "/products/lectra"],
    ["lectra mac", "/mac"],
    ["Chrome extension", "/products/extension"],
    ["polya", "/products/polya"],
    ["open polya", products.polya.appUrl],
    ["mac download", products.mac.downloadUrl],
    ["chrome store", products.extension.storeUrl],
    ["app store", products.lectra.storeUrl],
    ["sign in", "/login"],
    ["contact", "/support"],
    ["canvascope", "/"],
    ["https://www.canvascope.org/products/lectra/", "/products/lectra"],
    ["mesh", "https://mesh.canvascope.org"],
    ["research", "/research"],
    ["research.canvascope.org", "https://research.canvascope.org"],
    ["github", "/products/lectra/code"],
  ])
    assert.equal(searchSite(query)[0]?.href, expected, query);
});

test("queries match sections, page text, documentation, and the news archive", () => {
  assert.equal(searchSite("old assignment")[0]?.href, "/guides/how-to-search-canvas#old-work");
  assert.equal(
    searchSite("delete my account")[0]?.href,
    "/privacy#deleting-your-account-from-within-lectra",
  );
  assert.ok(
    searchSite("OpenID Connect").some(
      ({ href }) => href === "/privacy#what-google-user-data-we-collect",
    ),
  );
  assert.equal(
    searchSite("iPad shortcuts", "Docs")[0]?.href,
    DOCS_URL + "/lectra/keyboard-shortcuts",
  );
  assert.ok(searchSite("dropbridge", "News").length > 1);
  assert.ok(searchSite("  MéSH  ", "Sites").every(({ group }) => group === "Sites"));
  assert.equal(searchSite("  MéSH  ", "Sites")[0]?.href, "https://mesh.canvascope.org");
  assert.deepEqual(searchSite("mesh", "Downloads"), []);
  assert.deepEqual(searchSite("zz-no-such-link-xyz"), []);
});
