import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const repo = path.join(import.meta.dirname, "..");

/**
 * Runs a copy of the publish script in a throwaway folder. `curl` and `npx`
 * are stand-ins and the real ones are off the PATH, so nothing is uploaded.
 */
function publish(curlScript: string) {
  const root = mkdtempSync(path.join(tmpdir(), "publish-release-"));
  try {
    for (const file of [
      "scripts/publish-receiver-release.sh",
      "scripts/read-appcast.mts",
      "src/lib/receiver-release.ts",
    ]) {
      cpSync(path.join(repo, file), path.join(root, file));
    }
    mkdirSync(path.join(root, "public/updates"), { recursive: true });

    const bin = path.join(root, "bin");
    mkdirSync(bin);
    const uploads = path.join(root, "uploads");
    writeFileSync(path.join(bin, "curl"), `#!/bin/sh\n${curlScript}\n`, { mode: 0o755 });
    writeFileSync(path.join(bin, "npx"), `#!/bin/sh\necho "$@" >> "${uploads}"\n`, { mode: 0o755 });
    writeFileSync(path.join(bin, "sleep"), "#!/bin/sh\n", { mode: 0o755 });
    symlinkSync(process.execPath, path.join(bin, "node"));

    writeFileSync(path.join(root, "Lectra-9.9.9.dmg"), "12345");
    writeFileSync(
      path.join(root, "feed.xml"),
      `<rss><channel><item><sparkle:version>999</sparkle:version>
<sparkle:shortVersionString>9.9.9</sparkle:shortVersionString>
<enclosure url="https://www.canvascope.org/downloads/Lectra-9.9.9.dmg" length="5" type="application/octet-stream" sparkle:edSignature="test"/>
</item></channel></rss>`,
    );

    const run = spawnSync(
      "/bin/bash",
      [path.join(root, "scripts/publish-receiver-release.sh"), path.join(root, "feed.xml")],
      {
        input: "y\n",
        encoding: "utf8",
        env: { NODE_ENV: "test", PATH: `${bin}:/usr/bin:/bin`, HOME: root, R2_BUCKET: "test-bucket" },
      },
    );
    return { ...run, uploaded: existsSync(uploads) };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const answer = (status: string, length = "") =>
  `printf 'HTTP/2 ${status} \\r\\n${length ? `Content-Length: ${length}\\r\\n` : ""}\\r\\n'`;

test("a release uploads only when the server says it is not there", () => {
  const fresh = publish(answer("404"));
  assert.equal(fresh.status, 0, fresh.stderr);
  assert.ok(fresh.uploaded);
  assert.match(fresh.stdout, /curl -sI \S+\/updates\/lectra-mac\.xml/);
});

test("a check that fails never leads to an upload", () => {
  for (const curl of ["exit 28", answer("429"), answer("503"), answer("200")]) {
    const run = publish(curl);
    assert.notEqual(run.status, 0, curl);
    assert.equal(run.uploaded, false, curl);
  }
});

test("a published release is never overwritten", () => {
  const same = publish(answer("200", "5"));
  assert.equal(same.status, 0, same.stderr);
  assert.equal(same.uploaded, false);

  const different = publish(answer("200", "6"));
  assert.notEqual(different.status, 0);
  assert.equal(different.uploaded, false);
});
