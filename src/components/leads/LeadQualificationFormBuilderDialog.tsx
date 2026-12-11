import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@/lib/react-data-client";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Plus, Trash2, ArrowUp, ArrowDown, Lock } from "lucide-react";

type FieldType =
  | "text" | "email" | "phone" | "number" | "date" | "textarea"
  | "select" | "dropdown" | "radio" | "checkbox" | "boolean";

type FormField = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  readonly?: boolean;
  options?: string[];
  placeholder?: string;
};

type QualificationForm = {
  id: number;
  tenant_id: number | null;
  industry: string;
  form_name: string;
  fields: FormField[];
  version: number;
  is_active: boolean;
};

type ConfigurationStatus = {
  tenant_id: number;
  industry: string;
  configured: boolean;
  can_configure: boolean;
  can_customize: boolean;
};

type TemplatesResponse = {
  templates: QualificationForm[];
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tenantId: number | null;
  onSaved?: () => void;
};

type SetupMode = "choose" | "template" | "scratch" | "customize";

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "textarea", label: "Long text" },
  { value: "select", label: "Dropdown" },
  { value: "radio", label: "Radio buttons" },
  { value: "checkbox", label: "Checkbox" },
  { value: "boolean", label: "Yes / No" },
];

const COMMON_KEYS = new Set(["name", "email", "phone", "phone_number"]);
const DEFAULT_COMMON_FIELDS: FormField[] = [
  { key: "name", label: "Name", type: "text", required: false, readonly: true, options: [] },
  { key: "email", label: "Email", type: "email", required: false, readonly: true, options: [] },
  { key: "phone", label: "Phone", type: "phone", required: false, readonly: true, options: [] },
];

