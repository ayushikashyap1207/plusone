import Link from "next/link";
import { Brand } from "./brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-ink-950/10 bg-paper-100">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div>
          <Brand />
          <p className="mt-5 max-w-xs text-sm leading-6 text-ink-600">
            Plan-first dating for people building a life in a new city. Less scrolling. More showing up.
          </p>
        </div>
        <div>
          <p className="kicker mb-4">Product</p>
          <div className="grid gap-3 text-sm text-ink-600">
            <a href="/#how-it-works" className="hover:text-ink-950">How it works</a>
            <a href="/#safety" className="hover:text-ink-950">Safety gate</a>
            <a href="/#pricing" className="hover:text-ink-950">Membership</a>
            <Link href="/business" className="hover:text-ink-950">Business case</Link>
          </div>
        </div>
        <div>
          <p className="kicker mb-4">Trust</p>
          <div className="grid gap-3 text-sm text-ink-600">
            <Link href="/safety" className="hover:text-ink-950">Safety centre</Link>
            <Link href="/legal" className="hover:text-ink-950">Terms & privacy</Link>
            <Link href="/login" className="hover:text-ink-950">Demo accounts</Link>
          </div>
        </div>
        <div>
          <p className="kicker mb-4">Made for</p>
          <p className="text-sm leading-6 text-ink-600">
            First jobs. New cities. People who would rather do something than trade another “hey.”
          </p>
        </div>
      </div>
      <div className="container-page flex flex-col gap-2 border-t border-ink-950/10 py-5 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} PlusOne. A working product demo.</span>
        <span>Bengaluru · Built with care, not surveillance.</span>
      </div>
    </footer>
  );
}
