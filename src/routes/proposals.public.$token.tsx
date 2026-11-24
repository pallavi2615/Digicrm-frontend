import { defineRoute } from "@/lib/router-compat";
import { useMutation, useQuery } from "@/lib/react-data-client";
import { apiFetch } from "@/lib/api";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Loader2, FileText, CalendarClock, CheckCircle2, XCircle, ThumbsUp, ThumbsDown,
} from "lucide-react";

// PUBLIC page — no auth. Path is outside "/_authenticated" on purpose.
export const Route = defineRoute("/proposals/public/$token")({
  head: () => ({ meta: [{ title: "Proposal — DigiCRM AI" }] }),
  component: PublicProposalPage,
});

interface PublicProposal {
  title?: string | null;
  description?: string | null;
  company_name?: string | null;
  contact_name?: string | null;
  lead_name?: string | null;
  amount?: number | string | null;
  currency?: string | null;
  valid_until?: string | null;
  document_content?: string | null;
  terms?: string | null;
  status?: string | null;
}

type Action = "accept" | "decline";

function PublicProposalPage() {
  const { token } = Route.useParams();

  const [dialog, setDialog] = useState<Action | null>(null);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  // status after the client responded (works even if the API response omits `status`)
  const [responded, setResponded] = useState<"accepted" | "declined" | null>(null);

  const { data, isLoading, error: loadError } = useQuery({
    queryKey: ["public-proposal", token],
    queryFn: () => apiFetch<PublicProposal>(`/api/v1/proposals/public/${token}`),
    retry: false,
  });

  const respond = useMutation({
    mutationFn: (action: Action) =>
      apiFetch(`/api/v1/proposals/public/${token}/${action}`, {
        method: "POST",
        body: JSON.stringify({
          name: name.trim() || null,
          comment: comment.trim() || null,
        }),
      }),
    onSuccess: (_res, action) => {
      setResponded(action === "accept" ? "accepted" : "declined");
      setDialog(null);
      setError(null);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Something went wrong. Please try again."),
  });

  const openDialog = (a: Action) => {
    setError(null);
    setComment("");
    setDialog(a);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (loadError || !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 px-4 text-center">
        <FileText className="h-10 w-10 text-muted-foreground" />
        <h1 className="text-xl font-semibold">Proposal not found</h1>
        <p className="text-sm text-muted-foreground">This link may be invalid or expired.</p>
      </div>
    );
  }

  const status = responded ?? data.status ?? "";
  const isFinal = status === "accepted" || status === "declined";

  const amount = Number(data.amount ?? 0);
  const money = amount > 0
    ? new Intl.NumberFormat("en-IN", { style: "currency", currency: data.currency || "INR", maximumFractionDigits: 0 }).format(amount)
    : null;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-3xl space-y-4">
        {/* Result banner */}
        {isFinal && (
          <div
            className={`flex items-center gap-3 rounded-2xl border p-4 text-sm font-medium ${
              status === "accepted"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            }`}
          >
            {status === "accepted" ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <XCircle className="h-5 w-5 shrink-0" />}
            {status === "accepted"
              ? "Thank you! You have accepted this proposal. The team has been notified."
              : "You have declined this proposal. The team has been notified."}
          </div>
        )}

        <div className="rounded-2xl border bg-white p-6 shadow-sm dark:bg-slate-900">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {data.company_name || "Proposal"}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{data.title || "Proposal"}</h1>
          {(data.contact_name || data.lead_name) && (
            <p className="mt-1 text-sm text-muted-foreground">Prepared for {data.contact_name || data.lead_name}</p>
          )}

          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            {money && (
              <span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                {money}
              </span>
            )}
            {data.valid_until && (
              <span className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                <CalendarClock className="h-3.5 w-3.5" />
                Valid until {new Date(data.valid_until).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
              </span>
            )}
          </div>
        </div>

        {data.description && (
          <div className="rounded-2xl border bg-white p-6 text-sm shadow-sm dark:bg-slate-900">
            <p className="whitespace-pre-wrap">{data.description}</p>
          </div>
        )}

        {data.document_content && (
          <div className="rounded-2xl border bg-white p-6 text-sm shadow-sm dark:bg-slate-900">
            <p className="whitespace-pre-wrap">{data.document_content}</p>
          </div>
        )}

        {data.terms && (
          <div className="rounded-2xl border bg-white p-6 text-sm shadow-sm dark:bg-slate-900">
            <h2 className="mb-2 font-semibold">Terms</h2>
            <p className="whitespace-pre-wrap text-muted-foreground">{data.terms}</p>
          </div>
        )}

        {/* Accept / Decline */}
        {!isFinal && (
          <div className="flex flex-col gap-3 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row sm:justify-end dark:bg-slate-900">
            <Button
              variant="outline"
              className="h-11 rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800 dark:border-rose-500/40 dark:text-rose-300 dark:hover:bg-rose-500/10"
              onClick={() => openDialog("decline")}
            >
              <ThumbsDown className="mr-2 h-4 w-4" /> Decline
            </Button>
            <Button
              className="h-11 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={() => openDialog("accept")}
            >
              <ThumbsUp className="mr-2 h-4 w-4" /> Accept proposal
            </Button>
          </div>
        )}
      </div>

      {/* Confirm dialog */}
      <Dialog open={!!dialog} onOpenChange={(o) => { if (!o && !respond.isPending) setDialog(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{dialog === "accept" ? "Accept this proposal?" : "Decline this proposal?"}</DialogTitle>
            <DialogDescription>
              {dialog === "accept"
                ? "The team will be notified right away that you accepted."
                : "The team will be notified that you declined. You can add a reason below."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-1">
            {dialog === "accept" && (
              <div className="space-y-1.5">
                <Label htmlFor="resp-name">Your name <span className="text-xs text-muted-foreground">(optional)</span></Label>
                <Input id="resp-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" maxLength={120} />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="resp-comment">
                {dialog === "accept" ? "Comment" : "Reason"} <span className="text-xs text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="resp-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={1000}
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>

          <DialogFooter>
            <Button variant="outline" disabled={respond.isPending} onClick={() => setDialog(null)}>Cancel</Button>
            <Button
              disabled={respond.isPending}
              className={dialog === "accept" ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-rose-600 text-white hover:bg-rose-700"}
              onClick={() => dialog && respond.mutate(dialog)}
            >
              {respond.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {dialog === "accept" ? "Yes, accept" : "Yes, decline"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}