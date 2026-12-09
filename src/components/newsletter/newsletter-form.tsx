"use client";

import { useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Mail, Loader2, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { trackAnalyticsEvent } from "@/lib/analytics";

export interface NewsletterFormProps {
  source?: string;
  interest?: string;
  title?: string;
  description?: string;
  buttonLabel?: string;
  compact?: boolean;
}

export function NewsletterForm({
  source = "general",
  interest = "pet-safety",
  title = "Stay Updated",
  description = "Get pet safety tips, new toxicity alerts, and feeding guides delivered to your inbox. No spam, unsubscribe anytime.",
  buttonLabel = "Subscribe",
  compact = false,
}: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "pending" | "error">("idle");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const pathname = usePathname();
  const submitting = useRef(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !consent || submitting.current) return;

    submitting.current = true;
    setStatus("loading");
    setMessage("");
    trackAnalyticsEvent("newsletter_signup_submit", {
      source,
      interest,
    });

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          source,
          interest,
          pagePath: pathname,
          consent,
        }),
        signal: AbortSignal.timeout(15_000),
      });

      const data = await res.json().catch(() => null);

      if (res.status === 202 && data?.pending === true) {
        setStatus("pending");
        trackAnalyticsEvent("newsletter_confirmation_sent", {
          source,
          interest,
        });
      } else {
        setStatus("error");
        setMessage(typeof data?.error === "string" ? data.error : "We could not verify that the email was sent. Check your inbox before trying again.");
        trackAnalyticsEvent("newsletter_signup_error", {
          source,
          interest,
          status_code: res.status,
        });
      }
    } catch {
      setStatus("error");
      setMessage("We could not verify that the email was sent. Check your inbox before trying again.");
      trackAnalyticsEvent("newsletter_signup_error", {
        source,
        interest,
        status_code: "network",
      });
    } finally {
      submitting.current = false;
    }
  };

  return (
    <div className={`w-full ${compact ? "" : "max-w-md mx-auto"}`}>
      <div className={`flex items-center gap-2 mb-3 ${compact ? "" : "justify-center"}`}>
        <Mail className="h-5 w-5 text-primary" />
        <h3 className="font-semibold text-sm">{title}</h3>
      </div>
      <p className={`text-xs text-muted-foreground mb-4 ${compact ? "" : "text-center"}`}>
        {description}
      </p>

      {status === "pending" ? (
        <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
          <div role="status">
            <p className="flex items-center gap-2 font-semibold">
              <CheckCircle aria-hidden="true" className="h-4 w-4 shrink-0" />
              Check your email to confirm
            </p>
            <p className="mt-1 break-words">
              Look for an email from PetVitals at <strong>{email.trim()}</strong>. Open its confirmation link to subscribe.
            </p>
            <p className="mt-2">
              If it does not arrive after a few minutes, look in Updates, Promotions, or Spam.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEmail("");
              setConsent(false);
              setStatus("idle");
            }}
            className="mt-1 inline-flex min-h-11 items-center font-medium underline underline-offset-2"
          >
            Use a different email address
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} aria-busy={status === "loading"} className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            aria-label="Email address"
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (status === "error") setStatus("idle");
            }}
            placeholder="your@email.com"
            required
            disabled={status === "loading"}
            className="min-h-11 flex-1 min-w-0 h-11 text-base sm:text-sm"
          />
          <button
            type="submit"
            disabled={status === "loading" || !email.trim() || !consent}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
          >
            {status === "loading" ? (
              <>
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                Sending…
              </>
            ) : (
              buttonLabel
            )}
          </button>
          </div>
          <label className="flex min-h-11 items-start gap-2 py-2 text-xs leading-relaxed text-muted-foreground">
            <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} disabled={status === "loading"} className="mt-0.5 h-5 w-5 shrink-0" />
            <span>I agree to receive PetVitals emails. Confirm by email first; unsubscribe using the link in any newsletter. <a href="/privacy" className="underline">Privacy policy</a>.</span>
          </label>
        </form>
      )}

      {status === "error" && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400 mt-2 text-center">
          {message}
        </p>
      )}
    </div>
  );
}
