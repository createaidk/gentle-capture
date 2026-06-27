import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import {
  CATEGORY_LIST,
  CATEGORIES,
  formatTime,
  fromISODate,
  type CategoryKey,
  type Reminder,
} from "./data";

export function ListsView({
  reminders,
  onToggle,
  onRemove,
}: {
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const [filter, setFilter] = useState<CategoryKey | "all">("all");

  const counts = useMemo(() => {
    const map: Record<string, { total: number; done: number }> = {};
    for (const cat of CATEGORY_LIST) map[cat.key] = { total: 0, done: 0 };
    for (const r of reminders) {
      map[r.category].total += 1;
      if (r.done) map[r.category].done += 1;
    }
    return map;
  }, [reminders]);

  const visible = useMemo(() => {
    const list = filter === "all" ? reminders : reminders.filter((r) => r.category === filter);
    return [...list].sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  }, [reminders, filter]);

  const total = reminders.length;
  const doneTotal = reminders.filter((r) => r.done).length;

  return (
    <section className="px-6 pt-4">
      <header className="mb-6">
        <span className="font-mono-label text-muted-foreground">
          {doneTotal} of {total} done
        </span>
        <h1 className="font-tight mt-1 text-4xl leading-[0.95] tracking-tight">Lists</h1>
      </header>

      {/* Category overview cards — bento style */}
      <div className="mb-7 grid grid-cols-2 gap-3">
        {CATEGORY_LIST.map((cat) => {
          const c = counts[cat.key];
          const active = filter === cat.key;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setFilter(active ? "all" : cat.key)}
              className={`flex flex-col rounded-3xl p-4 text-left transition-all ${cat.bg} ${cat.fg} ${
                active ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : ""
              }`}
            >
              <span className="font-mono-label opacity-70">{cat.label}</span>
              <span className="font-tight mt-4 text-4xl tabular-nums">{c.total}</span>
              <span className="mt-1 text-xs opacity-70">{c.done} completed</span>
            </button>
          );
        })}
      </div>

      {/* Filter chip row */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-mono-label text-muted-foreground">
          {filter === "all" ? "All reminders" : `${CATEGORIES[filter].label} only`}
        </h2>
        {filter !== "all" && (
          <button onClick={() => setFilter("all")} className="font-mono-label text-foreground underline underline-offset-4">
            Clear
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
          No reminders here yet.
        </p>
      ) : (
        <ul className="space-y-2.5 pb-4">
          {visible.map((r, i) => {
            const cat = CATEGORIES[r.category];
            const d = fromISODate(r.date);
            return (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.03 }}
                className={`group flex items-center gap-3 rounded-2xl border border-border p-3 ${
                  r.done ? "bg-muted/50" : "bg-card"
                }`}
              >
                <button
                  onClick={() => onToggle(r.id)}
                  aria-label={r.done ? "Mark as not done" : "Mark as done"}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-transparent transition-colors ${
                    r.done ? "bg-foreground text-background" : `${cat.bg} ${cat.fg}`
                  }`}
                >
                  {r.done ? <Check className="h-4 w-4" strokeWidth={3} /> : <span className="text-xs font-bold">{cat.label[0]}</span>}
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-[15px] font-medium leading-tight ${r.done ? "text-muted-foreground line-through" : ""}`}>
                    {r.title}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2">
                    <span className="font-mono-label text-muted-foreground">
                      {d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-border" />
                    <span className="font-mono-label text-muted-foreground">{formatTime(r.time)}</span>
                  </div>
                </div>
                <button
                  onClick={() => onRemove(r.id)}
                  aria-label="Delete reminder"
                  className="font-mono-label shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                >
                  Del
                </button>
              </motion.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
