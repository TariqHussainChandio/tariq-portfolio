"use client";

import { useState } from "react";
import { CircleAlert, LoaderCircle, Send } from "lucide-react";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/env";
import { useToast } from "@/components/site/toast";

type FieldName = "name" | "email" | "subject" | "message";
type Errors = Partial<Record<FieldName, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Same limits as the contact edge function.
const validators: Record<FieldName, (v: string) => string> = {
  name: (v) => (!v.trim() ? "Please enter your name." : v.length > 120 ? "Name is too long." : ""),
  email: (v) => (!v.trim() ? "Please enter your email." : !EMAIL_RE.test(v.trim()) ? "Please enter a valid email address." : ""),
  subject: (v) => (v.length > 200 ? "Subject is too long." : ""),
  message: (v) => (!v.trim() ? "Please write a message." : v.length > 5000 ? "Message is too long." : ""),
};
const FIELDS = Object.keys(validators) as FieldName[];

export function ContactForm() {
  const toast = useToast();
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  function validateField(name: FieldName, value: string) {
    setErrors((e) => ({ ...e, [name]: validators[name](value) }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const nextErrors: Errors = {};
    for (const f of FIELDS) {
      const msg = validators[f](data[f] ?? "");
      if (msg) nextErrors[f] = msg;
    }
    setErrors(nextErrors);
    const firstInvalid = FIELDS.find((f) => nextErrors[f]);
    if (firstInvalid) {
      form.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setSending(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Could not send your message.");
      form.reset();
      setErrors({});
      toast("success", "Message sent! Thanks for reaching out. I'll reply to your email soon.");
    } catch (err) {
      toast("error", err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  const fieldProps = (name: FieldName) => ({
    name,
    error: errors[name],
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => validateField(name, e.target.value),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (errors[name]) validateField(name, e.target.value);
    },
  });

  return (
    <form onSubmit={onSubmit} noValidate className="card relative space-y-5 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" required maxLength={120} autoComplete="name" {...fieldProps("name")} />
        <Field label="Email" type="email" required maxLength={254} autoComplete="email" {...fieldProps("email")} />
      </div>
      <Field label="Subject (optional)" maxLength={200} {...fieldProps("subject")} />
      <Field label="Message" textarea required maxLength={5000} {...fieldProps("message")} />

      {/* Honeypot for bots: off-screen, hidden from screen readers and skipped by Tab. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={sending}>
        {sending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          <>
            <Send className="size-4" aria-hidden /> Send message
          </>
        )}
      </button>
    </form>
  );
}

type FieldProps = {
  name: FieldName;
  label: string;
  error?: string;
  textarea?: boolean;
  type?: string;
  required?: boolean;
  maxLength?: number;
  autoComplete?: string;
  onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
};

/** Input with a floating label and an inline error message. */
function Field({ name, label, error, textarea, type = "text", ...rest }: FieldProps) {
  const id = `cf-${name}`;
  const errorId = `${id}-error`;
  const common = {
    id,
    name,
    placeholder: " ",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
    className: "input-float peer",
    ...rest,
  };

  return (
    <div className="relative">
      {textarea ? <textarea rows={6} {...common} className={`${common.className} resize-y`} /> : <input type={type} {...common} />}
      <label htmlFor={id} className="float-label">
        {label}
        {rest.required && (
          <span aria-hidden className="text-danger">
            {" "}
            *
          </span>
        )}
      </label>
      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-sm text-danger">
          <CircleAlert className="size-4 shrink-0" aria-hidden /> {error}
        </p>
      )}
    </div>
  );
}
