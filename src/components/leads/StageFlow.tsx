import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";
import { useQueryClient } from "@/lib/react-data-client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { LeadQualificationDialog } from "./LeadQualificationDialog";
import { ChevronDown, Eye } from "lucide-react";

export type Move = {
  id: number;
  target: string;
  label: string;
  initialAmount?: string;
};
const priced = ["contacted", "qualified", "proposal_sent", "won"];
const stages = [
  "new",
  "attempt_to_call",
  "call_again",
  "contacted",
  "qualified",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
];
const title = (s: string) =>
  s.replace(/_/g, " ").replace(/\b\w/g, (x) => x.toUpperCase());
function encode(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(new Error("Cannot read file"));
    reader.readAsDataURL(file);
  });
}
export function StageFlow({
  move,
  close,
  pipeline = false,
}: {
  move: Move;
  close: (advance: boolean) => void;
  pipeline?: boolean;
}) {
  const { id, target, label } = move;
  const [lead, setLead] = useState<any>();
  const [step, setStep] = useState(
    target === "qualified" ? "qualify" : target === "won" ? "docs" : "remark",
  );
  const [answers, setAnswers] = useState<any>();
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [files, setFiles] = useState<Record<string, File>>({});
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    apiFetch<any>("/api/v1/leads/" + id)
      .then((l) => {
        if (active) {
          setLead(l);
          setAmount(
            move.initialAmount ??
              (Number(l.estimated_value) > 0 ? String(l.estimated_value) : ""),
          );
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id]);
  const pricedTarget = priced.includes(target);
  const current = lead?.status || "new";
  async function save(only: boolean) {
    if (busy || !lead) return;
    const status = only ? current : target;
    const showAmount = pricedTarget || priced.includes(current);
    if (
      showAmount &&
      (amount || pricedTarget || priced.includes(status)) &&
      (!/^\d{1,12}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0)
    )
      return toast.error(
        "Enter a positive amount with up to two decimal places.",
      );
    if (
      only &&
      !remark.trim() &&
      (!showAmount ||
        !amount ||
        Number(amount) === Number(lead.estimated_value))
    )
      return toast.error("Enter a remark or change the amount.");
    setBusy(true);
    try {
      const documents: Record<string, unknown> = {};
      if (!only)
        for (const [key, file] of Object.entries(files)) {
          if (file.size > 5242880) throw new Error("Maximum file size is 5 MB");
          documents[key] = { name: file.name, data: await encode(file) };
        }
      await apiFetch(
        pipeline
          ? "/api/v1/pipeline/deals/" + id + "/stage"
          : "/api/v1/leads/" + id + "/status",
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
            expected_status: current,
            save_only: only,
            remark,
            amount: showAmount && amount ? amount : undefined,
            documents,
            qualification: only ? undefined : answers,
          }),
        },
      );
      toast.success(only ? "Saved under " + title(current) : "Saved " + label);
      await qc.invalidateQueries();
      close(true);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (lead && step === "qualify")
    return (
      <LeadQualificationDialog
        open
        lead={lead}
        onOpenChange={(o) => {
          if (!o) close(false);
        }}
        onNext={(data) => {
          setAnswers(data);
          setStep("remark");
        }}
      />
    );
  return (
    <Dialog
      open
      onOpenChange={(o) => {
        if (!o && !busy) close(false);
      }}
    >
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogTitle>
          {step === "docs" ? "Won Details" : label + " · Status update"}
        </DialogTitle>
        <DialogDescription>
          {error ||
            (!lead
              ? "Loading lead…"
              : (lead.name || lead.email) +
                " · " +
                title(current) +
                " → " +
                label)}
        </DialogDescription>
        {lead &&
          (step === "docs" ? (
            <>
              <p className="text-sm">
                All documents are optional. PDF, JPEG or PNG up to 5 MB each.
              </p>
              {["GST", "PAN", "CIO"].map((k) => (
                <label key={k} className="text-sm font-medium">
                  {k}
                  <Input
                    key={files[k]?.name || "empty"}
                    className={files[k] ? "hidden" : ""}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      const next = { ...files };
                      delete next[k];
                      if (file && file.size <= 5242880) next[k] = file;
                      else if (file) {
                        toast.error("Maximum file size is 5 MB");
                        e.target.value = "";
                      }
                      setFiles(next);
                    }}
                  />
                  {files[k] && (
                    <span className="flex items-center gap-2">
                      <span className="truncate">{files[k].name}</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.preventDefault();
                          const next = { ...files };
                          delete next[k];
                          setFiles(next);
                        }}
                      >
                        Remove
                      </Button>
                    </span>
                  )}
                </label>
              ))}
              <DialogFooter>
                <Button variant="outline" onClick={() => close(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setStep("remark")}>Next</Button>
              </DialogFooter>
            </>
          ) : (
            <>
              {(pricedTarget || priced.includes(current)) && (
                <label className="text-sm">
                  Amount {pricedTarget ? "*" : "(current)"}
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </label>
              )}
              <label className="text-sm">
                Remarks
                <Textarea
                  autoFocus
                  value={remark}
                  maxLength={4000}
                  rows={4}
                  placeholder="Why is this lead at this stage?"
                  onChange={(e) => setRemark(e.target.value)}
                />
              </label>
              <p className="text-xs text-muted-foreground">
                Save Remark updates {title(current)} without moving the lead.
                Only confirmation submits qualification or documents.
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  disabled={busy}
                  variant="outline"
                  onClick={() => save(true)}
                >
                  Save Remark
                </Button>
                <Button disabled={busy} onClick={() => save(false)}>
                  Change to {label}
                </Button>
              </div>
            </>
          ))}
      </DialogContent>
    </Dialog>
  );
}

