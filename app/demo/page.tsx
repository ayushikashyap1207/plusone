import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Gamepad2, Heart, ShieldCheck, Sparkles } from "lucide-react";
import { Brand } from "@/components/brand";
import { DemoStart } from "@/components/demo-start";
import { isDemoMode } from "@/lib/demo";

export const dynamic = "force-dynamic";

const steps = [
  {
    number: "01",
    title: "Aarav finds a plan",
    copy: "Enter as Aarav, open Meera’s pottery plan, and send a request with a note.",
  },
  {
    number: "02",
    title: "Meera says yes",
    copy: "Switch to Meera, accept the request, and open the conversation.",
  },
  {
    number: "03",
    title: "The safety gate",
    copy: "Confirm the date, add a guardian, switch back to Aarav, and complete the second confirmation.",
  },
  {
    number: "04",
    title: "Meet and check in",
    copy: "Use the date card to check in, then leave private feedback.",
  },
  {
    number: "05",
    title: "Try the AI and the game",
    copy: "Open Plan Copilot, play Same Page with Meera, or visit the trust desk as Admin.",
  },
];

export default function DemoPage() {
  return (
    <main className="heart-background min-h-screen">
      <div className="container-page py-7 sm:py-10">
        <div className="flex items-center justify-between">
          <Brand />
          <div className="flex items-center gap-2">
            <Link href="/" className="btn-ghost text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Home</Link>
            <Link href="/login" className="btn-secondary btn-sm">Log in</Link>
          </div>
        </div>

        <section className="mx-auto mt-16 max-w-[1040px]">
          <div className="grid gap-12 lg:grid-cols-[.95fr_1.05fr] lg:items-start">
            <div>
              <p className="kicker">Three minutes · two accounts</p>
              <h1 className="display-xl mt-4 text-balance">See the whole loop.</h1>
              <p className="mt-6 max-w-[500px] text-[16px] leading-8 text-ink-600">
                PlusOne is a plan-first dating product with an AI planning layer. Enter as Aarav or Meera—the demo resets to a clean starting point so anyone can follow the same story.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <span className="pill"><ShieldCheck className="h-3.5 w-3.5 text-sage-700" /> Safety gate</span>
                <span className="pill"><Sparkles className="h-3.5 w-3.5 text-coral-600" /> AI Copilot</span>
                <span className="pill"><Gamepad2 className="h-3.5 w-3.5 text-coral-600" /> Same Page</span>
                <span className="pill"><Heart className="h-3.5 w-3.5 text-coral-600" /> Real plans</span>
              </div>
              <div className="mt-8 rounded-2xl border border-sand-300 bg-white/70 p-4 text-[11px] leading-5 text-ink-600">
                <strong className="text-ink-950">Demo-only note:</strong> this resets the shared demo database. Do not use real personal information. The admin account is included so you can inspect the trust desk.
              </div>
            </div>

            <div className="rounded-[30px] border border-sand-300 bg-paper-100 p-5 shadow-lift sm:p-7">
              <p className="kicker">Start here</p>
              <h2 className="display-md mt-2">Pick an account.</h2>
              <p className="mt-2 text-sm leading-6 text-ink-600">Both buttons reset the demo, then log you in. Use the switcher in the header to move between accounts.</p>
              <div className="mt-5"><DemoStart enabled={isDemoMode()} /></div>
              <p className="mt-4 flex items-center gap-1.5 text-[10px] leading-5 text-ink-500">
                <Check className="h-3.5 w-3.5 text-sage-700" /> No password needed while demo mode is enabled.
              </p>
            </div>
          </div>

          <div className="mt-20 grid gap-4 md:grid-cols-5">
            {steps.map((step) => (
              <div key={step.number} className="rounded-[22px] border border-sand-300/80 bg-white/70 p-4">
                <p className="font-display text-2xl text-coral-500">{step.number}</p>
                <p className="mt-4 text-sm font-bold">{step.title}</p>
                <p className="mt-2 text-[11px] leading-5 text-ink-600">{step.copy}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 rounded-[26px] bg-ink-950 p-6 text-paper-50 sm:p-8">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="kicker text-paper-300/60">Want the full walkthrough?</p>
                <h2 className="display-md mt-2">Open the product deck.</h2>
                <p className="mt-2 max-w-[550px] text-[12px] leading-6 text-paper-200/65">
                  The deck includes every section, the AI architecture, the safety flow, and the business thinking behind the product.
                </p>
              </div>
              <Link href="/" className="btn-coral shrink-0">Explore PlusOne <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
