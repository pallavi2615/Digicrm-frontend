import { useQuery, useMutation, useQueryClient } from "@/lib/react-data-client";
import { activeTenantId, switchTenant } from "@/lib/tenant-context";
import { useAuth } from "@/hooks/use-auth";
import { apiFetch } from "@/lib/api";

// ============================================================
// TYPES
// ============================================================

export type Tenant = {
  id: number;
  name: string;
  subdomain: string | null;
  webhook_id: string | null;
  webhook_url: string | null;
  api_key: string | null;
  status: string;
  created_at: string;
};



// ============================================================
// TENANT INFO — FastAPI
// ============================================================

/**
 * Fetch the current user's tenant info from FastAPI.
 * In FastAPI, one user belongs to exactly one tenant,
 * retrieved via their JWT.
 */
export function useTenantInfo() {
  return useQuery({
    queryKey: ["tenant", "me"],
    queryFn: () => apiFetch<Tenant>("/api/v1/tenant/me"),
  });
}

/**
 * Backwards-compatible alias. Previously returned an array;
 * now returns the single tenant wrapped in an array to avoid
 * breaking consumers that map over it.
 */
export function useMyTenants() {
  const { data, isLoading, refetch } = useTenantInfo();
  return {
    data: data ? [data] : [],
    isLoading,
    refetch,
  };
}

/**
 * Webhook secret — in FastAPI it's the tenant's `api_key`.
 */
export function useTenantWebhookSecret() {
  const { data: tenant } = useTenantInfo();
  return {
    data: tenant?.api_key ?? null,
    isLoading: false,
  };
}

/**
 * Active tenant hook: SuperAdmin can select a workspace; tenant users remain fixed.
 */
export function useActiveTenant() {
  const { isSuperAdmin, loading: authLoading } = useAuth();
  const { data: tenant, isLoading, refetch } = useTenantInfo();
  const { data: allTenants, isLoading: listLoading, error: listError, refetch: refetchList } = useQuery({
    queryKey: ["tenant", "all"],
    enabled: isSuperAdmin,
    queryFn: async () => {
      const result: Tenant[] = [];
      for (let skip = 0; ; skip += 500) {
        const page = await apiFetch<Tenant[]>(`/api/v1/tenant/all?skip=${skip}&limit=500`);
        result.push(...page);
        if (page.length < 500) return result;
      }
    },
  });
  const selected = activeTenantId();
  return {
    active: isSuperAdmin ? allTenants?.find((t) => String(t.id) === selected) ?? null : tenant ?? null,
    tenants: isSuperAdmin ? allTenants ?? [] : tenant ? [tenant] : [],
    setActive: (id: string | null) => switchTenant(id),
    loading: authLoading || (isSuperAdmin ? listLoading : isLoading),
    listError,
    refetch: () => { refetch(); if (isSuperAdmin) refetchList(); },
  };
}

// ============================================================
// AUTO-FOLLOWUP SETTINGS — FastAPI
// ============================================================

export interface AutoFollowupSettings {
  auto_followup_enabled: boolean;
  default_followup_sequence_id: number | null;
  default_assignee_id: number | null;
}

export function useAutoFollowupSettings() {
  return useQuery({
    queryKey: ["tenant", "auto-followup"],
    queryFn: () =>
      apiFetch<AutoFollowupSettings>("/api/v1/tenant/settings/auto-followup"),
  });
}

export function useUpdateAutoFollowupSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<AutoFollowupSettings>) =>
      apiFetch<AutoFollowupSettings>("/api/v1/tenant/settings/auto-followup", {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenant", "auto-followup"] });
    },
  });
}

// ============================================================
// REGENERATE WEBHOOK — FastAPI
// ============================================================

export function useRegenerateWebhook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch<{ webhook_id: string; webhook_url: string }>(
        "/api/v1/tenant/regenerate-webhook",
        { method: "POST" }
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tenant", "me"] });
    },
  });
}