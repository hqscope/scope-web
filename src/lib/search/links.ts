import { DOCS_URL, LINKEDIN_COMPANY_URL, products, SCOPE_CONNECTOR_URL, SUPPORT_EMAIL } from "../site";
import { brandAssets } from "../brand-assets";
import type { SearchEntry } from "./rank";

const mesh = "https://mesh.canvascope.org";
const perch = "https://perch.canvascope.org";
const connector = new URL(SCOPE_CONNECTOR_URL).origin;
const polya = new URL(products.polya.appUrl).origin;

const sites: SearchEntry[] = [
  { href: DOCS_URL, title: "Scope documentation", group: "Sites", keywords: "docs manuals help chrome lectra polya mesh" },
  { href: products.polya.appUrl, title: "Open Polya", group: "Sites", keywords: "sign in tutor login launch" },
  { href: mesh, title: "Scope Mesh", group: "Sites", keywords: "coordination scheduling agents groups demo" },
  { href: perch, title: "Perch", group: "Sites", keywords: "personal agent iphone imessage messages assistant beta" },
  { href: connector, title: "Scope MCP connector", group: "Sites", keywords: "claude chatgpt assistant" },
  { href: "https://demolms.canvascope.org", title: "Scope LMS demo", group: "Sites", keywords: "demo lms prototype workspace classes courses" },
  { href: "https://medmatch.canvascope.org", title: "MedMatch", group: "Sites", keywords: "pre med premed medical school requirements" },
  { href: "https://research.canvascope.org", title: "Research website", group: "Sites" },
  { href: "https://blog.canvascope.org", title: "Scope blog", group: "Sites" },
  { href: "https://lectra.canvascope.org", title: "Lectra App Store link", group: "Sites" },
  { href: polya, title: "Polya website", group: "Sites", keywords: "askpolya tutor" },
  { href: mesh + "/#beta", title: "Join the Mesh beta", group: "Sites" },
  { href: perch + "/#beta", title: "Join the Perch beta", group: "Sites" },
  { href: connector + "/account", title: "Manage connected assistants", group: "Sites", keywords: "mcp disconnect accounts" },
  { href: connector + "/privacy", title: "Scope MCP privacy", group: "Sites" },
  { href: perch + "/privacy", title: "Perch privacy", group: "Sites" },
  { href: polya + "/how-it-works", title: "How Polya works", group: "Sites" },
  { href: polya + "/for-instructors", title: "Polya for instructors", group: "Sites", keywords: "teacher professor" },
  { href: polya + "/about", title: "About Polya", group: "Sites" },
  { href: polya + "/contact", title: "Contact Polya", group: "Sites" },
  { href: polya + "/privacy", title: "Polya privacy", group: "Sites" },
  { href: polya + "/terms", title: "Polya terms", group: "Sites" },
];

const downloads: SearchEntry[] = [
  { href: products.extension.storeUrl, title: "Add Scope to Chrome", group: "Downloads", keywords: "chrome store chrome web store extension install canvas brightspace" },
  { href: products.lectra.storeUrl, title: "Get Lectra Notes on the App Store", group: "Downloads", keywords: "lectra download iphone ipad ios install" },
  { href: products.mac.downloadUrl, title: "Download Lectra for Mac", group: "Downloads", keywords: "receiver macos dmg install" },
];

const resources: SearchEntry[] = [
  { href: "/login", title: "Sign in to Scope", group: "Pages", keywords: "google login account" },
  { href: "/start", title: "Get started with Scope", group: "Pages", keywords: "campus students" },
  { href: "/apply", title: "Apply for an internship", group: "Pages", keywords: "careers jobs application form" },
  { href: "/press#assets", title: "Logos and screenshots", group: "Pages", keywords: "press brand assets media kit icons" },
  { href: "/products/agent-workspace#early-access", title: "Agent Workspace waitlist", group: "Pages", keywords: "join beta early access" },
  { href: "/mac#setup", title: "Connect your iPad to your Mac", group: "Pages", keywords: "receiver remote desktop setup" },
  { href: "/mcp#setup", title: "Set up Scope MCP", group: "Pages", keywords: "connector claude chatgpt assistant " + SCOPE_CONNECTOR_URL },
  { href: "mailto:" + SUPPORT_EMAIL, title: "Email Scope", group: "Pages", keywords: "contact support help" },
  { href: "/feed.xml", title: "Newsroom RSS feed", group: "News", keywords: "subscribe" },
  { href: "/sitemap.xml", title: "Site map", group: "Pages" },
  { href: "/llms.txt", title: "Scope for language models", group: "Pages" },
];

if (LINKEDIN_COMPANY_URL) {
  resources.push({ href: LINKEDIN_COMPANY_URL, title: "Scope on LinkedIn", group: "Sites" });
}

const meshDocs: SearchEntry[] = [
  { href: mesh + "/docs", title: "Mesh documentation", group: "Docs" },
  { href: mesh + "/docs/quickstart", title: "Mesh quickstart", group: "Docs" },
  { href: mesh + "/docs/api", title: "Mesh API reference", group: "Docs" },
  { href: mesh + "/docs/concepts/mesh", title: "What is a mesh?", group: "Docs" },
  { href: mesh + "/docs/concepts/coordination-contract", title: "Mesh coordination contract", group: "Docs" },
  { href: mesh + "/docs/security", title: "Mesh security", group: "Docs" },
  { href: mesh + "/docs/threat-model", title: "Mesh threat model", group: "Docs" },
];

const assets: SearchEntry[] = brandAssets.map(({path,description}) => ({
  href: path,
  title: description.split(/[.,]/)[0],
  group: "Downloads",
  keywords: "press brand logos screenshots media images",
  text: description,
}));

export const links = [...downloads, ...sites, ...resources, ...meshDocs, ...assets];
