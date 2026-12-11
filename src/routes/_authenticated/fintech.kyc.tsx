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




// // src/routes/_authenticated/fintech.kyc.tsx
// import { useCallback, useEffect, useState } from "react";
// import { defineRoute } from "@/lib/router-compat";
// import { Download, Check, Ban, ChevronDown } from "lucide-react";
// import {
//   api, downloadKyc, DOC_TYPES, KycListItem, fmtDate, label,
//   UK_DOCUMENT_CATEGORIES,
// } from "@/lib/fintech-api";
// import {
//   PageHeader, Card,
//   StatusBadge, Loading, Empty, ErrorBox, PromptModal, inputCls, btnGhost, th, td,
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
//       const data = await api<KycListItem[]>("/kyc", {
//         query: { status, doc_type: docType, skip, limit: PAGE },
//       });
//       setRows((p) => (replace ? data : [...p, ...data]));
//       setMore(data.length === PAGE);
//     } catch (e: any) {
//       setErr(e.message);
//     } finally {
//       setLoading(false);
//     }
//   }, [status, docType]);

//   useEffect(() => {
//     fetchPage(0, true);
//   }, [fetchPage]);

//   const applyResult = (u: KycListItem) =>
//     setRows((p) =>
//       status && u.status !== status
//         ? p.filter((r) => r.id !== u.id)
//         : p.map((r) => (r.id === u.id ? { ...r, ...u } : r))
//     );

//   async function verify(id: number) {
//     try {
//       applyResult(
//         await api<KycListItem>(`/kyc/${id}/verify`, {
//           method: "PATCH",
//           body: { status: "verified" },
//         })
//       );
//     } catch (e: any) {
//       setErr(e.message);
//     }
//   }

//   return (
//     <div className="p-6 space-y-5">
//       <PageHeader
//         title="UK KYC Queue"
//         subtitle="Verify or reject documents uploaded across all applications"
//       />

//       <Card>
//         <div className="p-4 border-b flex flex-wrap gap-2">
//           <select
//             className={inputCls + " !w-auto"}
//             value={status}
//             onChange={(e) => setStatus(e.target.value)}
//           >
//             <option value="">All statuses</option>
//             <option value="pending">Pending</option>
//             <option value="verified">Verified</option>
//             <option value="rejected">Rejected</option>
//           </select>
//           <select
//             className={inputCls + " !w-auto"}
//             value={docType}
//             onChange={(e) => setDocType(e.target.value)}
//           >
//             <option value="">All document types</option>
//             {UK_DOCUMENT_CATEGORIES.map((cat) => (
//               <optgroup key={cat.key} label={cat.category}>
//                 {cat.documents.map((doc) => (
//                   <option key={doc.value} value={doc.value}>
//                     {doc.label}
//                   </option>
//                 ))}
//               </optgroup>
//             ))}
//           </select>
//         </div>

//         {err && (
//           <div className="p-4">
//             <ErrorBox message={err} />
//           </div>
//         )}

//         <div className="overflow-x-auto">
//           <table className="w-full">
//             <thead className="bg-muted/40">
//               <tr>
//                 <th className={th}>Applicant</th>
//                 <th className={th}>Application #</th>
//                 <th className={th}>Document Type</th>
//                 <th className={th}>File</th>
//                 <th className={th}>Uploaded</th>
//                 <th className={th}>Status</th>
//                 <th className={th} />
//               </tr>
//             </thead>
//             <tbody>
//               {rows.map((r) => (
//                 <tr key={r.id} className="border-t hover:bg-muted/40">
//                   <td className={td + " font-medium"}>{r.applicant_name ?? "—"}</td>
//                   <td className={td + " font-mono text-xs"}>{r.application_number}</td>
//                   <td className={td}>{r.doc_label || label(r.doc_type)}</td>
//                   <td className={td + " text-muted-foreground max-w-[200px] truncate"}>
//                     {r.file_name}
//                   </td>
//                   <td className={td + " text-muted-foreground"}>{fmtDate(r.created_at)}</td>
//                   <td className={td}>
//                     <StatusBadge status={r.status} />
//                     {r.rejection_reason && (
//                       <p className="text-[11px] text-red-600 mt-0.5 whitespace-normal max-w-[180px]">
//                         {r.rejection_reason}
//                       </p>
//                     )}
//                   </td>
//                   <td className={td}>
//                     <div className="flex gap-1.5">
//                       <button
//                         className={btnGhost + " !h-8 !px-2.5 text-xs"}
//                         onClick={() =>
//                           downloadKyc(r.id, r.file_name ?? "document").catch((e) =>
//                             setErr(e.message)
//                           )
//                         }
//                       >
//                         <Download className="h-3.5 w-3.5" />
//                         View
//                       </button>
//                       {r.status === "pending" && (
//                         <>
//                           <button
//                             className={btnGhost + " !h-8 !px-2.5 text-xs text-emerald-600"}
//                             onClick={() => verify(r.id)}
//                           >
//                             <Check className="h-3.5 w-3.5" />
//                             Verify
//                           </button>
//                           <button
//                             className={btnGhost + " !h-8 !px-2.5 text-xs text-red-600"}
//                             onClick={() => setRejectId(r.id)}
//                           >
//                             <Ban className="h-3.5 w-3.5" />
//                             Reject
//                           </button>
//                         </>
//                       )}
//                     </div>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//           {loading && <Loading />}
//           {!loading && rows.length === 0 && (
//             <Empty
//               text={
//                 status === "pending"
//                   ? "Nothing waiting for verification 🎉"
//                   : "No documents found"
//               }
//             />
//           )}
//         </div>

