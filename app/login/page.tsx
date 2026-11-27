import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { DemoButtons, LoginForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/app");

  return (
    <main className="heart-background min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-[1280px] lg:grid-cols-[0.92fr_1.08fr]">
        <section className="relative hidden overflow-hidden bg-ink-950 p-10 text-paper-50 lg:flex lg:flex-col lg:justify-between">
          <div className="pointer-events-none absolute -right-32 top-20 h-[420px] w-[420px] rounded-full bg-coral-500/25 blur-3xl" />
          <div className="relative">
            <Brand light />
            <div className="mt-24 max-w-[480px]">
              <p className="kicker text-paper-300/60">A quieter kind of dating app</p>
              <h1 className="display-lg mt-5 text-balance">
                Don’t swipe.
                <br />
                <span className="text-coral-400">Do something.</span>
              </h1>
              <p className="mt-6 text-base leading-7 text-paper-200/70">
                Find a real plan with a real person. Verification, public venues, and a safety gate before you meet.
              </p>
            </div>
          </div>
          <div className="relative grid gap-3">
            <div className="rounded-2xl border border-paper-50/15 bg-paper-50/[0.06] p-5">
              <div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="h-4 w-4 text-sage-300" /> The safety gate</div>
              <p className="mt-2 text-xs leading-5 text-paper-200/65">Both verified · Public venue · Guardian added · Mutual confirmation.</p>
            </div>
            <p className="text-[11px] leading-5 text-paper-200/40">Demo product. Seed profiles are fictional. No real payments or meetings are arranged here.</p>
          </div>
        </section>

        <section className="flex flex-col p-6 sm:p-10 lg:p-14">
          <div className="flex items-center justify-between">
            <div className="lg:hidden"><Brand /></div>
            <Link href="/" className="btn-ghost text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back to home</Link>
          </div>

          <div className="mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center py-12">
            <p className="kicker">Welcome back</p>
            <h2 className="display-md mt-3">Your next plan is waiting.</h2>
            <p className="mt-3 text-sm leading-6 text-ink-600">Log in with a demo account or your own profile.</p>

            {isDemoMode() && (
              <div className="mt-8 rounded-[24px] border border-ink-950/10 bg-white p-4 shadow-card">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">One-click demo</p>
                  <span className="pill text-[9px]">No password needed</span>
                </div>
                <DemoButtons />
                <p className="mt-3 text-[10px] leading-4 text-ink-500">
                  Best demo: log in as <strong>Aarav</strong>, send a request to <strong>Meera’s pottery plan</strong>, then switch to Meera to accept it.
                </p>
              </div>
            )}

            <div className="my-7 flex items-center gap-3">
              <span className="h-px flex-1 bg-ink-950/10" />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-500">or use email</span>
              <span className="h-px flex-1 bg-ink-950/10" />
            </div>

            <LoginForm />

            <div className="mt-8 rounded-2xl bg-paper-200/70 p-4 text-xs leading-5 text-ink-600">
              <strong className="text-ink-950">Test credentials:</strong> aarav@demo.com / demo1234 · meera@demo.com / demo1234 · admin@demo.com / demo1234
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
