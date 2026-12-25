import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import PageShell from "@/components/site/PageShell";
import { getAdminUser } from "@/lib/auth/admin";
import { CAMPUS_LINKS, campusGoPath, findCampusLink } from "@/lib/campus-links";
import { getCampusLinkReport, type ScanDevice } from "@/lib/data/campusLinkScans";

export const metadata: Metadata = {
  title: "Campus links",
  robots: { index: false, follow: false },
};

// Live counts; never serve a cached copy.
export const dynamic = "force-dynamic";

const PRINTED_HOST = "canvascope.org";

const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const yearFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  year: "numeric",
});

function formatTime(iso: string): string {
  const date = new Date(iso);
  const sameYear = yearFormat.format(date) === yearFormat.format(new Date());
  return sameYear
    ? timeFormat.format(date)
    : `${timeFormat.format(date)}, ${yearFormat.format(date)}`;
}

const DEVICE_LABELS: Record<ScanDevice, string> = {
  ios: "iPhone",
  android: "Android",
  desktop: "Computer or iPad",
  other: "Other",
};

/**
 * Internal: how many times each campus QR link has been opened, and when.
 * Gated like the metrics endpoint: anyone not in SCOPE_ADMIN_USER_IDS gets a
 * 404, and the proxy sends signed-out visitors to /login first.
 */
export default async function CampusLinksAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ campus?: string | string[] }>;
}) {
  const admin = await getAdminUser();
  if (!admin) {
    notFound();
  }

  const requested = (await searchParams).campus;
  const selected = typeof requested === "string" ? findCampusLink(requested) : null;
  const report = await getCampusLinkReport(selected?.slug ?? null);

  const totalsBySlug = new Map(report.totals.map((row) => [row.campus, row]));
  const rows = CAMPUS_LINKS.map((campus) => ({
    campus,
    scans: totalsBySlug.get(campus.slug)?.scans ?? 0,
    lastScan: totalsBySlug.get(campus.slug)?.last_scan ?? null,
  }));
  const allScans = rows.reduce((sum, row) => sum + row.scans, 0);
  const nameBySlug = new Map(CAMPUS_LINKS.map((campus) => [campus.slug, campus.name]));

  return (
    <PageShell>
      <div className="mx-auto w-full max-w-[980px] px-5 pt-8 pb-20 sm:px-10 sm:pt-14">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[clamp(2.1rem,5vw,3.25rem)] font-[550] tracking-[-0.05em]">
            Campus links
          </h1>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="min-h-10 cursor-pointer rounded-full bg-wash px-4 text-[15px] font-medium hover:bg-ink hover:text-white"
            >
              Sign out
            </button>
          </form>
        </header>
        {!report.error && (
          <p className="mt-4 text-lg font-medium tracking-[-0.025em]">
            {allScans.toLocaleString("en-US")} scans across {CAMPUS_LINKS.length} campuses
          </p>
        )}
        <p className="mt-2 max-w-[60ch] leading-relaxed text-stone">
          Each visit to a printed link counts, including repeat visits. Link previews and crawlers
          are excluded. All times are Pacific.
        </p>

        {report.error && (
          <p
            role="alert"
            className="mt-6 rounded-[14px] bg-red-tint px-4 py-3 text-[14.5px] text-red-deep"
          >
            Couldn&apos;t load scans: {report.error}
          </p>
        )}

        {!report.error && (
          <>
            <div className="mt-10 overflow-x-auto border-y border-line">
              <table className="w-full text-left text-[15px]">
                <caption className="sr-only">Scan totals by campus</caption>
                <thead className="text-[14px] text-stone">
                  <tr>
                    <th scope="col" className="py-4 pr-2 font-medium">
                      Campus
                    </th>
                    <th scope="col" className="hidden px-3 py-4 font-medium md:table-cell">
                      Link
                    </th>
                    <th scope="col" className="py-4 pl-2 text-right font-medium">
                      Scans
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Last scan
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map(({ campus, scans, lastScan }) => {
                    const isSelected = selected?.slug === campus.slug;
                    return (
                      <tr key={campus.slug} className={isSelected ? "bg-red-tint/50" : undefined}>
                        <th scope="row" className="py-4 pr-2 font-medium text-ink">
                          <Link
                            href={
                              isSelected
                                ? "/app/admin/campus-links"
                                : `/app/admin/campus-links?campus=${campus.slug}`
                            }
                            className="underline decoration-line decoration-2 underline-offset-4 hover:decoration-red"
                          >
                            {campus.name}
                          </Link>
                          <span className="mt-1 block text-xs font-normal wrap-anywhere text-stone md:hidden">
                            {PRINTED_HOST}
                            <wbr />
                            <span className="inline-block">{campusGoPath(campus)}</span>
                          </span>
                        </th>
                        <td className="hidden px-3 py-4 text-stone md:table-cell">
                          {PRINTED_HOST}
                          {campusGoPath(campus)}
                        </td>
                        <td className="py-4 pl-2 text-right tabular-nums font-semibold text-ink">
                          {scans.toLocaleString("en-US")}
                        </td>
                        <td className="px-4 py-3 text-stone">
                          {lastScan ? formatTime(lastScan) : "Never"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-12 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-[26px] font-[550] tracking-[-0.04em]">
                {selected ? `Scans from ${selected.name}` : "Recent scans"}
              </h2>
              {selected && (
                <Link
                  href="/app/admin/campus-links"
                  className="text-[14.5px] font-medium text-stone hover:text-ink"
                >
                  Show all campuses
                </Link>
              )}
            </div>
            <p className="mt-1 text-[14px] text-stone">Newest first, up to 200.</p>

            {report.recent.length === 0 ? (
              <p className="mt-6 text-[15px] text-stone">No scans yet.</p>
            ) : (
              <ol className="mt-5 divide-y divide-line border-y border-line">
                {report.recent.map((scan, index) => (
                  <li
                    key={`${scan.scanned_at}-${index}`}
                    className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 py-4 text-[15px] sm:grid-cols-[12rem_minmax(0,1fr)_auto]"
                  >
                    <span className="tabular-nums text-ink">{formatTime(scan.scanned_at)}</span>
                    <span className="order-3 col-span-2 text-stone sm:order-none sm:col-span-1">
                      {nameBySlug.get(scan.campus) ?? scan.campus}
                    </span>
                    <span className="text-right text-stone">
                      {DEVICE_LABELS[scan.device] ?? scan.device}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
