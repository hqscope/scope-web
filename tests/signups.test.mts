import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { after, beforeEach, test } from "node:test";

import "./support/app-modules.mts";

// A stand-in database on this machine, so no test can reach the real one.
let failure: { status: number; body: object } | null = null;
let saved: Record<string, unknown>[] = [];
const database = createServer(async (request, response) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  if (failure) {
    response.writeHead(failure.status, { "content-type": "application/json" });
    response.end(JSON.stringify(failure.body));
    return;
  }
  saved.push(JSON.parse(body));
  response.writeHead(201).end();
});
await new Promise<void>((resolve) => database.listen(0, "127.0.0.1", resolve));
process.env.NEXT_PUBLIC_SUPABASE_URL = `http://127.0.0.1:${(database.address() as AddressInfo).port}`;
process.env.NEXT_PRIVATE_SUPABASE_SERVICE_ROLE_KEY = "test-key";

const { NextRequest } = await import("next/server.js");
const { POST } = await import("../src/app/api/waitlist/route.ts");
const { submitApplication } = await import("../src/app/research/submit.ts");

const originalError = console.error;
let logged: unknown[][] = [];
let visitor = 0;

beforeEach(() => {
  failure = null;
  saved = [];
  logged = [];
  console.error = (...args) => void logged.push(args);
});
after(() => {
  console.error = originalError;
  database.close();
});

const email = "student@example.com";
const rejection = {
  status: 400,
  body: { code: "23514", message: "violates check constraint", details: `Failing row: ${email}` },
};

function join(body: Record<string, unknown> | URLSearchParams) {
  const isForm = body instanceof URLSearchParams;
  return POST(
    new NextRequest("http://localhost/api/waitlist", {
      method: "POST",
      headers: {
        "content-type": isForm ? "application/x-www-form-urlencoded" : "application/json",
        "x-forwarded-for": `10.0.0.${++visitor}`,
      },
      body: isForm ? body.toString() : JSON.stringify(body),
    }),
  );
}

test("a waitlist signup is saved once the form has been open long enough", async () => {
  const response = await join({ email, elapsedMs: 2500 });
  assert.equal(response.status, 201);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].email, email);
});

test("the waitlist never reports success for a signup it did not save", async () => {
  for (const body of [
    { email, elapsedMs: 2499 },
    { email },
    { email, elapsedMs: 9000, aw_ref_code: "filled" },
  ]) {
    const response = await join(body);
    assert.equal(response.status, 422, JSON.stringify(body));
    assert.equal((await response.json()).status, undefined);
  }

  const form = await join(new URLSearchParams({ email, aw_ref_code: "filled" }));
  assert.ok(!form.headers.get("location")?.includes("waitlist-confirmed"));
  assert.equal(saved.length, 0);
});

test("a failed waitlist insert is logged without the visitor's email", async () => {
  failure = rejection;
  const response = await join({ email, elapsedMs: 9000 });
  assert.equal(response.status, 502);
  assert.match(JSON.stringify(logged), /23514/);
  assert.ok(!JSON.stringify(logged).includes(email));
});

function application() {
  const data = new FormData();
  for (const [name, value] of Object.entries({
    full_name: "Test Student",
    email,
    background: "Biology",
    interests: "Memory",
    availability: "Spring",
  })) {
    data.set(name, value);
  }
  return data;
}

test("a failed research application is logged without personal details", async () => {
  Object.assign(globalThis, { testHeaders: { "x-forwarded-for": "10.1.0.1" } });
  assert.equal(await submitApplication(null, application()), null);
  assert.equal(saved.length, 1);
  assert.equal(logged.length, 0);

  failure = rejection;
  assert.match((await submitApplication(null, application())) ?? "", /couldn’t save/);
  assert.match(JSON.stringify(logged), /23514/);
  assert.doesNotMatch(JSON.stringify(logged), /student@example|Test Student|Biology/);
});

test("a research application with no database key is logged", async () => {
  const key = process.env.NEXT_PRIVATE_SUPABASE_SERVICE_ROLE_KEY;
  const other = process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.NEXT_PRIVATE_SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    assert.match((await submitApplication(null, application())) ?? "", /couldn’t save/);
    assert.equal(logged.length, 1);
  } finally {
    process.env.NEXT_PRIVATE_SUPABASE_SERVICE_ROLE_KEY = key;
    if (other) process.env.SUPABASE_SERVICE_ROLE_KEY = other;
  }
});
