
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@/lib/react-data-client";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Loader2, Settings2 } from "lucide-react";

type LeadQualificationField = {
  key: string;
  label: string;
  type:
    | "text"
    | "email"
    | "phone"
    | "number"
    | "date"
    | "textarea"
    | "select"
    | "dropdown"
    | "radio"
    | "checkbox"
    | "boolean";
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
  fields: LeadQualificationField[];
  version: number;
  is_active: boolean;
};

type QualificationLead = {
  id: number;
  tenant_id?: number | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
};

type QualificationConfigurationStatus = {
  tenant_id: number;
  industry: string;
  configured: boolean;
  can_configure: boolean;
  can_customize: boolean;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: QualificationLead | null;
  onSubmitted?: () => void;
  onConfigure?: () => void;
  onCustomize?: () => void;
};

const COMMON_FIELDS = ["name", "email", "phone", "phone_number"];

export function LeadQualificationDialog({
  open,
  onOpenChange,
  lead,
  onSubmitted,
  onConfigure,
  onCustomize,
}: Props) {
  const qc = useQueryClient();

  const [answers, setAnswers] = useState<Record<string, any>>({});

  const tenantQuery = lead?.tenant_id
    ? `?tenant_id=${lead.tenant_id}`
    : "";

  const {
    data: configurationStatus,
    isLoading: isConfigurationLoading,
  } = useQuery({
    queryKey: ["lead-qualification-configuration-status", lead?.tenant_id],
    queryFn: () =>
      apiFetch<QualificationConfigurationStatus>(
        `/api/v1/lead-qualification/configuration-status${tenantQuery}`
      ),
    enabled: open && !!lead?.id,
    retry: false,
  });

  const {
    data: form,
    isLoading,
    error,
  } = useQuery({
    queryKey: [
      "lead-qualification-active",
      lead?.tenant_id,
    ],
    queryFn: () =>
      apiFetch<QualificationForm>(
        `/api/v1/lead-qualification/active${tenantQuery}`
      ),
    enabled: open && !!lead?.id,
    retry: false,
  });

  useEffect(() => {
    if (!form || !lead) return;

    const initialAnswers: Record<string, any> = {};

    for (const field of form.fields ?? []) {
      if (field.key === "name") {
        initialAnswers[field.key] = lead.name ?? "";
      } else if (field.key === "email") {
        initialAnswers[field.key] = lead.email ?? "";
      } else if (
        field.key === "phone" ||
        field.key === "phone_number"
      ) {
        initialAnswers[field.key] = lead.phone ?? "";
      } else if (
        field.type === "checkbox" ||
        field.type === "boolean"
      ) {
        initialAnswers[field.key] = false;
      } else {
        initialAnswers[field.key] = "";
      }
    }

    setAnswers(initialAnswers);
  }, [form, lead]);

  const commonValues = useMemo(
    () => ({
      name: lead?.name ?? "",
      email: lead?.email ?? "",
      phone: lead?.phone ?? "",
      phone_number: lead?.phone ?? "",
    }),
    [lead]
  );

  const updateAnswer = (key: string, value: any) => {
    setAnswers((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const submitQualification = useMutation({
    mutationFn: () => {
      if (!lead || !form) {
        throw new Error("Lead or qualification form is unavailable.");
      }

      return apiFetch(
        `/api/v1/lead-qualification/leads/${lead.id}/submit`,
        {
          method: "POST",
          body: JSON.stringify({
            form_id: form.id,
            answers,
          }),
        }
      );
    },

    onSuccess: () => {
      toast.success("Qualification details saved successfully.");

      qc.invalidateQueries({ queryKey: ["leads"] });
      qc.invalidateQueries({ queryKey: ["lead-360"] });
      qc.invalidateQueries({
        queryKey: ["lead-qualification-active"],
      });
      qc.invalidateQueries({
        queryKey: ["lead-qualification-configuration-status"],
      });
      qc.invalidateQueries({
        queryKey: ["lead-qualification-history"],
      });

      onOpenChange(false);
      onSubmitted?.();
    },

    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to save qualification details."
      );
    },
  });

  const renderField = (field: LeadQualificationField) => {
    const value = COMMON_FIELDS.includes(field.key)
      ? commonValues[field.key as keyof typeof commonValues]
      : answers[field.key] ?? "";

    const readonly =
      field.readonly || COMMON_FIELDS.includes(field.key);

    const required = Boolean(field.required);

    const fieldId = `qualification-${field.key}`;

    return (
      <div key={field.key} className="space-y-2">
        <Label htmlFor={fieldId}>
          {field.label}
          {required && (
            <span className="ml-1 text-red-500">*</span>
          )}
        </Label>

        {field.type === "textarea" ? (
          <Textarea
            id={fieldId}
            value={value}
            placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
            readOnly={readonly}
            required={required}
            onChange={(e) =>
              updateAnswer(field.key, e.target.value)
            }
            className="min-h-24"
          />
        ) : field.type === "select" ||
          field.type === "dropdown" ? (
          <Select
            value={value || ""}
            onValueChange={(nextValue) =>
              updateAnswer(field.key, nextValue)
            }
            disabled={readonly}
          >
            <SelectTrigger id={fieldId}>
              <SelectValue
                placeholder={
                  field.placeholder ||
                  `Select ${field.label.toLowerCase()}`
                }
              />
            </SelectTrigger>

            <SelectContent>
              {(field.options ?? []).map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : field.type === "radio" ? (
          <div className="space-y-2">
            {(field.options ?? []).map((option) => (
              <label
                key={option}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="radio"
                  name={field.key}
                  value={option}
                  checked={value === option}
                  disabled={readonly}
                  onChange={() =>
                    updateAnswer(field.key, option)
                  }
                />
                {option}
              </label>
            ))}
          </div>
        ) : field.type === "checkbox" ||
          field.type === "boolean" ? (
          <label className="flex items-center gap-2 text-sm">
            <input
              id={fieldId}
              type="checkbox"
              checked={Boolean(value)}
              disabled={readonly}
              onChange={(e) =>
                updateAnswer(field.key, e.target.checked)
              }
              className="h-4 w-4 accent-primary"
            />
            {field.label}
          </label>
        ) : (
          <Input
            id={fieldId}
            type={
              field.type === "number"
                ? "number"
                : field.type === "date"
                  ? "date"
                  : field.type === "email"
                    ? "email"
                    : "text"
            }
            value={value}
            placeholder={
              field.placeholder ||
              `Enter ${field.label.toLowerCase()}`
            }
            readOnly={readonly}
            required={required}
            onChange={(e) =>
              updateAnswer(
                field.key,
                field.type === "number" && e.target.value !== ""
                  ? Number(e.target.value)
                  : e.target.value
              )
            }
            className={readonly ? "bg-slate-50 dark:bg-slate-900" : ""}
          />
        )}
      </div>
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitQualification.isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent formLayout>
        <DialogHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogTitle>
                Lead Qualification
              </DialogTitle>

              <DialogDescription className="mt-1">
                Complete the qualification details before changing
                this lead's status to Qualified.
              </DialogDescription>
            </div>

            {!isConfigurationLoading && configurationStatus?.can_configure && (
              <Button intent="outline"
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 gap-2"
                onClick={onConfigure}
              >
                <Settings2 className="h-4 w-4" />
                Configure Qualification Form
              </Button>
            )}

            {!isConfigurationLoading && configurationStatus?.can_customize && (
              <Button intent="outline"
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0 gap-2"
                onClick={onCustomize}
              >
                <Settings2 className="h-4 w-4" />
                Customize Form
              </Button>
            )}
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error instanceof Error
              ? error.message
              : "Unable to load the qualification form."}
          </div>
        ) : !form ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            {configurationStatus?.can_configure
              ? "No active qualification form is available yet. Configure the form to get started."
              : "No active qualification form is available."}
          </div>
        ) : (
          <div className="space-y-5 py-2">
            <div>
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                {form.form_name}
              </h3>
              {/* <p className="mt-1 text-xs text-muted-foreground">
                Industry: {form.industry} · Form version: {form.version}
              </p> */}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(form.fields ?? []).map(renderField)}
            </div>
          </div>
        )}

        <DialogFooter className="gap-2">
          <Button intent="secondary"
            type="button"
            variant="outline"
            disabled={submitQualification.isPending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>

          <Button intent="primary"
            type="button"
            disabled={
              !form ||
              isLoading ||
              Boolean(error) ||
              submitQualification.isPending
            }
            onClick={() => submitQualification.mutate()}
          >
            {submitQualification.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Save Qualification Details
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
