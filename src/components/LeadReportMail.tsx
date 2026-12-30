import { useState } from "react";
import { ArrowRight, Clock, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { apiFetch } from "@/lib/api";
import { useQuery } from "@/lib/react-data-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";

const endpoint = "/api/v1/automation/lead-report";
const options = {
  weekly: ["Weekly", "Every Monday"],
  biweekly: ["Biweekly", "Every other Monday (14 days)"],
  monthly: ["Monthly", "First day of each month"],
  half_yearly: ["Half-yearly", "1 January and 1 July"],
  yearly: ["Yearly", "1 January"],
} as const;
type Frequency = keyof typeof options;
type Schedule = {
  email: string;
  frequency: Frequency;
  enabled: boolean;
  zone: string;
  tenant_zone: string;
  state: string;
  last_sent?: string;
  preview: Partial<Record<Frequency, string>>;
  check_at?: string;
};

export function LeadReportMail() {
  const { user, hasRole, isSuperAdmin, loading } = useAuth();
  if (loading || !user || isSuperAdmin || !hasRole("admin")) return null;
  return <ReportSettings key={user.id} account={String(user.id)} />;
}

function ReportSettings({ account }: { account: string }) {
  const { data, error, refetch } = useQuery({
    queryKey: ["lead-report-mail", account],
    queryFn: () => apiFetch<Schedule>(endpoint),
    refetchInterval: 60000,
    retry: false,
  });
  const [draft, setDraft] = useState<Frequency | null>(null);
  const [busy, setBusy] = useState(false);
  if (!data) return <p className="text-sm text-muted-foreground" role="status">
    {error ? (error as Error).message : "Loading report schedule…"}
  </p>;
  const schedule = data;
  const format = (value: string) => new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium", timeStyle: "short", timeZone: schedule.zone,
  });
  async function submit(action: "save" | "off" | "test") {
    if (busy) return;
    setBusy(true);
    try {
      if (action === "test") {
        await apiFetch(endpoint + "/test", { method: "POST" });
        toast.success("Test report submitted to your mail server.");
      } else {
        await apiFetch(endpoint, {
          method: "PUT",
          body: JSON.stringify({ enabled: action === "save", frequency: draft ?? schedule.frequency }),
        });
        setDraft(null);
        await refetch();
        toast.success(action === "off" ? "Report emails disabled" : "Report schedule saved");
      }
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="shadow-card">
      <CardContent className="p-4 flex items-center gap-4">
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
          schedule.enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
        }`}>
          <Zap className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold">Mail the Report</h4>
            <Badge variant={schedule.enabled ? "default" : "secondary"} className="text-[10px]">
              {schedule.enabled ? "Active" : "Paused"}
            </Badge>
            <Badge variant="outline" className="text-[10px] gap-1">
              <Clock className="h-2.5 w-2.5" /> Scheduled
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Email the executive lead performance report as an Excel file
          </p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-muted">
              {schedule.enabled ? options[schedule.frequency][0] : "Reporting period ends"}
            </span>
            <ArrowRight className="h-3 w-3" />
            <span className="px-2 py-0.5 rounded bg-muted break-all">
              {schedule.enabled ? schedule.email : "Email report to admin"}
            </span>
          </div>
          {schedule.enabled && <>
            <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
              {schedule.state}
              {schedule.check_at && schedule.state !== "Sending" && ` · Next delivery attempt: ${format(schedule.check_at)}`}
              {schedule.last_sent && ` · Last sent: ${format(schedule.last_sent)}`}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button variant="outline" size="sm" disabled={busy} onClick={() => setDraft(schedule.frequency)}>Edit schedule</Button>
              <Button variant="outline" size="sm" disabled={busy} onClick={() => submit("test")}>Send test report</Button>
            </div>
          </>}
        </div>
        <Switch aria-label="Mail the Report" checked={schedule.enabled} disabled={busy}
          onCheckedChange={on => on ? setDraft(schedule.frequency) : void submit("off")} />
        <Dialog open={draft !== null} onOpenChange={open => { if (!open && !busy) setDraft(null); }}>
          <DialogContent aria-describedby={undefined} className="max-h-[90vh] overflow-y-auto sm:max-w-md">
            <DialogTitle>Mail the Report</DialogTitle>
            <fieldset className="grid gap-2" disabled={busy}>
              <legend className="mb-2 text-sm font-medium">Report frequency</legend>
              {(Object.keys(options) as Frequency[]).map(key => (
                <label key={key} className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 has-[:checked]:border-primary">
                  <input type="radio" name="lead-mail-frequency" checked={draft === key} onChange={() => setDraft(key)} />
                  <span className="text-sm font-medium">{options[key][0]}
                    <span className="block text-xs font-normal text-muted-foreground">{options[key][1]}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            <p className="text-sm text-muted-foreground">
              {draft && schedule.preview[draft]
                ? "Next delivery: " + new Date(schedule.preview[draft]!).toLocaleString("en-IN", {
                    dateStyle: "medium", timeStyle: "short", timeZone: schedule.tenant_zone,
                  })
                : "Set a valid tenant timezone before enabling reports."}
            </p>
            <DialogFooter>
              <Button variant="outline" disabled={busy} onClick={() => setDraft(null)}>Cancel</Button>
              <Button disabled={busy || !draft || !schedule.preview[draft]} onClick={() => submit("save")}>{schedule.enabled ? "Save changes" : "Save & enable"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
