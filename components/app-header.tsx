"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  CalendarHeart,
  Compass,
  Inbox,
  LogOut,
  MessageCircle,
  Shield,
  Sparkles,
} from "lucide-react";
import { Brand } from "./brand";
import { Avatar } from "./avatar";
import { demoAccounts } from "@/lib/demo";
import { cn } from "@/lib/utils";
import type { PublicUser } from "@/lib/types";

const navItems = [
  { href: "/app", label: "Discover", icon: Compass },
  { href: "/app/requests", label: "Requests", icon: Inbox },
  { href: "/app/chats", label: "Chats", icon: MessageCircle },
  { href: "/app/dates", label: "Dates", icon: CalendarHeart },
];

export function AppHeader({
  user,
  demoMode,
  pendingCount = 0,
}: {
  user: PublicUser;
  demoMode: boolean;
  pendingCount?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [switching, setSwitching] = useState(false);

  const isActive = (href: string) =>
    href === "/app" ? pathname === "/app" : pathname.startsWith(href);

  async function switchAccount(email: string) {
    if (!email) return;
    setSwitching(true);
    await fetch("/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setSwitching(false);
    router.push("/app");
    router.refresh();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-ink-950/10 bg-paper-100/90 backdrop-blur-xl">
        <div className="container-page flex h-[70px] items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Brand />
            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition",
                      active ? "bg-ink-950 text-paper-50" : "text-ink-600 hover:bg-ink-950/5 hover:text-ink-950",
                    )}
                  >
                    <item.icon className="h-3.5 w-3.5" />
                    {item.label}
                    {item.href === "/app/requests" && pendingCount > 0 ? (
                      <span className={cn(
                        "absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold",
                        active ? "bg-coral-500 text-white" : "bg-coral-500 text-white",
                      )}>
                        {pendingCount}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition",
                    pathname.startsWith("/admin")
                      ? "bg-ink-950 text-paper-50"
                      : "text-ink-600 hover:bg-ink-950/5 hover:text-ink-950",
                  )}
                >
                  <Shield className="h-3.5 w-3.5" /> Trust desk
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {demoMode && (
              <label className="hidden items-center gap-2 rounded-full border border-ink-950/10 bg-white px-3 py-1.5 sm:flex">
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-500">Demo</span>
                <select
                  value=""
                  onChange={(event) => switchAccount(event.target.value)}
                  disabled={switching}
                  className="max-w-[105px] cursor-pointer bg-transparent text-[11px] font-bold text-ink-950 outline-none"
                  aria-label="Switch demo account"
                >
                  <option value="" disabled>
                    Switch to…
                  </option>
                  {demoAccounts().map((account) => (
                    <option key={account.email} value={account.email}>
                      {account.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <Link href="/app/profile" className="hidden items-center gap-2.5 rounded-full border border-ink-950/10 bg-white py-1.5 pl-1.5 pr-3.5 transition hover:border-ink-950/25 sm:flex">
              <Avatar name={user.name} photo={user.photo} size="xs" verified={Boolean(user.verified)} />
              <span className="max-w-[100px] truncate text-xs font-bold">{user.name.split(" ")[0]}</span>
            </Link>
            <Link href="/app/profile" className="sm:hidden" aria-label="Your profile">
              <Avatar name={user.name} photo={user.photo} size="sm" verified={Boolean(user.verified)} />
            </Link>
            <button onClick={logout} className="btn-ghost hidden p-2 sm:inline-flex" title="Log out" aria-label="Log out">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-ink-950/10 bg-paper-50/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {[...navItems, { href: "/app/premium", label: "Plus", icon: Sparkles }].map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center gap-1 rounded-xl py-1.5 text-[9px] font-bold",
                  active ? "text-coral-600" : "text-ink-500",
                )}
              >
                <item.icon className={cn("h-[18px] w-[18px]", active && "stroke-[2.4]")} />
                {item.label}
                {item.href === "/app/requests" && pendingCount > 0 ? (
                  <span className="absolute right-[18%] top-0 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-coral-500 px-0.5 text-[8px] text-white">
                    {pendingCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
