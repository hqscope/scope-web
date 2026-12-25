// Lets a test import app code directly: resolves the "@/" alias and Next's
// extensionless entry points, and stands in for the request headers that only
// exist inside a running server.
import { existsSync } from "node:fs";
import * as nodeModule from "node:module";

// Node 24 has registerHooks; the installed Node types are older.
type Resolved = { url: string; shortCircuit?: boolean };
type NextResolve = (specifier: string, context: object) => Resolved;
const { registerHooks } = nodeModule as unknown as {
  registerHooks(hooks: {
    resolve(specifier: string, context: object, nextResolve: NextResolve): Resolved;
  }): void;
};

const src = new URL("../../src/", import.meta.url);
const headersStub =
  "data:text/javascript,export const headers = async () => new Headers(globalThis.testHeaders);";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/headers") return { url: headersStub, shortCircuit: true };
    if (specifier === "next/server") return nextResolve("next/server.js", context);
    if (specifier.startsWith("@/")) {
      const base = new URL(specifier.slice(2), src).href;
      const file = [".ts", ".tsx"].map((ext) => base + ext).find((url) => existsSync(new URL(url)));
      return nextResolve(file ?? base, context);
    }
    return nextResolve(specifier, context);
  },
});
