import { buttonClasses } from "@/components/buttons";
import { DeskPage, DeskSection, DetailsList, ProductQuestions } from "@/components/desk/DeskPage";
import robot from "@/components/desk/robot.webp";
import JsonLd from "@/components/seo/JsonLd";
import { publicPageMetadata } from "@/lib/seo";
import { AGENT_WORKSPACE_DOWNLOAD_URL } from "@/lib/site";
import {
  agentWorkspaceSoftwareSchema,
  breadcrumbSchema,
  faqSchema,
  type FaqEntry,
} from "@/lib/structured-data";

import SessionBoard from "./SessionBoard";
import WaitlistForm from "./WaitlistForm";

export const metadata = publicPageMetadata({
  title: "Agent Workspace - Mission Control for AI Coding Agents",
  description:
    "Agent Workspace is a Mac app that turns every live AI coding session into a worker in an animated office. Claude Code, Codex, and Gemini agents appear the moment they start, typing, thinking, and raising a hand when they need you. Join the early-access waitlist.",
  path: "/products/agent-workspace",
  keywords: [
    "Agent Workspace",
    "AI coding agent dashboard",
    "Claude Code monitor",
    "Codex CLI",
    "Gemini CLI",
    "AI agent mission control",
    "Mac menu bar app",
    "multi-agent coding",
  ],
});

/* ------------------------------------------------------------------
   Launch-state CTA. Flip AGENT_WORKSPACE_DOWNLOAD_URL in src/lib/site.ts
   on launch day and every primary button on the page becomes the download.
   ------------------------------------------------------------------ */
const PRIMARY_CTA = AGENT_WORKSPACE_DOWNLOAD_URL
  ? { href: AGENT_WORKSPACE_DOWNLOAD_URL, label: "Download free for Mac" }
  : { href: "#early-access", label: "Get early access" };

const features = [
  {
    id: "dive-floors",
    title: "Projects",
    body: "Each project gets a floor in the office. Switch between them with a scroll or the arrow keys. When you close a project, its floor is archived.",
  },
  {
    id: "dive-inspect",
    title: "Sessions",
    body: "Select a desk to see the chat, terminal, activity, and token costs. You can pause, resume, or end a session there.",
  },
  {
    id: "dive-approvals",
    title: "Approvals",
    body: "An agent raises a hand when it needs permission. Read the request, then approve or deny the action.",
  },
  {
    id: "dive-clock",
    title: "Time of day",
    body: "The office follows your local clock. The light changes through the day and quiet desks go to sleep.",
  },
  {
    title: "Requirements",
    body: "A Mac running macOS 14 or later. Agent Workspace runs in the menu bar and keeps session logs on your Mac.",
  },
];

const FAQS: FaqEntry[] = [
  {
    question: "What is Agent Workspace?",
    answer:
      "It is a little office for your Mac where every AI coding session you run shows up as a worker at a desk. One glance tells you who is typing, who is thinking, and who is waiting on you.",
  },
  {
    question: "Which agents does it support?",
    answer:
      "Claude Code, Codex CLI, and Gemini CLI today, subagents included, and every one of them gets a desk. More agents will move in over time.",
  },
  {
    question: "Do I need to set anything up?",
    answer:
      "Run your agents the way you already do and they walk in on their own. Point the office at a folder and that project gets its own floor.",
  },
  {
    question: "Will it slow my agents down?",
    answer:
      "It is built to watch from the side and stays out of the path between you and your agents, so it should not change how fast they run.",
  },
  {
    question: "Does Agent Workspace send anything off my Mac?",
    answer:
      "Agent Workspace keeps sessions, logs, and costs on your Mac. Your agents still talk to their own providers exactly as they do without it.",
  },
  {
    question: "When can I use it?",
    answer:
      "Agent Workspace is still in the workshop. Join the waitlist and you will be among the first through the door, and it is free while it is in beta.",
  },
];

export default function AgentWorkspacePage() {
  return (
    <DeskPage
      active="agent-workspace"
      id="aw-title"
      title="Agent Workspace"
      image={robot}
      description="A little office on your Mac for Claude Code, Codex, and Gemini. See who’s working and who needs your attention."
      actions={
        <>
          <a className={buttonClasses("primary", "lg")} href={PRIMARY_CTA.href}>
            {PRIMARY_CTA.label}
          </a>
          <a className="link text-[15px]" href="#demo">
            Try the demo
          </a>
        </>
      }
    >
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Agent Workspace", path: "/products/agent-workspace" },
          ]),
          agentWorkspaceSoftwareSchema(),
          faqSchema(FAQS),
        ]}
      />

      <div id="demo">
        <DeskSection id="aw-demo-title" title="One project, three sessions">
          <SessionBoard />
        </DeskSection>
      </div>
      <div id="aw-ideas-title">
        <DeskSection id="aw-dives-title" title="Inside the office">
          <div id="aw-details-title">
            <DetailsList items={features} />
          </div>
        </DeskSection>
      </div>
      <div id="faq">
        <ProductQuestions items={FAQS} id="aw-faq-title" />
      </div>
      <div id="early-access" className="max-w-xl">
        <DeskSection
          id="aw-closing-title"
          title={AGENT_WORKSPACE_DOWNLOAD_URL ? "Get Agent Workspace" : "Join the waitlist"}
        >
          {AGENT_WORKSPACE_DOWNLOAD_URL ? (
            <a href={PRIMARY_CTA.href} className={buttonClasses("primary", "lg")}>
              {PRIMARY_CTA.label}
            </a>
          ) : (
            <>
              <p className="mb-6 leading-relaxed text-stone">
                Agent Workspace is in development. We’ll email you when you can try the free beta.
              </p>
              <WaitlistForm />
            </>
          )}
        </DeskSection>
      </div>
    </DeskPage>
  );
}
