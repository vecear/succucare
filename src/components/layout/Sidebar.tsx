"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Leaf, Home, List, BookOpen, MapPin, Tag,
  BarChart2, Settings, Users, LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/",           icon: Home,     label: "今日任務" },
  { href: "/plants",     icon: Leaf,     label: "我的植物" },
  { href: "/timeline",   icon: List,     label: "時間軸" },
  { href: "/species",    icon: BookOpen, label: "植物百科" },
  { href: "/locations",  icon: MapPin,   label: "擺放位置" },
  { href: "/tags",       icon: Tag,      label: "標籤" },
  { href: "/stats",      icon: BarChart2, label: "統計" },
  { href: "/household",  icon: Users,    label: "家庭群組" },
  { href: "/settings",   icon: Settings, label: "設定" },
];

export default function Sidebar({ userId }: { userId: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-60 bg-[var(--card)] border-r border-[var(--border)] flex-col z-30">
        <div className="p-5 flex items-center gap-3 border-b border-[var(--border)]">
          <div className="w-8 h-8 bg-[var(--primary)] rounded-lg flex items-center justify-center">
            <Leaf className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-[var(--foreground)]">Succucare</span>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                pathname === href
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-[var(--border)]">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--destructive)] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            登出
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[var(--card)] border-t border-[var(--border)] z-30 flex">
        {navItems.slice(0, 5).map(({ href, icon: Icon, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex-1 flex flex-col items-center py-2 text-xs gap-1 transition-colors",
              pathname === href
                ? "text-[var(--primary)]"
                : "text-[var(--muted-foreground)]"
            )}
          >
            <Icon className="w-5 h-5" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
