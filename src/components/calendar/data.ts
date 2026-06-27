export type CategoryKey = "personal" | "work" | "health" | "social";

export interface Category {
  key: CategoryKey;
  label: string;
  bg: string; // tailwind bg class
  fg: string; // tailwind text class
  dot: string; // tailwind bg class for small dot
}

export const CATEGORIES: Record<CategoryKey, Category> = {
  personal: {
    key: "personal",
    label: "Personal",
    bg: "bg-cat-personal",
    fg: "text-cat-personal-foreground",
    dot: "bg-cat-personal",
  },
  work: {
    key: "work",
    label: "Work",
    bg: "bg-cat-work",
    fg: "text-cat-work-foreground",
    dot: "bg-cat-work",
  },
  health: {
    key: "health",
    label: "Health",
    bg: "bg-cat-health",
    fg: "text-cat-health-foreground",
    dot: "bg-cat-health",
  },
  social: {
    key: "social",
    label: "Social",
    bg: "bg-cat-social",
    fg: "text-cat-social-foreground",
    dot: "bg-cat-social",
  },
};

export const CATEGORY_LIST: Category[] = [
  CATEGORIES.personal,
  CATEGORIES.work,
  CATEGORIES.health,
  CATEGORIES.social,
];

export interface Reminder {
  id: string;
  title: string;
  category: CategoryKey;
  /** ISO date string yyyy-mm-dd */
  date: string;
  /** 24h time HH:mm, optional */
  time: string;
  done: boolean;
}

// ─── Date helpers ────────────────────────────────────────

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function formatTime(time: string): string {
  if (!time) return "All day";
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
}

/** Build a 6x7 grid of dates for a given month (Mon-first). */
export function buildMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  // getDay: 0=Sun..6=Sat -> convert to Mon-first index
  const startOffset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - startOffset);
  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    days.push(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  }
  return days;
}

// ─── Demo seed ───────────────────────────────────────────

function seed(): Reminder[] {
  const today = new Date();
  const d = (offset: number) => toISODate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset));
  return [
    { id: "r1", title: "Morning run in the park", category: "health", date: d(0), time: "07:00", done: true },
    { id: "r2", title: "Design review with the studio", category: "work", date: d(0), time: "11:30", done: false },
    { id: "r3", title: "Call the framer about prints", category: "personal", date: d(0), time: "15:00", done: false },
    { id: "r4", title: "Dinner with Mara", category: "social", date: d(0), time: "19:30", done: false },
    { id: "r5", title: "Submit the quarterly report", category: "work", date: d(1), time: "09:00", done: false },
    { id: "r6", title: "Yoga class", category: "health", date: d(2), time: "18:00", done: false },
    { id: "r7", title: "Mom's birthday", category: "social", date: d(3), time: "", done: false },
    { id: "r8", title: "Renew studio lease", category: "personal", date: d(5), time: "10:00", done: false },
    { id: "r9", title: "Team offsite planning", category: "work", date: d(-2), time: "14:00", done: true },
  ];
}

export const SEED_REMINDERS = seed();
