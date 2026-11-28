import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BrainCircuit,
  Check,
  Clock3,
  Gauge,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import results from "@/ai-service/evals/latest_results.json";

export const dynamic = "force-dynamic";

function metric(value: number) {
  return `${Math.round(value * 100)}%`;
}

export default async function AiQualityPage() {
  await requireAdmin();
  const safety = results.safety;
  const retrieval = results.retrieval;

  return (
    <main className="heart-background min-h-screen">
      <div className="border-b border-sand-300/70 bg-white/55">
        <div className="container-page flex h-[70px] items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-950 text-paper-50"><BrainCircuit className="h-4 w-4" /></span>
            <div>
              <p className="text-sm font-bold">PlusOne AI Quality</p>
              <p className="text-[10px] text-ink-500">Evaluation · retrieval · safety</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin" className="btn-secondary btn-sm"><ArrowLeft className="h-3.5 w-3.5" /> Trust desk</Link>
            <Link href="/app" className="btn-ghost btn-sm">Back to app</Link>
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        <div className="max-w-[760px]">
          <p className="kicker">AI quality console</p>
          <h1 className="display-lg mt-3">Measure the machine.</h1>
          <p className="mt-4 text-sm leading-6 text-ink-600">
            Offline evaluation results for the AI service. These are real measurements from the committed evaluation set—not decorative dashboard numbers.
          </p>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          <span className="pill"><Sparkles className="h-3.5 w-3.5 text-coral-600" /> {retrieval.version}</span>
          <span className="pill"><ShieldCheck className="h-3.5 w-3.5 text-sage-700" /> safety: {results.safety.samples} samples</span>
          <span className="pill"><Clock3 className="h-3.5 w-3.5 text-ink-500" /> generated {String(results.generated_at).slice(0, 10)}</span>
        </div>

        <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Hybrid Hit@3", value: metric(retrieval["hybrid_hit@3"]), hint: `BM25 baseline ${metric(retrieval["lexical_hit@3"])}`, icon: Target },
            { label: "Hybrid MRR", value: retrieval.hybrid_mrr.toFixed(2), hint: `BM25 ${retrieval.lexical_mrr.toFixed(2)}`, icon: Activity },
            { label: "Safety precision", value: metric(safety.precision_macro), hint: `recall ${metric(safety.recall_macro)}`, icon: ShieldCheck },
            { label: "Safety F1", value: metric(safety.f1_macro), hint: `${safety.test_samples} held-out messages`, icon: Gauge },
          ].map((item) => (
            <div key={item.label} className="card p-5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">{item.label}</p>
                <item.icon className="h-4 w-4 text-ink-400" />
              </div>
              <p className="mt-3 font-display text-4xl">{item.value}</p>
              <p className="mt-1 text-[10px] text-ink-500">{item.hint}</p>
            </div>
          ))}
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[.95fr_1.05fr]">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="kicker">Model comparison</p>
                <h2 className="display-md mt-2">Retrieval got better.</h2>
              </div>
              <span className="pill text-[9px]">offline</span>
            </div>
            <div className="mt-5 overflow-hidden rounded-2xl border border-sand-300">
              <table className="w-full text-left text-xs">
                <thead className="bg-paper-100 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-500">
                  <tr>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Hit@3</th>
                    <th className="px-4 py-3">MRR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-300/70">
                  {results.comparison.map((row) => (
                    <tr key={row.version}>
                      <td className="px-4 py-3 font-semibold">{row.version}</td>
                      <td className="px-4 py-3">{metric(row["hit@3"])}</td>
                      <td className="px-4 py-3">{row.mrr.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 grid gap-2 text-[11px] leading-5 text-ink-600">
              <span className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-700" /> Hybrid BM25 + BGE embeddings + RRF.</span>
              <span className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-700" /> Cross-encoder reranking over the fused candidate set.</span>
              <span className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-700" /> Retrieval latency: {retrieval.avg_retrieval_latency_ms} ms per query.</span>
            </div>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="kicker">Safety classifier</p>
                <h2 className="display-md mt-2">Risk labels by category.</h2>
              </div>
              <span className="pill text-[9px]">human-in-loop</span>
            </div>
            <div className="mt-5 grid gap-3">
              {Object.entries(safety.per_label).map(([label, values]) => (
                <div key={label}>
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span>{label.replaceAll("_", " ")}</span>
                    <span className="text-ink-500">P {metric(values.precision)} · R {metric(values.recall)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-200">
                    <div className="h-full rounded-full bg-coral-500" style={{ width: `${values.f1 * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Venue validity", metric(results.plan_quality.venue_validity)],
            ["Public venue", metric(results.plan_quality.public_venue_compliance)],
            ["Budget adherence", metric(results.plan_quality.budget_adherence)],
            ["Schema validity", metric(results.plan_quality.schema_validity)],
            ["Fallback rate", metric(results.plan_quality.fallback_rate)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-sand-300 bg-white p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-ink-500">{label}</p>
              <p className="mt-2 font-display text-2xl">{value}</p>
            </div>
          ))}
        </section>

        <div className="mt-6 rounded-[26px] bg-ink-950 p-5 text-paper-50 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="flex items-center gap-2 text-xs font-bold"><ShieldCheck className="h-4 w-4 text-sage-300" /> What this does not claim</p>
              <p className="mt-2 max-w-[720px] text-[11px] leading-5 text-paper-200/65">
                These are synthetic, demo-scale evaluation numbers. The safety classifier is a baseline, not a production moderation system. Every high-risk signal still needs human review. Do not use these numbers as proof of real-world safety.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-paper-50/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-paper-200/70">Baseline · not production</span>
          </div>
        </div>
      </div>
    </main>
  );
}
