import Link from "next/link";
import { AlertTriangle, BadgeCheck, CalendarHeart, Flag, Inbox, ShieldCheck, Users } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { ReportAction, SuspendButton, VerifyUserButton } from "@/components/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { getAdminData, getAdminPlans } from "@/lib/queries";
import { formatDateTime, formatRelative } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();
  const { users, reports, stats } = await getAdminData();
  const plans = await getAdminPlans();
  const pendingUsers = users.filter((user) => user.verification_status === "pending");

  return (
    <main className="heart-background min-h-screen">
      <div className="border-b border-ink-950/10 bg-white/60">
        <div className="container-page flex h-[70px] items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink-950 text-paper-50"><ShieldCheck className="h-4 w-4" /></span>
            <div>
              <p className="text-sm font-bold">PlusOne Trust Desk</p>
              <p className="text-[10px] text-ink-500">Human review · demo environment</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/admin/ai" className="btn-secondary btn-sm">AI quality</Link>
            <Link href="/app" className="btn-secondary btn-sm">Back to app</Link>
          </div>
        </div>
      </div>

      <div className="container-page py-8">
        <div className="max-w-[760px]">
          <p className="kicker">Trust & safety</p>
          <h1 className="display-lg mt-3">The desk behind the gate.</h1>
          <p className="mt-4 text-sm leading-6 text-ink-600">
            This is what makes the product more than a UI. Verify people, review reports, and watch the health of the marketplace. No AI decides who is safe here.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "People", value: stats.users, icon: Users, hint: `${stats.verified} verified` },
            { label: "Plans", value: stats.plans, icon: Inbox, hint: "in Bengaluru" },
            { label: "Dates", value: stats.dates, icon: CalendarHeart, hint: "safety plans created" },
            { label: "Open reports", value: stats.openReports, icon: Flag, hint: `${stats.pendingVerification} verification pending` },
          ].map((stat) => (
            <div key={stat.label} className="card p-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">{stat.label}</p>
                <stat.icon className="h-4 w-4 text-ink-500" />
              </div>
              <p className="mt-3 font-display text-4xl">{stat.value}</p>
              <p className="mt-1 text-[10px] text-ink-500">{stat.hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="kicker">Verification queue</p>
                <h2 className="display-md mt-2">Badges are earned.</h2>
              </div>
              <span className="pill text-[9px]">{pendingUsers.length} pending</span>
            </div>
            <div className="mt-4 grid gap-2">
              {pendingUsers.length ? pendingUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between gap-3 rounded-2xl border border-ink-950/10 p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={user.name} photo={user.photo} size="sm" verified={Boolean(user.verified)} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{user.name} <span className="font-normal text-ink-500">· {user.age}</span></p>
                      <p className="truncate text-[10px] text-ink-500">{user.email} · {user.area}</p>
                    </div>
                  </div>
                  <VerifyUserButton userId={user.id} status={user.verification_status} />
                </div>
              )) : (
                <p className="rounded-2xl bg-paper-200/70 px-4 py-5 text-xs text-ink-600">No pending verification. Everyone in the demo is either verified or unverified.</p>
              )}
            </div>
            <p className="mt-4 border-t border-ink-950/10 pt-3 text-[10px] leading-5 text-ink-500">
              In production, verification means an ID and selfie liveness check reviewed by a human. It is not a background check.
            </p>
          </section>

          <section className="card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="kicker">Reports</p>
                <h2 className="display-md mt-2">Listen first.</h2>
              </div>
              <span className="pill text-[9px]">{reports.filter((report) => report.status === "open").length} open</span>
            </div>
            <div className="mt-4 grid gap-3">
              {reports.length ? reports.slice(0, 6).map((report) => (
                <div key={report.id} className={`rounded-2xl border p-3 ${report.status === "open" ? "border-coral-500/25 bg-coral-500/[0.04]" : "border-ink-950/10 bg-paper-50"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {report.status === "open" ? <AlertTriangle className="h-4 w-4 text-coral-600" /> : <Flag className="h-4 w-4 text-ink-400" />}
                      <p className="text-xs font-bold">{report.reason}</p>
                    </div>
                    <span className={`rounded-full px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.08em] ${report.status === "open" ? "bg-coral-500/10 text-coral-600" : "bg-paper-200 text-ink-500"}`}>{report.status}</span>
                  </div>
                  <p className="mt-2 text-[11px] leading-5 text-ink-600">{report.details}</p>
                  <p className="mt-1 text-[10px] text-ink-500">{report.reporter_name} reported {report.reported_name} · {formatRelative(report.created_at)}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <ReportAction reportId={report.id} status={report.status} />
                    <span className="text-[9px] text-ink-400">Human decision</span>
                  </div>
                </div>
              )) : <p className="text-xs text-ink-600">No reports.</p>}
            </div>
          </section>
        </div>

        <section className="card mt-6 overflow-hidden">
          <div className="flex items-center justify-between p-5 sm:p-6">
            <div>
              <p className="kicker">People</p>
              <h2 className="display-md mt-2">The marketplace.</h2>
            </div>
            <span className="pill text-[9px]">{users.length} accounts</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="border-y border-ink-950/10 bg-paper-50 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-500">
                <tr>
                  <th className="px-5 py-3">Person</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Plans</th>
                  <th className="px-5 py-3">Open reports</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-950/10">
                {users.map((user) => (
                  <tr key={user.id} className="bg-white/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={user.name} photo={user.photo} size="xs" verified={Boolean(user.verified)} />
                        <div>
                          <p className="font-bold">{user.name}</p>
                          <p className="text-[10px] text-ink-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3"><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${user.suspended ? "bg-coral-500/10 text-coral-600" : user.verified ? "bg-sage-100 text-sage-700" : "bg-paper-200 text-ink-500"}`}>{user.suspended ? "suspended" : user.verification_status}</span></td>
                    <td className="px-5 py-3 text-ink-600">{user.plan_count}</td>
                    <td className="px-5 py-3 text-ink-600">{user.open_reports || "—"}</td>
                    <td className="px-5 py-3 text-[10px] text-ink-500">{formatDateTime(user.created_at)}</td>
                    <td className="px-5 py-3">
                      {user.role === "admin" ? (
                        <span className="block text-right text-[10px] text-ink-400">Protected</span>
                      ) : (
                        <div className="flex justify-end gap-1">
                          <VerifyUserButton userId={user.id} status={user.verification_status} />
                          <SuspendButton userId={user.id} suspended={Boolean(user.suspended)} />
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-6 card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="kicker">Plan moderation</p>
              <h2 className="display-md mt-2">Public by default.</h2>
            </div>
            <span className="pill text-[9px]">{plans.length} plans</span>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {plans.slice(0, 8).map((plan) => (
              <div key={plan.id} className="flex items-center justify-between gap-3 rounded-2xl border border-ink-950/10 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold">{plan.title}</p>
                  <p className="mt-0.5 text-[10px] text-ink-500">{plan.host_name} · {plan.area} · {plan.status}</p>
                </div>
                <span className="shrink-0 text-[10px] text-ink-500">{plan.pending_count} req</span>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-6 text-center text-[10px] text-ink-500">Demo data only. No real reports, IDs, or personal information are stored here.</p>
      </div>
    </main>
  );
}