export function StageHistory({ p }: { p: any }) {
  const [expanded, setExpanded] = useState("");
  const current = p.status || "new";
  const visible = stages.includes(current)
    ? stages
        .slice(0, stages.indexOf(current) + 1)
        .filter((k) => current !== "lost" || k !== "won")
    : [current];
  return (
    <div className="divide-y">
      {visible.map((k) => {
        const entries = (p.events ?? []).filter((e: any) => e.stage === k);
        return (
          <div key={k} className="group py-1">
            <button
              type="button"
              aria-expanded={expanded === k}
              onClick={() => setExpanded(expanded === k ? "" : k)}
              className="flex w-full items-center justify-between py-2 text-sm font-medium"
            >
              {p.stage_labels?.[k] || title(k)}
              {current === k && (
                <span className="ml-auto mr-2 text-xs text-primary">
                  Current
                </span>
              )}
              <ChevronDown size={15} />
            </button>
            <div
              className={expanded === k ? "block" : "hidden group-hover:block"}
            >
              {entries.length ? (
                entries.map((e: any) => (
                  <div
                    key={e.id}
                    className="mb-2 rounded-lg bg-muted/50 p-3 text-sm"
                  >
                    <div className="whitespace-pre-wrap break-words">
                      {e.remark || "No remark"}
                    </div>
                    {e.amount != null && (
                      <div className="font-medium">
                        Amount · {Number(e.amount).toLocaleString("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                      </div>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {e.actor} · {new Date(e.recorded_at).toLocaleString()}
                    </span>
                  </div>
                ))
              ) : (
                <p className="pb-2 text-xs text-muted-foreground">
                  No recorded updates
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
type LeadNote = { id: number | "original"; body: string; created_at: string };

export function EditableNotes({ p, allowed }: { p: any; allowed: boolean }) {
  const [editing, setEditing] = useState<LeadNote["id"] | "new" | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const notes: LeadNote[] = [...(p.notes ?? [])];
  if (p.message) notes.push({ id: "original", body: p.message, created_at: p.created_at });

  async function save() {
    if (!allowed || busy || editing === null || !draft.trim()) return;
    setBusy(true);
    try {
      const base = "/api/v1/leads/" + p.id;
      const path = editing === "original" ? "" : editing === "new" ? "/notes" : "/notes/" + editing;
      await apiFetch(base + path, {
        method: editing === "new" ? "POST" : "PUT",
        body: JSON.stringify(editing === "original" ? { message: draft.trim() } : { body: draft.trim() }),
      });
      setEditing(null);
      await qc.invalidateQueries();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const editor = (
    <div>
      <Textarea autoFocus aria-label="Note" value={draft} disabled={busy}
        maxLength={editing === "original" ? undefined : 20000}
        onChange={e => setDraft(e.target.value)} />
      <div className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={() => setEditing(null)}>Cancel</Button>
        <Button type="button" disabled={busy || !draft.trim()} onClick={save}>Save</Button>
      </div>
    </div>
  );
  return (
    <div className="space-y-3">
      {allowed && editing === null && (
        <Button type="button" size="sm" disabled={busy} onClick={() => { setDraft(""); setEditing("new"); }}>
          New Note
        </Button>
      )}
      {editing === "new" && editor}
      {!notes.length && editing === null && <p className="text-sm text-muted-foreground">No notes yet</p>}
      {notes.map(note => (
        <div key={note.id} className="border-t pt-2">
          <div className="mb-1 text-xs text-muted-foreground">
            {note.id === "original" && "Lead created · "}
            {new Date(note.created_at).toLocaleString()}
          </div>
          {editing === note.id ? editor : (
            <button type="button" className="w-full text-left text-sm whitespace-pre-wrap break-words"
              disabled={!allowed || busy || editing !== null}
              onClick={() => { setDraft(note.body); setEditing(note.id); }}>
              {note.body}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
export function WonFiles({ p }: { p: any }) {
  const [preview, setPreview] = useState<{
    url: string;
    name: string;
    mime: string;
  } | null>(null);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview.url);
    },
    [preview],
  );
  async function peek(doc: any) {
    try {
      const { mime, data } = await apiFetch<any>(
        "/api/v1/leads/" + p.id + "/won-files/" + doc.id,
      );
      const blob = new Blob(
        [Uint8Array.from(atob(data), (c) => c.charCodeAt(0))],
        { type: mime },
      );
      setPreview({ url: URL.createObjectURL(blob), name: doc.filename, mime });
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  return (
    <>
      {p.documents?.length
        ? p.documents.map((doc: any) => (
            <button
              key={doc.id}
              onClick={() => peek(doc)}
              className="flex w-full items-center gap-3 py-2 text-sm"
            >
              <strong>{doc.kind}</strong>
              <span className="truncate">{doc.filename}</span>
              <Eye size={16} className="ml-auto shrink-0" />
            </button>
          ))
        : "No documents submitted"}
      {preview && (
        <Dialog open onOpenChange={() => setPreview(null)}>
          <DialogContent className="sm:max-w-3xl">
            <DialogTitle className="truncate">{preview.name}</DialogTitle>
            {preview.mime === "application/pdf" ? (
              <iframe
                title={preview.name}
                src={preview.url}
                className="h-[65vh] w-full"
              />
            ) : (
              <img
                alt={preview.name}
                src={preview.url}
                className="max-h-[65vh] mx-auto"
              />
            )}
            <a href={preview.url} download={preview.name}>
              Download
            </a>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
