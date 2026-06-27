import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CATEGORIES,
  MONTHS,
  WEEKDAYS,
  buildMonthGrid,
  formatTime,
  fromISODate,
  isSameDay,
  toISODate,
  type Reminder,
} from "./data";

export function CalendarView({
  reminders,
  selectedDate,
  onSelectDate,
  onToggle,
}: {
  reminders: Reminder[];
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  onToggle: (id: string) => void;
}) {
  const selected = fromISODate(selectedDate);
  const [viewYear, setViewYear] = useState(selected.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected.getMonth());

  const grid = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const countByDay = useMemo(() => {
    const map = new Map<string, Reminder[]>();
    for (const r of reminders) {
      const arr = map.get(r.date) ?? [];
      arr.push(r);
      map.set(r.date, arr);
    }
    return map;
  }, [reminders]);

  function changeMonth(delta: number) {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewMonth(m);
    setViewYear(y);
  }

  const today = new Date();
  const dayReminders = (countByDay.get(selectedDate) ?? []).sort((a, b) =>
    (a.time || "99").localeCompare(b.time || "99"),
  );

  return (
    <section className="px-6 pt-4">
      {/* Header */}
      <header className="mb-6 flex items-end justify-between">
        <div>
          <span className="font-mono-label text-muted-foreground">{viewYear}</span>
          <h1 className="font-tight mt-1 text-4xl leading-none tracking-tight">
            {MONTHS[viewMonth]}
          </h1>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Previous month"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted"
          >
            {"<"}
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Next month"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:bg-muted"
          >
            {">"}
          </button>
        </div>
      </header>

      {/* Grid */}
      <div className="rounded-3xl bg-card p-3">
        <div className="mb-1 grid grid-cols-7">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="font-mono-label py-1 text-center !text-[9px] text-muted-foreground"
            >
              {d[0]}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {grid.map((date) => {
            const iso = toISODate(date);
            const inMonth = date.getMonth() === viewMonth;
            const isSelected = iso === selectedDate;
            const isToday = isSameDay(date, today);
            const dayItems = countByDay.get(iso) ?? [];
            return (
              <button
                type="button"
                key={iso}
                onClick={() => onSelectDate(iso)}
                className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition-colors ${
                  isSelected
                    ? "bg-foreground text-background"
                    : isToday
                      ? "bg-muted text-foreground"
                      : inMonth
                        ? "text-foreground hover:bg-muted"
                        : "text-muted-foreground/40"
                }`}
              >
                <span className={isToday && !isSelected ? "font-bold" : ""}>{date.getDate()}</span>
                {dayItems.length > 0 && (
                  <span className="absolute bottom-1.5 flex gap-0.5">
                    {dayItems.slice(0, 3).map((r) => (
                      <span
                        key={r.id}
                        className="h-1 w-1 rounded-full"
                        style={{
                          backgroundColor: isSelected
                            ? "var(--background)"
                            : `var(--cat-${r.category})`,
                        }}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day list */}
      <div className="mb-3 mt-7 flex items-center justify-between">
        <h2 className="font-mono-label text-muted-foreground">
          {selected.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </h2>
        <span className="font-mono-label text-muted-foreground">{dayReminders.length} items</span>
      </div>

      {dayReminders.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
          Nothing scheduled. A clear day.
        </p>
      ) : (
        <ul className="space-y-2.5 pb-4">
          {dayReminders.map((r, i) => {
            const cat = CATEGORIES[r.category];
            return (
              <motion.li
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.04 }}
                className={`flex items-center gap-3 rounded-2xl border border-border p-3 ${
                  r.done ? "bg-muted/50" : "bg-card"
                }`}
              >
                <span
                  className="h-10 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: `var(--cat-${r.category})` }}
                />
                <button onClick={() => onToggle(r.id)} className="min-w-0 flex-1 text-left">
                  <p
                    className={`truncate text-[15px] font-medium leading-tight ${
                      r.done ? "text-muted-foreground line-through" : ""
                    }`}
                  >
                    {r.title}
                  </p>
                  <span className="font-mono-label text-muted-foreground">{cat.label}</span>
                </button>
                <span className="font-mono-label shrink-0 tabular-nums text-foreground">
                  {formatTime(r.time)}
                </span>
              </motion.li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
