import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { SignupForm } from "@/components/auth-forms";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/app");

  return (
    <main className="heart-background min-h-screen">
      <div className="mx-auto grid min-h-screen max-w-[1280px] lg:grid-cols-[0.82fr_1.18fr]">
        <section className="relative hidden overflow-hidden bg-paper-200 p-10 lg:flex lg:flex-col lg:justify-between">
          <div className="relative">
            <Brand />
            <div className="mt-24 max-w-[420px]">
              <p className="kicker">Your first city</p>
              <h2 className="display-lg mt-5 text-balance">A profile with a little more life in it.</h2>
              <p className="mt-6 text-base leading-7 text-ink-700">
                No résumé. No popularity contest. Tell people what you actually want to do on a Sunday.
              </p>
            </div>
          </div>
          <div className="relative rounded-[28px] border border-ink-950/10 bg-paper-50/60 p-6 backdrop-blur">
            <p className="text-sm font-bold">What happens after you join</p>
            <div className="mt-4 grid gap-3 text-sm text-ink-700">
              {["Create a plan or request to join one", "Chat only after a mutual yes", "Pass the safety gate before meeting", "Meet in a public place, with a guardian in the loop"].map((item) => (
                <span key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-700"><Check className="h-3 w-3" strokeWidth={3} /></span>
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 border-t border-ink-950/10 pt-4 text-[11px] font-semibold text-ink-500">
              <ShieldCheck className="h-4 w-4 text-sage-700" /> 18+ · Public first dates · Report and block anywhere
            </div>
          </div>
        </section>

        <section className="flex flex-col p-6 sm:p-10 lg:p-14">
          <div className="flex items-center justify-between">
            <div className="lg:hidden"><Brand /></div>
            <Link href="/" className="btn-ghost text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back to home</Link>
          </div>

          <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center py-10">
            <p className="kicker">Start with who you are</p>
            <h2 className="display-md mt-3">Make room for something real.</h2>
            <p className="mt-3 text-sm leading-6 text-ink-600">This takes about two minutes. You can edit your profile later.</p>
            <div className="mt-8">
              <SignupForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
