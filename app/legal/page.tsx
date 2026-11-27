import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/brand";

export default function LegalPage() {
  return (
    <main className="heart-background min-h-screen">
      <div className="container-page py-8 sm:py-12">
        <div className="flex items-center justify-between">
          <Brand />
          <Link href="/" className="btn-ghost text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back home</Link>
        </div>

        <div className="mx-auto mt-14 max-w-[760px]">
          <p className="kicker">Legal & privacy</p>
          <h1 className="display-lg mt-4">The short, readable version.</h1>
          <p className="mt-5 text-sm leading-7 text-ink-600">
            This is a working demo built for an assignment. It uses fictional seed profiles and does not arrange real dates, charge real money, or verify real government IDs. The notes below describe the intended product boundaries. They are not legal advice.
          </p>

          <div className="mt-10 space-y-8">
            <section className="card p-6 sm:p-8">
              <h2 className="font-display text-3xl tracking-[-0.03em]">18+ only</h2>
              <p className="mt-3 text-sm leading-7 text-ink-600">PlusOne is for adults. A real product would require age verification before access. Minors are not permitted.</p>
            </section>
            <section className="card p-6 sm:p-8">
              <h2 className="font-display text-3xl tracking-[-0.03em]">Data and consent</h2>
              <p className="mt-3 text-sm leading-7 text-ink-600">
                A real launch would follow India’s Digital Personal Data Protection Act, 2023: clear notice, purpose limitation, consent, data minimisation, deletion, breach response, and a grievance route. ID documents would be stored privately, deleted after review, and never shown on a profile. Demo accounts use fictional data.
              </p>
            </section>
            <section className="card p-6 sm:p-8">
              <h2 className="font-display text-3xl tracking-[-0.03em]">Verification is not a background check</h2>
              <p className="mt-3 text-sm leading-7 text-ink-600">
                An ID-verified badge means a person submitted an ID and selfie check for human review. It does not mean the person has no criminal record, is financially stable, or is safe. The product must never imply otherwise.
              </p>
            </section>
            <section className="card p-6 sm:p-8">
              <h2 className="font-display text-3xl tracking-[-0.03em]">No payments between users</h2>
              <p className="mt-3 text-sm leading-7 text-ink-600">
                PlusOne never allows one user to pay another for a date. The demo’s Plus membership is a simulated product surface. A real version would use a regulated payment processor, clear pricing, refunds, invoices, and tax compliance.
              </p>
            </section>
            <section className="card p-6 sm:p-8">
              <h2 className="font-display text-3xl tracking-[-0.03em]">Content and moderation</h2>
              <p className="mt-3 text-sm leading-7 text-ink-600">
                A real product needs community guidelines, human moderation, a grievance officer, notice-and-takedown processes, evidence preservation, appeal paths, and co-operation with law enforcement where legally required. Harassment, doxxing, non-consensual imagery, and financial scams are not welcome.
              </p>
            </section>
            <section className="card p-6 sm:p-8">
              <h2 className="font-display text-3xl tracking-[-0.03em]">This demo</h2>
              <p className="mt-3 text-sm leading-7 text-ink-600">
                All profiles, plans, messages, reports, and conversations are fictional seed data. No real payments or emails are sent. The guardian link is a local demo page. Do not submit real personal information.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
