import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Check, Lock, MapPin, ShieldCheck, Sparkles, UserRoundCheck } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { VerifyRequestButton } from "@/components/profile-actions";
import { requireUser } from "@/lib/auth";
import { getMyDates, getMyHostedPlans } from "@/lib/queries";
import { formatDate, parsePrompts } from "@/lib/utils";

export const dynamic = "force-dynamic";

function parsePrefs(value: string): { verified_only?: boolean; video_call?: boolean; group_only?: boolean } {
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

export default async function ProfilePage() {
  const user = await requireUser();
  const prompts = parsePrompts(user.prompts);
  const hosted = await getMyHostedPlans(user.id);
  const dates = await getMyDates(user.id);
  const prefs = parsePrefs(user.safety_prefs);

  return (
    <div>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="kicker">Your profile</p>
          <h1 className="display-lg mt-3">The human behind the plan.</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VerifyRequestButton status={user.verification_status} />
          <Link href="/app/premium" className="btn-secondary btn-sm"><Sparkles className="h-3.5 w-3.5" /> Plus</Link>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <section className="card p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <Avatar name={user.name} photo={user.photo} size="xl" verified={Boolean(user.verified)} />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-4xl tracking-[-0.04em]">{user.name}</h2>
                  <span className="text-base text-ink-500">{user.age}</span>
                  {user.ph_verified ? (
                    <span
                      title="eLitmus pH-verified (demo)"
                      className="inline-flex items-center gap-1 rounded-full bg-ink-950 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-paper-50"
                    >
                      <BadgeCheck className="h-3 w-3" /> pH verified
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-500">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {user.area}, {user.city}</span>
                  <span>{user.intent}</span>
                  <span>Interested in {user.interested_in}</span>
                </p>
                <p className="mt-4 max-w-[620px] text-sm leading-7 text-ink-700">{user.bio}</p>
              </div>
            </div>

            {prompts.length > 0 && (
              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {prompts.slice(0, 3).map((prompt) => {
                  const [label, ...rest] = prompt.split(":");
                  return (
                    <div key={prompt} className="rounded-2xl bg-paper-200/70 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">{label}</p>
                      <p className="mt-2 text-xs leading-5 text-ink-700">{rest.join(":").trim()}</p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-ink-950/10 pt-5 text-[11px] text-ink-500">
              <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Email and ID documents are private</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Verification is not a background check</span>
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="kicker">Your plans</p>
                <h2 className="display-md mt-2">Things you started.</h2>
              </div>
              <Link href="/app/plans/new" className="btn-secondary btn-sm">New plan</Link>
            </div>
            <div className="mt-5 grid gap-2">
              {hosted.length ? hosted.map((plan) => (
                <Link key={plan.id} href={`/app/plans/${plan.id}`} className="group flex items-center justify-between gap-4 rounded-2xl border border-ink-950/10 px-4 py-3 transition hover:border-ink-950/25">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">{plan.title}</p>
                    <p className="mt-0.5 text-[10px] text-ink-500">{formatDate(plan.starts_at)} · {plan.area} · {plan.status}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {plan.pending_count > 0 ? <span className="pill text-[9px]">{plan.pending_count} waiting</span> : null}
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-400 transition group-hover:text-coral-600" />
                  </div>
                </Link>
              )) : (
                <div className="rounded-2xl bg-paper-200/70 px-4 py-5 text-xs text-ink-600">No hosted plans yet. Start with something you would do anyway.</div>
              )}
            </div>
          </section>

          <section className="card p-6 sm:p-8">
            <p className="kicker">Your dates</p>
            <div className="mt-4 grid gap-2">
              {dates.length ? dates.map((date) => (
                <Link key={date.id} href={`/app/dates/${date.id}`} className="flex items-center justify-between gap-3 rounded-2xl border border-ink-950/10 px-4 py-3 text-xs transition hover:border-ink-950/25">
                  <span className="font-bold">{date.plan_title} <span className="font-normal text-ink-500">· with {date.other_name}</span></span>
                  <span className="text-ink-500">{formatDate(date.starts_at)}</span>
                </Link>
              )) : <p className="rounded-2xl bg-paper-200/70 px-4 py-5 text-xs text-ink-600">No dates yet. A request is the first small yes.</p>}
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-[26px] border border-ink-950/10 bg-ink-950 p-5 text-paper-50">
            <p className="flex items-center gap-2 text-xs font-bold"><ShieldCheck className="h-4 w-4 text-sage-300" /> Your safety settings</p>
            <div className="mt-4 grid gap-3 text-[11px] leading-5 text-paper-200/70">
              <span className="flex items-center justify-between gap-3"><span>Only show verified people</span><span className={prefs.verified_only ? "text-sage-300" : "text-paper-200/40"}>{prefs.verified_only ? "On" : "Off"}</span></span>
              <span className="flex items-center justify-between gap-3"><span>Require a video call first</span><span className={prefs.video_call ? "text-sage-300" : "text-paper-200/40"}>{prefs.video_call ? "On" : "Off"}</span></span>
              <span className="flex items-center justify-between gap-3"><span>Group-only first dates</span><span className={prefs.group_only ? "text-sage-300" : "text-paper-200/40"}>{prefs.group_only ? "On" : "Off"}</span></span>
            </div>
            <p className="mt-4 border-t border-paper-50/10 pt-3 text-[10px] leading-5 text-paper-200/45">Safety controls are free. They are defaults you can discuss before a date.</p>
          </div>

          <div className="card p-5">
            <p className="text-xs font-bold">Membership</p>
            <p className="mt-2 text-2xl font-display">{user.premium ? "Plus" : "Free"}</p>
            <p className="mt-1 text-[11px] leading-5 text-ink-500">{user.premium ? "Plus is active on this demo account." : "Core safety and planning are free forever."}</p>
            <Link href="/app/premium" className="btn-secondary btn-sm mt-4 w-full">{user.premium ? "View membership" : "See Plus"}</Link>
          </div>

          <div className="card p-5">
            <p className="text-xs font-bold">Account</p>
            <div className="mt-3 grid gap-2 text-[11px] leading-5 text-ink-600">
              <span className="flex items-center justify-between gap-2"><span>Email</span><span className="max-w-[190px] truncate text-right font-semibold text-ink-950">{user.email}</span></span>
              <span className="flex items-center justify-between gap-2"><span>Role</span><span className="font-semibold text-ink-950">{user.role}</span></span>
              <span className="flex items-center justify-between gap-2"><span>City</span><span className="font-semibold text-ink-950">{user.city}</span></span>
              <span className="flex items-center justify-between gap-2"><span>Joined</span><span className="font-semibold text-ink-950">{formatDate(user.created_at)}</span></span>
            </div>
            {user.role === "admin" ? <Link href="/admin" className="btn-primary btn-sm mt-4 w-full"><UserRoundCheck className="h-3.5 w-3.5" /> Open trust desk</Link> : null}
          </div>

          <div className="rounded-[26px] border border-ink-950/10 bg-paper-200/70 p-5">
            <p className="flex items-center gap-2 text-xs font-bold"><Check className="h-4 w-4 text-sage-700" /> This is a demo</p>
            <p className="mt-2 text-[11px] leading-5 text-ink-600">Seed profiles are fictional. No real ID checks, emails, or meetings happen here.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
