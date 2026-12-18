"use client";

import { useActionState, useState, type FormEvent } from "react";
import { submitApplication } from "./submit";

async function gather(form: HTMLFormElement, bounds: DOMRect) {
  const easing = "cubic-bezier(.65,0,.23,1)";
  const fields = Array.from(form.children).filter(
    (child) => child.clientHeight > 1,
  );
  const rows = fields.map((child, index) => {
    const rect = child.getBoundingClientRect();
    const y = bounds.top + bounds.height / 2 - rect.top - rect.height / 2;
    return child.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translateY(${y}px) scale(0.76)`, opacity: 0 },
      ],
      { duration: 410, delay: index * 14, easing, fill: "both" },
    );
  });
  const sheet = form.animate(
    [
      {
        transform: "none",
        backgroundColor: "transparent",
        borderRadius: "10px",
      },
      {
        transform: `scaleY(${bounds.width / (0.74 * bounds.height)})`,
        backgroundColor: "#e5ebed",
        borderRadius: "0",
      },
    ],
    { duration: 550, easing, fill: "both" },
  );
  const animations = [...rows, sheet];
  await Promise.allSettled(animations.map((animation) => animation.finished));
  animations.forEach((animation) => animation.cancel());
}

export default function Application({
  onSent,
}: {
  onSent: (origin: DOMRect) => void;
}) {
  const [result, action] = useActionState(
    submitApplication,
    undefined,
    "/research#join",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(result ?? null);

  if (result === null) return <h2 role="status">Application received.</h2>;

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
    const bounds = form.getBoundingClientRect();
    if (
      bounds.width &&
      document.querySelector('.neuro-canvas[data-playing="true"]')
    ) {
      await gather(form, bounds);
    }
    if (location.hash === "#join") {
      onSent(bounds);
    } else {
      form.reset();
      setPending(false);
    }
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
    </form>
  );
}
