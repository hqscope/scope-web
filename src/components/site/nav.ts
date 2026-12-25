import { DOCS_URL, LINKEDIN_COMPANY_URL, SUPPORT_EMAIL, products } from "@/lib/site";
import { additionalSites, mesh, perch } from "@/lib/sites";

export type NavSection =
  | "home"
  | "extension"
  | "lectra"
  | "polya"
  | "mac"
  | "agent-workspace"
  | "compare"
  | "guides"
  | "direction"
  | "newsroom"
  | "support"
  | "about"
  | null;

export type NavLink = { href: string; label: string; section?: NavSection };

export const appLinks = [
  { ...products.extension, section: "extension", platform: "Chrome" },
  { ...products.lectra, section: "lectra", platform: "iPad & iPhone" },
  { ...products.polya, section: "polya", platform: "Web" },
  { ...products.mac, section: "mac", platform: "macOS" },
] as const;

export const earlyLinks = [
  {
    href: perch,
    name: "Perch",
    description: "A personal assistant for iPhone",
    status: "Invite only",
  },
  {
    href: mesh,
    name: "Scope Mesh",
    description: "Your assistant plans with other people’s",
    status: "Early preview",
  },
];

export const headerLinks: NavLink[] = [
  { href: "/research", label: "Research" },
  { href: "/newsroom", label: "Newsroom", section: "newsroom" },
  { href: "/support", label: "Support", section: "support" },
];

/** The footer's columns. Every public page is reachable from here. */
export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: "Apps",
    links: [
      ...appLinks.map(({ href, name }) => ({ href, label: name })),
      { href: products.agentWorkspace.href, label: products.agentWorkspace.name },
      { href: "/mcp", label: "AI assistants" },
    ],
  },
  {
    title: "Learn",
    links: [
      { href: "/start", label: "Get started" },
      { href: "/guides", label: "Guides" },
      { href: "/compare", label: "Compare" },
      { href: DOCS_URL, label: "Documentation" },
      { href: "/newsroom", label: "Newsroom" },
    ],
  },
  {
    title: "More sites",
    links: additionalSites.map(({ href, label }) => ({ href, label })),
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/direction", label: "Direction" },
      { href: "/research", label: "Research" },
      { href: "/press", label: "Press" },
      { href: "/careers", label: "Careers" },
      { href: LINKEDIN_COMPANY_URL, label: "LinkedIn" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/support", label: "Support" },
      { href: "/support/lectra", label: "Lectra support" },
      { href: "/login", label: "Sign in" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: `mailto:${SUPPORT_EMAIL}`, label: "Email us" },
    ],
  },
];

export type HeaderCta = {
  label: string;
  href: string;
  /** Store links open in a new tab and record a store_click event. */
  store: "chrome-web-store" | "app-store";
};
