"use server";

import { headers } from "next/headers";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

const attempts = new Map<string, number[]>();

function rateLimited(ip: string) {
  const cutoff = Date.now() - 60_000;
  if (attempts.size > 1000) {
    for (const [key, times] of attempts) {
      if (times[times.length - 1] < cutoff) attempts.delete(key);
    }
  }
  const recent = (attempts.get(ip) ?? []).filter((time) => time > cutoff);
  if (recent.length >= 5) return true;
  attempts.set(ip, [...recent, Date.now()]);
  return false;
}

export async function submitApplication(
  _previous: string | null | undefined,
  data: FormData,
) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim();
  if (rateLimited(ip || "unknown"))
    return "Please wait a minute before trying again.";

  const field = (name: string) => {
    const value = data.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  if (field("sn_reference")) return "Please leave the reference field empty.";
  const full_name = field("full_name");
  const email = field("email");
  const background = field("background");
  const interests = field("interests");
  const availability = field("availability");
  const link = field("work_url");
  const work_url = link && !link.includes("://") ? `https://${link}` : link;

  if (!full_name || full_name.length > 120) return "Please check your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    return "Please check your email address.";
  if (!background || background.length > 600)
    return "Tell us a little about your background.";
  if (!interests || interests.length > 2000)
    return "What would you like to explore with us?";
  if (!availability || availability.length > 160)
    return "When would you be available?";
  if (work_url) {
    const url = URL.parse(work_url);
    if (
      work_url.length > 1024 ||
      !url ||
      !["http:", "https:"].includes(url.protocol) ||
      !url.hostname.includes(".") ||
      url.username ||
      url.password
    ) {
      return "Please check your link or remove it to send without one.";
    }
  }

  const failed = "We couldn’t save your application. Please try again.";
  const db = createAdminSupabaseClient();
  if (!db) {
    console.error("[research] no service-role key; application not saved");
    return failed;
  }
  const { error } = await db.from("scope_neuro_applications").insert({
    full_name,
    email,
    background,
    interests,
    availability,
    work_url: work_url || null,
  });
  if (error) {
    // Never log error.details: it can hold the applicant's row.
    console.error("[research] application insert failed", {
      code: error.code,
      message: error.message,
    });
    return failed;
  }
  return null;
}
