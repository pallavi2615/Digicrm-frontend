
import { SearchableNativeSelect } from "@/components/ui/searchable-select";
import { useEffect, useMemo, useRef, useState } from "react";
import { defineRoute } from "@/lib/router-compat";
import { RoleGuard, SUPER_ONLY } from "@/components/role-guard";
import { useQuery, useQueryClient, useMutation } from "@/lib/react-data-client";
import { apiFetch } from "@/lib/api";
import { uploadResponsiveImage } from "@/lib/image-upload";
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
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  Trash2,
  Pencil,
  ExternalLink,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Link as LinkIcon,
  Undo,
  Redo,
  RemoveFormatting,
  Upload,
  X,
  ChevronDown,
} from "lucide-react";

export const Route = defineRoute("/_authenticated/settings-cms/blogs")({
  head: () => ({ meta: [{ title: "Blogs — DigiCRM AI" }] }),
  component: () => (
    <RoleGuard allow={SUPER_ONLY} module="settings-cms" label="CMS">
      <BlogsPage />
    </RoleGuard>
  ),
});

interface FAQ {
  question: string;
  answer: string;
}

interface Post {
  id?: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  body: string;
  cover_image?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  faqs?: FAQ[];
  seo_keywords?: string[];
  canonical_url?: string | null;
  tags?: string[];
  status: "draft" | "published";
  published_at?: string | null;
  reading_minutes?: number;
}

function BlogsPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Post | null>(null);

  const [search, setSearch] = useState(() => {
    try {
      return localStorage.getItem("cms-blog-search") ?? "";
    } catch {
      return "";
    }
  });

  const [statusFilter, setStatusFilter] = useState(() => {
    try {
      return localStorage.getItem("cms-blog-status") ?? "all";
    } catch {
      return "all";
    }
  });

  const [page, setPage] = useState(() => {
    try {
      return Math.max(1, Number(localStorage.getItem("cms-blog-page")) || 1);
    } catch {
      return 1;
    }
  });

  const pageSize = 10;

  useEffect(() => {
    try {
      localStorage.setItem("cms-blog-search", search);
    } catch {}
  }, [search]);

  useEffect(() => {
    try {
      localStorage.setItem("cms-blog-status", statusFilter);
    } catch {}
  }, [statusFilter]);

  useEffect(() => {
    try {
      localStorage.setItem("cms-blog-page", String(page));
    } catch {}
  }, [page]);

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["admin-posts"],
    queryFn: () => apiFetch<Post[]>("/api/v1/cms/posts"),
  });

  const filteredPosts = useMemo(() => {
    const term = search.trim().toLowerCase();

    return posts.filter((post: Post) => {
      const matchesSearch =
        !term ||
        post.title?.toLowerCase().includes(term) ||
        post.slug?.toLowerCase().includes(term) ||
        post.excerpt?.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "all" || post.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [posts, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const togglePublish = useMutation({
    mutationFn: (post: Post) => {
      const next = post.status === "published" ? "draft" : "published";

      return apiFetch(`/api/v1/cms/posts/${post.id}`, {
        method: "PUT",
        body: JSON.stringify({
          status: next,
          published_at:
            next === "published" && !post.published_at
              ? new Date().toISOString()
              : post.published_at,
        }),
      });
    },
    onSuccess: () => {
      toast.success("Updated");
      qc.invalidateQueries({ queryKey: ["admin-posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/api/v1/cms/posts/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin-posts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function newPost() {
    setEditing({
      slug: "",
      title: "",
      body: "",
      excerpt: "",
      cover_image: null,
      seo_title: "",
      seo_description: "",
      faqs: [],
      seo_keywords: [],
      canonical_url: "",
      tags: [],
      status: "draft",
    });
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1
          className="text-3xl font-bold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Blogs
        </h1>
        <p className="text-sm text-muted-foreground">
          Create, manage and publish website articles.
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Blog posts</h2>
            <p className="text-xs text-muted-foreground">
              Manage articles, publishing status and article SEO.
            </p>
          </div>

          <Button intent="primary" size="sm" onClick={newPost}>
            <Plus className="h-4 w-4 mr-1" />
            New Article
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <Input
            placeholder="Search by title, slug or excerpt..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />

          <SearchableNativeSelect
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="all">All articles</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </SearchableNativeSelect>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Showing{" "}
            {filteredPosts.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}
            {"–"}
            {Math.min(currentPage * pageSize, filteredPosts.length)} of{" "}
            {filteredPosts.length} articles
          </span>
          <span>{posts.length} total</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            {posts.length === 0
              ? "No posts yet — create your first article."
              : "No articles match your search or filter."}
          </p>
        ) : (
          <div className="divide-y border rounded-lg">
            {paginatedPosts.map((post: Post) => (
              <div
                key={post.id}
                className="p-3 flex flex-wrap items-center gap-3"
              >
                {post.cover_image ? (
                  <img
                    src={post.cover_image}
                    alt=""
                    className="w-14 h-14 rounded object-cover bg-muted"
                  />
                ) : (
                  <div className="w-14 h-14 rounded bg-muted" />
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">
                      {post.title || "(untitled)"}
                    </span>
                    <Badge
                      variant={
                        post.status === "published" ? "default" : "secondary"
                      }
                    >
                      {post.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    /blog/{post.slug || "…"}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => togglePublish.mutate(post)}
                  disabled={togglePublish.isPending}
                >
                  {post.status === "published" ? "Unpublish" : "Publish"}
                </Button>

                {post.status === "published" && (
                  <Button size="sm" variant="ghost" asChild>
                    <a
                      href={`/blog/${post.slug}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditing(post)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    if (confirm("Delete this post?") && post.id) {
                      del.mutate(post.id);
                    }
                  }}
                  disabled={del.isPending}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredPosts.length > pageSize && (
          <div className="flex items-center justify-between pt-2">
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>

            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>

            <Button
              size="sm"
              variant="outline"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        )}
      </Card>

      {editing && (
        <PostEditor
          post={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            qc.invalidateQueries({ queryKey: ["admin-posts"] });
          }}
        />
      )}
    </div>
  );
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function readingMinutes(body: string) {
  const plainText = (body || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ");

  const words = plainText.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/* -------------------------------------------------------
   FAQ text parser

   Accepted format:

   Q1: What is KYC?
   A1: KYC means Know Your Customer.

   Question 2: Why is it required?
   Answer 2: It helps verify customer identity.
------------------------------------------------------- */

function parseFaqText(text: string): FAQ[] {
  const faqMap = new Map<number, FAQ>();
  let activeType: "question" | "answer" | null = null;
  let activeNumber: number | null = null;

  const lines = text.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const questionMatch = line.match(
      /^(?:q|question)\s*(\d+)\s*[:.)-]\s*(.*)$/i
    );

    const answerMatch = line.match(
      /^(?:a|answer)\s*(\d+)\s*[:.)-]\s*(.*)$/i
    );

    if (questionMatch) {
      const number = Number(questionMatch[1]);
      const existing = faqMap.get(number) ?? {
        question: "",
        answer: "",
      };

      existing.question = questionMatch[2].trim();
      faqMap.set(number, existing);
      activeType = "question";
      activeNumber = number;
      continue;
    }

    if (answerMatch) {
      const number = Number(answerMatch[1]);
      const existing = faqMap.get(number) ?? {
        question: "",
        answer: "",
      };

      existing.answer = answerMatch[2].trim();
      faqMap.set(number, existing);
      activeType = "answer";
      activeNumber = number;
      continue;
    }

    if (activeType && activeNumber !== null) {
      const existing = faqMap.get(activeNumber);
      if (existing) {
        if (activeType === "question") {
          existing.question += `${existing.question ? "\n" : ""}${line}`;
        } else {
          existing.answer += `${existing.answer ? "\n" : ""}${line}`;
        }
      }
    }
  }

  return Array.from(faqMap.entries())
    .sort(([a], [b]) => a - b)
    .map(([, faq]) => faq)
    .filter((faq) => faq.question.trim() && faq.answer.trim());
}

function faqTextFromExisting(faqs: FAQ[] = []) {
  return faqs
    .map(
      (faq, index) =>
        `Q${index + 1}: ${faq.question}\nA${index + 1}: ${faq.answer}`
    )
    .join("\n\n");
}

/* -------------------------------------------------------
   Cover image upload — local file only
------------------------------------------------------- */

function BlogCoverImageUpload({
  value,
  onChange,
}: {
  value: string | null | undefined;
  onChange: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File) {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please choose a JPG, PNG or WebP image");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2 MB or smaller");
      return;
    }

    setBusy(true);

    try {
      const result = await uploadResponsiveImage(file, "blog/covers");
      onChange(result.url);
      toast.success("Cover image uploaded");
    } catch (error: any) {
      toast.error(error?.message || "Image upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <Label>Featured Image</Label>

      {value ? (
        <div className="relative max-w-full rounded-xl border p-3">
          <img
            src={value}
            alt="Featured image preview"
            className="w-full max-h-64 rounded-lg object-contain bg-muted/20"
          />

          <div className="mt-3 flex items-center justify-between gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              Change image
            </Button>

            <Button intent="danger"
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => onChange(null)}
            >
              <X className="h-4 w-4 mr-1" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="w-full rounded-[28px] border border-dashed border-border bg-muted/10 p-7 text-center transition-colors hover:bg-muted/30 disabled:opacity-60"
        >
          <div className="flex min-h-[145px] flex-col items-center justify-center rounded-[26px] border border-border bg-background px-4 py-6">
            {busy ? (
              <Loader2 className="h-6 w-6 animate-spin mb-3" />
            ) : (
              <span className="font-semibold text-base mb-2">
                Choose image
              </span>
            )}

            <span className="text-sm text-muted-foreground">
              JPG, PNG or WebP • Maximum 2 MB
            </span>
          </div>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/* -------------------------------------------------------
   DigiCRM AI article content editor
------------------------------------------------------- */

function ArticleContentEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  function runCommand(command: string, commandValue?: string) {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);

    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  function insertLink() {
    const url = window.prompt("Enter the link URL:");
    if (!url) return;
    runCommand("createLink", url);
  }

  function handleInput() {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  const toolbarButton = "h-8 w-8 p-0 flex items-center justify-center";

  return (
    <div className="rounded-md border overflow-hidden">
      <div className="flex flex-wrap items-center gap-1 border-b bg-muted/40 p-2">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Bold"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("bold")}
        >
          <Bold className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Italic"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("italic")}
        >
          <Italic className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Underline"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("underline")}
        >
          <Underline className="h-4 w-4" />
        </Button>

        <div className="mx-1 h-5 w-px bg-border" />

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Heading 2"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("formatBlock", "h2")}
        >
          <Heading2 className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Heading 3"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("formatBlock", "h3")}
        >
          <Heading3 className="h-4 w-4" />
        </Button>

        <div className="mx-1 h-5 w-px bg-border" />

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Bulleted list"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("insertUnorderedList")}
        >
          <List className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Numbered list"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("insertOrderedList")}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <div className="mx-1 h-5 w-px bg-border" />

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Insert link"
          onMouseDown={(e) => e.preventDefault()}
          onClick={insertLink}
        >
          <LinkIcon className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Undo"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("undo")}
        >
          <Undo className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Redo"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("redo")}
        >
          <Redo className="h-4 w-4" />
        </Button>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={toolbarButton}
          title="Remove formatting"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("removeFormat")}
        >
          <RemoveFormatting className="h-4 w-4" />
        </Button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onBlur={handleInput}
        className="min-h-[350px] max-h-[600px] overflow-y-auto px-4 py-3 text-sm leading-7 outline-none focus:ring-0 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-5 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:italic"
      />
    </div>
  );
}

/* -------------------------------------------------------
   Article create/edit dialog
------------------------------------------------------- */

function PostEditor({
  post,
  onClose,
  onSaved,
}: {
  post: Post;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [p, setP] = useState<Post>({
    ...post,
    faqs: post.faqs ?? [],
    seo_keywords: post.seo_keywords ?? [],
    tags: post.tags ?? [],
  });

  const [faqInput, setFaqInput] = useState(() =>
    faqTextFromExisting(post.faqs ?? [])
  );

  const isNew = !p.id;
  const parsedFaqs = useMemo(() => parseFaqText(faqInput), [faqInput]);

  function patch<K extends keyof Post>(key: K, value: Post[K]) {
    setP((prev) => ({ ...prev, [key]: value }));
  }

  const save = useMutation({
    mutationFn: (status?: Post["status"]) => {
      const finalSlug = (p.slug || slugify(p.title)).trim();

      if (!finalSlug || !p.title.trim()) {
        throw new Error("Title and slug are required");
      }

      const payload: Post = {
        ...p,
        slug: finalSlug,
        reading_minutes: readingMinutes(p.body),
        faqs: parsedFaqs,
        seo_keywords: (p.seo_keywords ?? []).filter(Boolean),
      };

      if (status) {
        payload.status = status;

        if (status === "published" && !p.published_at) {
          payload.published_at = new Date().toISOString();
        }
      }

      return isNew
        ? apiFetch("/api/v1/cms/posts", {
            method: "POST",
            body: JSON.stringify(payload),
          })
        : apiFetch(`/api/v1/cms/posts/${p.id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          });
    },
    onSuccess: () => {
      toast.success("Saved");
      onSaved();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent formLayout formSize="wide">
        <DialogHeader>
          <DialogTitle>{isNew ? "New Article" : "Edit Article"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <Label>Title *</Label>
              <Input
                value={p.title}
                onChange={(e) => {
                  const title = e.target.value;
                  const oldAutoSlug = slugify(p.title);

                  patch("title", title);

                  if (isNew && (!p.slug || p.slug === oldAutoSlug)) {
                    patch("slug", slugify(title));
                  }
                }}
              />
            </div>

            <div>
              <Label>Slug *</Label>
              <Input
                value={p.slug}
                onChange={(e) => patch("slug", slugify(e.target.value))}
                placeholder="article-url-slug"
              />
            </div>
          </div>

          <div>
            <Label>Excerpt</Label>
            <Textarea
              rows={3}
              value={p.excerpt ?? ""}
              onChange={(e) => patch("excerpt", e.target.value)}
              placeholder="Short summary for article cards and previews"
            />
          </div>

          <div className="rounded-2xl border p-5 space-y-3">
            <h3 className="text-2xl">Media</h3>
            <BlogCoverImageUpload
              value={p.cover_image}
              onChange={(url) => patch("cover_image", url)}
            />
          </div>

          <div>
            <Label>Article content</Label>
            <div className="mt-2">
              <ArticleContentEditor
                value={p.body}
                onChange={(value) => patch("body", value)}
              />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Approximately {readingMinutes(p.body)} min read
            </p>
          </div>

          <div className="border-t pt-4 space-y-3">
            <h3 className="font-semibold">FAQs</h3>
            <p className="text-xs text-muted-foreground">
              Enter each question and answer as a numbered pair. You can use
              Q1/A1 or Question 1/Answer 1. Additional lines continue the
              current question or answer.
            </p>

            <Textarea
              rows={10}
              value={faqInput}
              onChange={(e) => setFaqInput(e.target.value)}
              placeholder={`Q1: What is KYC?\nA1: KYC means Know Your Customer.\n\nQ2: Why is KYC important?\nA2: It helps verify customer identity.`}
              className="font-mono text-sm"
            />

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{parsedFaqs.length} FAQ pairs detected</span>
              <span>Unmatched or incomplete pairs are not saved.</span>
            </div>

            {parsedFaqs.length > 0 && (
              <div className="space-y-2 pt-2">
                <Label>FAQ preview</Label>

                {parsedFaqs.map((faq, index) => (
                  <details
                    key={index}
                    className="group rounded-lg border bg-background"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3 font-medium">
                      <span>
                        {faq.question}
                      </span>
                      <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>

                    <div className="border-t px-3 py-3 text-sm text-muted-foreground whitespace-pre-line">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>

          <div className="border-t pt-4 space-y-3">
            <h3 className="font-semibold">Article SEO settings</h3>

            <div>
              <Label>SEO title</Label>
              <Input
                value={p.seo_title ?? ""}
                onChange={(e) => patch("seo_title", e.target.value)}
                placeholder="Search engine title"
              />
            </div>

            <div>
              <Label>SEO description</Label>
              <Textarea
                rows={3}
                value={p.seo_description ?? ""}
                onChange={(e) => patch("seo_description", e.target.value)}
                placeholder="Search engine description"
              />
            </div>

            <div>
              <Label>SEO keywords</Label>
              <Input
                value={(p.seo_keywords ?? []).join(", ")}
                onChange={(e) =>
                  patch(
                    "seo_keywords",
                    e.target.value
                      .split(",")
                      .map((keyword) => keyword.trim())
                      .filter(Boolean)
                  )
                }
                placeholder="keyword one, keyword two, keyword three"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Separate keywords with commas.
              </p>
            </div>

            <div>
              <Label>Canonical URL</Label>
              <Input
                value={p.canonical_url ?? ""}
                onChange={(e) => patch("canonical_url", e.target.value)}
                placeholder="https://example.com/blog/article-slug"
              />
            </div>
          </div>

          <div className="border-t pt-4">
            <Label>Tags (comma-separated)</Label>
            <Input
              value={(p.tags ?? []).join(", ")}
              onChange={(e) =>
                patch(
                  "tags",
                  e.target.value
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter(Boolean)
                )
              }
              placeholder="Fintech, KYC, CRM"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button intent="secondary" variant="outline" onClick={onClose}>
            Cancel
          </Button>

          <Button intent="primary"
            variant="outline"
            disabled={save.isPending}
            onClick={() => save.mutate("draft")}
          >
            Save draft
          </Button>

          <Button
            disabled={save.isPending}
            onClick={() => save.mutate("published")}
          >
            {save.isPending && (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            )}
            {p.status === "published"
              ? "Save & keep published"
              : "Publish"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
