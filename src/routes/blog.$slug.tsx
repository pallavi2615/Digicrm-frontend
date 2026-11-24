// import { defineRoute, Link, notFound } from "@/lib/router-compat";
// import { SiteShell } from "@/components/site-shell";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { ArrowLeft, Clock } from "lucide-react";
// import { getPostBySlug } from "@/lib/cms.functions";
// import { buildRouteMeta, articleJsonLd, absoluteUrl, breadcrumbJsonLd } from "@/lib/seo";

// export const Route = defineRoute("/blog/$slug")({
//   loader: async ({ params }) => {
//     const post = await getPostBySlug({ data: { slug: params.slug } });
//     if (!post) throw notFound();
//     return { post };
//   },
//   head: ({ loaderData, params }) => {
//     const p = loaderData?.post;
//     const path = `/blog/${params.slug}`;
//     if (!p) {
//       return buildRouteMeta({
//         path,
//         title: "Post not found — DigiCRM AI",
//         description: "The blog post you're looking for isn't available.",
//         noindex: true,
//       });
//     }
//     return buildRouteMeta({
//       path,
//       title: p.seo_title ?? `${p.title} — DigiCRM AI Blog`,
//       description: p.seo_description ?? p.excerpt ?? "DigiCRM AI blog post",
//       ogImage: p.og_image ?? p.cover_image ?? null,
//       ogType: "article",
//       noindex: p.noindex ?? false,
//       article: {
//         publishedTime: p.published_at ?? undefined,
//         modifiedTime: p.updated_at ?? undefined,
//         author: p.author_name ?? undefined,
//         tags: (p.tags as string[] | null) ?? undefined,
//       },
//       jsonLd: [
//         articleJsonLd({
//           title: p.title,
//           description: p.excerpt ?? p.seo_description ?? "",
//           url: absoluteUrl(path),
//           image: p.cover_image ?? undefined,
//           publishedTime: p.published_at ?? undefined,
//           modifiedTime: p.updated_at ?? undefined,
//           author: p.author_name ?? undefined,
//         }),
//         breadcrumbJsonLd([
//           { name: "Home", path: "/" },
//           { name: "Blog", path: "/blog" },
//           { name: p.title, path },
//         ]),
//       ],
//     });
//   },
//   component: BlogPost,
//   notFoundComponent: () => (
//     <SiteShell>
//       <div className="max-w-2xl mx-auto py-24 px-6 text-center">
//         <h1 className="text-3xl font-bold">Post not found</h1>
//         <Button asChild className="mt-6"><Link to="/blog">Back to blog</Link></Button>
//       </div>
//     </SiteShell>
//   ),
// });

// function BlogPost() {
//   const { post } = Route.useLoaderData();
//   return (
//     <SiteShell>
//       <article className="max-w-3xl mx-auto py-16 px-6">
//         <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8">
//           <ArrowLeft className="h-4 w-4" /> All posts
//         </Link>
//         <div className="flex gap-1.5 mb-4 flex-wrap">
//           {post.tags.map((t: string) => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}
//         </div>
//         <h1 className="text-4xl md:text-5xl font-bold tracking-tight" style={{ fontFamily: "var(--font-display)" }}>{post.title}</h1>
//         <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
//           <span>{post.author_name ?? "DigiCRM Team"}</span>
//           <span>·</span>
//           <span>{post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}</span>
//           <span>·</span>
//           <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {post.reading_minutes} min</span>
//         </div>
//         {post.cover_image && <img src={post.cover_image} alt={post.title} className="mt-8 rounded-xl w-full" />}
//         <div className="prose prose-neutral dark:prose-invert mt-10 max-w-none whitespace-pre-wrap text-base leading-relaxed">
//           {post.body}
//         </div>
//       </article>
//     </SiteShell>
//   );
// }







// import { defineRoute, Link, notFound } from "@/lib/router-compat";
// import { SiteShell } from "@/components/site-shell";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { ArrowLeft, Clock, ChevronDown } from "lucide-react";
// import { getPostBySlug } from "@/lib/cms.functions";
// import {
//   buildRouteMeta,
//   articleJsonLd,
//   absoluteUrl,
//   breadcrumbJsonLd,
// } from "@/lib/seo";