const normalizeIndustry = (value?: string | null) =>
  String(value ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");

const cloneFields = (items: FormField[] = []) =>
  items.map((field) => ({ ...field, options: field.options ? [...field.options] : [] }));

const withCommonFields = (items: FormField[] = []) => {
  const custom = items.filter((field) => !COMMON_KEYS.has(String(field.key).toLowerCase()));
  return [...cloneFields(DEFAULT_COMMON_FIELDS), ...cloneFields(custom)];
};

export function LeadQualificationFormBuilderDialog({
  open, onOpenChange, tenantId, onSaved,
}: Props) {
  const qc = useQueryClient();
  const [setupMode, setSetupMode] = useState<SetupMode>("choose");
  const [formName, setFormName] = useState("");
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [saving, setSaving] = useState(false);

  const tenantQuery = tenantId ? `?tenant_id=${tenantId}` : "";

  const { data: status, isLoading: statusLoading, error: statusError } = useQuery({
    queryKey: ["lead-qualification-configuration-status", tenantId],
    queryFn: () => apiFetch<ConfigurationStatus>(
      `/api/v1/lead-qualification/configuration-status${tenantQuery}`
    ),
    enabled: open && !!tenantId,
    retry: false,
  });

  const { data: activeForm, isLoading: formLoading, error: formError } = useQuery({
    queryKey: ["lead-qualification-builder-active", tenantId],
    queryFn: () => apiFetch<QualificationForm>(
      `/api/v1/lead-qualification/active${tenantQuery}`
    ),
    enabled: open && !!tenantId && !!status?.configured,
    retry: false,
  });

  const { data: templatesData, isLoading: templatesLoading, error: templatesError } = useQuery({
    queryKey: ["lead-qualification-templates", status?.industry],
    queryFn: () => apiFetch<TemplatesResponse>("/api/v1/lead-qualification/templates"),
    enabled: open && !!status && !status.configured && status.can_configure,
    retry: false,
  });

  const templates = useMemo(() => {
    const industry = normalizeIndustry(status?.industry);
    return (templatesData?.templates ?? []).filter(
      (template) => template.is_active && normalizeIndustry(template.industry) === industry
    );
  }, [templatesData, status?.industry]);

  const selectedTemplate = useMemo(
    () => templates.find((template) => String(template.id) === selectedTemplateId) ?? null,
    [templates, selectedTemplateId]
  );

  useEffect(() => {
    if (!open || !status) return;

    if (status.configured) {
      setSetupMode("customize");
      return;
    }

    if (status.can_configure) {
      setSetupMode("choose");
      setFormName("");
      setFields([]);
      setSelectedTemplateId("");
    }
  }, [open, status?.configured, status?.can_configure, tenantId]);

  useEffect(() => {
    if (!open || !activeForm || !status?.configured) return;
    setFormName(activeForm.form_name || "Lead Qualification");
    setFields(withCommonFields(activeForm.fields || []));
  }, [open, activeForm, status?.configured]);

  useEffect(() => {
    if (!selectedTemplate || setupMode !== "template") return;
    setFormName(selectedTemplate.form_name || "Lead Qualification");
    setFields(withCommonFields(selectedTemplate.fields || []));
  }, [selectedTemplate, setupMode]);

  const fieldKeyCounts = useMemo(() => {
    const counts = new Map<string, number>();
    fields.forEach((field) => counts.set(field.key, (counts.get(field.key) || 0) + 1));
    return counts;
  }, [fields]);

  const updateField = (index: number, patch: Partial<FormField>) => {
    if (COMMON_KEYS.has(fields[index]?.key)) return;
    setFields((current) => current.map((field, i) => i === index ? { ...field, ...patch } : field));
  };

  const addField = () => {
    let key = "new_field";
    let suffix = 2;
    while (fieldKeyCounts.has(key)) key = `new_field_${suffix++}`;
    setFields((current) => [...current, {
      key, label: "New Field", type: "text", required: false, options: [],
    }]);
  };

  const moveField = (index: number, direction: -1 | 1) => {
    if (COMMON_KEYS.has(fields[index]?.key)) return;
    const target = index + direction;
    if (target < 0 || target >= fields.length || COMMON_KEYS.has(fields[target]?.key)) return;
    setFields((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const validateFields = () => {
    const keys = new Set<string>();
    for (const field of fields) {
      if (!field.label.trim() || !/^[a-zA-Z][a-zA-Z0-9_]{0,99}$/.test(field.key)) {
        toast.error(`Check the label and field key for "${field.label || "unnamed field"}".`);
        return false;
      }
      if (keys.has(field.key)) {
        toast.error(`Duplicate field key: ${field.key}`);
        return false;
      }
      keys.add(field.key);
      if (["select", "dropdown", "radio"].includes(field.type) &&
          !(field.options || []).some((option) => option.trim())) {
        toast.error(`${field.label} needs at least one option.`);
        return false;
      }
    }
    return true;
  };

  const serializeFields = () => withCommonFields(fields).map((field) => ({
    ...field,
    label: field.label.trim(),
    required: COMMON_KEYS.has(field.key) ? false : !!field.required,
    readonly: COMMON_KEYS.has(field.key) ? true : !!field.readonly,
    options: ["select", "dropdown", "radio"].includes(field.type)
      ? (field.options || []).map((option) => option.trim()).filter(Boolean)
      : [],
  }));

  const save = async () => {
    if (!tenantId) {
      toast.error("The selected lead does not have a tenant.");
      return;
    }
    if (!formName.trim()) {
      toast.error("Enter a form name.");
      return;
    }
    if (!validateFields()) return;

    setSaving(true);
    try {
      const payload = {
        form_name: formName.trim(),
        fields: serializeFields(),
      };

      if (setupMode === "scratch") {
        await apiFetch<QualificationForm>(
          `/api/v1/lead-qualification/tenants/${tenantId}/forms`,
          { method: "POST", body: JSON.stringify(payload) }
        );
      } else if (setupMode === "template") {
        if (!selectedTemplate) {
          toast.error("Choose an industry template first.");
          return;
        }
        const copied = await apiFetch<QualificationForm>(
          `/api/v1/lead-qualification/tenants/${tenantId}/forms/from-template/${selectedTemplate.id}`,
          { method: "POST" }
        );

        // The clone endpoint creates the tenant-owned version 1. Only create
        // version 2 when the user actually changed the template before saving.
        const templatePayload = {
          form_name: selectedTemplate.form_name.trim(),
          fields: serializeTemplateFields(selectedTemplate.fields || []),
        };
        if (JSON.stringify(payload) !== JSON.stringify(templatePayload)) {
          await apiFetch<QualificationForm>(`/api/v1/lead-qualification/forms/${copied.id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          });
        }
      } else if (setupMode === "customize") {
        if (!activeForm || activeForm.tenant_id == null) {
          toast.error("A tenant-owned qualification form is not available to customize.");
          return;
        }
        await apiFetch<QualificationForm>(`/api/v1/lead-qualification/forms/${activeForm.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        return;
      }

      toast.success(
        setupMode === "customize"
          ? "Qualification form saved. A new version is now active."
          : "Qualification form configured successfully."
      );
      await qc.invalidateQueries({ queryKey: ["lead-qualification-active"] });
      await qc.invalidateQueries({ queryKey: ["lead-qualification-builder-active"] });
      await qc.invalidateQueries({ queryKey: ["lead-qualification-configuration-status"] });
      await qc.invalidateQueries({ queryKey: ["lead-qualification-templates"] });
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save qualification form.");
    } finally {
      setSaving(false);
    }
  };

  const isInitialSetup = status?.configured === false && status.can_configure;
  const isLoading = statusLoading || (status?.configured ? formLoading : false);

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent formLayout formSize="configuration">
        <DialogHeader>
          <DialogTitle>
            {isInitialSetup
              ? setupMode === "choose" ? "Configure Qualification Form" : "Set Up Qualification Form"
              : "Customize Qualification Form"}
          </DialogTitle>
          <DialogDescription>
            {isInitialSetup
              ? "Choose an existing industry template or create a new qualification form from scratch."
              : "Changes create a new form version. Previously submitted qualification records remain unchanged."}
          </DialogDescription>
        </DialogHeader>
        <div className="crm-configuration-body">

        {!tenantId ? (
          <div className="rounded-lg border p-4 text-sm text-red-600">
            Tenant information is missing for this lead. The form cannot be configured.
          </div>
        ) : statusLoading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : statusError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {statusError instanceof Error ? statusError.message : "Unable to load qualification configuration status."}
          </div>
        ) : !status?.can_configure && !status?.configured ? (
          <div className="rounded-lg border p-4 text-sm text-muted-foreground">
            This tenant has not configured its qualification form. Only Admin and Super Admin can perform the initial setup.
          </div>
        ) : isLoading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : formError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {formError instanceof Error ? formError.message : "Unable to load the qualification form."}
          </div>
        ) : (
          <div className="space-y-5">
            {isInitialSetup && setupMode === "choose" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSetupMode("template")}
                  className="rounded-lg border p-5 text-left transition-colors hover:bg-muted/50"
                >
                  <div className="font-semibold">Use Existing Template</div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Start with an active global template for {status.industry.replace(/_/g, " ")}.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSetupMode("scratch");
                    setFormName("Lead Qualification");
                    setFields(cloneFields(DEFAULT_COMMON_FIELDS));
                    setSelectedTemplateId("");
                  }}
                  className="rounded-lg border p-5 text-left transition-colors hover:bg-muted/50"
                >
                  <div className="font-semibold">Create From Scratch</div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Start with the fixed Name, Email and Phone fields, then add your own fields.
                  </p>
                </button>
              </div>
            )}

            {isInitialSetup && setupMode === "template" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label>Select industry template</Label>
                  <Button intent="secondary" type="button" size="sm" variant="ghost" onClick={() => setSetupMode("choose")}>Back</Button>
                </div>
                {templatesLoading ? (
                  <div className="flex min-h-20 items-center justify-center"><Loader2 className="h-5 w-5 animate-spin" /></div>
                ) : templatesError ? (
                  <p className="text-sm text-red-600">
                    {templatesError instanceof Error ? templatesError.message : "Unable to load templates."}
                  </p>
                ) : templates.length === 0 ? (
                  <p className="rounded-lg border p-3 text-sm text-muted-foreground">
                    No active global templates are available for this tenant's industry. You can go back and create a form from scratch.
                  </p>
                ) : (
                  <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                    <SelectTrigger><SelectValue placeholder="Choose a template" /></SelectTrigger>
                    <SelectContent>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={String(template.id)}>
                          {template.form_name} · v{template.version}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            )}

            {(!isInitialSetup || setupMode === "scratch" || (setupMode === "template" && !!selectedTemplate)) && (
              <>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="qualification-form-name">Form name</Label>
                    {isInitialSetup && (
                      <Button intent="secondary" type="button" size="sm" variant="ghost" onClick={() => setSetupMode("choose")}>Back</Button>
                    )}
                  </div>
                  <Input
                    id="qualification-form-name"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                  {/* <p className="text-xs text-muted-foreground">
                    Industry: {status?.industry}
                    {setupMode === "customize" && activeForm ? ` · Current version: ${activeForm.version}` : ""}
                  </p> */}
                </div>

                <div className="space-y-3">
                  {fields.map((field, index) => {
                    const common = COMMON_KEYS.has(field.key);
                    const hasOptions = ["select", "dropdown", "radio"].includes(field.type);
                    return (
                      <div key={`${field.key}-${index}`} className="space-y-3 rounded-lg border p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-sm font-semibold">
                            Field {index + 1}
                            {common && <span className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground"><Lock className="h-3 w-3" /> Fixed lead field</span>}
                          </span>
                          <div className="flex items-center gap-1">
                            <Button type="button" size="icon" variant="ghost" disabled={common || index === 0 || COMMON_KEYS.has(fields[index - 1]?.key)} onClick={() => moveField(index, -1)}>
                              <ArrowUp className="h-4 w-4" />
                            </Button>
                            <Button type="button" size="icon" variant="ghost" disabled={common || index === fields.length - 1 || COMMON_KEYS.has(fields[index + 1]?.key)} onClick={() => moveField(index, 1)}>
                              <ArrowDown className="h-4 w-4" />
                            </Button>
                            <Button intent="delete" type="button" size="icon" variant="ghost" disabled={common} onClick={() => setFields((current) => current.filter((_, i) => i !== index))}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label>Field label</Label>
                            <Input value={field.label} disabled={common} onChange={(e) => updateField(index, { label: e.target.value })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Field key</Label>
                            <Input value={field.key} disabled={common} onChange={(e) => updateField(index, { key: e.target.value })} />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Field type</Label>
                            <Select value={field.type} disabled={common} onValueChange={(value) => {
                              const nextType = value as FieldType;
                              updateField(index, {
                                type: nextType,
                                options: ["select", "dropdown", "radio"].includes(nextType)
                                  ? (field.options?.length ? field.options : ["Option 1"])
                                  : [],
                              });
                            }}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>{FIELD_TYPES.map((type) => <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>)}</SelectContent>
                            </Select>
                          </div>
                          <div className="flex items-center gap-2 pt-6">
                            <Checkbox checked={!!field.required} disabled={common} onCheckedChange={(checked) => updateField(index, { required: checked === true })} />
                            <Label>Required</Label>
                          </div>
                        </div>
                        {hasOptions && (
                          <div className="space-y-1.5">
                            <Label>Options (one per line)</Label>
                            <textarea
                              value={(field.options || []).join("\n")}
                              disabled={common}
                              onChange={(e) => updateField(index, { options: e.target.value.split("\n") })}
                              rows={3}
                              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <Button type="button" variant="outline" className="gap-2" onClick={addField}>
                  <Plus className="h-4 w-4" /> Add Field
                </Button>
              </>
            )}
          </div>
        )}

        </div>
        <DialogFooter>
          <Button intent="secondary" type="button" variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button intent="primary"
            type="button"
            disabled={
              !tenantId || !status || saving || statusLoading ||
              (isInitialSetup && setupMode === "choose") ||
              (isInitialSetup && setupMode === "template" && (!selectedTemplate || templatesLoading))
            }
            onClick={save}
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {setupMode === "customize" ? "Save New Version" : "Save Qualification Form"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function serializeTemplateFields(fields: FormField[]) {
  return withCommonFields(fields).map((field) => ({
    ...field,
    required: COMMON_KEYS.has(field.key) ? false : !!field.required,
    readonly: COMMON_KEYS.has(field.key) ? true : !!field.readonly,
    options: ["select", "dropdown", "radio"].includes(field.type)
      ? (field.options || []).map((option) => option.trim()).filter(Boolean)
      : [],
  }));
}
