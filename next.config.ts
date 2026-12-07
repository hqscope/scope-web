import { readFileSync } from "node:fs";
import path from "node:path";

import type { NextConfig } from "next";

import {
  RECEIVER_DMG_PATTERN,
  RECEIVER_DOWNLOADS_ORIGIN,
  publishedReleaseFromAppcast,
} from "./src/lib/receiver-release";

// Read at build time. The feed is the single record of which Mac build is
// live, so the /downloads redirect is derived from it rather than from a
// constant that could drift out of sync with it. Lectra for Mac has its own
// feed (lectra-mac.xml); until its first release, the last standalone
// Receiver (appcast.xml) is what downloads.
function readFeed(name: string): string | null {
  try {
    return readFileSync(path.join(process.cwd(), "public/updates", name), "utf8");
  } catch {
    return null;
  }
}
const macFeed = readFeed("lectra-mac.xml");
const publishedMacApp =
  (macFeed ? publishedReleaseFromAppcast(macFeed) : null) ??
  publishedReleaseFromAppcast(readFeed("appcast.xml") ?? "");

if (!publishedMacApp) {
  // A silent fallback here would ship a site whose /mac page still says
  // "Download for Mac" while /downloads/Lectra.dmg 404s. Fail the build
  // instead so an empty or malformed appcast can't reach production.
  throw new Error(
    "[mac] neither lectra-mac.xml nor appcast.xml has entries — /downloads/Lectra.dmg would 404. " +
      "Publish a release (scripts/publish-receiver-release.sh) before building.",
  );
}

// Matches only versioned DMGs (and their checksums), so /downloads/<anything>
// does not turn into an open door onto the bucket.
const versionedDmgFile = RECEIVER_DMG_PATTERN.source
  .replace(/^\^/, "")
  .replace(/\$$/, "")
  .concat("(?:\\.sha256)?");

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // Every quality a page passes to <Image> must be listed, or the optimizer
    // answers 400 for that request. The product screenshots use 90.
    qualities: [75, 90, 100],
  },
  async redirects() {
    return [
      // lectra.canvascope.org is a short link to the App Store listing. It must
      // stay first so no path-based rule below catches that host. Temporary so
      // the destination can change without browsers caching the old one.
      {
        source: "/:path*",
        has: [{ type: "host", value: "lectra.canvascope.org" }],
        destination: "https://apps.apple.com/us/app/lectra-notes-pdf-annotator/id6759754531",
        permanent: false,
      },
      // The standalone blog (blog.canvascope.org) was merged into the newsroom.
      { source: "/blog", destination: "/newsroom", permanent: true },
      { source: "/blog/:path*", destination: "/newsroom", permanent: true },
      // --- The 2026 site rebuild moved /product/* to /products/* and
      // /mission to /direction. Every one of these URLs is linked from
      // somewhere we do not control — the Chrome Web Store listing, older
      // newsroom posts, shipped app builds — so none of them may 404.
      { source: "/product/scope", destination: "/products/extension", permanent: true },
      // Canvascope was renamed to Scope; that redirect now chains through.
      { source: "/product/canvascope", destination: "/products/extension", permanent: true },
      { source: "/product/lectra", destination: "/products/lectra", permanent: true },
      {
        source: "/product/lectra/:path*",
        destination: "/products/lectra/:path*",
        permanent: true,
      },
      {
        source: "/product/agent-workspace",
        destination: "/products/agent-workspace",
        permanent: true,
      },
      {
        source: "/product/agent-workspace/:path*",
        destination: "/products/agent-workspace/:path*",
        permanent: true,
      },
      { source: "/mission", destination: "/direction", permanent: true },
      // Short product paths, in case anyone types them.
      { source: "/extension", destination: "/products/extension", permanent: true },
      { source: "/lectra", destination: "/products/lectra", permanent: true },
      { source: "/polya", destination: "/products/polya", permanent: true },
      // The student workspace was retired; its entry points now land on the
      // marketing home rather than dead-ending.
      { source: "/account", destination: "/", permanent: true },
      // The shared Supabase project's OAuth consent step (Polya's ChatGPT /
      // Claude connector) lands on <Site URL>/app/authorize. Polya owns that
      // page; forward it with the query string intact. Temporary so it can be
      // dropped if the Site URL ever moves.
      {
        source: "/app/authorize",
        destination: "https://askpolya.com/app/authorize",
        permanent: false,
      },
      // Short link to the application form. Temporary so the form can be
      // swapped without browsers caching the old destination.
      {
        source: "/apply",
        destination:
          "https://docs.google.com/forms/d/e/1FAIpQLSfmFGGjGXVczTvyuBmnASPoqsP4o5I-I3_YQ7rzEGZ7GbChiw/viewform",
        permanent: false,
      },

      // --- Lectra for Mac downloads (see src/lib/receiver-release.ts) ---
      //
      // These are TEMPORARY (307) on purpose. A permanent redirect is cached by
      // browsers indefinitely, and this URL has to be repointable at every
      // release. They are redirects rather than rewrites on purpose too: a
      // rewrite would stream ~50 MB through Vercel on every download, billed as
      // bandwidth and subject to a 120s proxy timeout the download can exceed.
      //
      // The stable URL every download CTA points at. Always the newest build,
      // per the appcast. Must stay ahead of the versioned rule.
      ...(publishedMacApp
        ? [
            {
              source: "/downloads/Lectra.dmg",
              destination: `${RECEIVER_DOWNLOADS_ORIGIN}/${publishedMacApp.dmgFilename}`,
              permanent: false,
            },
          ]
        : []),
      // The name the standalone Receiver shipped under. Shipped Receiver builds,
      // the iPad app, and the Chrome extension all link straight to it, so it
      // can never 404 — it now lands on the same Mac download as everything
      // else. Temporary for the same reason as the rule above.
      {
        source: "/downloads/LectraReceiver.dmg",
        destination: "/downloads/Lectra.dmg",
        permanent: false,
      },
      // Every versioned DMG, e.g. /downloads/LectraReceiver-1.0.2.dmg. Sparkle
      // appcast enclosures point here rather than straight at R2, so the storage
      // host stays swappable without invalidating shipped update feeds.
      {
        source: `/downloads/:file(${versionedDmgFile})`,
        destination: `${RECEIVER_DOWNLOADS_ORIGIN}/:file`,
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        // The Sparkle feed installed Mac copies poll (including every shipped
        // Lectra Receiver 1.0.x, which was absorbed into it). Short cache
        // so a new release is picked up promptly. Content-Type is pinned because
        // Sparkle feeds are expected to be served as XML.
        source: "/updates/appcast.xml",
        headers: [
          { key: "Content-Type", value: "application/xml; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=300" },
        ],
      },
      {
        // Lectra for Mac's own feed (SUFeedURL in the app).
        source: "/updates/lectra-mac.xml",
        headers: [
          { key: "Content-Type", value: "application/xml; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=300" },
        ],
      },
    ];
  },
};

export default nextConfig;
