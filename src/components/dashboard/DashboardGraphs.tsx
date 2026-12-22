import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useState } from "react";
import {
  GripVertical, Table2, Check,
  ChartColumn,
  ChartBar,
  ChartLine,
  ChartArea,
  ChartPie,
  ChartNoAxesCombined,
  ChartColumnStacked,
  ChartNoAxesColumn,
  Filter,
  Plus,
  Pencil,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  Line,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

const icons = {
  Bar: ChartColumn,
  Horizontal: ChartBar,
  Line: ChartLine,
  Area: ChartArea,
  Pie: ChartPie,
  Donut: ChartNoAxesCombined,
  Funnel: Filter,
  Grouped: ChartNoAxesColumn,
  Stacked: ChartColumnStacked,
};
type Kind = keyof typeof icons;
export type Graph = {
  id: string;
  title: string;
  kind: Kind;
  palette: number;
  colors?: Record<string, string>;
};
export type Chart = {
  title: string;
  kind: "category" | "trend" | "funnel" | "multi";
  money: boolean;
  points: { name: string; value: number; second?: number }[];
};
type Catalog = Record<string, Chart>;
const paletteNames = [
  "Spectrum",
  "Blue",
  "Violet",
  "Emerald",
  "Orange",
  "Rose",
];
const colors = [
  "#2563eb",
  "#8b5cf6",
  "#10b981",
  "#f97316",
  "#f43f5e",
  "#06b6d4",
  "#eab308",
];
function options(c: Chart): Kind[] {
  if (c.kind === "multi") return ["Grouped", "Stacked"];
  if (c.kind === "trend") return ["Area", "Line", "Bar", "Horizontal"];
  if (c.kind === "funnel") return ["Funnel", "Bar", "Horizontal"];
  return ["Bar", "Horizontal", "Donut", "Pie"];
}
export function defaultGraph(id: string, charts: Catalog): Graph {
  return {
    id,
    title: "",
    kind: id === "activity" ? "Donut" : options(charts[id])[0],
    palette: 0,
  };
}
// Key colours by category, so a new sort order never swaps Won and Lost.
function seriesName(c: Chart, index: number) {
  if (c.kind === "multi") return index === 0 ? "Won" : "Lost";
  if (c.kind === "trend") return c.title;
  return c.points[index]?.name || "Other";
}
function seriesColor(c: Chart, g: Graph, index: number) {
  const key = "series:" + seriesName(c, index);
  return (
    g.colors?.[key] ??
    (g.palette
      ? colors[g.palette - 1] + ["ff", "d8", "b8", "93", "72"][index % 5]
      : colors[index % colors.length])
  );
}

function ColorLegend({
  chart,
  graph,
  update,
}: {
  chart: Chart;
  graph: Graph;
  update: (next: Graph) => void;
}) {
  const count =
    chart.kind === "multi"
      ? 2
      : chart.kind === "trend"
        ? 1
        : chart.points.length;
  if (!count) return null;
  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Click a label to change its colour</span>
        {Object.keys(graph.colors ?? {}).length > 0 && (
          <button
            type="button"
            className="text-blue-500 hover:underline"
            onClick={() => update({ ...graph, colors: {} })}
          >
            Reset colours
          </button>
        )}
      </div>
      <div className="flex max-h-32 flex-wrap justify-center gap-2 overflow-y-auto p-1">
        {Array.from({ length: count }, (_, i) => {
          const name = seriesName(chart, i);
          const color = seriesColor(chart, graph, i);
          return (
            <label
              key={i}
              title={"Choose colour for " + name}
              className="relative flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-full border bg-background px-3 text-xs font-medium shadow-sm transition hover:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500"
            >
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-black/10"
                style={{ backgroundColor: color }}
              />
              <span className="truncate">{name}</span>
              <input
                type="color"
                aria-label={"Colour for " + name}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                value={color.slice(0, 7)}
                onChange={(e) =>
                  update({
                    ...graph,
                    colors: {
                      ...graph.colors,
                      ["series:" + name]: e.currentTarget.value,
                    },
                  })
                }
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}

function Plot({
  chart: c,
  graph: g,
  preview = false,
  money,
}: {
  chart: Chart;
  graph: Graph;
  preview?: boolean;
  money: (n: number) => string;
}) {
  const k = g.kind,
    p = c.points,
    horizontal = k === "Horizontal",
    multi = c.kind === "multi";
  const color = (i: number) => seriesColor(c, g, i);
  const format = (v: number) =>
    c.money ? money(v) : v.toLocaleString("en-IN");
  if (!p.length || p.every((x) => !x.value && !x.second))
    return (
      <div className="grid h-full place-items-center text-sm text-muted-foreground">
        No data in this range
      </div>
    );
  if (k === "Funnel") {
    const max = Math.max(1, ...p.map((x) => x.value));
    return (
      <div className="flex h-full flex-col justify-center gap-2">
        {p.map((x, i) => (
          <div key={i} className="grid grid-cols-2 items-center gap-3">
            <div
              className="mx-auto py-2 text-center text-sm font-bold text-white"
              style={{
                backgroundColor: color(i),
                width: Math.max(32, (x.value / max) * 100) + "%",
                clipPath: "polygon(0 0,100% 0,92% 100%,8% 100%)",
              }}
            >
              {format(x.value)}
            </div>
            <div className="text-xs">
              {x.name} · {Math.round((x.value / max) * 100)}%
            </div>
          </div>
        ))}
      </div>
    );
  }
  const tip = (
    <Tooltip
      contentStyle={{
        background: "var(--popover)",
        color: "var(--popover-foreground)",
        borderRadius: 14,
        border: "1px solid var(--border)",
      }}
      formatter={(v: any) => format(Number(v))}
    />
  );
  const category = {
    dataKey: "name",
    type: "category" as const,
    tickFormatter: (s: string) => (s.length > 15 ? s.slice(0, 14) + "…" : s),
  };
  const number = { type: "number" as const, tickFormatter: format };
  return (
    <ResponsiveContainer width="100%" height="100%">
      {k === "Pie" || k === "Donut" ? (
        <PieChart>
          <Pie
            data={p}
            dataKey="value"
            nameKey="name"
            innerRadius={k === "Donut" ? "53%" : 0}
            outerRadius="83%"
            paddingAngle={2}
          >
            {p.map((_, i) => (
              <Cell key={i} fill={color(i)} />
            ))}
          </Pie>
          {tip}
          {!preview && (
            <Legend
              wrapperStyle={{ fontSize: 11, maxHeight: 60, overflow: "auto" }}
            />
          )}
        </PieChart>
      ) : (
        <ComposedChart
          data={p}
          layout={horizontal ? "vertical" : "horizontal"}
          margin={{ right: 16, top: 12 }}
        >
          <CartesianGrid
            stroke="currentColor"
            strokeOpacity={0.09}
            vertical={false}
          />
          <XAxis
            {...(horizontal ? number : category)}
            fontSize={11}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            {...(horizontal ? category : number)}
            width={horizontal ? 94 : 66}
            fontSize={11}
            axisLine={false}
            tickLine={false}
          />
          {tip}
          {k === "Line" ? (
            <Line
              dataKey="value"
              name={c.title}
              stroke={color(0)}
              strokeWidth={3}
              type="monotone"
            />
          ) : k === "Area" ? (
            <Area
              dataKey="value"
              name={c.title}
              stroke={color(0)}
              strokeWidth={3}
              fill={color(0)}
              fillOpacity={0.16}
              type="monotone"
            />
          ) : (
            <Bar
              dataKey="value"
              name={multi ? "Won" : c.title}
              stackId={k === "Stacked" ? "result" : undefined}
              fill={color(0)}
              radius={5}
              maxBarSize={45}
            >
              {!multi && p.map((_, i) => <Cell key={i} fill={color(i)} />)}
            </Bar>
          )}
          {multi && (
            <Bar
              name="Lost"
              dataKey="second"
              stackId={k === "Stacked" ? "result" : undefined}
              fill={color(1)}
              radius={5}
            />
          )}
          {multi && !preview && <Legend />}
        </ComposedChart>
      )}
    </ResponsiveContainer>
  );
}
type TableWidget = { kind: "Table"; id: string; title: string };
export type Widget = Graph | TableWidget;
type Props = {
  cards: Widget[];
  tables: { id: string; label: string; wide: boolean }[];
  renderTable: (id: string, title: string, actions: React.ReactNode) => React.ReactNode;
  charts: Catalog;
  money: (n: number) => string;
  save: (cards: Widget[]) => void;
  busy: boolean;
};

export function moveCard(cards: Widget[], from: number, to: number) {
  if (!cards[from] || !cards[to] || from === to) return cards;
  const next = [...cards];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

export function DashboardGraphs({ cards, tables, renderTable, charts, money, save, busy }: Props) {
  const [draft, setDraft] = useState<Graph | null>(null);
  const [table, setTable] = useState<TableWidget | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const chart = draft && charts[draft.id];
  function replace(index: number, item: Widget) {
    const next = [...cards];
    next[index] = item;
    save(next);
  }
  function move(from: number, to: number) {
    const next = moveCard(cards, from, to);
    if (!busy && next !== cards) save(next);
  }
  function actions(item: Widget, i: number, title: string) {
    return (
      <div className="flex shrink-0 items-center rounded-lg bg-card text-muted-foreground [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
        <button disabled={busy} className="cursor-grab touch-none rounded-lg p-2 hover:bg-muted active:cursor-grabbing"
          title="Drag to reorder or use arrow keys" aria-label={`Move ${title} using arrow keys`}
          onKeyDown={e => {
            if (!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) return;
            e.preventDefault();
            move(i, i + (["ArrowLeft","ArrowUp"].includes(e.key) ? -1 : 1));
          }}
          onPointerDown={e => {
            if (e.button !== 0 || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            setOver(i);
          }}
          onPointerMove={e => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-dashboard-index]");
            setOver(el ? Number(el.dataset.dashboardIndex) : null);
            if (e.clientY < 70 || e.clientY > window.innerHeight - 70) {
              let parent = e.currentTarget.parentElement;
              while (parent && !/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) parent = parent.parentElement;
              (parent ?? window).scrollBy(0, e.clientY < 70 ? -32 : 32);
            }
          }}
          onPointerUp={e => {
            if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
            const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-dashboard-index]");
            setOver(null);
            if (el) move(i, Number(el.dataset.dashboardIndex));
          }}
          onLostPointerCapture={() => setOver(null)}>
          <GripVertical size={16} />
        </button>
        <button disabled={busy} className="rounded-lg p-2 hover:bg-muted" aria-label={"Edit " + title}
          onClick={() => {
            setTarget(i);
            if (item.kind === "Table") setTable(item);
            else setDraft(item);
          }}><Pencil size={16} /></button>
        <button disabled={busy} className="rounded-lg p-2 hover:bg-muted hover:text-red-500"
          aria-label={"Remove " + title} onClick={() => save(cards.filter((_, index) => index !== i))}>
          <X size={17} />
        </button>
      </div>
    );
  }
  return (
    <>
      <div className="grid min-w-0 gap-5 lg:grid-cols-2">
        {cards.map((item, i) => {
          const source = tables.find(t => t.id === item.id);
          const label = item.kind === "Table" ? source?.label : charts[item.id]?.title;
          if (!label) return null;
          const title = item.title || label;
          const controls = actions(item, i, title);
          return (
            <div key={i} data-dashboard-index={i}
              className={"group min-w-0 rounded-2xl " +
                (item.kind === "Table" && source?.wide ? "lg:col-span-2 " : "") +
                (over === i ? "ring-2 ring-primary" : "")}>
              {item.kind === "Table" ? renderTable(item.id, title, controls) : (
                <Card className="h-full min-w-0 rounded-2xl border-border/60 shadow-sm">
                  <CardHeader className="flex flex-row items-center gap-2 space-y-0">
                    <span className="rounded-xl bg-blue-500/10 p-2.5 text-blue-500"><ChartColumn size={17} /></span>
                    <h3 className="min-w-0 flex-1 break-words font-semibold">{title}</h3>
                    {controls}
                  </CardHeader>
                  <CardContent><div className="h-64 min-w-0">
                    <Plot chart={charts[item.id]} graph={item} money={money} />
                  </div></CardContent>
                </Card>
              )}
            </div>
          );
        })}
      </div>
      <div className="order-last flex flex-wrap justify-end gap-2">
        <Button disabled={busy || !Object.keys(charts).length} onClick={() => {
          setTarget(null);
          setDraft(defaultGraph(Object.keys(charts)[0], charts));
        }}><Plus size={16} /> Add Graph</Button>
        <Button variant="outline" disabled={busy || !tables.length} onClick={() => {
          setTarget(null);
          setTable({ kind: "Table", id: tables[0].id, title: "" });
        }}><Table2 size={16} /> Add Table</Button>
      </div>
      <Dialog open={!!table} onOpenChange={open => { if (!open) setTable(null); }}>
        {table && <DialogContent>
          <DialogTitle>{target === null ? "Add Table" : "Edit Table"}</DialogTitle>
          <DialogDescription>Choose a table from this dashboard.</DialogDescription>
          <label className="grid gap-2 text-sm">Table data
            <SearchableNativeSelect value={table.id} className="h-10 w-full rounded-xl border bg-background px-3"
              onChange={e => setTable({ ...table, id: e.target.value })}>
              {tables.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
            </SearchableNativeSelect>
          </label>
          <label className="grid gap-2 text-sm">Table title
            <Input value={table.title} maxLength={90} placeholder={tables.find(t => t.id === table.id)?.label}
              onChange={e => setTable({ ...table, title: e.target.value })} />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setTable(null)}>Cancel</Button>
            <Button disabled={busy || !tables.some(t => t.id === table.id)} onClick={() => {
              replace(target ?? cards.length, { ...table, title: table.title.trim() });
              setTable(null);
            }}>{target === null ? "Add Table" : "Save changes"}</Button>
          </div>
        </DialogContent>}
      </Dialog>
      <Dialog
        open={!!draft}
        onOpenChange={(o) => {
          if (!o) setDraft(null);
        }}
      >
        {draft && chart && (
          <DialogContent className="flex max-h-[92dvh] w-[96vw] max-w-4xl flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:rounded-2xl">
            <div className="border-b bg-gradient-to-r from-blue-500/10 via-violet-500/5 to-transparent p-5">
              <DialogTitle className="flex items-center gap-3">
                <span className="rounded-xl bg-blue-600 p-2.5 text-white">
                  <ChartColumn size={19} />
                </span>
                {target === null ? "Add Graph" : "Edit Graph"}
              </DialogTitle>
              <DialogDescription className="mt-2">
                Choose a metric and preview it for the selected dates.
              </DialogDescription>
            </div>
            <div className="grid min-h-0 gap-5 overflow-y-auto p-4 sm:p-6 md:grid-cols-2">
              <div className="min-w-0 space-y-4 text-sm font-medium">
                <label className="block">
                  Graph data
                  <div className="mt-2">
                <SearchableNativeSelect
                  aria-label="Graph data"
                  value={draft.id}
                  onChange={(e) =>
                    setDraft({
                      ...defaultGraph(e.target.value, charts),
                      palette: draft.palette,
                      title: draft.title,
                    })
                  }
                  className="h-10 w-full rounded-xl border bg-background px-3"
                >
                  {Object.keys(charts).map((id) => (
                    <option key={id} value={id}>
                      {charts[id].title}
                    </option>
                  ))}
                </SearchableNativeSelect>
                  </div>
                </label>
                <label className="block">
                  Graph title
                  <Input
                    className="mt-2"
                    maxLength={90}
                    placeholder={chart.title}
                    value={draft.title}
                    onChange={(e) =>
                      setDraft({ ...draft, title: e.target.value })
                    }
                  />
                </label>
                <div>
                  Graph type
                  <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {options(chart).map((k) => {
                      const Icon = icons[k];
                      return (
                        <button
                          key={k}
                          aria-pressed={draft.kind === k}
                          onClick={() => setDraft({ ...draft, kind: k })}
                          className={
                            "flex flex-col items-center gap-2 rounded-xl border p-3 text-xs transition " +
                            (draft.kind === k
                              ? "border-blue-500 bg-blue-500/10 text-blue-500"
                              : "hover:bg-muted")
                          }
                        >
                          <Icon size={23} />
                          {k}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  Palette
                  <div className="mt-2 flex flex-wrap gap-3">
                    {paletteNames.map((n, i) => (
                      <button
                        key={n}
                        aria-label={n}
                        title={n}
                        aria-pressed={draft.palette === i}
                        onClick={() => setDraft({ ...draft, palette: i })}
                        style={{
                          background: i
                            ? colors[i - 1]
                            : "conic-gradient(" + colors.join(",") + ")",
                        }}
                        className="grid h-7 w-7 place-items-center rounded-full text-white aria-pressed:ring-2 aria-pressed:ring-blue-500 aria-pressed:ring-offset-2"
                      >
                        {draft.palette === i && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="min-w-0 self-center rounded-2xl border bg-muted/30 p-4">
                <div className="mb-4 text-xs font-medium uppercase tracking-widest text-blue-500">
                  Live preview
                </div>
                <h4 className="break-words font-semibold">
                  {draft.title.trim() || chart.title}
                </h4>
                <div className="mt-3 h-56 md:h-64">
                  <Plot chart={chart} graph={draft} money={money} preview />
                </div>
                <ColorLegend chart={chart} graph={draft} update={setDraft} />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t p-4">
              <Button variant="outline" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button
                disabled={busy}
                className="bg-blue-600 text-white hover:bg-blue-500"
                onClick={() => {
                  replace(target ?? cards.length, {
                    ...draft,
                    title: draft.title.trim(),
                  });
                  setDraft(null);
                }}
              >
                {target === null && <Plus size={16} />}
                {target === null ? "Add Graph" : "Save changes"}
              </Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
