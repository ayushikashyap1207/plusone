import Link from "next/link";
import { ArrowLeft, BadgeCheck, Flag, MapPin, ShieldCheck, UserRoundCheck } from "lucide-react";
import { Brand } from "@/components/brand";

export default function SafetyPage() {
  return (
    <main className="heart-background min-h-screen">
      <div className="container-page py-8 sm:py-12">
        <div className="flex items-center justify-between">
          <Brand />
          <Link href="/" className="btn-ghost text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back home</Link>
        </div>

        <div className="mx-auto mt-14 max-w-[860px]">
          <p className="kicker">Safety centre</p>
          <h1 className="display-xl mt-4 max-w-[760px] text-balance">No blind meets. No guarantees, either.</h1>
          <p className="mt-6 max-w-[680px] text-lg leading-8 text-ink-600">
            PlusOne is designed to reduce risk before a first date, not to pretend that a badge can make a stranger safe. Here is exactly what the product does, what it does not do, and what you should do before you meet.
          </p>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {[
              {
                icon: BadgeCheck,
                title: "ID verification",
                copy: "A verified badge means a human reviewed an ID and a selfie liveness check. It does not mean a criminal background check, income check, or character reference.",
              },
              {
                icon: MapPin,
                title: "Public first dates",
                copy: "First dates are designed for cafés, studios, parks, and other public places. Home addresses and exact live locations are never shown.",
              },
              {
                icon: UserRoundCheck,
                title: "Guardian link",
                copy: "You can share the plan, venue, time, and check-in status with someone you trust. They see your plan—not the other person's live location.",
              },
              {
                icon: Flag,
                title: "Report and block",
                copy: "Every profile, plan, chat, and date has a report path. Reports go to a human. Repeat harm leads to account and device bans.",
              },
            ].map((item) => (
              <div key={item.title} className="card p-6">
                <item.icon className="h-5 w-5 text-sage-700" />
                <h2 className="mt-4 font-display text-3xl tracking-[-0.03em]">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-ink-600">{item.copy}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-[28px] bg-ink-950 p-6 text-paper-50 sm:p-9">
            <p className="kicker text-paper-300/60">Before you meet</p>
            <h2 className="display-md mt-3">A short checklist that actually matters.</h2>
            <div className="mt-6 grid gap-3 text-sm leading-6 text-paper-200/75 sm:grid-cols-2">
              {[
                "Meet in a public place. Tell a friend where you are going.",
                "Arrange your own transport there and home.",
                "Keep the first date time-boxed. Have an exit plan.",
                "Do not share an OTP, bank details, or your home address.",
                "Do not let anyone rush you into a meeting.",
                "If something feels wrong, leave. You do not owe an explanation.",
              ].map((item) => (
                <span key={item} className="flex items-start gap-2.5"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sage-300" />{item}</span>
              ))}
            </div>
            <p className="mt-6 border-t border-paper-50/15 pt-4 text-[11px] leading-5 text-paper-200/50">
              If you are in immediate danger, contact local emergency services. This demo does not contact emergency services or monitor conversations in real time.
            </p>
          </div>

          <div className="mt-10 rounded-[28px] border border-ink-950/10 bg-white p-6 sm:p-9">
            <p className="kicker">The honest version</p>
            <h2 className="display-md mt-3">Safety is an operating discipline, not a checkbox.</h2>
            <p className="mt-4 text-sm leading-7 text-ink-600">
              A real launch needs a trust-and-safety lead, response targets, moderation playbooks, law-enforcement processes, venue partnerships, and a way to listen to the people most at risk. The demo shows the product surface and the safety gate; it does not claim to have solved violence, fraud, or harassment.
            </p>
            <Link href="/legal" className="btn-secondary mt-5">Read terms and privacy</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
