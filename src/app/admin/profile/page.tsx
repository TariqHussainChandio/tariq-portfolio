"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import type { Profile, Socials } from "@/lib/types";
import { revalidateContent } from "../actions";
import { AvatarInput } from "../_components/avatar-input";
import { FileInput } from "../_components/file-input";
import { removeFiles } from "../_components/upload";

const socialKeys: (keyof Socials)[] = ["github", "linkedin", "twitter", "website", "youtube"];

export default function AdminProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [original, setOriginal] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    supabaseBrowser()
      .from("profile")
      .select("*")
      .eq("id", 1)
      .single()
      .then(({ data }) => {
        setProfile(data as Profile);
        setOriginal(data as Profile);
      });
  }, []);

  if (!profile) return <p className="font-mono text-sm text-muted">loading…</p>;

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setProfile({ ...profile, [k]: v });
  const setSocial = (k: keyof Socials, v: string) => {
    const socials = { ...profile.socials };
    if (v.trim()) socials[k] = v.trim();
    else delete socials[k];
    set("socials", socials);
  };

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setBusy(true);
    setMsg(null);
    const { full_name, headline, bio, location, public_email, avatar_path, resume_path, socials } = profile;
    const { error } = await supabaseBrowser()
      .from("profile")
      .update({ full_name, headline, bio, location, public_email, avatar_path, resume_path, socials })
      .eq("id", 1);
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    if (original) {
      removeFiles([
        original.avatar_path !== profile.avatar_path ? original.avatar_path : null,
        original.resume_path !== profile.resume_path ? original.resume_path : null,
      ]);
    }
    setOriginal(profile);
    await revalidateContent();
    setMsg({ ok: true, text: "profile saved ✓" });
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-mono text-2xl font-semibold">Profile</h1>

      <section className="grid gap-5 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2">
        <Text label="full name" value={profile.full_name} onChange={(v) => set("full_name", v)} required />
        <Text label="headline (e.g. Full-Stack Developer)" value={profile.headline} onChange={(v) => set("headline", v)} />
        <Text label="location" value={profile.location ?? ""} onChange={(v) => set("location", v || null)} />
        <Text label="public email (shown on contact page)" value={profile.public_email ?? ""} onChange={(v) => set("public_email", v || null)} type="email" />
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block font-mono text-xs text-muted">bio</span>
          <textarea className="input resize-y" rows={6} value={profile.bio} onChange={(e) => set("bio", e.target.value)} />
        </label>
        <div className="sm:col-span-2">
          <span className="mb-1.5 block font-mono text-xs text-muted">profile photo</span>
          <AvatarInput value={profile.avatar_path} onChange={(p) => set("avatar_path", p)} folder="profile" />
        </div>
        <div className="sm:col-span-2">
          <span className="mb-1.5 block font-mono text-xs text-muted">resume / CV (PDF)</span>
          <FileInput value={profile.resume_path} onChange={(p) => set("resume_path", p)} folder="profile" accept="application/pdf" />
        </div>
      </section>

      <section className="grid gap-5 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2">
        <h2 className="font-mono text-sm text-accent sm:col-span-2">social links</h2>
        {socialKeys.map((k) => (
          <Text key={k} label={k} type="url" value={profile.socials?.[k] ?? ""} onChange={(v) => setSocial(k, v)} />
        ))}
      </section>

      {msg && <p className={`font-mono text-sm ${msg.ok ? "text-accent" : "text-danger"}`}>{msg.text}</p>}
      <button className="btn btn-primary" disabled={busy}>
        {busy ? "saving…" : "save profile"}
      </button>
    </form>
  );
}

function Text({ label, value, onChange, type = "text", required }: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-xs text-muted">{label}</span>
      <input className="input" type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} placeholder={type === "url" ? "https://" : undefined} />
    </label>
  );
}
