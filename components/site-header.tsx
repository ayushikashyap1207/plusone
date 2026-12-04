import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "./brand";

export function SiteHeader() {
  return (
    <header className="relative z-20">
      <div className="container-page flex h-20 items-center justify-between">
        <Brand />
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink-700 md:flex">
          <a href="/#how-it-works" className="transition hover:text-ink-950">
            How it works
          </a>
          <a href="/#ai" className="transition hover:text-ink-950">
            AI
          </a>
          <a href="/#safety" className="transition hover:text-ink-950">
            Safety
          </a>
          <a href="/#pricing" className="transition hover:text-ink-950">
            Membership
          </a>
          <Link href="/business" className="transition hover:text-ink-950">
            Business
          </Link>
          <Link href="/login" className="transition hover:text-ink-950">
            Log in
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/demo" className="btn-secondary btn-sm hidden sm:inline-flex">
            Explore demo
          </Link>
          <Link href="/signup" className="btn-primary btn-sm">
            Get started <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
