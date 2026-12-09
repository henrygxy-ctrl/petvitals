"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import {
  ANALYTICS_CONSENT_EVENT,
  hasAnalyticsConsent,
  isProductionAnalyticsHost,
} from "@/lib/analytics";

export function AffiliateAttribution() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    function syncConsent() {
      setEnabled(isProductionAnalyticsHost() && hasAnalyticsConsent());
    }
    syncConsent();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, syncConsent);
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, syncConsent);
  }, []);

  if (!enabled) return null;
  return (
    <Script id="impact-affiliate-attribution" strategy="afterInteractive">{`
      (function(i,m,p,a,c,t){
        c.ire_o=p;
        c[p]=c[p]||function(){(c[p].a=c[p].a||[]).push(arguments);};
        t=a.createElement(m); var z=a.getElementsByTagName(m)[0];
        t.async=1; t.src=i; z.parentNode.insertBefore(t,z);
      })('https://utt.impactcdn.com/P-A7440910-bb49-4579-9324-4620bd64fb791.js',
         'script','impactStat',document,window);
      impactStat('transformLinks'); impactStat('trackImpression');
    `}</Script>
  );
}
