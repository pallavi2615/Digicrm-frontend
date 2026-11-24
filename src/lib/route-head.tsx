// import { useEffect } from "react";
// import { useMatches } from "react-router-dom";

// type HeadDescriptor = {
//   meta?: Array<Record<string, string>>;
//   links?: Array<Record<string, string>>;
//   scripts?: Array<{ type?: string; children?: string }>;
// };

// /** Applies the metadata previously supplied by route `head()` callbacks in the client router. */
// export function RouteHeadSync() {
//   const matches = useMatches();
//   const active = [...matches].reverse().find((match) => typeof (match.handle as any)?.head === "function");
//   const headFn = (active?.handle as any)?.head as ((args: { loaderData: unknown; params: Record<string, string | undefined> }) => HeadDescriptor) | undefined;
//   const descriptor = active && headFn
//     ? (() => {
//         try {
//           return headFn({ loaderData: active.data, params: active.params });
//         } catch {
//           return undefined;
//         }
//       })()
//     : undefined;

//   useEffect(() => {
//     const meta = descriptor?.meta ?? [];
//     const titleMeta = meta.find((item) => typeof item.title === "string");
//     document.title = titleMeta?.title ?? "DigiCRM AI — The AI-native CRM for modern sales teams";

//     document.head.querySelectorAll("[data-route-head='true']").forEach((node) => node.remove());

//     for (const item of meta) {
//       if (item.title) continue;
//       const element = document.createElement("meta");
//       for (const [key, value] of Object.entries(item)) element.setAttribute(key, value);
//       element.dataset.routeHead = "true";
//       document.head.appendChild(element);
//     }

//     for (const item of descriptor?.links ?? []) {
//       const element = document.createElement("link");
//       for (const [key, value] of Object.entries(item)) element.setAttribute(key, value);
//       element.dataset.routeHead = "true";
//       document.head.appendChild(element);
//     }

//     for (const item of descriptor?.scripts ?? []) {
//       const element = document.createElement("script");
//       if (item.type) element.type = item.type;
//       element.textContent = item.children ?? "";
//       element.dataset.routeHead = "true";
//       document.head.appendChild(element);
//     }
//   }, [active?.id, descriptor]);

//   return null;
// }





import { useEffect } from "react";
import { useLocation, useMatches } from "react-router-dom";
import { getPublicPageSeo } from "@/lib/page-seo";

type HeadDescriptor = {
  meta?: Array<Record<string, string>>;
  links?: Array<Record<string, string>>;
  scripts?: Array<{ type?: string; children?: string }>;
};

