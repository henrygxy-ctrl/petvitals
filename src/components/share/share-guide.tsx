"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Share2 } from "lucide-react";
import { SITE_BASE_URL } from "@/lib/constants";
import { trackAnalyticsEvent } from "@/lib/analytics";

export function ShareGuide({ title, href }: { title: string; href?: string }) {
  const pathname = usePathname();
  const [nativeShare, setNativeShare] = useState(false);
  const [message, setMessage] = useState("");
  const [manualCopy, setManualCopy] = useState(false);
  const url = new URL(href || pathname, SITE_BASE_URL);
  url.search = "utm_source=reader_share&utm_medium=referral&utm_campaign=petvitals_guides";
  url.hash = "";

  useEffect(() => setNativeShare(typeof navigator.share === "function"), []);

  async function share() {
    const method = nativeShare ? "native" : "clipboard";
    trackAnalyticsEvent("guide_share_start", { method, guide_path: url.pathname });
    try {
      if (nativeShare) {
        await navigator.share({ title, url: url.href });
        setMessage("Share completed.");
        trackAnalyticsEvent("guide_share_complete", { method, guide_path: url.pathname });
      } else {
        await navigator.clipboard.writeText(url.href);
        setMessage("Link copied. Send it to someone who cares for your pet.");
        trackAnalyticsEvent("guide_link_copied", { guide_path: url.pathname });
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setManualCopy(true);
      setMessage("Select and copy the link below.");
    }
  }

  return (
    <div className="not-prose my-4">
      <button type="button" onClick={share} className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-muted">
        <Share2 aria-hidden="true" className="h-4 w-4" />
        {nativeShare ? "Share this guide" : "Copy guide link"}
      </button>
      <p role="status" className="mt-2 text-xs text-muted-foreground">{message || "Share a useful guide with family, a pet sitter, or another pet parent."}</p>
      {manualCopy && <input aria-label="Guide link to copy" readOnly value={url.href} onFocus={(event) => event.target.select()} className="mt-2 w-full rounded border p-2 text-sm" />}
    </div>
  );
}
