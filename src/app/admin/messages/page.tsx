"use client";

import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import type { Message } from "@/lib/types";

const dateFmt = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabaseBrowser().from("messages").select("*").order("created_at", { ascending: false }).limit(200);
    setMessages((data as Message[]) ?? []);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function toggle(m: Message) {
    setOpen(open === m.id ? null : m.id);
    if (!m.is_read) {
      await supabaseBrowser().from("messages").update({ is_read: true }).eq("id", m.id);
      setMessages((list) => list?.map((x) => (x.id === m.id ? { ...x, is_read: true } : x)) ?? null);
    }
  }

  async function remove(m: Message) {
    if (!confirm(`Delete message from ${m.name}?`)) return;
    await supabaseBrowser().from("messages").delete().eq("id", m.id);
    setMessages((list) => list?.filter((x) => x.id !== m.id) ?? null);
  }

  if (!messages) return <p className="font-mono text-sm text-muted">loading…</p>;

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 font-mono text-2xl font-semibold">Messages</h1>
      {messages.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-10 text-center font-mono text-sm text-muted">Inbox empty.</p>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {messages.map((m) => (
            <li key={m.id}>
              <button onClick={() => toggle(m)} className="flex w-full items-center gap-3 p-4 text-left hover:bg-surface-2">
                <span className={`size-2 shrink-0 rounded-full ${m.is_read ? "bg-transparent" : "bg-accent"}`} />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate ${m.is_read ? "" : "font-semibold"}`}>
                    {m.name} <span className="font-normal text-muted">&lt;{m.email}&gt;</span>
                  </span>
                  <span className="block truncate text-sm text-muted">{m.subject || m.body}</span>
                </span>
                <span className="shrink-0 font-mono text-xs text-muted">{dateFmt.format(new Date(m.created_at))}</span>
              </button>
              {open === m.id && (
                <div className="space-y-4 border-t border-border bg-bg/40 p-4">
                  {m.subject && <p className="font-semibold">{m.subject}</p>}
                  <p className="whitespace-pre-wrap text-sm text-[#c9d3dd]">{m.body}</p>
                  <div className="flex gap-3">
                    <a
                      className="btn btn-primary"
                      href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "your message"}`)}`}
                    >
                      reply
                    </a>
                    <button className="btn btn-danger" onClick={() => remove(m)}>
                      delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
