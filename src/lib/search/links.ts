import {
  DOCS_URL,
  LINKEDIN_COMPANY_URL,
  products,
  SCOPE_CONNECTOR_URL,
  SUPPORT_EMAIL,
} from "../site.ts";
import { CAMPUS_LINKS, campusLandingPath } from "../campus-links.ts";
import { brandAssets } from "../brand-assets.ts";
import { additionalSites, connector, mesh, perch, polya } from "../sites.ts";
import type { SearchEntry } from "./rank.ts";

const sites: SearchEntry[] = [
  {
    href: DOCS_URL,
    title: "Scope documentation",
    group: "Sites",
    keywords: "docs manuals help chrome lectra polya mesh",
  },
  {
    href: products.polya.appUrl,
    title: "Open Polya",
    group: "Sites",
    keywords: "sign in tutor login launch",
  },
  ...additionalSites.map(({ href, label, keywords }) => ({
    href,
    title: label,
    group: "Sites" as const,
    keywords,
  })),
  { href: "https://research.canvascope.org", title: "Research website", group: "Sites" },
  { href: "https://blog.canvascope.org", title: "Scope blog", group: "Sites" },
  { href: "https://lectra.canvascope.org", title: "Lectra App Store link", group: "Sites" },
  { href: mesh + "/#beta", title: "Join the Mesh beta", group: "Sites" },
  { href: perch + "/#beta", title: "Join the Perch beta", group: "Sites" },
  {
    href: connector + "/account",
    title: "Manage connected assistants",
    group: "Sites",
    keywords: "mcp disconnect accounts",
  },
  { href: connector + "/privacy", title: "Scope MCP privacy", group: "Sites" },
  { href: perch + "/privacy", title: "Perch privacy", group: "Sites" },
  { href: polya + "/how-it-works", title: "How Polya works", group: "Sites" },
  {
    href: polya + "/for-instructors",
    title: "Polya for instructors",
    group: "Sites",
    keywords: "teacher professor",
  },
  { href: polya + "/about", title: "About Polya", group: "Sites" },
  { href: polya + "/contact", title: "Contact Polya", group: "Sites" },
  { href: polya + "/privacy", title: "Polya privacy", group: "Sites" },
  { href: polya + "/terms", title: "Polya terms", group: "Sites" },
];

const downloads: SearchEntry[] = [
  {
    href: products.extension.storeUrl,
    title: "Add Scope to Chrome",
    group: "Downloads",
    keywords: "chrome store chrome web store extension install canvas brightspace",
  },
  {
    href: products.lectra.storeUrl,
    title: "Get Lectra Notes on the App Store",
    group: "Downloads",
    keywords: "lectra download iphone ipad ios install",
  },
  {
    href: products.mac.downloadUrl,
    title: "Download Lectra for Mac",
    group: "Downloads",
    keywords: "receiver macos dmg install",
  },
];

const resources: SearchEntry[] = [
  {
    href: "/research#join",
    title: "Join Scope Neuro",
    group: "Pages",
    keywords: "apply research lab interest",
  },
  {
    href: "/products/extension#search",
    title: "Try course search",
    group: "Pages",
    keywords: "extension demo canvas sample PDFs",
  },
  {
    href: "/products/polya#modes",
    title: "Try Polya study modes",
    group: "Pages",
    keywords: "practice ask polya hints exam",
  },
  {
    href: "/products/lectra/notebooks#how",
    title: "Run your first notebook",
    group: "Pages",
    keywords: "jupyter ipad python example",
  },
  {
    href: "/careers#roles",
    title: "Open roles at Scope",
    group: "Pages",
    keywords: "jobs internships openings",
  },
  {
    href: "/login",
    title: "Sign in to Scope",
    aliases: ["sign in", "log in", "login"],
    group: "Pages",
    keywords: "google login account",
  },
  { href: "/receiver", title: "Lectra Receiver", group: "Pages", keywords: "macos mac mirror" },
  { href: "/start", title: "Get started with Scope", group: "Pages", keywords: "campus students" },
  {
    href: "/apply",
    title: "Apply for an internship",
    group: "Pages",
    keywords: "careers jobs application form",
  },
  {
    href: "/press#assets",
    title: "Logos and screenshots",
    group: "Pages",
    keywords: "press brand assets media kit icons",
  },
  {
    href: "/products/agent-workspace#early-access",
    title: "Agent Workspace waitlist",
    group: "Pages",
    keywords: "join beta early access",
  },
  {
    href: "/mac#setup",
    title: "Connect your iPad to your Mac",
    group: "Pages",
    keywords: "receiver remote desktop setup",
  },
  {
    href: "/mcp#setup",
    title: "Set up Scope MCP",
    group: "Pages",
    keywords: "connector claude chatgpt assistant " + SCOPE_CONNECTOR_URL,
  },
  {
    href: "mailto:" + SUPPORT_EMAIL,
    title: "Email Scope",
    group: "Pages",
    keywords: "contact support help",
  },
  { href: "/feed.xml", title: "Newsroom RSS feed", group: "News", keywords: "subscribe" },
  { href: "/sitemap.xml", title: "Site map", group: "Pages" },
  { href: "/llms.txt", title: "Scope for language models", group: "Pages" },
];

if (LINKEDIN_COMPANY_URL) {
  resources.push({
    href: LINKEDIN_COMPANY_URL,
    title: "Scope on LinkedIn",
    group: "Sites",
    keywords: "social socials",
  });
}

const meshDocs: SearchEntry[] = [
  { href: mesh + "/docs", title: "Mesh documentation", group: "Docs" },
  { href: mesh + "/docs/quickstart", title: "Mesh quickstart", group: "Docs" },
  { href: mesh + "/docs/api", title: "Mesh API reference", group: "Docs" },
  { href: mesh + "/docs/concepts/mesh", title: "What is a mesh?", group: "Docs" },
  {
    href: mesh + "/docs/concepts/coordination-contract",
    title: "Mesh coordination contract",
    group: "Docs",
  },
  { href: mesh + "/docs/security", title: "Mesh security", group: "Docs" },
  { href: mesh + "/docs/threat-model", title: "Mesh threat model", group: "Docs" },
];

const assets: SearchEntry[] = brandAssets.map(({ title, path, description }) => ({
  href: path,
  title,
  group: "Downloads",
  keywords: "press brand logos screenshots media images",
  text: description,
}));

const campuses: SearchEntry[] = CAMPUS_LINKS.map((campus) => ({
  href: campusLandingPath(campus),
  title: "Scope at " + campus.name,
  group: "Pages",
  keywords: "get started campus " + campus.slug,
}));

export const links = [...downloads, ...sites, ...resources, ...meshDocs, ...assets, ...campuses];
