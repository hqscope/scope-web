"use client";

import { useActionState, useRef, useState, type FormEvent } from "react";
import { sheetWidth, type Sheet } from "./glider";
import { submitApplication } from "./submit";

async function printApplication(
  form: HTMLFormElement,
  page: HTMLCanvasElement,
) {
  const rect = form.getBoundingClientRect();
  const ink = page.getContext("2d");
  if (!ink || !rect.width || !rect.height) return null;

  const width = Math.min(
    rect.width,
    innerHeight * sheetWidth * 0.6,
    innerWidth * 0.76,
  );
  const height = width / sheetWidth;
  const center = rect.top + rect.height / 2;
  const lift =
    Math.max(
      height / 2 + 16,
      Math.min(innerHeight - height / 2 - 16, center - 18),
    ) - center;
  const drift = (innerWidth / 2 - rect.left - rect.width / 2) * 0.14;
  const timing: KeyframeAnimationOptions = {
    duration: 590,
    easing: "cubic-bezier(.5,0,.32,1)",
    fill: "forwards",
  };

  const animations: Animation[] = [];
  ink.fillStyle = "#182930";
  ink.font = "500 30px Helvetica Neue, Arial, sans-serif";
  ink.fillText("Scope Neuro", 64, 89);
  ink.globalAlpha = 0.28;
  ink.fillRect(64, 116, page.width - 128, 1);
  let baseline = 176;
  for (const label of form.querySelectorAll("label")) {
    const field = label.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    );
    if (!field?.value || !label.clientHeight) continue;
    const rows = field instanceof HTMLTextAreaElement ? field.rows + 1 : 1;
    const box = field.getBoundingClientRect();
    const dx = rect.left + (64 / page.width) * rect.width - box.left;
    const dy =
      rect.top + ((baseline + 32) / page.height) * rect.height - box.top - 15;
    animations.push(
      label.animate(
        [
          { transform: "none" },
          {
            transform: `translate(${dx}px, ${dy}px)`,
            backgroundColor: "transparent",
            borderColor: "transparent",
            color: "#182930",
          },
        ],
        timing,
      ),
    );
    ink.globalAlpha = 0.58;
    ink.font = "18px Helvetica Neue, Arial, sans-serif";
    ink.fillText(label.querySelector("span")?.textContent ?? "", 64, baseline);
    ink.globalAlpha = 0.92;
    ink.font = "23px Helvetica Neue, Arial, sans-serif";
    let text = field.value.trim().replace(/\s+/g, " ");
    for (let i = 1; text && i <= rows; i++) {
      let end = Math.min(text.length, 78);
      while (
        end &&
        ink.measureText(text.slice(0, end)).width > page.width - 140
      )
        end--;
      if (end < text.length && i < rows) {
        const space = text.lastIndexOf(" ", end);
        if (space > 0) end = space;
      }
      const clipped = end < text.length && i === rows;
      ink.fillText(
        text.slice(0, end) + (clipped ? "…" : ""),
        64,
        baseline + 32 * i,
      );
      text = text.slice(end).trimStart();
    }
    baseline += 78 + rows * 32;
  }

  for (const control of form.querySelectorAll("h2, summary, button, p")) {
    animations.push(
      control.animate(
        [{ opacity: 1 }, { opacity: 0, offset: 0.48 }, { opacity: 0 }],
        timing,
      ),
    );
  }
  animations.push(
    form.animate(
      [
        {
          transform: "none",
          backgroundColor: "transparent",
          borderRadius: "10px",
        },
        { backgroundColor: "#e6ebed", offset: 0.7 },
        {
          transform: `translate(${drift}px,${lift}px) scale(${width / rect.width}, ${height / rect.height})`,
          backgroundColor: "#e6ebed",
          borderRadius: "0",
        },
      ],
      timing,
    ),
    page.animate(
      [{ opacity: 0 }, { opacity: 0, offset: 0.52 }, { opacity: 1 }],
      timing,
    ),
  );
  await Promise.allSettled(animations.map((animation) => animation.finished));
  return { bounds: page.getBoundingClientRect(), print: page };
}

export default function Application({
  onSent,
}: {
  onSent: (sheet: Sheet | null) => void;
}) {
  const [result, action] = useActionState(
    submitApplication,
    undefined,
    "/research#join",
  );
  const page = useRef<HTMLCanvasElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(result ?? null);

  if (result === null)
    return (
      <h2 role="status">Application submitted. Thank you for applying.</h2>
    );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    let message: string | null;
    try {
      message = await submitApplication(undefined, new FormData(form));
    } catch {
      message =
        "We couldn’t confirm delivery. Check your connection and try again.";
    }
    if (message) {
      setError(message);
      setPending(false);
      return;
    }
    const animated =
      location.hash === "#join" &&
      document.querySelector('.neuro-canvas[data-playing="true"]');
    const sheet =
      animated && page.current
        ? await printApplication(form, page.current)
        : null;
    onSent(sheet);
  }

  return (
    <form
      className="neuro-form"
      aria-labelledby="join-title"
      action={action}
      onSubmit={submit}
    >
      <h2 id="join-title">Join us</h2>
      <input
        type="text"
        name="sn_reference"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />
      <label>
        <span>Full name</span>
        <input required name="full_name" autoComplete="name" maxLength={120} />
      </label>
      <label>
        <span>Email</span>
        <input
          required
          name="email"
          autoComplete="email"
          type="email"
          maxLength={254}
        />
      </label>
      <label>
        <span>What are you working on?</span>
        <textarea
          required
          name="background"
          rows={2}
          maxLength={600}
          placeholder="Your work, studies or a recent project"
        />
      </label>
      <label>
        <span>What would you like to explore with us?</span>
        <textarea required name="interests" rows={3} maxLength={2000} />
      </label>
      <label>
        <span>Availability</span>
        <input
          required
          name="availability"
          maxLength={160}
          placeholder="Start date and hours per week"
        />
      </label>
      <details
        onToggle={(event) => {
          if (event.currentTarget.open) return;
          const input = event.currentTarget.querySelector("input");
          if (input) input.value = "";
          setError(null);
        }}
      >
        <summary className="neuro-link">
          <span>Add a link to your work (optional)</span>
          <span>Remove link</span>
        </summary>
        <label>
          <span>
            Link to your work <small>(optional)</small>
          </span>
          <input
            name="work_url"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={1024}
            placeholder="Portfolio, CV, GitHub or paper"
          />
        </label>
      </details>
      {error && (
        <p className="neuro-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send application"}
      </button>
      <p>We’ll use your details to review your application and get in touch.</p>
      <canvas
        ref={page}
        width={740}
        height={1000}
        aria-hidden="true"
        className="neuro-sheet"
      />
    </form>
  );
}
