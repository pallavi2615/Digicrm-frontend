import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Download, FileSpreadsheet, Info, Upload } from "lucide-react";



type Column = { name: string; note: string; required?: boolean };
type Format = { columns: Column[]; samples: string[][] };

const formats: Record<"contacts" | "companies", Format> = {
  contacts: {
    columns: [
      { name: "first_name", note: "First name of the contact", required: true },
      { name: "last_name", note: "Family name" },
      { name: "designation", note: "Job title, e.g. Manager" },
      { name: "email", note: "Contact email address" },
      { name: "phone", note: "Phone number, saved as text" },
    ],
    samples: [
      ["Rahul", "Sharma", "Manager", "rahul@example.com", "9876543210"],
      ["Priya", "Singh", "Director", "priya@example.com", "8765432109"],
    ],
  },
  companies: {
    columns: [
      { name: "name", note: "Company name", required: true },
      { name: "industry", note: "Business sector, e.g. IT or Finance" },
      { name: "location", note: "Office location or city" },
      { name: "website", note: "Full website URL including https://" },
      { name: "phone", note: "Business phone number, saved as text" },
      { name: "email", note: "Company email address" },
    ],
    samples: [
      ["Tech Corp", "IT", "Noida, India", "https://example.com", "9876543210", "info@example.com"],
      ["Design Studio", "Design", "Mumbai", "https://example.org", "8765432109", "hello@example.org"],
    ],
  },
};

// Excel may add a UTF-8 signature to the first column name.
export async function csvPayload(file: File) {
  const prefix = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  const bom = prefix[0] === 239 && prefix[1] === 187 && prefix[2] === 191;
  const body = new FormData();
  body.append("file", bom ? file.slice(3, file.size, "text/csv") : file, file.name);
  return body;
}

type Props = {
  entity: keyof typeof formats;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChooseFile: () => void;
  result: { total_rows: number; imported: number; failed: number; errors: unknown[] } | null;
  onDismiss: () => void;
};

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

export function ImportCsvDialogs({ entity, open, onOpenChange, onChooseFile, result, onDismiss }: Props) {
  const { columns, samples } = formats[entity];
  const headers = columns.map(column => column.name);

  function downloadSample() {
    const csv = [headers, ...samples].map((r) => r.map(csvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${entity}_import_sample.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
                <FileSpreadsheet className="h-4 w-4" />
              </span>
              Import {entity} from CSV
            </DialogTitle>
            <DialogDescription>Use these column names in the first row. Replace the sample data before uploading.</DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto py-1">
            {/* Column guide */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Columns
              </p>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
                {columns.map((c) => (
                  <div key={c.name} className="flex items-start gap-3 px-3 py-2 text-sm">
                    <code className="w-24 sm:w-32 shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                      {c.name}
                    </code>
                    <span className="min-w-0 flex-1 text-slate-600 dark:text-slate-300">{c.note}</span>
                    {c.required && (
                      <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                        Required
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Example */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Example
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="min-w-max text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900/60">
                    <tr>
                      {headers.map((h) => (
                        <th key={h} className="whitespace-nowrap border-b border-slate-200 px-3 py-2 text-left font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {samples.map((row, i) => (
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
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <ul className="list-disc space-y-1 pl-4">
                <li>Save Excel files as <b>CSV UTF-8 (Comma delimited)</b> before uploading.</li>
                <li>Rows missing <b>{columns[0].name}</b> are skipped. Extra columns are ignored.</li>
                <li>Wrap values that contain commas in double quotes, e.g. <code>"Noida, India"</code>.</li>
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
      <Dialog open={!!result} onOpenChange={value => { if (!value) onDismiss(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Import Complete</DialogTitle>
            <DialogDescription>Summary of your {entity} CSV import.</DialogDescription>
          </DialogHeader>
          {result && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-lg border p-3 text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Total Rows</div>
                  <div className="text-xl font-bold mt-1">{result.total_rows}</div>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Imported</div>
                  <div className="text-xl font-bold mt-1 text-green-600">{result.imported}</div>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Failed</div>
                  <div className="text-xl font-bold mt-1 text-red-600">{result.failed}</div>
                </div>
              </div>
              {result.errors.length > 0 && (
                <div className="rounded-lg border p-3 max-h-48 overflow-y-auto">
                  <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Errors (first 20)</div>
                  <ul className="space-y-1 text-sm text-red-600 list-disc list-inside">
                    {result.errors.map((err, i) => (<li key={i}>{String(err)}</li>))}
                  </ul>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => onDismiss()}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
