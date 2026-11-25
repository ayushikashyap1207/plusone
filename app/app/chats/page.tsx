import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { requireUser } from "@/lib/auth";
import { getConversations } from "@/lib/queries";
import { formatRelative } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ChatsPage() {
  const user = await requireUser();
  const conversations = await getConversations(user.id);

  return (
    <div>
      <div className="max-w-[720px]">
        <p className="kicker">Conversations</p>
        <h1 className="display-lg mt-3">The chat has a job.</h1>
        <p className="mt-4 text-sm leading-6 text-ink-600">
          Use it to sort the plan, not to become pen pals. When you are both ready, open the safety gate and make it real.
        </p>
      </div>

      <section className="mt-9 max-w-[820px]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-3xl tracking-[-0.03em]"><MessageCircle className="h-5 w-5 text-coral-500" /> Your chats</h2>
          <span className="pill text-[10px]">{conversations.length} active</span>
        </div>

        {conversations.length ? (
          <div className="overflow-hidden rounded-[26px] border border-ink-950/10 bg-white shadow-card">
            {conversations.map((conversation, index) => (
              <Link
                key={conversation.id}
                href={`/app/chats/${conversation.id}`}
                className={`group flex items-center gap-4 p-4 transition hover:bg-paper-50 sm:p-5 ${index ? "border-t border-ink-950/10" : ""}`}
              >
                <Avatar name={conversation.other_name || "Match"} photo={conversation.other_photo || "ocean"} size="md" verified={Boolean(conversation.other_verified)} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-bold">{conversation.other_name}</p>
                    <span className="shrink-0 text-[10px] text-ink-500">{conversation.last_message_at ? formatRelative(conversation.last_message_at) : "New"}</span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-ink-600">{conversation.last_message || "A new plan is waiting for a first message."}</p>
                  <p className="mt-1 text-[10px] font-semibold text-ink-500">{conversation.plan_title} · {conversation.plan_venue}</p>
                </div>
                {conversation.date_id ? <span className="hidden rounded-full bg-sage-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.08em] text-sage-700 sm:block">Date</span> : null}
                <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400 transition group-hover:text-coral-600" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="card flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-coral-500/10 text-coral-600"><MessageCircle className="h-6 w-6" /></span>
            <h2 className="mt-5 font-display text-3xl">No chats yet.</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-ink-600">When a host accepts your request, the conversation opens here. Start with the plan, not the small talk.</p>
            <Link href="/app" className="btn-primary mt-6">Find a plan</Link>
          </div>
        )}
      </section>
    </div>
  );
}
