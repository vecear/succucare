"use client";

import { useState, useEffect } from "react";
import { Bell, BellOff } from "lucide-react";
import { registerServiceWorker, subscribeToPush, requestPushPermission } from "@/lib/notifications/web-push";

export default function PushNotificationSetup({ enabled: initialEnabled }: { enabled: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [loading, setLoading] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported("serviceWorker" in navigator && "PushManager" in window);
  }, []);

  async function handleToggle() {
    setLoading(true);
    if (!enabled) {
      const granted = await requestPushPermission();
      if (!granted) { setLoading(false); return; }

      const reg = await registerServiceWorker();
      if (!reg) { setLoading(false); return; }

      const sub = await subscribeToPush(reg);
      if (!sub) { setLoading(false); return; }

      await fetch("/api/push/subscribe", {
        method: "POST",
        body: JSON.stringify(sub.toJSON()),
        headers: { "Content-Type": "application/json" },
      });
      setEnabled(true);
    } else {
      await fetch("/api/push/subscribe", { method: "DELETE" });
      setEnabled(false);
    }
    setLoading(false);
  }

  if (!supported) {
    return (
      <div className="flex items-center gap-3 p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl opacity-50">
        <BellOff className="w-5 h-5 text-[var(--muted-foreground)]" />
        <p className="text-sm text-[var(--muted-foreground)]">此瀏覽器不支援推播通知</p>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
      <div className="flex items-center gap-3">
        <Bell className={`w-5 h-5 ${enabled ? "text-[var(--primary)]" : "text-[var(--muted-foreground)]"}`} />
        <div>
          <p className="text-sm font-medium text-[var(--foreground)]">瀏覽器推播通知</p>
          <p className="text-xs text-[var(--muted-foreground)]">{enabled ? "已啟用" : "未啟用"}</p>
        </div>
      </div>
      <button
        onClick={handleToggle}
        disabled={loading}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled ? "bg-[var(--primary)]" : "bg-[var(--muted)]"} ${loading ? "opacity-50" : ""}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? "translate-x-6" : "translate-x-1"}`} />
      </button>
    </div>
  );
}
