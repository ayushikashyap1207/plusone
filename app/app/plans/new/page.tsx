import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CreatePlanForm } from "@/components/create-plan-form";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewPlanPage() {
  const user = await requireUser();
  return (
    <div>
      <Link href="/app" className="btn-ghost -ml-3 mb-6 text-xs"><ArrowLeft className="h-3.5 w-3.5" /> Back to discover</Link>
      <div className="mb-7 max-w-[680px]">
        <p className="kicker">Start something</p>
        <h1 className="display-lg mt-3">What would you actually want to do?</h1>
        <p className="mt-4 text-sm leading-6 text-ink-600">
          Not the safest restaurant or the most impressive activity. The thing you would do on a free Sunday anyway. That is the plan someone can say yes to.
        </p>
      </div>
      <CreatePlanForm city={user.city} area={user.area} />
    </div>
  );
}