// export const Route = defineRoute("/blog/$slug")({
//   loader: async ({ params }) => {
//     const post = await getPostBySlug({ slug: params.slug });

//     if (!post) throw notFound();

//     return { post };
//   },

//   head: ({ loaderData, params }) => {
//     const p = loaderData?.post;
//     const path = `/blog/${params.slug}`;

//     if (!p) {
//       return buildRouteMeta({
//         path,
//         title: "Post not found — DigiCRM AI",
//         description: "The blog post you're looking for isn't available.",
//         noindex: true,
//       });
//     }

//     return buildRouteMeta({
//       path,
//       title: p.seo_title ?? `${p.title} — DigiCRM AI Blog`,
//       description: p.seo_description ?? p.excerpt ?? "DigiCRM AI blog post",
//       ogImage: p.og_image ?? p.cover_image ?? null,
//       ogType: "article",
//       noindex: p.noindex ?? false,
//       article: {
//         publishedTime: p.published_at ?? undefined,
//         modifiedTime: p.updated_at ?? undefined,
//         author: p.author_name ?? undefined,
//         tags: p.tags ?? undefined,
//       },
//       jsonLd: [
//         articleJsonLd({
//           title: p.title,
//           description: p.excerpt ?? p.seo_description ?? "",
//           url: absoluteUrl(path),
//           image: p.cover_image ?? undefined,
//           publishedTime: p.published_at ?? undefined,
//           modifiedTime: p.updated_at ?? undefined,
//           author: p.author_name ?? undefined,
//         }),
//         breadcrumbJsonLd([
//           { name: "Home", path: "/" },
//           { name: "Blog", path: "/blog" },
//           { name: p.title, path },
//         ]),
//       ],
//     });
//   },

//   component: BlogPost,

//   notFoundComponent: () => (
//     <SiteShell>
//       <div className="max-w-2xl mx-auto py-24 px-6 text-center">
//         <h1 className="text-3xl font-bold">Post not found</h1>
//         <Button asChild className="mt-6">
//           <Link to="/blog">Back to blog</Link>
//         </Button>
//       </div>
//     </SiteShell>
//   ),
// });

// function BlogPost() {
//   const { post } = Route.useLoaderData();

//   const faqs = (post.faqs ?? [])
//     .map((faq) => ({
//       question: faq.question ?? faq.q ?? "",
//       answer: faq.answer ?? faq.a ?? "",
//     }))
//     .filter((faq) => faq.question.trim() && faq.answer.trim());

//   return (
//     <SiteShell>
//       <article className="w-full">
//         {/* Article heading */}
//         <div className="max-w-5xl mx-auto px-6 pt-12 pb-8">
//           <Link
//             to="/blog"
//             className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8"
//           >
//             <ArrowLeft className="h-4 w-4" />
//             All posts
//           </Link>

//           <div className="flex gap-1.5 mb-4 flex-wrap">
//             {(post.tags ?? []).map((tag: string) => (
//               <Badge key={tag} variant="secondary" className="text-[10px]">
//                 {tag}
//               </Badge>
//             ))}
//           </div>

//           <h1
//             className="text-4xl md:text-5xl font-bold tracking-tight"
//             style={{ fontFamily: "var(--font-display)" }}
//           >
//             {post.title}
//           </h1>

//           <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
//             <span>{post.author_name ?? "DigiCRM Team"}</span>
//             <span>·</span>
//             <span>
//               {post.published_at
//                 ? new Date(post.published_at).toLocaleDateString()
//                 : ""}
//             </span>
//             <span>·</span>
//             <span className="flex items-center gap-1">
//               <Clock className="h-3.5 w-3.5" />
//               {post.reading_minutes} min
//             </span>
//           </div>
//         </div>

//         {/* Large article cover image */}
//         {post.cover_image && (
//           <div className="w-full max-w-7xl mx-auto px-6">
//             <img
//               src={post.cover_image}
//               alt={post.title}
//               className="block w-full max-h-[560px] rounded-xl object-cover object-center"
//             />
//           </div>
//         )}

