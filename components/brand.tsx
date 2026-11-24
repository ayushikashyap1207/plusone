import Link from "next/link";
import { cn } from "@/lib/utils";

export function Brand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-3", light ? "text-paper-50" : "text-ink-950")}>
      <span className="relative flex h-9 w-9 items-center justify-center">
        <span
          className={cn(
            "absolute left-0 top-0 h-6 w-6 rounded-full border-[1.5px] transition duration-300 group-hover:-translate-x-0.5",
            light ? "border-paper-50" : "border-ink-950",
          )}
        />
        <span className="absolute bottom-0 right-0 h-6 w-6 rounded-full bg-coral-500 transition duration-300 group-hover:translate-x-0.5" />
        <span className="absolute bottom-[7px] right-[7px] h-1.5 w-1.5 rounded-full bg-paper-50" />
      </span>
      {!compact && (
        <span className="text-[19px] font-bold tracking-[-0.04em]">
          Plus<span className="text-coral-500">One</span>
        </span>
      )}
    </Link>
  );
}
