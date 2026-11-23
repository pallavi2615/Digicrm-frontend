
import { apiFetch } from "@/lib/api";

export type PageSeoStatus = "draft" | "active" | "inactive";

export type CmsPageSeo = {
  id: string;
  page_path: string;
  slug: string;
  page_category: string | null;

  seo_title: string;
  meta_description: string;
  focus_keyword: string | null;
  secondary_keywords: string[];

  canonical_url: string | null;
  robots_index: boolean;
  robots_follow: boolean;

  og_title: string | null;
  og_description: string | null;
  og_image: string | null;

  twitter_title: string | null;
  twitter_description: string | null;
  twitter_image: string | null;

  schema_type: string | null;
  custom_schema: unknown;

  status: PageSeoStatus;
  created_by: number | null;
  updated_by: number | null;
  created_at: string | null;
  updated_at: string | null;
};

export type CmsPageSeoPublic = Omit<
  CmsPageSeo,
  "id" | "status" | "created_by" | "updated_by" | "created_at" | "updated_at"
>;

export type CmsPageSeoPayload = {
  page_path: string;
  slug: string;
  page_category?: string | null;

  seo_title: string;
  meta_description: string;
  focus_keyword?: string | null;
  secondary_keywords?: string[];

  canonical_url?: string | null;
  robots_index?: boolean;
  robots_follow?: boolean;

  og_title?: string | null;
  og_description?: string | null;
  og_image?: string | null;

  twitter_title?: string | null;
  twitter_description?: string | null;
  twitter_image?: string | null;

  schema_type?: string | null;
  custom_schema?: unknown;

  status?: PageSeoStatus;
};

export type CmsPageSeoListResponse = {
  items: CmsPageSeo[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type CmsPageSeoFilters = {
  search?: string;
  status?: PageSeoStatus | "";
  page_category?: string;
  page?: number;
  page_size?: number;
};

type RouteModule = {
  Route?: {
    path?: string;
    options?: {
      component?: unknown;
    };
  };
};

/**
 * Uses the same route-file discovery pattern as src/router.tsx.
 * Authenticated application routes are excluded because this SEO CMS
 * manages publicly accessible website pages.
 */
const routeModules = import.meta.glob<RouteModule>(
  [
    "../routes/**/*.tsx",
    "!../routes/__root.tsx",
    "!../routes/sitemap[.]xml.tsx",
  ],
  { eager: true },
);

function normalizeRoutePath(path: string): string {
  const trimmed = path.length > 1 ? path.replace(/\/+$/, "") : path;

  return (
    trimmed
      .split("/")
      .map((segment) => {
        if (!segment) return segment;

        const withoutLayoutSuffix = segment.endsWith("_")
          ? segment.slice(0, -1)
          : segment;

        return withoutLayoutSuffix.startsWith("$")
          ? `:${withoutLayoutSuffix.slice(1)}`
          : withoutLayoutSuffix;
      })
      .join("/") || "/"
  );
}

function getPublicRoutePaths(): string[] {
  return Object.values(routeModules)
    .map((module) => module.Route)
    .filter(
      (route): route is NonNullable<RouteModule["Route"]> =>
        Boolean(
          route &&
          typeof route.path === "string" &&
          typeof route.options?.component === "function",
        ),
    )
    .filter((route) => {
      const path = route.path || "/";

      return (
        path !== "/_authenticated" &&
        !path.startsWith("/_authenticated/")
      );
    })
    .map((route) => normalizeRoutePath(route.path || "/"));
}

/**
 * Normalize a supplied URL or relative path into a relative frontend path.
 */
export function normalizePageSeoPath(value: string): string {
  const input = value.trim();

  if (!input) {
    throw new Error("Page path is required.");
  }

  let pathname = input;

  if (/^https?:\/\//i.test(input)) {
    try {
      pathname = new URL(input).pathname;
    } catch {
      throw new Error("Please enter a valid URL.");
    }
  }

  if (pathname.includes("?") || pathname.includes("#")) {
    throw new Error(
      "Page path must not contain query parameters or fragments.",
    );
  }

  if (!pathname.startsWith("/")) {
    pathname = `/${pathname}`;
  }

  if (pathname.length > 1) {
    pathname = pathname.replace(/\/+$/, "");
  }

  return pathname;
}

/**
 * Checks the actual public route registry, including dynamic route segments.
 * For example, /industries/education matches /industries/:slug.
 */
export function isRegisteredPublicRoute(path: string): boolean {
  let normalizedPath: string;

  try {
    normalizedPath = normalizeRoutePath(normalizePageSeoPath(path));
  } catch {
    return false;
  }

  const routePaths = getPublicRoutePaths();

  return routePaths.some((routePath) => {
    const pattern = routePath
      .split("/")
      .map((segment) => {
        if (segment.startsWith(":")) {
          return "[^/]+";
        }

        return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      })
      .join("/");

    return new RegExp(`^${pattern}/?$`).test(normalizedPath);
  });
}

/**
 * Returns the registered public frontend paths.
 */
export function getRegisteredPublicRoutes(): string[] {
  return [...new Set(getPublicRoutePaths())].sort();
}

/**
 * Fetch page-level SEO records with search, filters and pagination.
 */
export async function getPageSeoRecords(
  filters: CmsPageSeoFilters = {},
): Promise<CmsPageSeoListResponse> {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.page_category) {
    params.set("page_category", filters.page_category);
  }

  params.set("page", String(filters.page ?? 1));
  params.set("page_size", String(filters.page_size ?? 20));

  return apiFetch<CmsPageSeoListResponse>(
    `/api/v1/cms/page-seo?${params.toString()}`,
  );
}

/**
 * Create a new page-level SEO record.
 */
export async function createPageSeo(
  payload: CmsPageSeoPayload,
): Promise<CmsPageSeo> {
  return apiFetch<CmsPageSeo>("/api/v1/cms/page-seo", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      page_path: normalizePageSeoPath(payload.page_path),
    }),
  });
}

/**
 * Update an existing page-level SEO record.
 */
export async function updatePageSeo(
  id: string,
  payload: Partial<CmsPageSeoPayload>,
): Promise<CmsPageSeo> {
  const updatedPayload = { ...payload };

  if (updatedPayload.page_path !== undefined) {
    updatedPayload.page_path = normalizePageSeoPath(
      updatedPayload.page_path,
    );
  }

  return apiFetch<CmsPageSeo>(`/api/v1/cms/page-seo/${id}`, {
    method: "PUT",
    body: JSON.stringify(updatedPayload),
  });
}

/**
 * Delete a page-level SEO record.
 */
export async function deletePageSeo(id: string): Promise<void> {
  return apiFetch<void>(`/api/v1/cms/page-seo/${id}`, {
    method: "DELETE",
  });
}

/**
 * Public lookup. Only active SEO records are returned by the backend.
 */
export async function getPublicPageSeo(
  path: string,
): Promise<CmsPageSeoPublic | null> {
  const normalizedPath = normalizePageSeoPath(path);

  return apiFetch<CmsPageSeoPublic | null>(
    `/api/v1/cms/public/page-seo?path=${encodeURIComponent(normalizedPath)}`,
  );
}
