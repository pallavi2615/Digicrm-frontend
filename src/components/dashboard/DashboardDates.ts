export const periods: Record<string, string> = {
  today: "Today",
  yesterday: "Yesterday",
  7: "Last 7 Days",
  30: "Last 30 Days",
  90: "Last 90 Days",
  month: "This Month",
  previous: "Last Month",
  quarter: "This Quarter",
  year: "This Year",
  annual: "Last 12 Months",
  all: "All Time",
  custom: "Custom Range",
  next7: "Next 7 Days",
  next30: "Next 30 Days",
};
export function iso(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function range(key: string, from: string, to: string, d = new Date()) {
  const y = d.getFullYear(),
    m = d.getMonth(),
    day = d.getDate();
  const offset = (n: number) => new Date(y, m, day + n);
  let a = d,
    b = d;
  switch (key) {
    case "all":
      return { start: "", end: "" };
    case "custom":
      return { start: from, end: to };
    case "today":
      break;
    case "yesterday":
      a = b = offset(-1);
      break;
    case "month":
      a = new Date(y, m, 1);
      break;
    case "previous":
      a = new Date(y, m - 1, 1);
      b = new Date(y, m, 0);
      break;
    case "quarter":
      a = new Date(y, m - (m % 3), 1);
      break;
    case "year":
      a = new Date(y, 0, 1);
      break;
    case "annual":
      a = new Date(
        y - 1,
        m,
        Math.min(day, new Date(y - 1, m + 1, 0).getDate()) + 1,
      );
      break;
    case "next7":
      b = offset(6);
      break;
    case "next30":
      b = offset(29);
      break;
    default:
      a = offset(1 - Number(key));
  }
  return { start: iso(a), end: iso(b) };
}
