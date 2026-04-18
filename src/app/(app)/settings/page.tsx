import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Bell, Plug, ChevronRight } from "lucide-react";
import PushNotificationSetup from "@/components/PushNotificationSetup";
import type { NotificationChannelRow } from "@/types/queries";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: channelsRaw } = await (supabase as any)
    .from("notification_channels")
    .select("kind, enabled, identifier")
    .eq("user_id", user.id);

  const channels = (channelsRaw ?? []) as NotificationChannelRow[];
  const channelMap = Object.fromEntries(channels.map(c => [c.kind, c]));

  return (
    <div className="p-4 md:p-8 max-w-xl pb-20 md:pb-8">
      <h1 className="text-2xl font-bold text-[var(--foreground)] mb-6">設定</h1>

      <section className="space-y-2 mb-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] px-1">通知管道</h2>

        <PushNotificationSetup enabled={channelMap.web_push?.enabled ?? false} />

        <Link href="/settings/integrations" className="flex items-center justify-between p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <div className="flex items-center gap-3">
            <Plug className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-sm font-medium text-[var(--foreground)]">LINE Bot</p>
              <p className="text-xs text-[var(--muted-foreground)]">
                {channelMap.line?.enabled ? "已連結" : "未連結"}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)]" />
        </Link>

        <Link href="/settings/integrations" className="flex items-center justify-between p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <div className="flex items-center gap-3">
            <Plug className="w-5 h-5 text-blue-400" />
            <div>
              <p className="text-sm font-medium text-[var(--foreground)]">Telegram Bot</p>
              <p className="text-xs text-[var(--muted-foreground)]">
                {channelMap.telegram?.enabled ? `已連結（${channelMap.telegram.identifier}）` : "未連結"}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)]" />
        </Link>
      </section>

      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] px-1">提醒設定</h2>
        <Link href="/settings/notifications" className="flex items-center justify-between p-4 bg-[var(--card)] border border-[var(--border)] rounded-xl">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-[var(--primary)]" />
            <p className="text-sm font-medium text-[var(--foreground)]">每日提醒時間與偏好</p>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)]" />
        </Link>
      </section>
    </div>
  );
}
