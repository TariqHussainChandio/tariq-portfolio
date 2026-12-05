"use client";

import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseBrowser } from "@/lib/supabase/browser";

/**
 * Completes an auth email link (password recovery, email change) on page load.
 *
 * Preferred: links built from the email template as `?token_hash=…&type=…`. These are verified
 * here with verifyOtp, so they work in any browser or device, and link scanners that merely
 * fetch the URL can't consume them because no JavaScript runs.
 * Fallback: `?code=…` (PKCE), which only works in the browser that requested the email; the
 * Supabase client exchanges it automatically.
 */
export async function completeEmailLink(): Promise<{ handled: boolean; error?: string }> {
  const url = new URL(window.location.href);
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const errorDescription = url.searchParams.get("error_description") ?? new URLSearchParams(url.hash.slice(1)).get("error_description");

  const clean = () => window.history.replaceState(null, "", url.pathname);

  if (errorDescription) {
    clean();
    return { handled: true, error: errorDescription };
  }

  if (tokenHash && type) {
    const { error } = await supabaseBrowser().auth.verifyOtp({ token_hash: tokenHash, type });
    clean();
    return error ? { handled: true, error: error.message } : { handled: true };
  }

  if (url.searchParams.has("code")) {
    // The client exchanges the code during initialisation; wait for it.
    const { data, error } = await supabaseBrowser().auth.getSession();
    clean();
    if (error || !data.session) {
      return {
        handled: true,
        error: "This link must be opened in the same browser you requested it from. Request a new link and try again.",
      };
    }
    return { handled: true };
  }

  return { handled: false };
}
