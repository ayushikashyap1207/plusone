"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Sparkles } from "lucide-react";

export function PremiumButton({ premium }: { premium: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  if (premium) {
    return (
      <div className="rounded-2xl bg-sage-700 px-4 py-3 text-center text-sm font-bold text-white">
        <Check className="mr-1 inline h-4 w-4" /> Plus is active on this demo account
      </div>
    );
  }

  async function upgrade() {
    setPending(true);
    await fetch("/api/premium", { method: "POST" });
    setPending(false);
    router.refresh();
  }

  return (
    <button onClick={upgrade} disabled={pending} className="btn-coral w-full">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
      {pending ? "Activating Plus" : "Try Plus in test mode"}
    </button>
  );
}
