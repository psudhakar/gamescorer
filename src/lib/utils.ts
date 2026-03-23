export function format(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export const TRUMP_ORDER = [
  { cards: 12, suit: "Spade" },
  { cards: 11, suit: "Heart" },
  { cards: 10, suit: "Diamond" },
  { cards: 9, suit: "Clover" },
  { cards: 8, suit: "Spade" },
  { cards: 7, suit: "Heart" },
  { cards: 6, suit: "Diamond" },
  { cards: 5, suit: "Clover" },
  { cards: 4, suit: "Spade" },
  { cards: 3, suit: "Heart" },
  { cards: 2, suit: "Diamond" },
  { cards: 1, suit: "Clover" },
]

export const SUIT_SYMBOLS: Record<string, string> = {
  Spade: "♠",
  Heart: "♥",
  Diamond: "♦",
  Clover: "♣",
}

export function getSuitColor(suit: string): string {
  if (suit === "Heart" || suit === "Diamond") {
    return "text-red-500"
  }
  return "text-slate-800 dark:text-slate-200"
}