//         {/* Article content */}
//         <div className="max-w-5xl mx-auto px-6 py-10">
//           <div
//             className="min-h-0 text-sm leading-7 outline-none
//               [&_h2]:text-2xl
//               [&_h2]:font-bold
//               [&_h2]:mt-5
//               [&_h2]:mb-3
//               [&_h3]:text-xl
//               [&_h3]:font-semibold
//               [&_h3]:mt-4
//               [&_h3]:mb-2
//               [&_p]:mb-3
//               [&_ul]:list-disc
//               [&_ul]:pl-6
//               [&_ol]:list-decimal
//               [&_ol]:pl-6
//               [&_a]:text-primary
//               [&_a]:underline
//               [&_blockquote]:border-l-4
//               [&_blockquote]:pl-4
//               [&_blockquote]:italic
//               [&_img]:max-w-full
//               [&_img]:h-auto"
//             dangerouslySetInnerHTML={{
//               __html: post.body || "",
//             }}
//           />
//         </div>

//         {/* Frequently Asked Questions */}
//         {faqs.length > 0 && (
//           <section className="max-w-5xl mx-auto px-6 pb-16">
//             <h2 className="font-serif text-3xl font-bold mb-8">
//               Frequently Asked Questions
//             </h2>

//             <div className="space-y-4">
//               {faqs.map((faq, index) => (
//                 <details
//                   key={index}
//                   className="group rounded-3xl border border-border bg-background overflow-hidden"
//                 >
//                   <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-7 py-6 text-lg font-medium [&::-webkit-details-marker]:hidden">
//                     <span>{faq.question}</span>

//                     <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
//                   </summary>

//                   <div className="border-t border-border px-7 py-5 text-base leading-7 text-muted-foreground whitespace-pre-line">
//                     {faq.answer}
//                   </div>
//                 </details>
//               ))}
//             </div>
//           </section>
//         )}
//       </article>
//     </SiteShell>
//   );
// }







import { defineRoute, Link, notFound } from "@/lib/router-compat";
import { SiteShell } from "@/components/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Clock, ChevronDown } from "lucide-react";
import { getPostBySlug } from "@/lib/cms.functions";
import {
  buildRouteMeta,
  articleJsonLd,
  absoluteUrl,
  breadcrumbJsonLd,
} from "@/lib/seo";

// ⭐ 1. Yahan Types Define Karo
interface BlogPostData {
  title: string;
  slug: string;
  excerpt?: string | null;
  body?: string | null;
  cover_image?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  og_image?: string | null;
  noindex?: boolean | null;
  published_at?: string | null;
  updated_at?: string | null;
  author_name?: string | null;
  reading_minutes?: number | null;
  tags?: string[] | null;
  faqs?: {
    question?: string | null;
    q?: string | null;
    answer?: string | null;
    a?: string | null;
  }[] | null;
}

interface RouteParams {
  slug: string;
}

interface LoaderData {
  post: BlogPostData;
}

