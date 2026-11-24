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
  sunset: "from-[#f2a37d] via-[#e56b5d] to-[#8f3f4f]",
  ocean: "from-[#9ab8c9] via-[#5e8fa6] to-[#2e5c73]",
  meadow: "from-[#c7d6a2] via-[#8faa72] to-[#4b6b54]",
  clay: "from-[#e4b18e] via-[#bd7f5f] to-[#7b4d3d]",
  night: "from-[#8a8fb5] via-[#4d5377] to-[#232844]",
  rose: "from-[#f2b6b8] via-[#d7808e] to-[#8e4b62]",
  sand: "from-[#ead7a9] via-[#cbb77a] to-[#8a7441]",
  forest: "from-[#a9c5a3] via-[#6e9677] to-[#355b48]",
  sky: "from-[#b8d6e4] via-[#7fb3c9] to-[#4b7b96]",
  lilac: "from-[#d8c7e4] via-[#af95c9] to-[#71578e]",
};

export const avatarStyleFor = (photo: string) =>
  avatarStyles[photo] || "from-[#d8c7e4] via-[#af95c9] to-[#71578e]";

export const categoryMeta: Record<string, { emoji: string; tint: string; label: string }> = {
  Food: { emoji: "☕", tint: "bg-gold-100 text-[#7a5a1f]", label: "Food & coffee" },
  Creative: { emoji: "◌", tint: "bg-[#f8e3dc] text-coral-600", label: "Creative" },
  Outdoors: { emoji: "↟", tint: "bg-sage-100 text-sage-700", label: "Outdoors" },
  Books: { emoji: "▤", tint: "bg-[#eee4d5] text-[#6b5338]", label: "Books" },
  Music: { emoji: "♫", tint: "bg-[#e8e2f2] text-[#5d4b7d]", label: "Music & comedy" },
  Games: { emoji: "◈", tint: "bg-[#dfeaf0] text-[#3f6173]", label: "Games" },
  Film: { emoji: "▷", tint: "bg-[#e5e7df] text-[#536052]", label: "Film" },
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
