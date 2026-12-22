import { useEffect, useState, useRef } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { activeTenantId } from "@/lib/tenant-context";
import { toast } from "sonner";
export type ColumnDefinition = { key: string; label: string; type: string; source: string; options?: string[] };
type Layout = { columns: ColumnDefinition[]; visible_columns: string[]; defaults: string[] };
export function useColumnPreferences(entity: string, fallback: string[]) {
  const { user, loading } = useAuth();
  const context = `${user?.id}:${user?.role === "super_admin" ? activeTenantId() ?? "all" : user?.tenant_id}:${entity}`;
  const endpoint = `/api/v1/users/me/column-preferences/${entity}.list`;
  const [state, setState] = useState<{ context: string; layout: Layout } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const generation = useRef(0);
  const pending = useRef(false);
  const refresh = async () => {
    const attempt = ++generation.current;
    try { const layout = await apiFetch<Layout>(endpoint); if (attempt === generation.current) { setState({ context, layout }); setError(false); } }
    catch { if (attempt === generation.current) setError(true); }
  };
  useEffect(() => { if (user && !loading) void refresh(); return () => { generation.current++; }; }, [context, loading]);
  const layout = state?.context === context ? state.layout : null;
  const visible = layout?.visible_columns ?? fallback;
  const save = async (columns: string[] | null) => {
    if (!layout || pending.current) return;
    pending.current = true; setBusy(true);
    const attempt = ++generation.current;
    try {
      const next = await apiFetch<Layout>(endpoint, columns === null ? { method: "DELETE" } : { method: "PUT", body: JSON.stringify({ visible_columns: columns }) });
      if (attempt === generation.current) {setState({ context, layout: next }); return true;}
    } catch (e) { toast.error(e instanceof Error ? e.message : "Unable to save columns"); }
    finally { pending.current = false; setBusy(false); }
  };
  return { entity, layout, visible, label: (key: string, fallback: string) => layout?.columns.find(c => c.key === key)?.label ?? fallback, has: (key: string) => visible.includes(key), busy, error, refresh, save };
}
export type ColumnController = ReturnType<typeof useColumnPreferences>;
