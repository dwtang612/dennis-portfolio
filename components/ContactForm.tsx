"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "sent" | "error";
type Field = "name" | "email" | "message";
type FieldErrors = Partial<Record<Field, string>>;

// Mirrors the server-side Zod rules in app/api/contact/route.ts so the client
// rejects the same inputs the API would, before a request is ever made.
function validate(name: string, email: string, message: string): FieldErrors {
  const errors: FieldErrors = {};
  const n = name.trim();
  if (!n) errors.name = "Please enter your name.";
  else if (n.length > 120) errors.name = "That name is too long.";

  const e = email.trim();
  if (!e) errors.email = "Please enter your email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) errors.email = "That doesn't look like a valid email.";
  else if (e.length > 254) errors.email = "That email is too long.";

  const m = message.trim();
  if (!m) errors.message = "Please enter a message.";
  else if (m.length > 5000) errors.message = "That message is too long.";

  return errors;
}

const labelClass =
  "studio-mono studio-faint mb-1 block text-[11px] uppercase tracking-widest";

// One field's error line. Always mounted so it can fade in (.studio-fade-msg),
// but it holds no text while there is no error, so a screen reader never
// meets a stale message. It is wired to its input by aria-describedby only
// while it has something to say.
function ErrorLine({ id, message }: { id: string; message?: string }) {
  return (
    <p
      id={id}
      className={`studio-fade-msg studio-mono mt-1.5 text-[11px] text-[var(--color-danger)] ${message ? "is-visible" : ""}`}
    >
      {message ?? ""}
    </p>
  );
}

export default function ContactForm({ enabled }: { enabled: boolean }) {
  const [values, setValues] = useState<Record<Field, string>>({
    name: "",
    email: "",
    message: "",
  });
  // Honeypot: real visitors never see or fill this; bots do.
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  const busy = status === "sending";
  const disabled = !enabled || busy;

  function update(field: Field, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    // Clear this field's error as the visitor starts fixing it, and let a
    // "sent" or failure notice go once they begin a new message.
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    if (status === "sent" || status === "error") setStatus("idle");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (company.trim()) return;

    // The form carries noValidate, so the browser's own (silent) validation
    // is off and this always runs. Reasons are shown inline, and focus goes
    // to the first field that needs attention.
    const found = validate(values.name, values.email, values.message);
    setErrors(found);
    const firstInvalid = (["name", "email", "message"] as const).find((k) => found[k]);
    if (firstInvalid) {
      document.getElementById(`cf-${firstInvalid}`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, company }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      // Only a confirmed write counts as sent. Anything else says so, so a
      // message is never lost while the visitor believes it went through.
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Failed to send. Please try again, or email me directly.");
        setStatus("error");
        return;
      }
      setStatus("sent");
      setValues({ name: "", email: "", message: "" });
    } catch {
      setErrorMsg("Network error. Please try again.");
      setStatus("error");
    }
  }

  const fieldProps = (field: Field) => ({
    id: `cf-${field}`,
    name: field,
    required: true,
    value: values[field],
    disabled,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `cf-${field}-err` : undefined,
    className: "studio-line-input",
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7 lg:col-span-7">
      {/* Off-screen rather than display:none, which some bots skip. Hidden
          from assistive tech and the tab order. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden opacity-0">
        <label htmlFor="cf-company">Company (leave this empty)</label>
        <input
          id="cf-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      {!enabled ? (
        <p className="studio-mono studio-muted studio-hairline-t studio-hairline-b py-3 text-xs">
          The form is read-only here. Set MONGODB_URI to enable submissions, or email me directly.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelClass}>
            Name
          </label>
          <input
            {...fieldProps("name")}
            type="text"
            autoComplete="name"
            maxLength={120}
            placeholder="Alex Rivera"
            onChange={(e) => update("name", e.target.value)}
          />
          <ErrorLine id="cf-name-err" message={errors.name} />
        </div>

        <div>
          <label htmlFor="cf-email" className={labelClass}>
            Email
          </label>
          <input
            {...fieldProps("email")}
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder="alex@company.com"
            onChange={(e) => update("email", e.target.value)}
          />
          <ErrorLine id="cf-email-err" message={errors.email} />
        </div>
      </div>

      <div>
        <label htmlFor="cf-message" className={labelClass}>
          Message
        </label>
        <textarea
          {...fieldProps("message")}
          rows={3}
          maxLength={5000}
          placeholder="Tell me about the role, team, or problem space..."
          onChange={(e) => update("message", e.target.value)}
          className="studio-line-input resize-y"
        />
        <ErrorLine id="cf-message-err" message={errors.message} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="submit"
          disabled={disabled}
          className="studio-btn-solid studio-mono px-6 py-3 text-xs uppercase tracking-wider"
        >
          {busy ? "Sending..." : status === "sent" ? "Sent" : "Send message →"}
        </button>

        {/* One polite live region for the outcome, success or failure, so
            it is announced as well as shown. */}
        <span
          role="status"
          className={`studio-fade-msg studio-mono text-xs ${status === "sent" || status === "error" ? "is-visible" : ""} ${status === "error" ? "text-[var(--color-danger)]" : "text-[var(--color-accent)]"}`}
        >
          {status === "sent"
            ? "Message received. I'll reply shortly."
            : status === "error"
              ? errorMsg
              : ""}
        </span>
      </div>
    </form>
  );
}
