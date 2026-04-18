import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const subscription = await request.json();

  const { error } = await supabase.from("notification_channels").upsert({
    user_id: user.id,
    kind: "web_push",
    identifier: subscription.endpoint,
    enabled: true,
    vapid_subscription_json: subscription,
  }, { onConflict: "user_id,kind" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await supabase.from("notification_channels")
    .update({ enabled: false })
    .eq("user_id", user.id)
    .eq("kind", "web_push");

  return NextResponse.json({ success: true });
}