//         {more && !loading && (
//           <div className="p-3 border-t flex justify-end">
//             <button className={btnGhost} onClick={() => fetchPage(rows.length, false)}>
//               Load More <ChevronDown className="h-4 w-4" />
//             </button>
//           </div>
//         )}
//       </Card>

//       <PromptModal
//         open={rejectId !== null}
//         title="Reject document"
//         label="Reason for rejection"
//         submitLabel="Reject"
//         onClose={() => setRejectId(null)}
//         onSubmit={async (reason) => {
//           const u = await api<KycListItem>(`/kyc/${rejectId}/verify`, {
//             method: "PATCH",
//             body: { status: "rejected", rejection_reason: reason },
//           });
//           setRejectId(null);
//           applyResult(u);
//         }}
//       />
//     </div>
//   );
// }



// src/routes/_authenticated/fintech.kyc.tsx
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useCallback, useEffect, useState } from "react";
import { defineRoute } from "@/lib/router-compat";
import { Download, Check, Ban, ChevronDown, Eye, Trash2, X } from "lucide-react";
import {
  api, downloadKyc, fmtDate, label,
  INDIAN_DOCUMENT_CATEGORIES,
} from "@/lib/fintech-api";
import {
  PageHeader, Card,
  StatusBadge, Loading, Empty, ErrorBox, PromptModal, inputCls, btnGhost, th, td,
} from "@/components/fintech/ui";

export const Route = defineRoute("/_authenticated/fintech/kyc")({
  head: () => ({ meta: [{ title: "KYC Queue — DigiCRM" }] }),
  component: KycQueuePage,
});

const PAGE = 50;

