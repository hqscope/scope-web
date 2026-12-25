import Link from "next/link";

import AppShelf from "@/components/desk/AppShelf";
import PageShell from "@/components/site/PageShell";
import { SUPPORT_EMAIL } from "@/lib/site";

export default function StartLanding({ campusName, path }: { campusName?: string; path: string }) {
  return (
    <PageShell>
      <AppShelf
        subtitle={
          campusName ? `Free for students at ${campusName}.` : "Three free apps for your courses."
        }
        path={path}
      >
        <p className="text-[14px] text-stone">
          <Link className="link" href="/privacy">
            Privacy
          </Link>
          {" · "}
          <a className="link" href={`mailto:${SUPPORT_EMAIL}?subject=Question%20about%20Scope`}>
            Email us
          </a>
        </p>
      </AppShelf>
    </PageShell>
  );
}
