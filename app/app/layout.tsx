import { AppHeader } from "@/components/app-header";
import { requireUser, toPublicUser } from "@/lib/auth";
import { isDemoMode } from "@/lib/demo";
import { getIncomingRequests } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const pendingCount = (await getIncomingRequests(user.id)).length;

  return (
    <div className="heart-background min-h-screen">
      <AppHeader user={toPublicUser(user)} demoMode={isDemoMode()} pendingCount={pendingCount} />
      <main className="container-page pb-24 pt-7 md:pb-16 md:pt-10">{children}</main>
      <footer className="container-page hidden items-center justify-between border-t border-ink-950/10 py-6 text-[10px] text-ink-500 md:flex">
        <span>PlusOne · Plan-first dating for a new city.</span>
        <span className="flex items-center gap-4">
          <a href="/safety" className="hover:text-ink-950">Safety centre</a>
          <a href="/legal" className="hover:text-ink-950">Terms & privacy</a>
          <span>Demo data only</span>
        </span>
      </footer>
    </div>
  );
}
