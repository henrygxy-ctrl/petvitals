// Advertising is paused. Keep the existing call sites so layout changes remain small.
interface AdUnitProps {
  className?: string;
  slotId?: string;
  format?: "auto" | "horizontal" | "vertical" | "rectangle";
  showLabel?: boolean;
}

export function AdUnit(_props: AdUnitProps) {
  return null;
}

export function InArticleAd() {
  return null;
}

export function FeedAd() {
  return null;
}
