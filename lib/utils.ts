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
  sunset: "from-[#E8B9C5] via-[#C43D68] to-[#A92C55]",
  ocean: "from-[#D9CBB9] via-[#B0929F] to-[#5B3548]",
  meadow: "from-[#E7ECE4] via-[#B7C2B0] to-[#52604C]",
  clay: "from-[#E8B9C5] via-[#C98F98] to-[#A92C55]",
  night: "from-[#CBB4BE] via-[#765264] to-[#24121C]",
  rose: "from-[#F1D3DA] via-[#C43D68] to-[#A92C55]",
  sand: "from-[#F1E5D7] via-[#D9CBB9] to-[#B89463]",
  forest: "from-[#E7ECE4] via-[#A9B8A2] to-[#52604C]",
  sky: "from-[#E8DDE2] via-[#B0929F] to-[#5B3548]",
  lilac: "from-[#EBD9E1] via-[#C9A6B7] to-[#765264]",
};

export const avatarStyleFor = (photo: string) =>
  avatarStyles[photo] || "from-[#EBD9E1] via-[#C9A6B7] to-[#765264]";

export const categoryMeta: Record<string, { emoji: string; tint: string; label: string }> = {
  Food: { emoji: "☕", tint: "bg-[#F1E5D7] text-[#A92C55]", label: "Food & coffee" },
  Creative: { emoji: "◌", tint: "bg-[#F3DDE4] text-[#C43D68]", label: "Creative" },
  Outdoors: { emoji: "↟", tint: "bg-[#E7ECE4] text-[#52604C]", label: "Outdoors" },
  Books: { emoji: "▤", tint: "bg-[#F1E5D7] text-[#5B3548]", label: "Books" },
  Music: { emoji: "♫", tint: "bg-[#F3D9E2] text-[#A92C55]", label: "Music & comedy" },
  Games: { emoji: "◈", tint: "bg-[#EDE6DC] text-[#442434]", label: "Games" },
  Film: { emoji: "▷", tint: "bg-[#E8DFD5] text-[#5B3548]", label: "Film" },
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
