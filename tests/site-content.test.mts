import assert from "node:assert/strict";
import test from "node:test";

import "./support/app-modules.mts";

const { sampleAnswer } = await import("../src/components/sample-courses.ts");
const { PRIVACY_LAST_UPDATED } = await import("../src/lib/legal-outlines.ts");
const { getNewsroomArticle, articlePlainText } = await import("../src/lib/newsroom.ts");
const { isMacDevice } = await import("../src/lib/platform.ts");

test("only a Mac counts as a Mac", () => {
  const mac = { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", platform: "MacIntel" };
  assert.equal(isMacDevice({ ...mac, maxTouchPoints: 0 }), true);
  // iPadOS Safari's default: a Mac in every way except touch.
  assert.equal(isMacDevice({ ...mac, maxTouchPoints: 5 }), false);
  assert.equal(
    isMacDevice({ userAgent: "Mozilla/5.0 (iPhone; like Mac OS X)", platform: "iPhone", maxTouchPoints: 5 }),
    false,
  );
  assert.equal(
    isMacDevice({ userAgent: "Mozilla/5.0 (Windows NT 10.0)", platform: "Win32", maxTouchPoints: 0 }),
    false,
  );
});

test("the course search demo matches whole words", () => {
  for (const query of ["syllabus", "worked examples", "residue", "available"]) {
    assert.equal(sampleAnswer(query), undefined, query);
  }
  for (const query of ["midterm", "midterms", "when is the exam?", "Midterm1"]) {
    assert.match(sampleAnswer(query)?.text ?? "", /midterm is Thursday/, query);
  }
  for (const query of ["lab", "labs", "lab5", "hw 6", "what is due", "homework"]) {
    assert.match(sampleAnswer(query)?.text ?? "", /Lab 5 is due/, query);
  }
});

test("llms.txt gives the same privacy policy date as the policy page", async () => {
  const { GET } = await import("../src/app/llms.txt/route.ts");
  const text = await (await GET()).text();
  assert.ok(text.includes(`last updated ${PRIVACY_LAST_UPDATED}`));
});

test("section titles in a post are headings and still count as its text", () => {
  const article = getNewsroomArticle("the-notebook-is-where-learning-happens");
  assert.ok(article);
  const headings = article.body.filter((block) => block.type === "heading");
  assert.equal(headings.length, 3);
  assert.ok(articlePlainText(article).includes("A record of how you learned"));
});

test("the Apps menu says what Perch and Mesh are and that neither is finished", async () => {
  const { earlyLinks } = await import("../src/components/site/nav.ts");
  assert.deepEqual(
    earlyLinks.map(({ href, status }) => [href, status]),
    [
      ["https://perch.canvascope.org", "Invite only"],
      ["https://mesh.canvascope.org", "Early preview"],
    ],
  );
  for (const { name, description } of earlyLinks) assert.ok(description, name);
});
