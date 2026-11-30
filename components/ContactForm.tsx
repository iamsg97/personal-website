"use client";

import { useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { profile } from "@/content/profile";
import styles from "./ContactForm.module.css";

type Status = "idle" | "sending" | "sent" | "error";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("A valid email is required").max(200),
  message: z.string().trim().min(1, "Message is required").max(5000),
  website: z.string().optional(), // honeypot — real users never fill this
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

function buildMailto(name: string, message: string): string {
  const subject = encodeURIComponent(`Portfolio contact from ${name}`);
  const bodyText = encodeURIComponent(message);
  return `mailto:${profile.email}?subject=${subject}&body=${bodyText}`;
}

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const [mailto, setMailto] = useState<string | null>(null);
  const recentHitsRef = useRef<number[]>([]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      setStatus("error");
      setFeedback(parsed.error.issues[0]?.message ?? "Please check the form fields.");
      setMailto(null);
      return;
    }

    const { name, email, message, website } = parsed.data;

    // Honeypot tripped: pretend success so bots don't learn anything.
    if (website && website.length > 0) {
      setStatus("sent");
      setFeedback("Message sent — thanks. I'll get back to you soon.");
      setMailto(null);
      form.reset();
      return;
    }

    const now = Date.now();
    const recent = recentHitsRef.current.filter((t) => now - t < WINDOW_MS);
    if (recent.length >= MAX_HITS) {
      setStatus("error");
      setFeedback("Too many requests. Try again later or");
      setMailto(buildMailto(name, message));
      return;
    }

    const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT?.trim();
    const web3FormsKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY?.trim();

    if (!endpoint && !web3FormsKey) {
      setStatus("error");
      setFeedback("Direct messaging is not configured —");
      setMailto(buildMailto(name, message));
      return;
    }

    recent.push(now);
    recentHitsRef.current = recent;

    setStatus("sending");
    setFeedback("");
    setMailto(null);

    try {
      const targetUrl = endpoint || "https://api.web3forms.com/submit";
      const payload = endpoint
        ? { name, email, message }
        : {
            access_key: web3FormsKey,
            name,
            email,
            message,
            subject: `Portfolio contact from ${name}`,
          };

      const res = await fetch(targetUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        success?: boolean;
      };

      if (res.ok && json.success !== false) {
        setStatus("sent");
        setFeedback("Message sent — thanks. I'll get back to you soon.");
        form.reset();
        return;
      }

      setStatus("error");
      setFeedback(json.error ?? json.message ?? "Could not send right now — try email directly.");
      setMailto(buildMailto(name, message));
    } catch {
      setStatus("error");
      setFeedback("Network error — try emailing me directly.");
      setMailto(buildMailto(name, message));
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <label className={styles.field}>
        <span className={styles.label}>name&gt;</span>
        <input type="text" name="name" autoComplete="name" required maxLength={100} />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>email&gt;</span>
        <input type="email" name="email" autoComplete="email" required maxLength={200} />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>message&gt;</span>
        <textarea name="message" rows={5} required maxLength={5000} />
      </label>

      {/* honeypot: hidden from users, catches bots */}
      <div className={styles.honeypot} aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={styles.actions}>
        <button type="submit" className={styles.submit} disabled={status === "sending"}>
          {status === "sending" ? "sending…" : "./send"}
        </button>
        <span aria-live="polite" className={status === "error" ? styles.error : styles.ok}>
          {feedback}
          {mailto ? (
            <>
              {" "}
              <a href={mailto}>open mail client →</a>
            </>
          ) : null}
        </span>
      </div>
    </form>
  );
}
