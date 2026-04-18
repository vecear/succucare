import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Telegram Bot webhook — Phase 2 完整實作
// 目前處理 /start 指令（取得 chat_id 用於連結帳號）

export async function POST(request: Request) {
  const body = await request.json();
  const message = body?.message;
  if (!message) return NextResponse.json({ ok: true });

  const chatId = String(message.chat.id);
  const text: string = message.text ?? "";

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) return NextResponse.json({ ok: true });

  // /start <token> — 連結 Supabase user
  if (text.startsWith("/start")) {
    const parts = text.split(" ");
    const linkToken = parts[1];

    if (linkToken) {
      const supabase = await createClient();
      // link_token 存在 notification_channels.identifier 中（Phase 2 實作完整流程）
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: `🌱 正在連結你的 Succucare 帳號，連結碼：${linkToken}\n\n連結完成後就會開始收到植物澆水提醒！`,
        }),
      });
    } else {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: "🌱 歡迎使用 Succucare 植物照護機器人！\n\n請到 Succucare 設定頁面取得連結碼。",
        }),
      });
    }
  }

  return NextResponse.json({ ok: true });
}