function KycQueuePage() {
  const [status, setStatus] = useState("pending");
  const [docType, setDocType] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState("");
  const [rejectId, setRejectId] = useState<number | null>(null);
  
  // ⭐ State for Modal (View)
  const [viewDoc, setViewDoc] = useState<any | null>(null);

  const fetchPage = useCallback(async (skip: number, replace: boolean) => {
    setLoading(true); setErr("");
    try {
      const data = await api<any[]>("/kyc", {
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

  useEffect(() => { fetchPage(0, true); }, [fetchPage]);

  const applyResult = (u: any) =>
    setRows((p) =>
      status && u.status !== status
        ? p.filter((r) => r.id !== u.id)
        : p.map((r) => (r.id === u.id ? { ...r, ...u } : r))
    );

  async function verify(id: number) {
    try {
      applyResult(
        await api<any>(`/kyc/${id}/verify`, {
          method: "PATCH",
          body: { status: "verified" },
        })
      );
      if (viewDoc && viewDoc.id === id) setViewDoc(null); // Close modal if verified from modal
    } catch (e: any) { setErr(e.message); }
  }

  async function deleteDoc(id: number) {
    if (!confirm("Are you sure you want to delete this document?")) return;
    try {
      await api(`/kyc/${id}`, { method: "DELETE" });
      setRows((p) => p.filter((r) => r.id !== id));
      if (viewDoc && viewDoc.id === id) setViewDoc(null);
    } catch (e: any) { setErr(e.message); }
  }

  return (
    <div className="p-6 space-y-5">
      <PageHeader
        title="KYC Document Queue"
        subtitle="Verify or reject documents uploaded across all applications"
      />

      <Card>
        <div className="p-4 border-b flex flex-wrap gap-2">
          <SearchableNativeSelect className={inputCls + " !w-auto"} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </SearchableNativeSelect>
          
          <SearchableNativeSelect className={inputCls + " !w-auto"} value={docType} onChange={(e) => setDocType(e.target.value)}>
            <option value="">All document types</option>
            {INDIAN_DOCUMENT_CATEGORIES.map((cat) => (
              <optgroup key={cat.key} label={cat.category}>
                {cat.documents.map((doc) => (
                  <option key={doc.value} value={doc.value}>{doc.label}</option>
                ))}
              </optgroup>
            ))}
          </SearchableNativeSelect>
        </div>

        {err && <div className="p-4"><ErrorBox message={err} /></div>}

        <div className="overflow-x-auto">
          <table className="crm-table w-full">
            <thead className="bg-muted/40">
              <tr>
                <th className={th}>Applicant</th>
                <th className={th}>Application #</th>
                <th className={th}>Document Type</th>
                <th className={th}>File</th>
                <th className={th}>Uploaded</th>
                <th className={th}>Status</th>
                <th className={th}>Actions</th>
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
                      {/* ⭐ View Button opens Modal */}
                      <button
                        className={btnGhost + " !h-8 !px-2.5 text-xs text-blue-600"}
                        onClick={() => setViewDoc(r)}
                        title="View Document"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      
                      <button
                        className={btnGhost + " !h-8 !px-2.5 text-xs"}
                        onClick={() => downloadKyc(r.id, r.file_name ?? "document").catch((e) => setErr(e.message))}
                        title="Download"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                      
                      {r.status === "pending" && (
                        <>
                          <button
                            className={btnGhost + " !h-8 !px-2.5 text-xs text-emerald-600"}
                            onClick={() => verify(r.id)}
                            title="Verify"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            className={btnGhost + " !h-8 !px-2.5 text-xs text-red-600"}
                            onClick={() => setRejectId(r.id)}
                            title="Reject"
                          >
                            <Ban className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                      
                      <button
                        className={btnGhost + " !h-8 !px-2.5 text-xs text-red-600 hover:bg-red-50"}
                        onClick={() => deleteDoc(r.id)}
                        title="Delete Document"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <Loading />}
          {!loading && rows.length === 0 && (
            <Empty text={status === "pending" ? "Nothing waiting for verification 🎉" : "No documents found"} />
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

      {/* ⭐ View Document Modal (Same Page) */}
      {viewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b dark:border-slate-700">
              <div>
                <h3 className="font-semibold text-lg">{viewDoc.doc_label || label(viewDoc.doc_type)}</h3>
                <p className="text-xs text-muted-foreground">{viewDoc.applicant_name} · {viewDoc.application_number}</p>
              </div>
              <div className="flex items-center gap-2">
                {viewDoc.status === "pending" && (
                  <>
                    <button 
                      className="px-3 py-1.5 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200" 
                      onClick={() => verify(viewDoc.id)}
                    >
                      Verify
                    </button>
                    <button 
                      className="px-3 py-1.5 text-xs font-medium bg-red-100 text-red-700 rounded-lg hover:bg-red-200" 
                      onClick={() => { setViewDoc(null); setRejectId(viewDoc.id); }}
                    >
                      Reject
                    </button>
                  </>
                )}
                <button 
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500" 
                  onClick={() => setViewDoc(null)}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            {/* Document Preview Area */}
            <div className="flex-1 bg-slate-100 dark:bg-slate-950 overflow-auto p-2">
              {viewDoc.file_name?.toLowerCase().endsWith('.pdf') ? (
                <iframe
                  src={`/api/v1/fintech/kyc/${viewDoc.id}/download?inline=true`}
                  className="w-full h-full rounded-lg border-0"
                  title="Document Preview"
                />
              ) : (
                <div className="flex items-center justify-center w-full h-full">
                  <img 
                    src={`/api/v1/fintech/kyc/${viewDoc.id}/download?inline=true`} 
                    alt="Document" 
                    className="max-w-full max-h-full object-contain rounded-lg shadow-sm" 
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <PromptModal
        open={rejectId !== null}
        title="Reject document"
        label="Reason for rejection"
        submitLabel="Reject"
        onClose={() => setRejectId(null)}
        onSubmit={async (reason) => {
          const u = await api<any>(`/kyc/${rejectId}/verify`, {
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