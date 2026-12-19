import { products, SCOPE_CONNECTOR_URL } from "./site.ts";

export const mesh = "https://mesh.canvascope.org";
export const perch = "https://perch.canvascope.org";
export const connector = new URL(SCOPE_CONNECTOR_URL).origin;
export const polya = new URL(products.polya.appUrl).origin;

export const additionalSites = [
  { href: mesh, label: "Scope Mesh", keywords: "coordination scheduling agents groups demo" },
  {
    href: perch,
    label: "Perch",
    keywords: "personal agent iphone imessage messages assistant beta",
  },
  {
    href: "https://medmatch.canvascope.org",
    label: "MedMatch",
    keywords: "pre med premed medical school requirements",
  },
  {
    href: "https://demolms.canvascope.org",
    label: "Scope LMS demo",
    keywords: "demo lms prototype workspace classes courses",
  },
  { href: connector, label: "Scope MCP connector", keywords: "claude chatgpt assistant" },
  { href: polya, label: "Polya website", keywords: "askpolya tutor" },
];
