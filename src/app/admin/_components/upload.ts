"use client";

import { STORAGE_BUCKET } from "@/lib/env";
import { supabaseBrowser } from "@/lib/supabase/browser";

/** Uploads a file to the portfolio bucket under `folder/` and returns its storage path. */
export async function uploadFile(file: File, folder: string): Promise<string> {
  const ext = file.name.includes(".") ? file.name.split(".").pop()!.toLowerCase() : "";
  const base = file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
  const path = `${folder}/${crypto.randomUUID().slice(0, 8)}-${base || "file"}${ext ? `.${ext}` : ""}`;
  const { error } = await supabaseBrowser().storage.from(STORAGE_BUCKET).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type || undefined,
    upsert: false,
  });
  if (error) throw error;
  return path;
}

/** Best-effort delete; a leftover file is harmless, so failures are only logged. */
export async function removeFiles(paths: (string | null | undefined)[]) {
  const list = paths.filter((p): p is string => !!p && !/^https?:\/\//.test(p));
  if (!list.length) return;
  const { error } = await supabaseBrowser().storage.from(STORAGE_BUCKET).remove(list);
  if (error) console.warn("Could not delete files", error);
}
