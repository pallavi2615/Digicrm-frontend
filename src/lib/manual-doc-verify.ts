// src/lib/manual-doc-verify.ts
//
// Document verification now lives on the SERVER only:
//   • OCR auto-verification when a PAN / Aadhaar image is uploaded, or
//   • a reviewer clicking Verify / Reject  (PATCH /kyc/{id}/verify).
//
// The old browser-only (localStorage) "manual verification" was removed because it made the
// Docs tab disagree with the server-computed submission readiness. The exports below are kept
// so existing imports keep working.

/** No-op – verified categories are computed by the server (see /loans/{id}/readiness). */
export function saveVerifiedCats(_loanId: number, _categoryLabels: string[]) { /* intentionally empty */ }

export function readVerifiedCats(_loanId: number): string[] { return []; }

/** Count documents that are verified on the server. */
export function countVerifiedDocs(_loanId: number, docs: { id: number; status: string }[]): number {
  return docs.filter((d) => d.status === "verified").length;
}

type Blocker = { message: string; [k: string]: any };
type Check = { label: string; status: string; [k: string]: any };
type ReadinessLike = { ready: boolean; blockers: Blocker[]; checklist?: Check[]; [k: string]: any };

/** Server readiness is authoritative – returned unchanged. */
export function applyManualVerification<T extends ReadinessLike>(_loanId: number, r: T): T { return r; }
