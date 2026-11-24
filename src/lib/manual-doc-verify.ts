// src/lib/manual-doc-verify.ts
// Bridges the manual (browser-only) document verification done in the Docs tab
// with the server-computed submission readiness shown in the Move Stage popup.

const key = (loanId: number) => `loan-doc-verified-cats-${loanId}`;

/** Called by the Docs tab: remember which categories currently have a verified document. */
export function saveVerifiedCats(loanId: number, categoryLabels: string[]) {
  try { localStorage.setItem(key(loanId), JSON.stringify(categoryLabels)); } catch { /* ignore */ }
}

export function readVerifiedCats(loanId: number): string[] {
  try { return JSON.parse(localStorage.getItem(key(loanId)) ?? "[]"); } catch { return []; }
}

/** Count documents that are verified on the server OR marked verified manually in the Docs tab. */
export function countVerifiedDocs(loanId: number, docs: { id: number; status: string }[]): number {
  let manual: Record<number, string> = {};
  try { manual = JSON.parse(localStorage.getItem(`loan-doc-verify-${loanId}`) ?? "{}"); } catch { /* ignore */ }
  return docs.filter((d) => (manual[d.id] ?? d.status) === "verified").length;
}

type Blocker = { message: string; [k: string]: any };
type Check = { label: string; status: string; [k: string]: any };
type ReadinessLike = { ready: boolean; blockers: Blocker[]; checklist?: Check[]; [k: string]: any };

/** Treat manually verified categories as verified, and drop / shrink the "Documents not verified" blocker. */
export function applyManualVerification<T extends ReadinessLike>(loanId: number, r: T): T {
  const verified = new Set(readVerifiedCats(loanId).map((s) => s.trim().toLowerCase()));
  if (verified.size === 0) return r;

  const checklist = r.checklist?.map((c) =>
    verified.has(c.label.trim().toLowerCase()) ? { ...c, status: "verified" } : c,
  );
  const remaining = (checklist ?? []).filter((c) => c.status !== "verified").map((c) => c.label);

  const blockers: Blocker[] = [];
  for (const b of r.blockers) {
    if (/documents? not verified/i.test(b.message)) {
      if (remaining.length > 0) blockers.push({ ...b, message: `Documents not verified: ${remaining.join(", ")}` });
      // else: everything is verified manually → drop the blocker
    } else {
      blockers.push(b);
    }
  }
  return { ...r, checklist, blockers, ready: blockers.length === 0 };
}