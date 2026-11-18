// src/components/custom-role-dialog.tsx  (new)


import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@/lib/react-data-client";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

export interface CustomRole {
  id: number | null;
  name: string;          // value sent to /users/invite
  label: string;
  description?: string | null;
  level: number;
  permissions: string[]; // "module:action"
  is_custom: boolean;
}

interface CatalogEntry { module: string; actions: string[] }

export const ROLES_QUERY_KEY = ["roles"];

export function useRoles(enabled = true) {
  return useQuery({
    queryKey: ROLES_QUERY_KEY,
    enabled,
    queryFn: () => apiFetch<CustomRole[]>("/api/v1/roles"),
  });
}

export function CustomRoleDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (role: CustomRole) => void;
}) {
  const qc = useQueryClient();
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const {
    data: catalog = [],
    isLoading: catalogLoading,
    isError: catalogError,
    error: catalogErr,
  } = useQuery({
    queryKey: ["roles", "catalog"],
    enabled: open,
    queryFn: () => apiFetch<CatalogEntry[]>("/api/v1/roles/catalog"),
  });

  const toggle = (key: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      on ? next.add(key) : next.delete(key);
      return next;
    });

  const toggleModule = (m: CatalogEntry, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      m.actions.forEach((a) => (on ? next.add(`${m.module}:${a}`) : next.delete(`${m.module}:${a}`)));
      return next;
    });

  const reset = () => {
    setLabel("");
    setDescription("");
    setSelected(new Set());
  };

  const create = useMutation({
    mutationFn: () =>
      apiFetch<CustomRole>("/api/v1/roles", {
        method: "POST",
        body: JSON.stringify({
          label: label.trim(),
          description: description.trim() || null,
          permissions: Array.from(selected),
        }),
      }),
    onSuccess: (role) => {
      toast.success(`Role "${role.label}" created`);
      qc.invalidateQueries({ queryKey: ROLES_QUERY_KEY });
      onCreated?.(role);
      reset();
      onClose();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create custom role</DialogTitle>
          <DialogDescription>
            Name the role and choose what it is allowed to do. You can only grant permissions you
            have yourself.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Role name</Label>
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Finance Analyst"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description (optional)</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label>Permissions</Label>
            <div className="border rounded max-h-72 overflow-y-auto divide-y">
              {catalogLoading && (
                <div className="p-4 flex justify-center">
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                </div>
              )}
              {catalogError && (
                <p className="p-3 text-sm text-destructive">
                  Could not load permissions: {(catalogErr as Error)?.message ?? "unknown error"}
                </p>
              )}
              {!catalogLoading && !catalogError && catalog.length === 0 && (
                <p className="p-3 text-sm text-muted-foreground">
                  No permissions available to grant.
                </p>
              )}
              {catalog.map((m) => {
                const allOn = m.actions.every((a) => selected.has(`${m.module}:${a}`));
                return (
                  <div key={m.module} className="flex items-center gap-4 px-3 py-2 flex-wrap">
                    <label className="flex items-center gap-2 w-40 cursor-pointer">
                      <Checkbox
                        checked={allOn}
                        onCheckedChange={(c) => toggleModule(m, c === true)}
                      />
                      <span className="text-sm font-medium capitalize">
                        {m.module.replace(/[-_]/g, " ")}
                      </span>
                    </label>
                    <div className="flex gap-4 flex-wrap">
                      {m.actions.map((a) => {
                        const key = `${m.module}:${a}`;
                        return (
                          <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                            <Checkbox
                              checked={selected.has(key)}
                              onCheckedChange={(c) => toggle(key, c === true)}
                            />
                            <span className="text-xs capitalize">{a}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">{selected.size} permission(s) selected</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            disabled={label.trim().length < 2 || selected.size === 0 || create.isPending}
            onClick={() => create.mutate()}
          >
            {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}