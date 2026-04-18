import { NextResponse } from "next/server";
import crypto from "crypto";

// LINE Bot webhook — Phase 2 完整實作
// 目前只驗證 signature 並回傳 200

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("x-line-signature");
  const channelSecret = process.env.LINE_CHANNEL_SECRET;

  if (!channelSecret || !signature) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const hash = crypto.createHmac("sha256", channelSecret).update(body).digest("base64");
  if (hash !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
  }

  const events = JSON.parse(body)?.events ?? [];
  console.log("LINE webhook events:", events.length);

  return NextResponse.json({ ok: true });
}
