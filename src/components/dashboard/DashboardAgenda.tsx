import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { iso } from "./DashboardDates";
import { ChevronLeft, ChevronRight } from "lucide-react";
export type Entry = {
  name: string;
  date: string;
  kind: string;
  status: string;
};
export function DashboardAgenda({
  heading,
  items,
  start,
  end,
}: {
  heading?: React.ReactNode;
  items: Entry[];
  start: string;
  end: string;
}) {
  const today = iso(new Date());
  const [selected, set] = useState(
    start && today < start ? start : end && today > end ? end : today,
  );
  const [mode, switchTo] = useState("Agenda");
  const d = new Date(selected + "T12:00:00"),
    year = d.getFullYear(),
    month = d.getMonth();
  const first = new Date(year, month, 1);
  const shift = (n: number) => new Date(year, month, d.getDate() + n);
  const days = Array.from(
    { length: mode === "Month" ? 42 : mode === "Week" ? 7 : 1 },
    (_, i) =>
      iso(
        mode === "Month"
          ? new Date(year, month, 1 - first.getDay() + i)
          : mode === "Week"
            ? shift(i - d.getDay())
            : d,
      ),
  );
  const rows = items.filter(
    (x) => mode === "Agenda" || days.includes(x.date.slice(0, 10)),
  );
  return (
    <Card className="space-y-4 rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {heading ?? <h3 className="font-semibold">Schedule</h3>}
        <div className="flex flex-wrap gap-1">
          {["Month", "Week", "Day", "Agenda"].map((m) => (
            <Button
              key={m}
              size="sm"
              variant={m === mode ? "default" : "ghost"}
              onClick={() => switchTo(m)}
            >
              {m}
            </Button>
          ))}
        </div>
      </div>
      {mode !== "Agenda" && (
        <>
          <div className="flex items-center justify-between">
            {[-1, 1].map((n) => (
              <Button
                key={n}
                aria-label={n < 0 ? "Previous" : "Next"}
                size="icon"
                variant="outline"
                className={n > 0 ? "order-last" : ""}
                onClick={() =>
                  set(
                    iso(
                      mode === "Month"
                        ? new Date(year, month + n, 1)
                        : shift(n * days.length),
                    ),
                  )
                }
              >
                {n < 0 ? <ChevronLeft /> : <ChevronRight />}
              </Button>
            ))}
            {d.toLocaleDateString("en-IN", {
              month: "long",
              year: "numeric",
              day: "numeric",
            })}
          </div>
          {mode !== "Day" && (
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((s) => (
                <span key={s}>{s}</span>
              ))}
              {days.map((day) => {
                const count = items.filter((x) =>
                  x.date.startsWith(day),
                ).length;
                return (
                  <button
                    key={day}
                    disabled={!!start && (day < start || day > end)}
                    className={
                      "min-h-14 rounded-lg border p-1 disabled:opacity-30 " +
                      (day === selected
                        ? "border-blue-500 bg-blue-500/10"
                        : "hover:bg-muted")
                    }
                    onClick={() => {
                      set(day);
                      switchTo("Day");
                    }}
                  >
                    {Number(day.slice(-2))}
                    {count > 0 && (
                      <span className="mx-auto mt-1 block w-fit rounded-full bg-blue-600 px-1.5 text-white">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
      <div className="max-h-80 divide-y overflow-auto">
        {rows.map((x, i) => (
          <div
            key={i}
            className="flex flex-wrap items-center gap-3 py-3 text-sm"
          >
            <span className="text-muted-foreground">
              {x.date.slice(0, 16).replace("T", " ")}
            </span>
            <span className="flex-1 break-words font-medium">{x.name}</span>
            <span
              className={
                "rounded-full px-3 py-1 text-xs " +
                (x.status === "Completed"
                  ? "bg-emerald-500/10 text-emerald-500"
                  : x.kind === "Task"
                    ? "bg-amber-500/10 text-amber-600"
                    : "bg-blue-500/10 text-blue-500")
              }
            >
              {x.kind} · {x.status}
            </span>
          </div>
        ))}
        {!rows.length && (
          <p className="p-6 text-center text-sm text-muted-foreground">
            No items in this selection
          </p>
        )}
      </div>
    </Card>
  );
}
