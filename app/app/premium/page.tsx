import Link from "next/link";
import { Check, ShieldCheck, Sparkles } from "lucide-react";
import { PremiumButton } from "@/components/premium-button";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PremiumPage() {
  const user = await requireUser();

  return (
    <div>
      <div className="max-w-[720px]">
        <p className="kicker">PlusOne Plus</p>
        <h1 className="display-lg mt-3">Pay for convenience. Never for safety.</h1>
        <p className="mt-4 text-sm leading-6 text-ink-600">
          Free is a complete dating product. Plus is for people who want more requests, more plan ideas, and priority on the plans they actually want.
        </p>
      </div>

      <div className="mt-9 grid max-w-[900px] gap-5 md:grid-cols-2">
        <div className="card p-7">
          <p className="kicker">Free</p>
          <p className="mt-3 font-display text-5xl">₹0</p>
          <p className="mt-2 text-xs leading-5 text-ink-500">Everything you need to meet safely.</p>
          <div className="mt-6 grid gap-3 text-xs text-ink-700">
            {["Profile and plan feed", "Create and join plans", "Chat after acceptance", "Safety gate, guardian, check-in", "Report and block", "Human review of reports"].map((item) => (
              <span key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-sage-700" />{item}</span>
            ))}
          </div>
          <Link href="/app" className="btn-secondary mt-7 w-full">You’re on this plan</Link>
        </div>

        <div className="relative overflow-hidden rounded-[26px] bg-ink-950 p-7 text-paper-50 shadow-lift">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-coral-500/30 blur-2xl" />
          <div className="flex items-center justify-between">
            <p className="kicker text-paper-300/60">Plus</p>
            <span className="pill-dark text-[9px]">Test mode</span>
          </div>
          <p className="mt-3 font-display text-5xl">₹149<span className="text-lg text-paper-300/50">/mo</span></p>
          <p className="mt-2 text-xs leading-5 text-paper-200/65">For a more intentional week.</p>
          <div className="mt-6 grid gap-3 text-xs text-paper-100">
            {["10 requests a week", "Priority when a plan is almost full", "More plan prompts", "Venue perks from partners", "Support the product"].map((item) => (
              <span key={item} className="flex items-center gap-2"><Check className="h-4 w-4 text-sage-300" />{item}</span>
            ))}
          </div>
          <div className="mt-7"><PremiumButton premium={Boolean(user.premium)} /></div>
          <p className="mt-3 text-center text-[9px] leading-4 text-paper-200/40">Demo: no card is charged. A real product would use Razorpay test mode.</p>
        </div>
      </div>

      <div className="mt-8 grid max-w-[900px] gap-3 sm:grid-cols-3">
        {[
          { icon: ShieldCheck, title: "Safety stays free", copy: "You should never pay to see a checklist or add a guardian." },
          { icon: Sparkles, title: "No attention trap", copy: "Plus buys time and access, not more reasons to scroll." },
          { icon: Check, title: "Cancel anytime", copy: "A membership should not make leaving harder." },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-ink-950/10 bg-white p-4">
            <item.icon className="h-4 w-4 text-sage-700" />
            <p className="mt-3 text-xs font-bold">{item.title}</p>
            <p className="mt-1 text-[11px] leading-5 text-ink-500">{item.copy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
