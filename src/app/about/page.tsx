import Link from "next/link";

import { DeskPage, DeskSection } from "@/components/desk/DeskPage";
import mark from "@/components/desk/scope.webp";
import { publicPageMetadata } from "@/lib/seo";
import { LINKEDIN_COMPANY_URL, SUPPORT_EMAIL, products } from "@/lib/site";
import { mesh, perch } from "@/lib/sites";

export const metadata = publicPageMetadata({
  title: "About Scope",
  description:
    "Scope makes free study apps for students. It started at UC Berkeley as Canvascope, a way to search across courses.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <DeskPage
      active="about"
      title="About Scope"
      image={mark}
      description="Scope makes free software for students. Noel Sason started it at UC Berkeley, where it went by Canvascope until 2026."
      actions={
        <>
          <a className="link" href={`mailto:${SUPPORT_EMAIL}`}>
            Email us
          </a>
          <a className="link" href={LINKEDIN_COMPANY_URL}>
            LinkedIn
          </a>
        </>
      }
    >
      <div className="max-w-[62ch] space-y-12 text-[17px] leading-[1.7] text-ink-soft md:text-[18px]">
        <DeskSection id="why" title="Where did I put that PDF?">
          <div className="space-y-4">
            <p>
              It might be in Files. Or Modules. Or attached to an announcement from three weeks ago.
              With{" "}
              <Link className="link" href={products.extension.href}>
                Scope for Canvas
              </Link>
              , you can search all three in every class at once.
            </p>
            <p id="today">
              Finding the reading was the first step. Now you can send it to your iPad, write on it
              in{" "}
              <Link className="link" href={products.lectra.href}>
                Lectra Notes
              </Link>
              , and ask{" "}
              <Link className="link" href={products.polya.href}>
                Polya
              </Link>{" "}
              about a passage you’re stuck on.
            </p>
          </div>
        </DeskSection>
        <DeskSection id="principle" title="What we leave to you">
          <div className="space-y-4">
            <p>
              We’re happy to find a problem set, move it between devices, and remind you when it’s
              due. Working through the problem is how you learn. That’s why Polya starts with a hint
              and why you always have the last word on what you submit.
            </p>
            <p>
              You can search your courses and take notes without an account. Scope has no ads. Our{" "}
              <Link className="link" href="/privacy">
                privacy policy
              </Link>{" "}
              explains what stays on your device and what changes when you sign in.
            </p>
          </div>
        </DeskSection>
        <DeskSection id="early" title="What we’re trying next">
          <div className="space-y-4">
            <p>
              <a className="link" href={perch}>
                Perch
              </a>{" "}
              is a personal assistant for iPhone. It keeps an eye on your mail, calendar, and
              classes, and asks before it sends anything. It’s in private beta, so you need an
              invite.
            </p>
            <p>
              <a className="link" href={mesh}>
                Scope Mesh
              </a>{" "}
              lets your AI assistant make plans with other people’s. Everyone approves what their
              assistant shares. It’s an early preview, and you can try a sample without an account.
            </p>
          </div>
        </DeskSection>
        <DeskSection id="team" title="Get in touch">
          <p>
            Read{" "}
            <Link className="link" href="/direction">
              where Scope is headed
            </Link>{" "}
            or{" "}
            <Link className="link" href="/newsroom">
              what’s new
            </Link>
            . If you teach a class and want to try Scope with your students,{" "}
            <a
              className="link"
              href={`mailto:${SUPPORT_EMAIL}?subject=Scope%20for%20my%20course`}
            >
              tell us about your course
            </a>
            .
          </p>
        </DeskSection>
      </div>
    </DeskPage>
  );
}
