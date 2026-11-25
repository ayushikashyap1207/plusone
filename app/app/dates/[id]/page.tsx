import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SafetyGate } from "@/components/safety-gate";
import { requireUser } from "@/lib/auth";
import { getDateById } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const date = await getDateById(id, user.id);
  if (!date) notFound();

  return (
    <div>
      <Link href={`/app/chats/${date.conversation_id}`} className="btn-ghost -ml-3 mb-4 text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back to chat</Link>
      <SafetyGate date={date} currentUserId={user.id} isHost={date.host_id === user.id} />
    </div>
  );
}
