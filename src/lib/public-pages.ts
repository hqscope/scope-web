import type { MetadataRoute } from "next";

type PublicPage = {
  path: string;
  title: string;
  keywords: string;
  aliases?: string[];
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
};

export const publicPages: PublicPage[] = [
  {
    path: "/",
    title: "Scope home",
    aliases: ["scope", "home", "canvascope"],
    keywords: "canvascope www.canvascope.org study with scope students main page",
    priority: 1,
    changeFrequency: "weekly",
  },
  {
    path: "/products/extension",
    title: "Scope for Canvas",
    aliases: ["canvas", "brightspace", "chrome", "extensions", "chrome extension"],
    keywords:
      "chrome extension extensions browser brightspace search assignments agenda cmd k calendar bCourses file PDFs",
    priority: 0.95,
    changeFrequency: "weekly",
  },
  {
    path: "/products/lectra",
    title: "Lectra Notes",
    aliases: ["ipad", "iphone"],
    keywords:
      "ipad iphone drawing handwritten writing annotate apple pencil pdf notes audio offline",
    priority: 0.92,
    changeFrequency: "weekly",
  },
  {
    path: "/products/polya",
    title: "Polya",
    keywords: "ai tutor study modes exam practice guided ask polya hints homework",
    priority: 0.85,
    changeFrequency: "weekly",
  },
  {
    path: "/mac",
    title: "Lectra for Mac",
    aliases: ["lectra mac", "macos", "receiver"],
    keywords: "receiver macos mirror remote desktop ipad setup connect",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    path: "/mcp",
    title: "Scope for AI assistants",
    keywords: "mcp connector chatgpt claude setup course calendar",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/research",
    title: "Scope Neuro",
    keywords: "research research.canvascope.org learning cognitive science apply lab join",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    path: "/newsroom",
    title: "Newsroom",
    aliases: ["blog", "news"],
    keywords: "news announcements blog blog.canvascope.org releases changelog updates",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  {
    path: "/support",
    title: "Support",
    aliases: ["help", "contact", "contact us"],
    keywords: "help contact support email questions troubleshooting",
    priority: 0.5,
    changeFrequency: "monthly",
  },
  {
    path: "/guides",
    title: "Guides",
    keywords: "how to tutorials help learn canvas ipad",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/compare",
    title: "Compare apps",
    keywords: "comparisons alternatives goodnotes notability canvas extensions",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/about",
    title: "About Scope",
    keywords: "team founder noel sason berkeley story canvascope",
    priority: 0.75,
    changeFrequency: "monthly",
  },
  {
    path: "/careers",
    title: "Careers",
    keywords: "jobs join hiring internships software engineering marketing growth ai ml positions",
    priority: 0.5,
    changeFrequency: "monthly",
  },
  {
    path: "/direction",
    title: "Direction",
    keywords: "directions mission roadmap plans future vision",
    priority: 0.75,
    changeFrequency: "monthly",
  },
  {
    path: "/press",
    title: "Press kit",
    keywords: "company facts brand logos media assets screenshots boilerplate",
    priority: 0.5,
    changeFrequency: "monthly",
  },
  {
    path: "/products/lectra/notebooks",
    title: "Python notebooks on iPad",
    keywords: "lectra jupyter ipynb science python coding",
    priority: 0.85,
    changeFrequency: "monthly",
  },
  {
    path: "/products/lectra/code",
    title: "Code, terminal, and Git on iPad",
    aliases: ["coding", "github", "terminal"],
    keywords: "lectra code editor github ssh python programming",
    priority: 0.85,
    changeFrequency: "monthly",
  },
  {
    path: "/products/agent-workspace",
    title: "Agent Workspace",
    keywords: "codex claude gemini mac coding agents office waitlist early access",
    priority: 0.9,
    changeFrequency: "monthly",
  },
  {
    path: "/support/lectra",
    title: "Lectra Notes support",
    keywords: "help ipad iphone import pdf export troubleshooting",
    priority: 0.45,
    changeFrequency: "monthly",
  },
  {
    path: "/privacy",
    title: "Privacy policy",
    keywords: "data protection access retention security permissions your account",
    priority: 0.35,
    changeFrequency: "yearly",
  },
  {
    path: "/terms",
    title: "Terms of service",
    keywords: "conditions use legal copyright policy",
    priority: 0.35,
    changeFrequency: "yearly",
  },
];
