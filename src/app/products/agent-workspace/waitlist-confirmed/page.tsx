import type { Metadata } from "next";

import { ButtonLink } from "@/components/buttons";
import DeskMessage from "@/components/desk/DeskMessage";
import envelope from "@/components/desk/envelope.webp";

export const metadata: Metadata = {
  title: "You're on the list",
  robots: {
    index: false,
  },
};

export default function WaitlistConfirmedPage() {
  return (
    <DeskMessage image={envelope} title="You’re on the list.">
      <p className="max-w-[36ch] text-[17px] leading-relaxed text-balance text-stone">
        We’ll send you one email with your invitation when Agent Workspace is ready.
      </p>
      <ButtonLink href="/products/agent-workspace" variant="primary" size="lg">
        Back to Agent Workspace
      </ButtonLink>
    </DeskMessage>
  );
}