/** Applies route metadata and active CMS SEO metadata in the browser DOM. */
export function RouteHeadSync() {
  const matches = useMatches();
  const location = useLocation();

  const active = [...matches]
    .reverse()
    .find(
      (match) =>
        typeof (match.handle as any)?.head === "function"
    );

  const headFn = (active?.handle as any)?.head as
    | ((args: {
        loaderData: unknown;
        params: Record<string, string | undefined>;
      }) => HeadDescriptor)
    | undefined;

  const descriptor = active && headFn
    ? (() => {
        try {
          return headFn({
            loaderData: active.data,
            params: active.params,
          });
        } catch {
          return undefined;
        }
      })()
    : undefined;

  useEffect(() => {
    let cancelled = false;

    const previousTitle = document.title;
    const replacedElements: HTMLElement[] = [];

    const meta = descriptor?.meta ?? [];
    const titleMeta = meta.find(
      (item) => typeof item.title === "string"
    );

    document.title =
      titleMeta?.title ??
      "DigiCRM AI — The AI-native CRM for modern sales teams";

    document.head
      .querySelectorAll("[data-route-head='true']")
      .forEach((node) => node.remove());

    for (const item of meta) {
      if (item.title) continue;

      const element = document.createElement("meta");

      for (const [key, value] of Object.entries(item)) {
        element.setAttribute(key, value);
      }

      element.dataset.routeHead = "true";
      document.head.appendChild(element);
    }

    for (const item of descriptor?.links ?? []) {
      const element = document.createElement("link");

      for (const [key, value] of Object.entries(item)) {
        element.setAttribute(key, value);
      }

      element.dataset.routeHead = "true";
      document.head.appendChild(element);
    }

    for (const item of descriptor?.scripts ?? []) {
      const element = document.createElement("script");

      if (item.type) element.type = item.type;

      element.textContent = item.children ?? "";
      element.dataset.routeHead = "true";

      document.head.appendChild(element);
    }

    function replaceMeta(
      attribute: "name" | "property",
      key: string,
      content: string | null | undefined
    ) {
      if (!content) return;

      document.head
        .querySelectorAll(
          `meta[${attribute}="${key}"]`
        )
        .forEach((existing) => {
          replacedElements.push(
            existing.cloneNode(true) as HTMLElement
          );
          existing.remove();
        });

      const element = document.createElement("meta");

      element.setAttribute(attribute, key);
      element.setAttribute("content", content);
      element.dataset.cmsPageSeo = "true";

      document.head.appendChild(element);
    }

    function replaceCanonical(url: string | null | undefined) {
      if (!url) return;

      document.head
        .querySelectorAll('link[rel="canonical"]')
        .forEach((existing) => {
          replacedElements.push(
            existing.cloneNode(true) as HTMLElement
          );
          existing.remove();
        });

      const element = document.createElement("link");

      element.setAttribute("rel", "canonical");
      element.setAttribute("href", url);
      element.dataset.cmsPageSeo = "true";

      document.head.appendChild(element);
    }

    async function applyCmsSeo() {
      try {
        const seo = await getPublicPageSeo(location.pathname);

        if (cancelled || !seo) return;

        document.title =
          seo.seo_title ||
          titleMeta?.title ||
          document.title;

        replaceMeta(
          "name",
          "description",
          seo.meta_description
        );

        const keywords = [
          seo.focus_keyword,
          ...(seo.secondary_keywords ?? []),
        ]
          .filter(Boolean)
          .join(", ");

        replaceMeta("name", "keywords", keywords);

        replaceMeta(
          "name",
          "robots",
          `${seo.robots_index ? "index" : "noindex"},${seo.robots_follow ? "follow" : "nofollow"}`
        );

        replaceCanonical(seo.canonical_url);

        replaceMeta(
          "property",
          "og:title",
          seo.og_title || seo.seo_title
        );

        replaceMeta(
          "property",
          "og:description",
          seo.og_description || seo.meta_description
        );

        replaceMeta(
          "property",
          "og:image",
          seo.og_image
        );

        if (seo.canonical_url) {
          replaceMeta(
            "property",
            "og:url",
            seo.canonical_url
          );
        }

        replaceMeta(
          "name",
          "twitter:card",
          seo.twitter_image || seo.og_image
            ? "summary_large_image"
            : "summary"
        );

        replaceMeta(
          "name",
          "twitter:title",
          seo.twitter_title || seo.og_title || seo.seo_title
        );

        replaceMeta(
          "name",
          "twitter:description",
          seo.twitter_description ||
            seo.og_description ||
            seo.meta_description
        );

        replaceMeta(
          "name",
          "twitter:image",
          seo.twitter_image || seo.og_image
        );

        if (seo.custom_schema || seo.schema_type) {
          let schema: Record<string, unknown>;

          if (
            seo.custom_schema &&
            typeof seo.custom_schema === "object" &&
            !Array.isArray(seo.custom_schema)
          ) {
            schema = {
              ...(seo.custom_schema as Record<string, unknown>),
            };
          } else {
            schema = {};
          }

          schema["@context"] =
            schema["@context"] || "https://schema.org";

          if (seo.schema_type && !schema["@type"]) {
            schema["@type"] = seo.schema_type;
          }

          if (!schema["name"]) {
            schema["name"] = seo.seo_title;
          }

          if (!schema["description"]) {
            schema["description"] = seo.meta_description;
          }

          const script = document.createElement("script");

          script.type = "application/ld+json";
          script.textContent = JSON.stringify(schema);
          script.dataset.cmsPageSeo = "true";

          document.head.appendChild(script);
        }
      } catch {
        // Keep existing route-level metadata if CMS SEO is unavailable.
      }
    }

    void applyCmsSeo();

    return () => {
      cancelled = true;

      document.head
        .querySelectorAll("[data-cms-page-seo='true']")
        .forEach((node) => node.remove());

      for (const element of replacedElements) {
        document.head.appendChild(element);
      }

      document.title = previousTitle;
    };
  }, [active?.id, descriptor, location.pathname]);

  return null;
}
