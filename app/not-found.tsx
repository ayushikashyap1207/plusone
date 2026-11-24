import Link from "next/link";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-paper-100 px-6 text-center">
      <Brand />
      <p className="kicker mt-16">404</p>
      <h1 className="display-lg mt-4">This plan has left the building.</h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-ink-600">The page you were looking for does not exist, or the plan is no longer available.</p>
      <Link href="/app" className="btn-primary mt-7">Back to discover</Link>
    </main>
  );
}
