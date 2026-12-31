import { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/hooks/use-auth";
import { activeTenantId } from "@/lib/tenant-context";

export type FieldType = "text" | "email" | "phone" | "number" | "date" | "textarea" | "select" | "radio" | "checkbox";
export type FieldValue = string | number | boolean | null;
export type FieldValues = Record<string, FieldValue>;
export type CustomField = { key: string; label: string; type: FieldType; required: boolean; options: string[] };
export type StandardField = CustomField & { visible: boolean };
export type CustomFormConfig = { standard_fields?: StandardField[] | null; version: number; fields: CustomField[]; can_configure: boolean };
export type StoredCustomFields = Record<string, unknown> | null | undefined;

export function newFieldId(): string {
  // getRandomValues also works on HTTP LAN deployments, unlike randomUUID.
  return "cf_" + Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, "0")).join("");
}

function readStored(stored: StoredCustomFields, formKey: string): FieldValues {
  const groups = stored?.configured_forms as Record<string, FieldValues> | undefined;
  return { ...(groups?.[formKey] ?? {}) };
}

type Options = { formKey: string; open: boolean; recordId?: string | number | null; stored?: StoredCustomFields };

export function useCustomForm({ formKey, open, recordId, stored }: Options) {
  const { user, loading: authLoading } = useAuth();
  const tenant = user?.role === "super_admin" ? activeTenantId() : user?.tenant_id;
  const session = `${user?.id ?? ""}:${tenant ?? ""}:${formKey}:${recordId ?? "new"}`;
  const [loaded, setLoaded] = useState<string | null>(null);
  const [config, setConfig] = useState<CustomFormConfig | null>(null);
  const [values, setValues] = useState<FieldValues>({});
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const generation = useRef(0);
  const storedRef = useRef(stored);
  storedRef.current = stored;
  const endpoint = `/api/v1/custom-forms/${encodeURIComponent(formKey)}`;

  useEffect(() => {
    const attempt = ++generation.current;
    setLoaded(null);
    setConfig(null);
    setError(null);
    setValues(readStored(storedRef.current, formKey));
    if (!open || authLoading) return;
    if (!user) { setError("Please sign in again."); return; }
    if (!tenant) { setError("Select a tenant workspace first."); return; }
    apiFetch<CustomFormConfig>(endpoint).then(data => {
      if (attempt !== generation.current) return;
      // Resolve stored leaf-first answers to the configured path when editing.
      setValues(previous => {
        const next = { ...previous };
        for (const field of data.fields) {
          const saved = previous[field.key];
          if (field.type !== "select" || typeof saved !== "string" || field.options.includes(saved)) continue;
          const path = field.options.find(o => o.includes(" › ") && o.split(" › ").reverse().join(", ") === saved);
          if (path) next[field.key] = path;
        }
        return next;
      });
      setConfig(data);
      setLoaded(session);
    }).catch((err: unknown) => {
      if (attempt === generation.current) setError(err instanceof Error ? err.message : "Unable to load form configuration");
    });
    return () => { generation.current++; };
  }, [open, session, endpoint, formKey, retryCount, authLoading, user?.id, tenant]);

  const ready = open && loaded === session && config !== null && !error;
  const fields = ready ? config.fields : [];
  const standardFields = ready ? config.standard_fields ?? [] : [];
  const standardVisible = (key: string) => standardFields.find(f => f.key === key)?.visible ?? true;
  const standardLabel = (key: string, fallback: string) => standardFields.find(f => f.key === key)?.label ?? fallback;
  const standardRequired = (key: string) => standardFields.find(f => f.key === key)?.required ?? false;
  // Form configuration is available only in Settings.
  const canConfigure = ready && recordId == null && config.can_configure && user?.role === "admin";
  const setValue = (key: string, value: FieldValue) => setValues(prev => ({ ...prev, [key]: value }));

  function getPayload(): { configured_fields: FieldValues; form_version?: number } {
    if (!ready) throw new Error(error || "Wait for custom fields to load.");
    const result: FieldValues = {};
    for (const field of fields) {
      let value = values[field.key] ?? (field.type === "checkbox" ? false : null);
      if (typeof value === "string") value = value.trim() || null;
      if (field.type === "number" && value !== null) {
        value = Number(value);
        if (!Number.isFinite(value) || Math.abs(value) > 1e15) throw new Error(`${field.label}: invalid number`);
      }
      if (field.required && (value === null || (field.type === "checkbox" && value !== true))) throw new Error(`${field.label} is required`);
      if (value !== null && (field.type === "select" || field.type === "radio") && !field.options.includes(String(value))) throw new Error(`Select a valid option for ${field.label}`);
      result[field.key] = value;
    }
    return { configured_fields: result, ...(config?.standard_fields ? { form_version: config.version } : {}) };
  }

  async function saveConfiguration(next: CustomField[], standard?: StandardField[]) {
    if (!canConfigure || !config) throw new Error("Only tenant admins can configure forms in Settings.");
    const attempt = generation.current;
    const response = await apiFetch<CustomFormConfig>(endpoint, {
      method: "PUT", body: JSON.stringify({ version: config.version, fields: next, ...(standard ? { standard_fields: standard } : {}) }),
    });
    if (attempt !== generation.current) return;
    setConfig(response);
    // Keep unsaved answers for unchanged fields. Removed fields are omitted on submit.
  }

  return { fields, standardFields, standardVisible, standardLabel, standardRequired, values, setValue, resetValues: () => setValues({}), canConfigure, ready, loading: open && !ready && !error, error, retry: () => setRetryCount(n => n + 1), getPayload, saveConfiguration };
}

export type CustomFormController = ReturnType<typeof useCustomForm>;
