
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useEffect, useRef, useState } from "react";

import {
  Mail,
  RefreshCw,
  Send,
} from "lucide-react";

import {
  api,
  fmtDateTime,
} from "@/lib/fintech-api";

import {
  btnGhost,
  btnPrimary,
  ErrorBox,
  inputCls,
  Loading,
  Modal,
} from "@/components/fintech/ui";


// =========================================================
// TYPES
// =========================================================

type Document = {
  id: number;
  file_name: string | null;
  doc_type: string;
  status: string;
  file_size: number | null;
  selectable: boolean;
};

type Preview = {
  lender_id: number | null;
  lender_name: string | null;
  recipient: string | null;
  can_send: boolean;
  targets: { id: number; name: string; status: string }[];
  bank_status: string | null;
  subject: string;
  body: string;
  documents: Document[];
};

type EmailRecord = {
  id: number;
  lender_name: string;
  recipient: string;
  subject: string;
  body: string;

  attachments: {
    id: number;
    file_name: string;
    size: number;
  }[];

  status: string;
  sender_name: string;
  created_at: string;
  sent_at: string | null;
  error: string | null;
};

const LIMIT = 15 * 1024 * 1024;


// Generate UUID.
// Also works with LAN HTTP development environments.

function requestId() {

  const bytes = crypto.getRandomValues(
    new Uint8Array(16)
  );

  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;

  const hex = Array.from(
    bytes,
    b => b.toString(16).padStart(2, "0")
  ).join("");

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}


// =========================================================
// BANKER EMAIL COMPONENT
// =========================================================

