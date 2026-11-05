// // src/routes/_authenticated/fintech.kyc.tsx — document verification queue across all applications
// import { useCallback, useEffect, useState } from "react";
// import { defineRoute } from "@/lib/router-compat";
// import { Download, Check, Ban, ChevronDown } from "lucide-react";
// import { api, downloadKyc, DOC_TYPES, KycListItem, fmtDate, label } from "@/lib/fintech-api";
// import {
//   PageHeader, Card, StatusBadge, Loading, Empty, ErrorBox, PromptModal, inputCls, btnGhost, th, td,
// } from "@/components/fintech/ui";

// export const Route = defineRoute("/_authenticated/fintech/kyc")({
//   head: () => ({ meta: [{ title: "KYC Queue — Fintech DSA" }] }),
//   component: KycQueuePage,
// });

// const PAGE = 50;

// function KycQueuePage() {
//   const [status, setStatus] = useState("pending");
//   const [docType, setDocType] = useState("");
//   const [rows, setRows] = useState<KycListItem[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [more, setMore] = useState(false);
//   const [err, setErr] = useState("");
//   const [rejectId, setRejectId] = useState<number | null>(null);

//   const fetchPage = useCallback(async (skip: number, replace: boolean) => {
//     setLoading(true); setErr("");
//     try {
//       const data = await api<KycListItem[]>("/kyc", { query: { status, doc_type: docType, skip, limit: PAGE } });
//       setRows((p) => (replace ? data : [...p, ...data]));
//       setMore(data.length === PAGE);
//     } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
//   }, [status, docType]);
//   useEffect(() => { fetchPage(0, true); }, [fetchPage]);

//   const applyResult = (u: KycListItem) =>
//     setRows((p) => (status && u.status !== status ? p.filter((r) => r.id !== u.id) : p.map((r) => (r.id === u.id ? { ...r, ...u } : r))));

//   async function verify(id: number) {
//     try { applyResult(await api<KycListItem>(`/kyc/${id}/verify`, { method: "PATCH", body: { status: "verified" } })); }
//     catch (e: any) { setErr(e.message); }
//   }

//   return (
//     <div className="p-6 space-y-5">
//       <PageHeader title="KYC Queue" subtitle="Verify or reject documents uploaded across all applications" />
//       <Card>
//         <div className="p-4 border-b flex flex-wrap gap-2">
//           <select className={inputCls + " !w-auto"} value={status} onChange={(e) => setStatus(e.target.value)}>
//             <option value="">All statuses</option>
//             <option value="pending">Pending</option><option value="verified">Verified</option><option value="rejected">Rejected</option>
//           </select>
//           <select className={inputCls + " !w-auto"} value={docType} onChange={(e) => setDocType(e.target.value)}>
//             <option value="">All document types</option>
//             {DOC_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
//           </select>
//         </div>
//         {err && <div className="p-4"><ErrorBox message={err} /></div>}
//         <div className="overflow-x-auto">
//           <table className="w-full">
//             <thead className="bg-muted/40"><tr>
//               <th className={th}>Applicant</th><th className={th}>Application #</th><th className={th}>Document</th>
//               <th className={th}>File</th><th className={th}>Uploaded</th><th className={th}>Status</th><th className={th} />
//             </tr></thead>
//             <tbody>
//               {rows.map((r) => (
//                 <tr key={r.id} className="border-t hover:bg-muted/40">
//                   <td className={td + " font-medium"}>{r.applicant_name ?? "—"}</td>
//                   <td className={td + " font-mono text-xs"}>{r.application_number}</td>
//                   <td className={td}>{r.doc_label || label(r.doc_type)}</td>
//                   <td className={td + " text-muted-foreground max-w-[200px] truncate"}>{r.file_name}</td>
//                   <td className={td + " text-muted-foreground"}>{fmtDate(r.created_at)}</td>
//                   <td className={td}>
//                     <StatusBadge status={r.status} />
//                     {r.rejection_reason && <p className="text-[11px] text-red-600 mt-0.5 whitespace-normal max-w-[180px]">{r.rejection_reason}</p>}
//                   </td>
//                   <td className={td}>
//                     <div className="flex gap-1.5">
//                       <button className={btnGhost + " !h-8 !px-2.5 text-xs"} onClick={() => downloadKyc(r.id, r.file_name ?? "document").catch((e) => setErr(e.message))}><Download className="h-3.5 w-3.5" />View</button>
//                       {r.status === "pending" && (<>
//                         <button className={btnGhost + " !h-8 !px-2.5 text-xs text-emerald-600"} onClick={() => verify(r.id)}><Check className="h-3.5 w-3.5" />Verify</button>
//                         <button className={btnGhost + " !h-8 !px-2.5 text-xs text-red-600"} onClick={() => setRejectId(r.id)}><Ban className="h-3.5 w-3.5" />Reject</button>
//                       </>)}
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//           {loading && <Loading />}
//           {!loading && rows.length === 0 && <Empty text={status === "pending" ? "Nothing waiting for verification 🎉" : "No documents found"} />}
//         </div>
//         {more && !loading && (
//           <div className="p-3 border-t flex justify-end">
//             <button className={btnGhost} onClick={() => fetchPage(rows.length, false)}>Load More <ChevronDown className="h-4 w-4" /></button>
//           </div>
//         )}
//       </Card>

//       <PromptModal
//         open={rejectId !== null} title="Reject document" label="Reason for rejection" submitLabel="Reject"
//         onClose={() => setRejectId(null)}
//         onSubmit={async (reason) => {
//           const u = await api<KycListItem>(`/kyc/${rejectId}/verify`, { method: "PATCH", body: { status: "rejected", rejection_reason: reason } });
//           setRejectId(null); applyResult(u);
//         }}
//       />
//     </div>
//   );
// }




