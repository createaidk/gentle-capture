import { useState } from "react";
import { CATEGORY_LIST, type CategoryKey } from "./data";

export function AddView({
  defaultDate,
  onAdd,
  onCancel,
}: {
  defaultDate: string;
  onAdd: (data: { title: string; category: CategoryKey; date: string; time: string }) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategoryKey>("personal");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("");

  const canSave = title.trim().length > 0;

  function handleSave() {
    if (!canSave) return;
    onAdd({ title: title.trim(), category, date, time });
  }

  return (
    <section className="flex min-h-full flex-col">
      {/* Editorial header */}
      <header className="px-6 pt-4">
        <span className="font-mono-label text-muted-foreground">New</span>
        <h1 className="font-tight mt-1 text-4xl leading-[0.95] tracking-tight">
          Add a<br />reminder
        </h1>
      </header>

      {/* Title input */}
      <div className="px-6 pt-7">
        <label className="font-mono-label text-muted-foreground" htmlFor="title">
          What
        </label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Call the framer about prints…"
          autoComplete="off"
          className="mt-2 w-full border-b-2 border-border bg-transparent pb-2 text-xl font-medium tracking-tight outline-none placeholder:text-muted-foreground/50 focus:border-foreground"
        />
      </div>

      {/* Category color blocks — budget app inspired */}
      <div className="mt-7">
        <p className="font-mono-label px-6 pb-2 text-muted-foreground">Category</p>
        <div className="flex flex-col">
          {CATEGORY_LIST.map((cat) => {
            const active = cat.key === category;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`flex items-center justify-between px-6 py-5 text-left transition-all ${cat.bg} ${cat.fg} ${
                  active ? "opacity-100" : "opacity-40 hover:opacity-70"
                }`}
              >
                <span className="text-lg font-semibold tracking-tight">{cat.label}</span>
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
                    active ? "border-current" : "border-current/40"
                  }`}
                >
                  {active && <span className="h-2.5 w-2.5 rounded-full bg-current" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Date + time */}
      <div className="grid grid-cols-2 gap-3 px-6 pt-7">
        <div>
          <label className="font-mono-label text-muted-foreground" htmlFor="date">
            When
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-2 w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-foreground"
          />
        </div>
        <div>
          <label className="font-mono-label text-muted-foreground" htmlFor="time">
            Time
          </label>
          <input
            id="time"
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="mt-2 w-full rounded-xl border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-foreground"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-auto flex gap-3 px-6 pb-8 pt-8">
        <button
          type="button"
          onClick={onCancel}
          className="font-mono-label flex-1 rounded-2xl border border-border py-4 text-foreground transition-colors hover:bg-muted"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave}
          className="font-mono-label flex-[2] rounded-2xl bg-foreground py-4 text-background transition-opacity disabled:opacity-30"
        >
          Save Reminder
        </button>
      </div>
    </section>
  );
}
