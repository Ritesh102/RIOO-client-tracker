export function track(name: string, detail?: string) {
  if (typeof window !== "undefined") {
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
    if (gtag) gtag("event", name, detail ? { detail } : undefined);
  }
  fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, detail }),
  }).catch(() => {});
}
