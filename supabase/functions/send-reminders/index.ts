import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

Deno.serve(async (_req) => {
  const today = new Date().toISOString().split("T")[0];

  // 取得今日到期且未通知的 tasks
  const { data: tasks } = await supabase
    .from("tasks")
    .select(`
      id, kind, plant_id,
      plants(nickname, household_id,
        household_members:household_members(user_id,
          notification_channels(kind, identifier, enabled, vapid_subscription_json)
        )
      )
    `)
    .lte("due_date", today)
    .is("completed_at", null)
    .is("notified_at", null);

  if (!tasks?.length) {
    return new Response(JSON.stringify({ sent: 0 }), { headers: { "Content-Type": "application/json" } });
  }

  const kindLabel: Record<string, string> = { water: "澆水", fertilize: "施肥", repot: "換盆" };
  const notifiedIds: string[] = [];

  for (const task of tasks) {
    const plant = task.plants as { nickname: string; household_members: { user_id: string; notification_channels: Array<{ kind: string; identifier: string; enabled: boolean; vapid_subscription_json: unknown }> }[] } | null;
    if (!plant) continue;

    const label = kindLabel[task.kind] ?? task.kind;
    const message = `${plant.nickname} 需要${label}了！`;

    for (const member of plant.household_members) {
      for (const channel of member.notification_channels) {
        if (!channel.enabled) continue;

        if (channel.kind === "web_push" && channel.vapid_subscription_json) {
          await sendWebPush(channel.vapid_subscription_json, {
            title: "🌱 Succucare 提醒",
            body: message,
            url: `/plants/${task.plant_id}`,
          });
        }

        if (channel.kind === "telegram") {
          await sendTelegram(channel.identifier, message);
        }

        if (channel.kind === "line") {
          await sendLine(channel.identifier, message);
        }
      }
    }

    notifiedIds.push(task.id);
  }

  if (notifiedIds.length) {
    await supabase.from("tasks")
      .update({ notified_at: new Date().toISOString() })
      .in("id", notifiedIds);
  }

  return new Response(JSON.stringify({ sent: notifiedIds.length }), {
    headers: { "Content-Type": "application/json" },
  });
});

async function sendWebPush(subscription: unknown, payload: { title: string; body: string; url?: string }) {
  const vapidPrivate = Deno.env.get("VAPID_PRIVATE_KEY");
  const vapidSubject = Deno.env.get("VAPID_SUBJECT");
  if (!vapidPrivate || !vapidSubject) return;
  // Web Push 需要簽署 JWT — 於 Phase 2 使用 web-push npm 套件完整實作
  // 此為結構佔位
  console.log("Web Push:", payload.body, "to", (subscription as { endpoint?: string })?.endpoint?.slice(0, 30));
}

async function sendTelegram(chatId: string, text: string) {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
  if (!token) return;
  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
  });
}

async function sendLine(userId: string, text: string) {
  const token = Deno.env.get("LINE_CHANNEL_ACCESS_TOKEN");
  if (!token) return;
  await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      to: userId,
      messages: [{ type: "text", text }],
    }),
  });
}