export function BankerEmailTab({
  loanId, initialLenderId, onSent,
}: {
  loanId: number; initialLenderId?: number; onSent?: () => void;
}) {

  const base = `/loans/${loanId}/banker-emails`;
  const [target, setTarget] = useState<number | undefined>(initialLenderId);

  const [preview, setPreview] =
    useState<Preview | null>(null);

  const [history, setHistory] =
    useState<EmailRecord[]>([]);

  const [subject, setSubject] = useState("");

  const [body, setBody] = useState("");

  const [selected, setSelected] =
    useState<number[]>([]);

  const [confirmed, setConfirmed] =
    useState(false);

  const [review, setReview] = useState(false);

  const [busy, setBusy] = useState(false);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [result, setResult] = useState("");

  const [refresh, setRefresh] = useState(0);

  const inFlight = useRef(false);

  const attempt = useRef<string | null>(null);

  const [uncertain, setUncertain] =
    useState(false);


  // =======================================================
  // FETCH EMAIL PREVIEW AND HISTORY
  // =======================================================

  useEffect(() => {

    let active = true;

    setLoading(true);
    setError("");

    Promise.all([
      api<Preview>(`${base}/preview`, { query: { lender_id: target } }),
      api<EmailRecord[]>(base),
    ])

      .then(([p, h]) => {

        if (!active) return;

        setPreview(p);
        setHistory(h);

        setSubject(p.subject);
        setBody(p.body);

        setSelected(p.bank_status === "draft" ? p.documents.filter(d=>d.selectable).map(d=>d.id) : []);
        setConfirmed(false);
        setReview(false);
      })

      .catch(e => {

        if (active) {
          setPreview(null);
          setError(e.message);
        }
      })

      .finally(() => {

        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };

  }, [base, refresh, target]);


  // =======================================================
  // DOCUMENT SELECTION
  // =======================================================

  const chosen =
    preview?.documents.filter(
      d => selected.includes(d.id)
    ) ?? [];

  const size = chosen.reduce(
    (n, d) => n + (d.file_size ?? 0),
    0
  );

  const valid =
    !!preview?.can_send &&
    !!subject.trim() &&
    !!body.trim() &&
    selected.length > 0 &&
    selected.length <= 20 &&
    size <= LIMIT;


  function toggle(id: number) {

    setSelected(old =>
      old.includes(id)
        ? old.filter(x => x !== id)
        : [...old, id]
    );
  }


  // =======================================================
  // SEND EMAIL API
  // =======================================================

  async function send() {

    if (
      !preview ||
      !valid ||
      !confirmed ||
      inFlight.current
    ) {
      return;
    }

    inFlight.current = true;

    setBusy(true);
    setError("");
    setResult("");

    const id = attempt.current ?? requestId();

    attempt.current = id;

    try {

      const row = await api<EmailRecord>(base, {

        method: "POST",

        body: {
          request_id: id,
          lender_id: preview.lender_id,
          recipient: preview.recipient,
          subject,
          body,
          document_ids: selected,
          confirmed: true,
        },
      });

      // Update email history
      setHistory(old => [
        row,
        ...old.filter(r => r.id !== row.id),
      ]);

      setReview(false);
      setConfirmed(false);

      attempt.current = null;

      if (row.status === "sent") {

        setResult(
          "Email accepted by the SMTP server."
        );

        setSelected([]);
        setUncertain(false);
        onSent?.();
        setRefresh(x=>x+1);

      } else if (row.status === "failed") {

        setError(
          row.error ?? "Email was not sent."
        );

        setUncertain(false);

      } else {

        setError(
          row.error ??
          "Email outcome is not confirmed. Check the sender mailbox before starting another email."
        );

        setUncertain(true);
      }

    } catch (e: any) {

      // Retry uses the same request ID
      setError(
        e.message || "Could not confirm email outcome."
      );

      setUncertain(true);
      setReview(false);
      setConfirmed(false);

    } finally {

      inFlight.current = false;
      setBusy(false);
    }
  }


  function reset() {

    if (
      uncertain &&
      !window.confirm(
        "Check the email history and sender mailbox first. Start a new email only if it will not duplicate a previous send."
      )
    ) {
      return;
    }

    attempt.current = null;

    setUncertain(false);
    setResult("");
    setRefresh(x => x + 1);
  }

  const locked = busy || uncertain;


  // =======================================================
  // UI
  // =======================================================

  return (

    <div className="space-y-4">

      {/* Header */}

      <div className="flex items-center justify-between gap-2">

        <h3 className="text-sm font-semibold flex items-center gap-2">

          <Mail className="h-4 w-4" />

          Banker emails

        </h3>

        <button
          type="button"
          className={btnGhost}
          disabled={busy || loading}
          onClick={reset}
        >

          <RefreshCw className="h-3.5 w-3.5" />

          Reload

        </button>

      </div>

      {loading && <Loading />}

      {error && <ErrorBox message={error} />}

      {result && (
        <p
          role="status"
          className="text-sm text-emerald-600"
        >
          {result}
        </p>
      )}


      {/* Email Form */}

      {!loading && preview && (

        <div className="rounded-xl border p-3 space-y-3">

          {/* Banker Details */}

          <div>

            <p className="text-xs text-muted-foreground">
              Bank application / banker
            </p>

            <SearchableNativeSelect className={inputCls + " mt-1"} value={preview.lender_id ?? ""} disabled={locked || loading} onChange={e=>{setTarget(Number(e.target.value)); setResult("");}}>
              {!preview.targets.length && <option value="">No bank applications</option>}
              {preview.targets.map(b=><option key={b.id} value={b.id}>{b.name} · {b.status === "draft" ? "Ready to send" : b.status.replaceAll("_", " ")}</option>)}
            </SearchableNativeSelect>

            <p className="text-sm break-all">
              {preview.recipient || "No banker email configured"}
            </p>

          </div>

          {!preview.can_send && (

            <p className="text-xs text-amber-600">

              Add a bank application and configure its banker email before sending.

            </p>
          )}


          {/* Email Subject */}

          <label className="block text-xs font-medium">

            Subject

            <input
              className={inputCls + " mt-1"}
              value={subject}
              maxLength={250}
              disabled={locked}
              onChange={e => setSubject(e.target.value)}
            />

          </label>


          {/* Email Body */}

          <label className="block text-xs font-medium">

            Message

            <textarea
              className="mt-1 w-full rounded-lg border bg-background p-2 text-sm min-h-60"
              value={body}
              maxLength={15000}
              disabled={locked}
              onChange={e => setBody(e.target.value)}
            />

          </label>


          {/* Document Selection */}

          <div className="space-y-2">

            <div className="flex items-center justify-between gap-2">

              <p className="text-xs font-semibold">
                Select attachments
              </p>

              <button
                type="button"
                className="text-xs text-primary disabled:opacity-50"
                disabled={locked}
                onClick={() => setSelected([])}
              >
                Clear
              </button>

            </div>

            {preview.documents.length === 0 && (

              <p className="text-xs text-muted-foreground">
                Upload documents in the Docs tab first.
              </p>

            )}

            {preview.documents.map(d => (

              <label
                key={d.id}
                className="flex gap-2 items-start border rounded-lg p-2 text-xs"
              >

                <input
                  type="checkbox"
                  className="mt-1"
                  disabled={locked || !d.selectable}
                  checked={selected.includes(d.id)}
                  onChange={() => toggle(d.id)}
                />

                <span className="min-w-0 flex-1">

                  <span className="block break-all font-medium">
                    {d.file_name || d.doc_type}
                  </span>

                  <span className="text-muted-foreground">

                    {d.status}

                    {!d.selectable
                      ? " · unavailable for sending"
                      : ""
                    }

                  </span>

                </span>

              </label>

            ))}

            <p className="text-xs text-muted-foreground">

              {selected.length} selected

              {" · "}

              {(size / 1024 / 1024).toFixed(2)} MiB / 15 MiB

              {" · max 20 files"}

            </p>

          </div>


          {/* Review Button */}

          <button
            type="button"
            className={btnPrimary + " w-full"}
            disabled={
              !valid ||
              busy ||
              (uncertain && !attempt.current)
            }
            onClick={() => {
              setConfirmed(false);
              setReview(true);
            }}
          >

            <Send className="h-4 w-4" />

            {uncertain
              ? "Check / retry same request"
              : "Review and send"
            }

          </button>

        </div>
      )}


      {/* Email History */}

      <div className="space-y-2">

        <h4 className="text-sm font-semibold">
          Email history
        </h4>

        {!loading && history.length === 0 && (

          <p className="text-xs text-muted-foreground">
            No emails recorded yet.
          </p>

        )}

        {history.map(r => (

          <details
            key={r.id}
            className="rounded-lg border p-3 text-xs space-y-2"
          >

            <summary className="cursor-pointer">

              <span className="font-medium break-words">
                {r.subject}
              </span>

              <span
                className={`ml-2 font-medium ${
                  r.status === "sent"
                    ? "text-emerald-600"
                    : r.status === "failed"
                    ? "text-red-600"
                    : "text-amber-600"
                }`}
              >

                {r.status}

              </span>

            </summary>

            <p className="break-all">
              To: {r.recipient}
            </p>

            <p>

              By: {r.sender_name}

              {" · "}

              {fmtDateTime(r.sent_at || r.created_at)}

            </p>

            <p className="whitespace-pre-wrap break-words">
              {r.body}
            </p>

            <p className="font-medium">
              Attachments ({r.attachments.length})
            </p>

            {r.attachments.map(a => (

              <p
                key={a.id}
                className="break-all text-muted-foreground"
              >
                {a.file_name}
              </p>

            ))}

            {r.error && (

              <p className="text-amber-600">
                {r.error}
              </p>

            )}

          </details>

        ))}

      </div>


      {/* Confirmation Modal */}

      <Modal
        open={review}
        onClose={() => {
          if (!busy) setReview(false);
        }}
        title="Confirm email to banker"

        footer={
          <>

            <button
              type="button"
              className={btnGhost}
              disabled={busy}
              onClick={() => setReview(false)}
            >
              Cancel
            </button>

            <button
              type="button"
              className={btnPrimary}
              disabled={!confirmed || busy || !valid}
              onClick={send}
            >

              {busy ? "Sending..." : "Confirm & Send"}

            </button>

          </>
        }
      >

        <p className="text-sm break-all">

          <strong>To:</strong> {preview?.recipient}

        </p>

        <p className="text-sm break-words">

          <strong>Subject:</strong> {subject}

        </p>

        <div className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words text-xs rounded border p-2">

          {body}

        </div>

        <p className="text-sm font-medium">

          Attachments ({chosen.length})

        </p>

        {chosen.map(d => (

          <p
            key={d.id}
            className="text-xs break-all"
          >
            {d.file_name || d.doc_type}
          </p>

        ))}

        <label className="flex gap-2 text-sm items-start">

          <input
            type="checkbox"
            checked={confirmed}
            disabled={busy}
            onChange={e => setConfirmed(e.target.checked)}
          />

          I have verified the recipient and am authorised
          to share these client documents.

        </label>

      </Modal>

    </div>
  );
}
