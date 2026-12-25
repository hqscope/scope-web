"use client";

import { track } from "@vercel/analytics";
import { useState } from "react";

/**
 * Scope for Canvas is a Chrome extension, so a student who scans a flyer on
 * their phone or iPad can't add it there. This hands them the link to open later on
 * their laptop: the share sheet where there is one (AirDrop, Messages, email
 * to self), otherwise a copy to the clipboard.
 */
export default function SendToLaptop({
  url,
  className,
}: {
  url: string;
  className: string;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function send() {
    setStatus("idle");
    track("send_to_laptop", { page: window.location.pathname });

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Scope for Canvas",
          text: "Add Scope for Canvas to Chrome on your laptop.",
          url,
        });
        return;
      } catch (error) {
        // Closing the share sheet is a choice, not a failure.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div>
      <button type="button" onClick={send} className={className}>
        Send to my laptop
      </button>
      <div role="status" className="text-[14px] text-stone not-empty:mt-2">
        {status === "copied" && "Link copied"}
        {status === "manual" && (
          <p>
            Copy this link <span className="block select-all wrap-anywhere text-ink">{url}</span>
          </p>
        )}
      </div>
    </div>
  );
}
