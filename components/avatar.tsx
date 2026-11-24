import { Check } from "lucide-react";
import { avatarStyleFor, cn, initials } from "@/lib/utils";

type AvatarProps = {
  name: string;
  photo: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  verified?: boolean;
  className?: string;
};

const sizes = {
  xs: "h-8 w-8 text-[10px]",
  sm: "h-10 w-10 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

const dotSizes = {
  xs: "h-3.5 w-3.5",
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
  xl: "h-7 w-7",
};

export function Avatar({ name, photo, size = "md", verified = false, className }: AvatarProps) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <span
        className={cn(
          "relative inline-flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br font-bold text-white shadow-sm ring-2 ring-white",
          avatarStyleFor(photo),
          sizes[size],
        )}
        aria-label={name}
      >
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.25),transparent_45%)]" />
        <span className="relative">{initials(name)}</span>
      </span>
      {verified && (
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 inline-flex items-center justify-center rounded-full bg-sage-700 text-white ring-2 ring-white",
            dotSizes[size],
          )}
          title="ID verified"
        >
          <Check className="h-2.5 w-2.5" strokeWidth={3} />
        </span>
      )}
    </span>
  );
}
