"use server";

import { updateTag } from "next/cache";
import { CONTENT_TAG } from "@/lib/data";
import { supabaseWithSession } from "@/lib/supabase/server";

/**
 * Refreshes the public site after the admin changes content.
 * Re-verifies the caller is an admin on the server instead of trusting the client.
 */
export async function revalidateContent(): Promise<{ ok: boolean }> {
  const supabase = await supabaseWithSession();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!admin) return { ok: false };

  updateTag(CONTENT_TAG);
  return { ok: true };
}
