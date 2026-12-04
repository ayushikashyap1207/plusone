import Link from "next/link";
import { ArrowLeft, BadgeCheck, Flag, Lock, Scale, ShieldCheck, Users, Wallet } from "lucide-react";
import { Brand } from "@/components/brand";

const sections = [
  {
    icon: Scale,
    title: "18+ only, with an explicit declaration",
    body: "PlusOne is for adults. Signup requires an age declaration and rejects anyone under 18 on the server. A real launch would add a stronger age-assurance step for plan hosts, and a re-check before a first date is unlocked. Minors are not permitted.",
  },
  {
    icon: Lock,
    title: "DPDP Act 2023: consent, purpose, deletion",
    body: "A real launch would follow India's Digital Personal Data Protection Act, 2023: clear notice at collection, purpose limitation, consent, data minimisation, retention limits, deletion on request, breach response, and a named grievance route. Demo accounts use fictional data. ID documents would be stored privately, deleted after review, and never shown on a profile.",
  },
  {
    icon: BadgeCheck,
    title: "Verification is not a background check",
    body: "An ID-verified badge means a person submitted an ID and selfie check for human review. A pH-verified badge would mean an eLitmus test record was checked through a partner integration. Neither badge means the person has no criminal record, is financially stable, or is safe. The product must never imply otherwise.",
  },
  {
    icon: Flag,
    title: "IT Rules and intermediary obligations",
    body: "A real product needs community guidelines, human moderation, a grievance officer, notice-and-takedown processes, evidence preservation, appeal paths, and co-operation with law enforcement where legally required. Harassment, doxxing, non-consensual imagery, and financial scams are not welcome. The report and block flows are available on every plan, chat, and date surface.",
  },
  {
    icon: Users,
    title: "Guardian data needs its own consent",
    body: "A guardian sees the plan, venue, people, and check-in state through a tokenized, read-only page. A real product would ask the guardian for consent before sharing their name or contact details, explain what they will and will not see, and let the user revoke the link. The demo link is copy-only; no email is sent.",
  },
  {
    icon: Wallet,
    title: "Payments, GST, and refunds",
    body: "PlusOne never allows one user to pay another for a date. The demo's Plus membership is a simulated activation. A real version would use a regulated payment processor such as Razorpay, show clear pricing and renewal terms, issue invoices, handle GST, publish a refund policy, and keep safety features outside the paywall.",
  },
  {
    icon: ShieldCheck,
    title: "Safety claims stay honest",
    body: "The safety gate reduces risk; it does not guarantee safety. The AI safety classifier is a synthetic, demo-scale baseline, not a production moderation system. High-risk signals route to human review, and the deterministic gate remains in force even when the model is wrong or offline.",
  },
  {
    icon: Lock,
    title: "This demo",
    body: "All profiles, plans, messages, reports, and conversations are fictional seed data. No real payments, ID checks, emails, or meetings happen here. The guardian link is a local demo page. Do not submit real personal information.",
  },
];

export default function LegalPage() {
  return (
    <main className="heart-background min-h-screen">
      <div className="container-page py-8 sm:py-12">
        <div className="flex items-center justify-between">
          <Brand />
          <Link href="/" className="btn-ghost text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back home</Link>
        </div>

        <div className="mx-auto mt-14 max-w-[860px]">
          <p className="kicker">Trust, privacy & legal</p>
          <h1 className="display-lg mt-4">The short, readable version.</h1>
          <p className="mt-5 max-w-[720px] text-sm leading-7 text-ink-600">
            This is a working demo built for an assignment. It uses fictional seed profiles and does not arrange real dates, charge real money, or verify real government IDs. The notes below describe the intended product boundaries.
          </p>

          <div className="mt-7 rounded-2xl border border-gold-300 bg-gold-100 p-5">
            <p className="flex items-center gap-2 text-xs font-bold text-[#7A5A43]"><Scale className="h-4 w-4" /> Design assumptions, to be validated with counsel</p>
            <p className="mt-2 text-[11px] leading-5 text-[#7A5A43]/80">
              This page is a product and engineering position, not legal advice. A real India launch would need a privacy counsel, a grievance officer, a payment compliance review, and a security review before opening the gate.
            </p>
          </div>

          <div className="mt-10 grid gap-4">
            {sections.map((section) => (
              <section key={section.title} className="card p-6 sm:p-8">
                <div className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-paper-200 text-ink-950">
                    <section.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-3xl tracking-[-0.03em]">{section.title}</h2>
                    <p className="mt-3 text-sm leading-7 text-ink-600">{section.body}</p>
                  </div>
                </div>
              </section>
            ))}
          </div>

          <div className="mt-8 rounded-[26px] bg-ink-950 p-6 text-paper-50 sm:p-8">
            <p className="flex items-center gap-2 text-xs font-bold"><ShieldCheck className="h-4 w-4 text-sage-300" /> What we will not claim</p>
            <p className="mt-2 max-w-[720px] text-[11px] leading-6 text-paper-200/65">
              We will not say that a verified badge makes someone safe, that the AI catches every risky message, or that the platform guarantees a good date. Verification and moderation reduce risk. The user still chooses whether to meet, where to meet, and when to leave.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/safety" className="btn border border-paper-50/20 bg-transparent text-paper-50 hover:bg-paper-50/10">Safety centre</Link>
              <Link href="/business" className="btn border border-paper-50/20 bg-transparent text-paper-50 hover:bg-paper-50/10">Business case</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
