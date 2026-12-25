"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";

import { buttonClasses } from "@/components/buttons";
import { AGENT_WORKSPACE_WAITLIST_SOURCE } from "@/lib/site";
import { WAITLIST_MIN_FILL_MS } from "@/lib/waitlist";

type FormPhase = "idle" | "submitting" | "success" | "already" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const COPY = {
  success: "You're on the list. We'll save you a desk.",
  already: "You're already on the list. Sit tight.",
  invalid: "That email doesn't look right. Could you check it?",
  notSaved: "We couldn't add you. Please reload the page and type your email in by hand.",
  serverError: "Something went wrong on our end. Please try again in a moment.",
} as const;

function readStatus(value: unknown): string | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  const status = (value as Record<string, unknown>).status;
  return typeof status === "string" ? status : null;
}

/**
 * The Agent Workspace early-access form. With JavaScript it posts JSON and
 * answers in place. Without it, the plain form post goes to the same route,
 * which redirects to the confirmation page.
 */
export default function WaitlistForm() {
  const [phase, setPhase] = useState<FormPhase>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const startedAtRef = useRef<number | null>(null);

  useEffect(() => {
    startedAtRef.current = performance.now();
  }, []);

  const isDone = phase === "success" || phase === "already";
  const hasError = phase === "error";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase === "submitting") {
      return;
    }

    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const honeypot = String(data.get("aw_ref_code") ?? "");

    if (email.length === 0 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
      setPhase("error");
      setStatusMessage(COPY.invalid);
      return;
    }

    setPhase("submitting");
    setStatusMessage("");

    // The route turns down anything faster than this, autofill included, so
    // wait out the rest instead of losing the signup.
    const startedAt = startedAtRef.current ?? performance.now();
    const remaining = WAITLIST_MIN_FILL_MS - (performance.now() - startedAt);
    if (remaining > 0) {
      await new Promise((resolve) => setTimeout(resolve, remaining + 50));
    }

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          // Must match the honeypot field name the route reads. Sent under
          // any other key, the trap silently stops working.
          aw_ref_code: honeypot,
          elapsedMs: Math.round(performance.now() - startedAt),
          source: AGENT_WORKSPACE_WAITLIST_SOURCE,
        }),
      });

      if (response.ok) {
        const payload: unknown = await response.json().catch(() => null);
        if (readStatus(payload) === "already_subscribed") {
          setPhase("already");
          setStatusMessage(COPY.already);
        } else {
          setPhase("success");
          setStatusMessage(COPY.success);
        }
        return;
      }

      setPhase("error");
      setStatusMessage(
        response.status === 400
          ? COPY.invalid
          : response.status === 422
            ? COPY.notSaved
            : COPY.serverError,
      );
    } catch {
      setPhase("error");
      setStatusMessage(COPY.serverError);
    }
  }

  return (
    <div>
      {!isDone && (
        <>
          <form className="relative" method="post" action="/api/waitlist" onSubmit={handleSubmit}>
            <label
              className="block text-[14.5px] font-semibold text-ink"
              htmlFor="aw-waitlist-email"
            >
              Email address
            </label>
            <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
              <input
                id="aw-waitlist-email"
                className="h-12 w-full min-w-0 rounded-full sm:flex-1 bg-paper px-5 text-[16px] text-ink ring-1 ring-inset ring-[#d6d0c7] transition-shadow placeholder:text-stone hover:ring-stone/60 focus:ring-2 focus:ring-ink aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red"
                name="email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder="you@company.com"
                aria-invalid={hasError || undefined}
                aria-describedby={hasError ? "aw-waitlist-status" : undefined}
              />
              {/* Honeypot: hidden from people, tempting to bots. The name is
                  deliberately meaningless, because password managers autofill a
                  hidden field called "company" and would turn away real signups. */}
              <div
                className="absolute h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]"
                aria-hidden="true"
              >
                <input
                  type="text"
                  name="aw_ref_code"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
              </div>
              <button
                type="submit"
                className={`${buttonClasses("primary", "lg")} shrink-0 disabled:cursor-progress disabled:opacity-60`}
                disabled={phase === "submitting"}
                aria-busy={phase === "submitting" || undefined}
              >
                Get early access
              </button>
            </div>
          </form>
          <p className="mt-3 text-[14px] leading-[1.5] text-stone">
            We send one email, when your invite is ready. There is no newsletter.
          </p>
        </>
      )}
      <p
        className={`text-[15px] font-medium leading-[1.5] data-[tone=done]:text-[18px] data-[tone=done]:font-semibold data-[tone=done]:tracking-[-0.015em] data-[tone=done]:text-ink data-[tone=error]:text-red ${
          isDone ? "" : "mt-3"
        }`}
        id="aw-waitlist-status"
        role="status"
        aria-live="polite"
        data-tone={isDone ? "done" : hasError ? "error" : undefined}
      >
        {statusMessage}
      </p>
    </div>
  );
}
