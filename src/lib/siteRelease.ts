import { formatArticleDate } from "@/lib/newsroom";

/**
 * Store-listing facts the site repeats in copy, metadata, and structured data.
 *
 * Neither store has an API for this, so the values are read off the listings
 * by hand and committed, like src/lib/usage.ts. Update them all together with
 * STORE_FACTS_CHECKED_ON.
 */

/** Scope for Canvas, as published on the Chrome Web Store. */
export const SCOPE_EXTENSION_VERSION = "13.0.3";
export const SCOPE_EXTENSION_UPDATED = "December 9, 2026";
export const SCOPE_STORE_USERS = 202;
export const SCOPE_STORE_RATING = "5.0 from 6 ratings";

/** Lectra Notes, as published on the App Store. */
export const LECTRA_APP_VERSION = "13.0";
export const LECTRA_STORE_RATING = "5.0 from 11 ratings";

/** The day everything above was last read off the listings. */
export const STORE_FACTS_CHECKED_ON = formatArticleDate("2026-12-25");
