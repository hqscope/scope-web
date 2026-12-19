import Link from "next/link";

import AppShelf from "@/components/desk/AppShelf";
import PageShell from "@/components/site/PageShell";
import { SITE_URL, SUPPORT_EMAIL } from "@/lib/site";
import SendToLaptop from "./SendToLaptop";

export default function StartLanding({ campusName, path }: { campusName?: string; path: string }) {
  return (
    <PageShell>
      <AppShelf
        subtitle={
          campusName ? `Free for students at ${campusName}.` : "Free software for students."
        }
      >
        <div className="mx-auto max-w-md space-y-2 text-[15px] leading-relaxed text-stone lg:hidden">
          <p>To add Scope to Chrome, open this page on your laptop.</p>
          <SendToLaptop url={`${SITE_URL}${path}#scope`} />
        </div>
        <p className="mt-5 text-[14px] text-stone">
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