export const Route = defineRoute("/blog/$slug")({
  // ⭐ 2. Loader me params ka type do
  loader: async ({ params }: { params: RouteParams }): Promise<LoaderData> => {
    const post = await getPostBySlug({ slug: params.slug });

    if (!post) throw notFound();

    return { post };
  },

  // ⭐ 3. Head me loaderData aur params ka type do
  head: ({ loaderData, params }: { loaderData?: LoaderData; params: RouteParams }) => {
    const p = loaderData?.post;
    const path = `/blog/${params.slug}`;

    if (!p) {
      return buildRouteMeta({
        path,
        title: "Post not found — DigiCRM AI",
        description: "The blog post you're looking for isn't available.",
        noindex: true,
      });
    }

    return buildRouteMeta({
      path,
      title: p.seo_title ?? `${p.title} — DigiCRM AI Blog`,
      description: p.seo_description ?? p.excerpt ?? "DigiCRM AI blog post",
      ogImage: p.og_image ?? p.cover_image ?? null,
      ogType: "article",
      noindex: p.noindex ?? false,
      article: {
        publishedTime: p.published_at ?? undefined,
        modifiedTime: p.updated_at ?? undefined,
        author: p.author_name ?? undefined,
        tags: p.tags ?? undefined,
      },
      jsonLd: [
        articleJsonLd({
          title: p.title,
          description: p.excerpt ?? p.seo_description ?? "",
          url: absoluteUrl(path),
          image: p.cover_image ?? undefined,
          publishedTime: p.published_at ?? undefined,
          modifiedTime: p.updated_at ?? undefined,
          author: p.author_name ?? undefined,
        }),
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: p.title, path },
        ]),
      ],
    });
  },

  component: BlogPost,

  notFoundComponent: () => (
    <SiteShell>
      <div className="max-w-2xl mx-auto py-24 px-6 text-center">
        <h1 className="text-3xl font-bold">Post not found</h1>
        <Button asChild className="mt-6">
          <Link to="/blog">Back to blog</Link>
        </Button>
      </div>
    </SiteShell>
  ),
});

function BlogPost() {
  // ⭐ 4. useLoaderData ko type do
  const { post } = Route.useLoaderData() as LoaderData;

  const faqs = (post.faqs ?? [])
    .map((faq) => ({
      question: faq.question ?? faq.q ?? "",
      answer: faq.answer ?? faq.a ?? "",
    }))
    .filter((faq) => faq.question.trim() && faq.answer.trim());

  return (
    <SiteShell>
      <article className="w-full">
        {/* Article heading */}
        <div className="max-w-5xl mx-auto px-6 pt-12 pb-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            All posts
          </Link>

          <div className="flex gap-1.5 mb-4 flex-wrap">
            {(post.tags ?? []).map((tag: string) => (
              <Badge key={tag} variant="secondary" className="text-[10px]">
                {tag}
              </Badge>
            ))}
          </div>

          <h1
            className="text-4xl md:text-5xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {post.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span>{post.author_name ?? "DigiCRM Team"}</span>
            <span>·</span>
            <span>
              {post.published_at
                ? new Date(post.published_at).toLocaleDateString()
                : ""}
            </span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.reading_minutes} min
            </span>
          </div>
        </div>

        {/* Large article cover image */}
        {post.cover_image && (
          <div className="w-full max-w-7xl mx-auto px-6">
            <img
              src={post.cover_image}
              alt={post.title}
              className="block w-full max-h-[560px] rounded-xl object-cover object-center"
            />
          </div>
        )}

        {/* Article content */}
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div
            className="min-h-0 text-sm leading-7 outline-none
              [&_h2]:text-2xl
              [&_h2]:font-bold
              [&_h2]:mt-5
              [&_h2]:mb-3
              [&_h3]:text-xl
              [&_h3]:font-semibold
              [&_h3]:mt-4
              [&_h3]:mb-2
              [&_p]:mb-3
              [&_ul]:list-disc
              [&_ul]:pl-6
              [&_ol]:list-decimal
              [&_ol]:pl-6
              [&_a]:text-primary
              [&_a]:underline
              [&_blockquote]:border-l-4
              [&_blockquote]:pl-4
              [&_blockquote]:italic
              [&_img]:max-w-full
              [&_img]:h-auto"
            dangerouslySetInnerHTML={{
              __html: post.body || "",
            }}
          />
        </div>

        {/* Frequently Asked Questions */}
        {faqs.length > 0 && (
          <section className="max-w-5xl mx-auto px-6 pb-16">
            <h2 className="font-serif text-3xl font-bold mb-8">
              Frequently Asked Questions
            </h2>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <details
                  key={index}
                  className="group rounded-3xl border border-border bg-background overflow-hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-7 py-6 text-lg font-medium [&::-webkit-details-marker]:hidden">
                    <span>{faq.question}</span>

                    <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                  </summary>

                  <div className="border-t border-border px-7 py-5 text-base leading-7 text-muted-foreground whitespace-pre-line">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}
      </article>
    </SiteShell>
  );
}