export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function formatDate(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatTime(value: string) {
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .toLowerCase();
}

export function formatDateTime(value: string) {
  return `${formatDate(value)} · ${formatTime(value)}`;
}

export function formatRelative(value: string) {
  const date = new Date(value).getTime();
  const diff = date - Date.now();
  const minutes = Math.round(diff / 60000);
  if (Math.abs(minutes) < 60) {
    if (minutes === 0) return "just now";
    return minutes > 0 ? `in ${minutes} min` : `${Math.abs(minutes)} min ago`;
  }
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) {
    return hours > 0 ? `in ${hours} hr` : `${Math.abs(hours)} hr ago`;
  }
  const days = Math.round(hours / 24);
  return days > 0 ? `in ${days} day${days === 1 ? "" : "s"}` : `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago`;
}

export function money(value: number) {
  if (!value) return "Free";
  return `₹${value}`;
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export const avatarStyles: Record<string, string> = {
  sunset: "from-[#e7a3af] via-[#da6c81] to-[#bf2b54]",
  ocean: "from-[#d9c7c2] via-[#b68b8a] to-[#7b505b]",
  meadow: "from-[#e2e0c6] via-[#bfc1a2] to-[#5e654e]",
  clay: "from-[#e6b7a2] via-[#cf897b] to-[#9e1f43]",
  night: "from-[#c7a4b0] via-[#8e5b6c] to-[#3b1b27]",
  rose: "from-[#f0bcc5] via-[#da6c81] to-[#9e1f43]",
  sand: "from-[#f0dfc0] via-[#d8b98a] to-[#8a6a4b]",
  forest: "from-[#d7d8c5] via-[#9ba083] to-[#5e654e]",
  sky: "from-[#d8d0d0] via-[#b39a9e] to-[#6f4453]",
  lilac: "from-[#e3ced6] via-[#bf97a9] to-[#7b505b]",
};

export const avatarStyleFor = (photo: string) =>
  avatarStyles[photo] || "from-[#e3ced6] via-[#bf97a9] to-[#7b505b]";

export const categoryMeta: Record<string, { emoji: string; tint: string; label: string }> = {
  Food: { emoji: "☕", tint: "bg-[#f0d9d1] text-[#9e1f43]", label: "Food & coffee" },
  Creative: { emoji: "◌", tint: "bg-[#f3dce0] text-[#bf2b54]", label: "Creative" },
  Outdoors: { emoji: "↟", tint: "bg-[#ecebdc] text-[#5e654e]", label: "Outdoors" },
  Books: { emoji: "▤", tint: "bg-[#eadbc0] text-[#623744]", label: "Books" },
  Music: { emoji: "♫", tint: "bg-[#f0d9df] text-[#9e1f43]", label: "Music & comedy" },
  Games: { emoji: "◈", tint: "bg-[#e5e0d2] text-[#4d2633]", label: "Games" },
  Film: { emoji: "▷", tint: "bg-[#e7d7c9] text-[#623744]", label: "Film" },
};

export const categoryMetaFor = (category: string) =>
  categoryMeta[category] || { emoji: "✦", tint: "bg-paper-200 text-ink-700", label: category };

export function parsePrompts(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function firstPrompt(value: string) {
  return parsePrompts(value)[0] || "Still writing this chapter.";
}

export function safeNext(value: string | null | undefined, fallback = "/app") {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return fallback;
}
