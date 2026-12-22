import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Download, FileSpreadsheet, Info, Upload } from "lucide-react";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  /** Called when the user clicks "Choose CSV file" — open the file picker here. */
  onChooseFile: () => void;
}

const COLUMNS: { name: string; note: string; required?: boolean }[] = [
  { name: "name", note: "Full name of the lead", required: true },
  { name: "email", note: "Required only when enabled in the lead form. Leave blank if optional." },
  { name: "phone", note: "Digits only, e.g. 9876543210" },
  { name: "alternate_phone", note: "Optional alternate phone number" },
  { name: "company_name", note: "Company name" },
  { name: "designation", note: "e.g. Manager, Director, CEO" },
  { name: "website", note: "Full URL, e.g. https://techcorp.com" },
  { name: "industry", note: "e.g. IT, Finance, Design" },
  { name: "country", note: "e.g. India" },
  { name: "city", note: "e.g. Delhi" },
  { name: "message", note: "Notes / requirement of the lead" },
  { name: "source", note: "website, referral, manual, webhook …" },
  { name: "status", note: "new, attempt_to_call, call_again, contacted, qualified, proposal_sent, won, lost" },
  { name: "priority", note: "low, medium, high, urgent" },
  { name: "estimated_value", note: "Number only, no currency symbol or commas, e.g. 50000" },
  { name: "expected_close_date", note: "Format YYYY-MM-DD, e.g. 2026-12-01" },
  { name: "assigned_to", note: "User ID (number) of the owner. Leave empty to keep unassigned" },
];

const HEADERS = COLUMNS.map((c) => c.name);

const SAMPLE_ROWS: string[][] = [
  ["Rahul Sharma", "rahul@example.com", "9876543210", "", "Tech Corp", "Manager", "https://techcorp.com", "IT", "India", "Delhi", "Interested in CRM", "website", "new", "high", "50000", "2026-12-01", "15"],
  ["Priya Singh", "priya@example.com", "8765432109", "", "Design Studio", "Director", "https://design.com", "Design", "India", "Mumbai", "Need demo", "referral", "contacted", "medium", "25000", "2026-11-25", ""],
  ["Amit Kumar", "amit@example.com", "7654321098", "", "Finance Ltd", "CEO", "https://finance.com", "Finance", "India", "Bangalore", "Follow up next week", "manual", "qualified", "low", "100000", "2026-12-15", "15"],
];

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

function downloadSample() {
  const csv = [HEADERS, ...SAMPLE_ROWS].map((r) => r.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "leads_import_sample.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ImportLeadsFormatDialog({ open, onOpenChange, onChooseFile }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
              <FileSpreadsheet className="h-4 w-4" />
            </span>
            Import leads from CSV
          </DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-1">
          {/* Example
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Example
            </p>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="min-w-max text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/60">
                  <tr>
                    {HEADERS.map((h) => (
                      <th key={h} className="whitespace-nowrap border-b border-slate-200 px-3 py-2 text-left font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SAMPLE_ROWS.map((row, i) => (
                    <tr key={i} className="odd:bg-white even:bg-slate-50/50 dark:odd:bg-transparent dark:even:bg-slate-900/30">
                      {row.map((cell, j) => (
                        <td key={j} className="whitespace-nowrap px-3 py-1.5 text-slate-600 dark:text-slate-300">
                          {cell || <span className="text-slate-300 dark:text-slate-600">(empty)</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div> */}

          {/* Column guide */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Columns
            </p>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
              {COLUMNS.map((c) => (
                <div key={c.name} className="flex items-start gap-3 px-3 py-2 text-sm">
                  <code className="w-40 shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                    {c.name}
                  </code>
                  <span className="min-w-0 flex-1 text-slate-600 dark:text-slate-300">{c.note}</span>
                  {c.required && (
                    <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                      Recommended
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <ul className="list-disc space-y-1 pl-4">
              <li>Save Excel files as <b>CSV UTF-8 (Comma delimited)</b> before uploading.</li>
              <li>Each lead needs at least a name, email or phone. Rows with problems are skipped and listed after the import.</li>
              <li>Wrap values that contain commas in double quotes, e.g. <code>"Interested in CRM, demo needed"</code>.</li>
            </ul>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button type="button" variant="outline" onClick={downloadSample}>
            <Download className="mr-2 h-4 w-4" /> Download sample CSV
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button
              type="button"
              className="bg-violet-600 text-white hover:bg-violet-700"
              onClick={onChooseFile}
            >
              <Upload className="mr-2 h-4 w-4" /> Choose CSV file
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}