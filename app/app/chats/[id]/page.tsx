import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ChatPanel } from "@/components/chat-panel";
import { requireUser } from "@/lib/auth";
import { getConversationById, getDateByConversation, getMessages } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const conversation = await getConversationById(id, user.id);
  if (!conversation) notFound();

  const messages = await getMessages(conversation.id);
  const date = await getDateByConversation(conversation.id);

  return (
    <div>
      <Link href="/app/chats" className="btn-ghost -ml-3 mb-4 text-xs"><ArrowLeft className="h-3.5 w-3.5" /> All chats</Link>
      <ChatPanel
        conversationId={conversation.id}
        currentUserId={user.id}
        otherName={conversation.other_name || "Your match"}
        otherPhoto={conversation.other_photo || "ocean"}
        otherVerified={Boolean(conversation.other_verified)}
        otherId={conversation.other_id || ""}
        planTitle={conversation.plan_title || "The plan"}
        planVenue={conversation.plan_venue || ""}
        planStartsAt={conversation.plan_starts_at || new Date().toISOString()}
        planId={conversation.plan_id}
        initialMessages={messages}
        dateId={date?.id}
        pusherKey={process.env.NEXT_PUBLIC_PUSHER_KEY}
        pusherCluster={process.env.NEXT_PUBLIC_PUSHER_CLUSTER}
      />
    </div>
  );
}
