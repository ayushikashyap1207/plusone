"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Loader2 } from "lucide-react";

export function VerifyRequestButton({ status }: { status: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  if (status === "verified") {
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-3 py-1.5 text-[10px] font-bold text-sage-700"><BadgeCheck className="h-3.5 w-3.5" /> ID verified</span>;
  }

  if (status === "pending") {
    return <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1.5 text-[10px] font-bold text-[#7A5A43]"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Verification pending</span>;
  }

  async function requestVerification() {
    setPending(true);
    await fetch("/api/profile/verify", { method: "POST" });
    setPending(false);
    router.refresh();
  }

  return (
    <button onClick={requestVerification} disabled={pending} className="btn-secondary btn-sm">
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <BadgeCheck className="h-3.5 w-3.5" />}
      {pending ? "Sending to desk" : "Request ID verification"}
    </button>
  );
}
