
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useState } from "react";
import { RoleGuard, SUPER_ONLY } from "@/components/role-guard";
import { defineRoute } from "@/lib/router-compat";
import { useMutation, useQuery, useQueryClient } from "@/lib/react-data-client";
import {
  createPageSeo,
  deletePageSeo,
  getPageSeoRecords,
  isRegisteredPublicRoute,
  normalizePageSeoPath,
  updatePageSeo,
  type CmsPageSeo,
  type CmsPageSeoPayload,
  type PageSeoStatus,
} from "@/lib/page-seo";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
} from "lucide-react";

export const Route = defineRoute("/_authenticated/settings-cms/seo")({
  head: () => ({
    meta: [{ title: "SEO Management — DigiCRM AI" }],
  }),
  component: () => (
    <RoleGuard allow={SUPER_ONLY} module="settings-cms" label="SEO Management">
      <SeoManagement />
    </RoleGuard>
  ),
});

const PAGE_SIZE = 20;

const EMPTY_FORM: CmsPageSeoPayload = {
  page_path: "",
  slug: "",
  page_category: "",
  seo_title: "",
  meta_description: "",
  focus_keyword: "",
  secondary_keywords: [],
  canonical_url: "",
  robots_index: true,
  robots_follow: true,
  og_title: "",
  og_description: "",
  og_image: "",
  twitter_title: "",
  twitter_description: "",
  twitter_image: "",
  schema_type: "",
  custom_schema: null,
  status: "active",
};

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function statusVariant(status: PageSeoStatus) {
  if (status === "active") return "default";
  if (status === "inactive") return "destructive";
  return "secondary";
}

