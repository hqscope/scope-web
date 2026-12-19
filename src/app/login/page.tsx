import type { Metadata } from "next";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { createServerClient } from "@supabase/ssr";

import { buttonClasses } from "@/components/buttons";
import DeskMessage from "@/components/desk/DeskMessage";
import mark from "@/components/desk/scope.webp";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { sanitizeNextPath } from "@/lib/site";
import { createFailFastAuthFetch } from "@/lib/supabase/fail-fast-auth-fetch";
import { AUTH_UNREACHABLE_HEADER } from "@/lib/auth/outage";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "One account across the Scope extension, Lectra Notes, and everything that moves between them.",
  alternates: {
    canonical: "/login",
  },
  // A sign-in form has no place in search results. Kept out of robots.txt
  // so crawlers can still read this tag.
  robots: {
    index: false,
    follow: true,
  },
};

const errorCopy: Record<string, string> = {
  oauth_start_failed: "We couldn't start Google sign-in. Please try again.",
  auth_callback_failed: "Google sign-in didn't finish. Please try again.",
  missing_code: "Google sent you back before sign-in was complete. Please try again.",
};

// Fails fast during an auth outage instead of waiting ~26 s (P-36).
const failFastAuthFetch = createFailFastAuthFetch();

// The proxy no longer bounces a signed-in visitor away from /login (see
// proxy.ts), so this page checks the session itself and shows a one-line
// signed-in state instead of the Google button. Server Components can't set
// cookies, so `setAll` is a no-op here; the proxy keeps the session cookie
// fresh on every navigation.
async function getSignedInUser() {
  // The proxy couldn't reach auth for this request; show the sign-in button
  // rather than wait out a second timeout (P-36).
  if ((await headers()).has(AUTH_UNREACHABLE_HEADER)) {
    return null;
  }

  const cookieStore = await cookies();
  const { url, anonKey } = getSupabaseConfig();
  const supabase = createServerClient(url, anonKey, {
    global: { fetch: failFastAuthFetch },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll() {},
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(params.next ?? null);
  const errorMessage = params.error ? errorCopy[params.error] : null;
  const user = await getSignedInUser();

  return (
    <DeskMessage image={mark} title={user ? "You’re signed in" : "Sign in to Scope"}>
      {user ? (
        <>
          {user.email && <p className="wrap-anywhere text-stone">Signed in as {user.email}.</p>}
          <Link href={nextPath} className={buttonClasses("primary", "lg")}>
            Continue
          </Link>
          <p className="text-[15px] leading-relaxed text-stone">
            To switch accounts, sign out from Settings in{" "}
            <Link href="/products/extension" className="link">
              Scope for Canvas
            </Link>{" "}
            or{" "}
            <Link href="/products/lectra" className="link">
              Lectra Notes
            </Link>
            .
          </p>
        </>
      ) : (
        <>
          <p className="max-w-[38ch] text-[17px] leading-relaxed text-balance text-stone">
            Use the same Google account in Chrome and Lectra Notes to send files between devices.
          </p>
          {errorMessage && (
            <p className="text-[15px] text-red-deep" role="alert">
              {errorMessage}
            </p>
          )}
          <a
            href={`/auth/login?next=${encodeURIComponent(nextPath)}`}
            className={buttonClasses("primary", "lg")}
          >
            Continue with Google
          </a>
          <p className="max-w-[42ch] text-[15px] leading-relaxed text-balance text-stone">
            You can{" "}
            <Link className="link" href="/products/extension">
              search courses
            </Link>{" "}
            and{" "}
            <Link className="link" href="/products/lectra">
              take notes
            </Link>{" "}
            without signing in.
          </p>
        </>
      )}
    </DeskMessage>
  );
}
