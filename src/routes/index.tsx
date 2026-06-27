import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Home, ListChecks, Plus } from "lucide-react";
import {
  SEED_REMINDERS,
  toISODate,
  type CategoryKey,
  type Reminder,
} from "@/components/calendar/data";
import { TodayView } from "@/components/calendar/today-view";
import { CalendarView } from "@/components/calendar/calendar-view";
import { AddView } from "@/components/calendar/add-view";
import { ListsView } from "@/components/calendar/lists-view";

export const Route = createFileRoute("/")({
  component: ReminderApp,
});

export type Screen = "today" | "calendar" | "add" | "lists";

function ReminderApp() {
  const [screen, setScreen] = useState<Screen>("today");
  const [reminders, setReminders] = useState<Reminder[]>(SEED_REMINDERS);
  const [selectedDate, setSelectedDate] = useState<string>(toISODate(new Date()));

  const addReminder = useCallback(
    (data: { title: string; category: CategoryKey; date: string; time: string }) => {
      const reminder: Reminder = {
        id: crypto.randomUUID?.() ?? String(Date.now()),
        done: false,
        ...data,
      };
      setReminders((prev) => [reminder, ...prev]);
      setSelectedDate(data.date);
      setScreen("today");
    },
    [],
  );

  const toggleDone = useCallback((id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r)),
    );
  }, []);

  const removeReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const screens = useMemo(
    () => ({
      today: (
        <TodayView
          reminders={reminders}
          onToggle={toggleDone}
          onRemove={removeReminder}
          onGoAdd={() => setScreen("add")}
        />
      ),
      calendar: (
        <CalendarView
          reminders={reminders}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onToggle={toggleDone}
        />
      ),
      add: <AddView defaultDate={selectedDate} onAdd={addReminder} onCancel={() => setScreen("today")} />,
      lists: <ListsView reminders={reminders} onToggle={toggleDone} onRemove={removeReminder} />,
    }),
    [reminders, selectedDate, toggleDone, removeReminder, addReminder],
  );

  return (
    <div className="min-h-[100dvh] bg-secondary text-foreground font-sans flex items-center justify-center md:p-6">
      <PhoneFrame>
        <div className="relative flex h-full flex-col">
          <div className="flex-1 overflow-y-auto overscroll-contain pb-28 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={screen}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
              >
                {screens[screen]}
              </motion.div>
            </AnimatePresence>
          </div>
          <BottomNav screen={screen} onChange={setScreen} />
        </div>
      </PhoneFrame>
    </div>
  );
}

// ─── Phone Frame ─────────────────────────────────────────

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[420px] md:w-[390px]">
      <div className="relative h-[100dvh] overflow-hidden bg-background md:h-[844px] md:rounded-[3rem] md:border-[10px] md:border-foreground md:shadow-2xl">
        {/* status bar */}
        <div className="flex items-center justify-between px-7 pt-4 pb-1 text-xs font-medium tabular-nums">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <span className="font-mono-label !text-[9px] opacity-70">CAL</span>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Bottom Navigation ───────────────────────────────────

function BottomNav({ screen, onChange }: { screen: Screen; onChange: (s: Screen) => void }) {
  const items: { key: Screen; label: string; icon: typeof Home }[] = [
    { key: "today", label: "Today", icon: Home },
    { key: "calendar", label: "Calendar", icon: CalendarDays },
    { key: "add", label: "Add", icon: Plus },
    { key: "lists", label: "Lists", icon: ListChecks },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 z-50 px-4 pb-5 pt-2">
      <div className="flex items-center justify-around rounded-2xl border border-border bg-card/90 px-2 py-2 shadow-lg backdrop-blur-xl">
        {items.map((item) => {
          const active = screen === item.key;
          const isAdd = item.key === "add";
          if (isAdd) {
            return (
              <button
                key={item.key}
                onClick={() => onChange(item.key)}
                aria-label="Add reminder"
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground text-background transition-transform active:scale-90"
              >
                <Plus className="h-5 w-5" strokeWidth={2.5} />
              </button>
            );
          }
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              onClick={() => onChange(item.key)}
              className={`flex flex-1 flex-col items-center gap-1 py-1 transition-colors ${
                active ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
              <span className="font-mono-label !text-[9px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