function SeoManagement() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PageSeoStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CmsPageSeo | null>(null);
  const [form, setForm] = useState<CmsPageSeoPayload>(EMPTY_FORM);
  const [keywordsText, setKeywordsText] = useState("");

  const recordsQuery = useQuery({
    queryKey: [
      "page-seo",
      search,
      statusFilter,
      categoryFilter,
      page,
    ],
    queryFn: () =>
      getPageSeoRecords({
        search,
        status: statusFilter,
        page_category: categoryFilter,
        page,
        page_size: PAGE_SIZE,
      }),
  });

  const records = recordsQuery.data?.items ?? [];
  const total = recordsQuery.data?.total ?? 0;
  const totalPages = recordsQuery.data?.total_pages ?? 1;

  const saveMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id?: string;
      payload: CmsPageSeoPayload;
    }) =>
      id
        ? updatePageSeo(id, payload)
        : createPageSeo(payload),
    onSuccess: async () => {
      toast.success(
        editing
          ? "SEO data updated successfully"
          : "SEO data created and published successfully",
      );

      setDialogOpen(false);
      setEditing(null);

      await queryClient.invalidateQueries({
        queryKey: ["page-seo"],
      });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePageSeo(id),
    onSuccess: async () => {
      toast.success("SEO record deleted successfully");

      await queryClient.invalidateQueries({
        queryKey: ["page-seo"],
      });
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function updateField<K extends keyof CmsPageSeoPayload>(
    key: K,
    value: CmsPageSeoPayload[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function openCreateDialog() {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setKeywordsText("");
    setDialogOpen(true);
  }

  function openEditDialog(record: CmsPageSeo) {
    setEditing(record);

    setForm({
      page_path: record.page_path,
      slug: record.slug,
      page_category: record.page_category ?? "",
      seo_title: record.seo_title,
      meta_description: record.meta_description,
      focus_keyword: record.focus_keyword ?? "",
      secondary_keywords: record.secondary_keywords ?? [],
      canonical_url: record.canonical_url ?? "",
      robots_index: record.robots_index,
      robots_follow: record.robots_follow,

      // Preserve existing metadata that is no longer editable.
      og_title: record.og_title ?? "",
      og_description: record.og_description ?? "",
      og_image: record.og_image ?? "",
      twitter_title: record.twitter_title ?? "",
      twitter_description: record.twitter_description ?? "",
      twitter_image: record.twitter_image ?? "",
      schema_type: record.schema_type ?? "",
      custom_schema: record.custom_schema ?? null,

      // Preserve the existing status until the record is saved.
      status: record.status,
    });

    const existingKeywords = [
      record.focus_keyword,
      ...(record.secondary_keywords ?? []),
    ].filter(Boolean);

    setKeywordsText(existingKeywords.join(", "));

    setDialogOpen(true);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.page_path.trim()) {
      toast.error("Page path is required");
      return;
    }

    let normalizedPath: string;

    try {
      normalizedPath = normalizePageSeoPath(form.page_path);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Invalid page path",
      );
      return;
    }

    if (!isRegisteredPublicRoute(normalizedPath)) {
      toast.error(
        "This page path does not match a registered public frontend route",
      );
      return;
    }

    if (!form.slug?.trim()) {
      toast.error("Slug is required");
      return;
    }

    if (!form.seo_title?.trim()) {
      toast.error("SEO title is required");
      return;
    }

    if (!form.meta_description?.trim()) {
      toast.error("Meta description is required");
      return;
    }

    const keywords = keywordsText
      .split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean);

    const payload: CmsPageSeoPayload = {
      ...form,

      page_path: normalizedPath,
      slug: form.slug.trim(),
      seo_title: form.seo_title.trim(),
      meta_description: form.meta_description.trim(),

      // First keyword becomes focus keyword.
      focus_keyword: keywords[0] ?? null,

      // Remaining keywords become secondary keywords.
      secondary_keywords: keywords.slice(1),

      canonical_url: form.canonical_url?.trim() || null,

      // Preserve hidden metadata when editing.
      page_category: editing?.page_category ?? null,
      og_title: editing?.og_title ?? null,
      og_description: editing?.og_description ?? null,
      og_image: editing?.og_image ?? null,
      twitter_title: editing?.twitter_title ?? null,
      twitter_description: editing?.twitter_description ?? null,
      twitter_image: editing?.twitter_image ?? null,
      schema_type: editing?.schema_type ?? null,
      custom_schema: editing?.custom_schema ?? null,

      // Automatically publish new records and existing drafts.
      // Preserve inactive status when editing an inactive record.
      status: editing?.status === "inactive" ? "inactive" : "active",
    };

    saveMutation.mutate({
      id: editing?.id,
      payload,
    });
  }

  function handleDelete(record: CmsPageSeo) {
    if (
      !window.confirm(
        `Delete SEO data for "${record.page_path}"? This action cannot be undone.`,
      )
    ) {
      return;
    }

    deleteMutation.mutate(record.id);
  }

  const routeIsValid =
    !!form.page_path.trim() &&
    isRegisteredPublicRoute(form.page_path);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1
            className="text-3xl font-bold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            SEO Management
          </h1>

          <p className="text-sm text-muted-foreground mt-1">
            Manage page-level SEO metadata for your public website pages.
          </p>
        </div>

        <Button intent="primary" size="sm" onClick={openCreateDialog}>
          <Plus className="h-4 w-4" />
          Create New SEO Data
        </Button>
      </div>

      <Card className="p-4 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

            <Input
              className="pl-9"
              placeholder="Search page path, slug, title or keyword..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <SearchableNativeSelect
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as PageSeoStatus | "");
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </SearchableNativeSelect>

          <Input
            className="lg:max-w-52"
            placeholder="Filter by category"
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{total} SEO records</span>
          <span>Showing {records.length} records on this page</span>
        </div>

        {recordsQuery.isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : recordsQuery.isError ? (
          <div className="text-center py-10 text-sm text-destructive">
            {recordsQuery.error?.message || "Unable to load SEO records."}
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12">
            <Search className="h-8 w-8 mx-auto text-muted-foreground mb-3" />

            <p className="text-sm font-medium">
              No SEO records found
            </p>

            <p className="text-xs text-muted-foreground mt-1">
              Create an SEO record or change your search filters.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page Path</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>SEO Title</TableHead>
                <TableHead>Meta Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {records.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium max-w-48">
                    <span
                      className="block truncate"
                      title={record.page_path}
                    >
                      {record.page_path}
                    </span>
                  </TableCell>

                  <TableCell>
                    <span className="block max-w-32 truncate">
                      {record.slug}
                    </span>
                  </TableCell>

                  <TableCell>
                    <span
                      className="block max-w-48 truncate"
                      title={record.seo_title}
                    >
                      {record.seo_title}
                    </span>
                  </TableCell>

                  <TableCell>
                    <span
                      className="block max-w-56 truncate text-muted-foreground"
                      title={record.meta_description}
                    >
                      {record.meta_description}
                    </span>
                  </TableCell>

                  <TableCell>
                    <Badge variant={statusVariant(record.status)}>
                      {record.status}
                    </Badge>
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                    {formatDate(record.updated_at)}
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button intent="edit"
                        size="icon"
                        variant="ghost"
                        title="Edit SEO data"
                        onClick={() => openEditDialog(record)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>

                      <Button intent="delete"
                        size="icon"
                        variant="ghost"
                        title="Delete SEO data"
                        disabled={deleteMutation.isPending}
                        onClick={() => handleDelete(record)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t pt-4">
          <p className="text-xs text-muted-foreground">
            Page {page} of {Math.max(totalPages, 1)}
          </p>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() =>
                setPage((current) => Math.max(1, current - 1))
              }
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <Button
              size="sm"
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </Card>

      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          if (!saveMutation.isPending) {
            setDialogOpen(open);
          }
        }}
      >
        <DialogContent formLayout>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit SEO Data" : "Create New SEO Data"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-semibold border-b pb-2">
                Page Information
              </h3>

              <div>
                <Label>Page Path *</Label>

                <Input
                  className="mt-1"
                  placeholder="/industries/education"
                  value={form.page_path}
                  onChange={(event) =>
                    updateField("page_path", event.target.value)
                  }
                />

                {form.page_path.trim() && (
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    {routeIsValid ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <span className="text-green-600">
                          Valid registered public route
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-destructive" />
                        <span className="text-destructive">
                          This path does not match a registered public route
                        </span>
                      </>
                    )}
                  </div>
                )}

                <p className="text-xs text-muted-foreground mt-1">
                  Enter a relative page path or a full website URL. The saved
                  value will be normalized to a relative path.
                </p>
              </div>

              <div>
                <Label>Slug *</Label>

                <Input
                  className="mt-1"
                  value={form.slug ?? ""}
                  onChange={(event) =>
                    updateField("slug", event.target.value)
                  }
                  placeholder="education"
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold border-b pb-2">
                Search Engine Metadata
              </h3>

              <div>
                <Label>SEO Title *</Label>

                <Input
                  className="mt-1"
                  value={form.seo_title ?? ""}
                  onChange={(event) =>
                    updateField("seo_title", event.target.value)
                  }
                  placeholder="Enter SEO title"
                />

                <p className="text-xs text-muted-foreground mt-1">
                  {(form.seo_title ?? "").length} characters
                </p>
              </div>

              <div>
                <Label>Meta Description *</Label>

                <Textarea
                  className="mt-1"
                  rows={3}
                  value={form.meta_description ?? ""}
                  onChange={(event) =>
                    updateField("meta_description", event.target.value)
                  }
                  placeholder="Enter meta description"
                />

                <p className="text-xs text-muted-foreground mt-1">
                  {(form.meta_description ?? "").length} characters
                </p>
              </div>

              <div>
                <Label>Keywords</Label>

                <Input
                  className="mt-1"
                  value={keywordsText}
                  onChange={(event) =>
                    setKeywordsText(event.target.value)
                  }
                  placeholder="primary keyword, secondary keyword, another keyword"
                />

                <p className="text-xs text-muted-foreground mt-1">
                  Enter keywords separated by commas. The first keyword is
                  saved as the focus keyword; the remaining keywords are saved
                  as secondary keywords.
                </p>
              </div>

              <div>
                <Label>Canonical URL</Label>

                <Input
                  className="mt-1"
                  value={form.canonical_url ?? ""}
                  onChange={(event) =>
                    updateField("canonical_url", event.target.value)
                  }
                  placeholder="https://example.com/page"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={form.robots_index ?? true}
                    onCheckedChange={(checked) =>
                      updateField("robots_index", checked === true)
                    }
                  />
                  Allow search engines to index this page
                </label>

                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={form.robots_follow ?? true}
                    onCheckedChange={(checked) =>
                      updateField("robots_follow", checked === true)
                    }
                  />
                  Allow search engines to follow links
                </label>
              </div>
            </div>

            <DialogFooter>
              <Button intent="secondary"
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saveMutation.isPending}
              >
                Cancel
              </Button>

              <Button intent="primary"
                type="submit"
                disabled={saveMutation.isPending || !routeIsValid}
              >
                {saveMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}

                {editing ? "Save Changes" : "Create SEO Data"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
