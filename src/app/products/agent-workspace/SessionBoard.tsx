"use client";

import { useState } from "react";

const sessions = [
  { name: "Claude Code", task: "Editing the navigation menu", status: "Working" },
  { name: "Codex CLI", task: "Reviewed the mobile layout", status: "Done" },
];

export default function SessionBoard() {
  const [decision, setDecision] = useState<"approved" | "denied" | null>(null);

  return (
    <div className="rounded-[20px] border border-line p-4 sm:p-7">
      <div className="flex items-baseline justify-between gap-4 pb-5 text-[15px]">
        <span className="font-mono">web-client</span>
        <span className="text-sm text-stone">Sample project</span>
      </div>
      <ul className="divide-y divide-line border-t border-line text-[15px]">
        {sessions.map(({ name, task, status }) => (
          <li
            key={name}
            className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-5 sm:grid-cols-[10rem_1fr_auto]"
          >
            <span className="font-[550]">{name}</span>
            <span className="text-stone max-sm:col-span-2 max-sm:row-start-2">{task}</span>
            <span className="text-stone">{status}</span>
          </li>
        ))}
        <li className="grid gap-x-4 gap-y-3 pt-5 sm:grid-cols-[10rem_1fr]">
          <span className="font-[550]">Gemini CLI</span>
          <div>
            <p role="status">
              {decision === "approved"
                ? "Approved. Running the layout tests."
                : decision === "denied"
                  ? "Request declined. The tests are paused."
                  : "Can I run the layout tests?"}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {decision ? (
                <button
                  type="button"
                  onClick={() => setDecision(null)}
                  className="link min-h-10 cursor-pointer"
                >
                  Reset demo
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setDecision("approved")}
                    className="h-10 cursor-pointer rounded-full bg-ink px-4 font-medium text-paper hover:bg-ink-soft"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setDecision("denied")}
                    className="h-10 cursor-pointer rounded-full bg-wash px-4 font-medium hover:bg-line"
                  >
                    Deny
                  </button>
                </>
              )}
            </div>
          </div>
        </li>
      </ul>
    </div>
  );
}
