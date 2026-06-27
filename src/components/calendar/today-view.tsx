import { motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import {
  CATEGORIES,
  formatTime,
  isSameDay,
  fromISODate,
  type Reminder,
} from "./data";

export function TodayView({
  reminders,
  onToggle,
  onRemove,
  onGoAdd,
}: {
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  onGoAdd: () => void;
}) {
  const today = new Date();
  const todays = reminders
    .filter((r) => isSameDay(fromISODate(r.date), today))
    .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));

  const total = todays.length;
  const done = todays.filter((r) => r.done).length;
  const pending = total - done;
  const donePct = total === 0 ? 0 : Math.round((done / total) * 100);

  const weekday = today.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = today.toLocaleDateString("en-US", { month: "long", day: "numeric" });

  return (
    <section className="px-6 pt-4">
      {/* Editorial header */}
      <header className="mb-7">
        <span className="font-mono-label text-muted-foreground">{monthDay}</span>
        <h1 className="font-tight mt-1 text-4xl leading-[0.95] tracking-tight">
          {weekday}
        </h1>
      </header>

      {/* Hero split stat block — Sales Trend inspired */}
      <div className="mb-8 grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-foreground p-5 text-background">
          <span className="font-mono-label opacity-60">Pending</span>
          <p className="font-tight mt-6 text-5xl tabular-nums">{pending}</p>
          <p className="mt-1 text-xs opacity-60">tasks left today</p>
        </div>
        <div className="rounded-3xl bg-cat-personal p-5 text-cat-personal-foreground">
          <span className="font-mono-label opacity-70">Done</span>
          <p className="font-tight mt-6 text-5xl tabular-nums">{donePct}%</p>
          <p className="mt-1 text-xs opacity-70">{done} of {total} complete</p>
        </div>
      </div>

      {/* Up next */}
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-mono-label text-muted-foreground">Up Next</h2>
        <button
          onClick={onGoAdd}
          className="font-mono-label flex items-center gap-1 text-foreground"
        >
          New <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>

      {todays.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border py-14 text-center">
          <p className="text-sm text-muted-foreground">Nothing scheduled today.</p>
          <button onClick={onGoAdd} className="mt-2 text-sm font-medium text-foreground underline underline-offset-4">
            Add a reminder
          </button>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {todays.map((r, i) => (
            <ReminderRow key={r.id} reminder={r} index={i} onToggle={onToggle} onRemove={onRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}

function ReminderRow({
  reminder,
  index,
  onToggle,
  onRemove,
}: {
  reminder: Reminder;
  index: number;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const cat = CATEGORIES[reminder.category];
  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1], delay: index * 0.05 }}
      className={`group flex items-center gap-3 rounded-2xl border border-border p-3 transition-colors ${
        reminder.done ? "bg-muted/50" : "bg-card"
      }`}
    >
      <button
        onClick={() => onToggle(reminder.id)}
        aria-label={reminder.done ? "Mark as not done" : "Mark as done"}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
          reminder.done
            ? "border-transparent bg-foreground text-background"
            : `${cat.bg} ${cat.fg} border-transparent`
        }`}
      >
        {reminder.done ? (
          <Check className="h-4 w-4" strokeWidth={3} />
        ) : (
          <span className="text-xs font-bold">{cat.label[0]}</span>
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-[15px] font-medium leading-tight ${
            reminder.done ? "text-muted-foreground line-through" : ""
          }`}
        >
          {reminder.title}
        </p>
        <div className="mt-0.5 flex items-center gap-2">
          <span className="font-mono-label text-muted-foreground">{cat.label}</span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span className="font-mono-label text-muted-foreground">{formatTime(reminder.time)}</span>
        </div>
      </div>

      <button
        onClick={() => onRemove(reminder.id)}
        aria-label="Delete reminder"
        className="font-mono-label shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
      >
        Del
      </button>
    </motion.li>
  );
}