// src/routes/_authenticated/fintech.kyc.tsx
import { useCallback, useEffect, useState } from "react";
import { defineRoute } from "@/lib/router-compat";
import { Download, Check, Ban, ChevronDown } from "lucide-react";
import {
  api, downloadKyc, DOC_TYPES, KycListItem, fmtDate, label,
  UK_DOCUMENT_CATEGORIES,
} from "@/lib/fintech-api";
import {
  PageHeader, Card,
  StatusBadge, Loading, Empty, ErrorBox, PromptModal, inputCls, btnGhost, th, td,
} from "@/components/fintech/ui";

export const Route = defineRoute("/_authenticated/fintech/kyc")({
  head: () => ({ meta: [{ title: "KYC Queue — Fintech DSA" }] }),
  component: KycQueuePage,
});

const PAGE = 50;

function KycQueuePage() {
  const [status, setStatus] = useState("pending");
  const [docType, setDocType] = useState("");
  const [rows, setRows] = useState<KycListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState("");
  const [rejectId, setRejectId] = useState<number | null>(null);

  const fetchPage = useCallback(async (skip: number, replace: boolean) => {
    setLoading(true); setErr("");
    try {
      const data = await api<KycListItem[]>("/kyc", {
        query: { status, doc_type: docType, skip, limit: PAGE },
      });
      setRows((p) => (replace ? data : [...p, ...data]));
      setMore(data.length === PAGE);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }, [status, docType]);

  useEffect(() => {
    fetchPage(0, true);
  }, [fetchPage]);

  const applyResult = (u: KycListItem) =>
    setRows((p) =>
      status && u.status !== status
        ? p.filter((r) => r.id !== u.id)
        : p.map((r) => (r.id === u.id ? { ...r, ...u } : r))
    );

  async function verify(id: number) {
    try {
      applyResult(
        await api<KycListItem>(`/kyc/${id}/verify`, {
          method: "PATCH",
          body: { status: "verified" },
        })
      );
    } catch (e: any) {
      setErr(e.message);
    }
  }

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="UK KYC Queue"
        subtitle="Verify or reject documents uploaded across all applications"
      />

      <Card>
        <div className="p-4 border-b flex flex-wrap gap-2">
          <select
            className={inputCls + " !w-auto"}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
          <select
            className={inputCls + " !w-auto"}
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
          >
            <option value="">All document types</option>
            {UK_DOCUMENT_CATEGORIES.map((cat) => (
              <optgroup key={cat.key} label={cat.category}>
                {cat.documents.map((doc) => (
                  <option key={doc.value} value={doc.value}>
                    {doc.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {err && (
          <div className="p-4">
            <ErrorBox message={err} />
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/40">
              <tr>
                <th className={th}>Applicant</th>
                <th className={th}>Application #</th>
                <th className={th}>Document Type</th>
                <th className={th}>File</th>
                <th className={th}>Uploaded</th>
                <th className={th}>Status</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t hover:bg-muted/40">
                  <td className={td + " font-medium"}>{r.applicant_name ?? "—"}</td>
                  <td className={td + " font-mono text-xs"}>{r.application_number}</td>
                  <td className={td}>{r.doc_label || label(r.doc_type)}</td>
                  <td className={td + " text-muted-foreground max-w-[200px] truncate"}>
                    {r.file_name}
                  </td>
                  <td className={td + " text-muted-foreground"}>{fmtDate(r.created_at)}</td>
                  <td className={td}>
                    <StatusBadge status={r.status} />
                    {r.rejection_reason && (
                      <p className="text-[11px] text-red-600 mt-0.5 whitespace-normal max-w-[180px]">
                        {r.rejection_reason}
                      </p>
                    )}
                  </td>
                  <td className={td}>
                    <div className="flex gap-1.5">
                      <button
                        className={btnGhost + " !h-8 !px-2.5 text-xs"}
                        onClick={() =>
                          downloadKyc(r.id, r.file_name ?? "document").catch((e) =>
                            setErr(e.message)
                          )
                        }
                      >
                        <Download className="h-3.5 w-3.5" />
                        View
                      </button>
                      {r.status === "pending" && (
                        <>
                          <button
                            className={btnGhost + " !h-8 !px-2.5 text-xs text-emerald-600"}
                            onClick={() => verify(r.id)}
                          >
                            <Check className="h-3.5 w-3.5" />
                            Verify
                          </button>
                          <button
                            className={btnGhost + " !h-8 !px-2.5 text-xs text-red-600"}
                            onClick={() => setRejectId(r.id)}
                          >
                            <Ban className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <Loading />}
          {!loading && rows.length === 0 && (
            <Empty
              text={
                status === "pending"
                  ? "Nothing waiting for verification 🎉"
                  : "No documents found"
              }
            />
          )}
        </div>

        {more && !loading && (
          <div className="p-3 border-t flex justify-end">
            <button className={btnGhost} onClick={() => fetchPage(rows.length, false)}>
              Load More <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        )}
      </Card>

      <PromptModal
        open={rejectId !== null}
        title="Reject document"
        label="Reason for rejection"
        submitLabel="Reject"
        onClose={() => setRejectId(null)}
        onSubmit={async (reason) => {
          const u = await api<KycListItem>(`/kyc/${rejectId}/verify`, {
            method: "PATCH",
            body: { status: "rejected", rejection_reason: reason },
          });
          setRejectId(null);
          applyResult(u);
        }}
      />
    </div>
  );
}