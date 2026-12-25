/**
 * How long the Agent Workspace form has to be open before a signup counts as
 * a person's. The form waits out whatever is left of it, and /api/waitlist
 * turns down anything quicker.
 */
export const WAITLIST_MIN_FILL_MS = 2500;
