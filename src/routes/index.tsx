
import { defineRoute, Link } from "@/lib/router-compat";
import { useEffect, useState } from "react";
import { useQuery } from "@/lib/react-data-client";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SiteShell } from "@/components/site-shell";
import {
  Sparkles, Users, KanbanSquare, BarChart3, Zap, ShieldCheck, Bot, ScrollText,
  ArrowLeft, ArrowRight, Check, LayoutDashboard, Building2, CheckSquare, FileText, Search,
  UploadCloud, Landmark, Home, Laptop, Package, TrendingUp, Target, Rocket, Clock,
} from "lucide-react";
import { listHomeSlides, listPublishedPosts } from "@/lib/cms.functions";
import { buildRouteMeta } from "@/lib/seo";
import infoFunnel from "@/assets/infographic-funnel.jpg";
import infoWorkflow from "@/assets/infographic-workflow.jpg";
import infoStack from "@/assets/infographic-stack.jpg";
import { IndustryDashboardShowcase } from "@/components/industry-dashboard-showcase";

// Homepage hero images copied from the reference ZIP.
import heroPhoto from "@/assets/crm-website-hero.jpg";
import servicePhoto from "@/assets/crm-service-slide.jpg";
import industryPhoto from "@/assets/crm-industry-slide.jpg";

export const Route = defineRoute("/")({
  head: () => buildRouteMeta({
    path: "/",
    title: "DigiCRM AI — The AI-native CRM for modern sales teams",
    description: "Multi-tenant AI-powered sales CRM. Pipelines, proposals, automation, and audit-grade governance — in one workspace.",
    jsonLd: [{
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "DigiCRM AI",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    }],
  }),
  component: LandingPage,
});

function LandingPage() {
  const [signedIn, setSignedIn] = useState(false);
  const fetchSlides = listHomeSlides;
  const fetchPosts = listPublishedPosts;

  const { data: slides = [] } = useQuery({
    queryKey: ["cms-home-slides"],
    queryFn: () => fetchSlides(),
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: () => fetchPosts(),
  });

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(!!data.session);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_, session) => {
      setSignedIn(!!session);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (
      slides.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = setInterval(() => {
      setIdx((current) => (current + 1) % slides.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [slides.length]);

  const active = slides.length ? slides[idx % slides.length] : undefined;

  const heroImage =
    active?.image_url === "/slides/slide-2.jpg"
      ? servicePhoto
      : active?.image_url === "/slides/slide-3.jpg"
        ? industryPhoto
        : active?.image_url?.startsWith("https://")
          ? active.image_url
          : heroPhoto;

  const secondaryCtaUrl =
    active?.cta_url?.startsWith("/") && !active.cta_url.startsWith("//")
      ? active.cta_url
      : "/features";

  return (
    <SiteShell>
      <div className="relative overflow-x-hidden">

        {/* HERO — Reference ZIP design */}
        <section className="relative isolate h-[720px] overflow-hidden bg-[#002c28] text-white sm:h-[560px] lg:h-[500px]">

          {/* Background image */}
          <img
            src={heroImage}
            alt="Business team working together with DigiCRM AI"
            width={1600}
            height={900}
            className="absolute inset-0 z-0 h-full w-full object-cover"
          />

          {/* Dark gradient overlay */}
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#001f1c]/95 via-[#002b27]/80 to-black/25" />

          {/* Additional image contrast */}
          <div className="absolute inset-0 z-10 bg-black/10" />

          {/* Hero content */}
         <div className="relative z-20 mx-auto flex h-full max-w-[1600px] items-center px-5 py-6 sm:px-8 lg:px-12">
            <div className="w-full max-w-3xl max-h-full overflow-y-auto lg:max-w-[820px]">

              <Badge
                variant="outline"
                className="mb-3 border-white/70 bg-white/5 px-3 py-1 text-xs font-semibold text-white"
              >
                One global platform · Your own CRM
              </Badge>

              <h1 className="text-4xl font-bold leading-none tracking-tight sm:text-5xl lg:text-[52px]">
                DigiCRM AI
              </h1>

              <h2 className="mt-3 max-w-3xl text-xl font-medium leading-tight sm:text-2xl lg:text-[27px]">
                {idx % Math.max(1, slides.length) === 0 ? "Turn Every Lead Into a Well-Managed Customer Journey" : (active?.headline || "Turn Every Lead Into a Well-Managed Customer Journey")}
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/90 lg:text-[15px] lg:leading-6">
                {idx % Math.max(1, slides.length) === 0 ? "Bring your leads, customers, sales activities and business operations together in one AI-powered CRM and workflow automation platform. Manage your pipeline, configure AI agents, connect business tools and automate repeatable work from one workspace." : (active?.subhead || "Bring your leads, customers, sales activities and business operations together in one AI-powered CRM and workflow automation platform. Manage your pipeline, configure AI agents, connect business tools and automate repeatable work from one workspace.")}
              </p>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/90 lg:text-[15px] lg:leading-6">Give your team better visibility, more organised workflows and the tools to manage every customer interaction with greater clarity.</p>

              <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
                <Button
                  asChild
                  size="lg"
                  className="h-10 min-w-[160px] bg-[#2853d4] px-5 text-sm font-semibold text-white shadow-lg hover:bg-[#1f45bb]"
                >
                  <Link to="/contact">
                    Book a Demo
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="secondary"
                  className="h-10 min-w-[160px] px-5 text-sm font-medium"
                >
                  <Link to={idx % Math.max(1, slides.length) === 0 ? "/features" : secondaryCtaUrl}>
                    {idx % Math.max(1, slides.length) === 0 ? "Explore the Platform" : (active?.cta_label || "Explore the Platform")}
                  </Link>
                </Button>
              </div>

              {/* Hero carousel controls */}
              <div className="mt-4 flex items-center gap-3">
                <Button
                  aria-label="Previous slide"
                  variant="secondary"
                  size="icon"
                  className="h-9 w-9"
                  disabled={slides.length < 2}
                  onClick={() =>
                    setIdx((current) =>
                      (current - 1 + slides.length) % slides.length
                    )
                  }
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>

                <span className="min-w-[36px] text-center text-base font-medium text-white">
                  {slides.length ? (idx % slides.length) + 1 : 1}
                  {" / "}
                  {Math.max(1, slides.length)}
                </span>

                <Button
                  aria-label="Next slide"
                  variant="secondary"
                  size="icon"
                  className="h-9 w-9"
                  disabled={slides.length < 2}
                  onClick={() =>
                    setIdx((current) => (current + 1) % slides.length)
                  }
                >
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Existing product mockup section — preserved */}
        <IndustryDashboardShowcase />

        {/* INFOGRAPHIC — "How DigiCRM AI works" */}
        <section className="border-y border-border/40 bg-muted/20 px-6 py-24">
          <div className="mx-auto mb-14 max-w-6xl text-center">
            <Badge variant="outline" className="mb-4">
              The DigiCRM AI flywheel
            </Badge>
            <h2
              className="text-4xl font-bold tracking-tight md:text-5xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Capture. Qualify. Close. Repeat — with AI at every step.
            </h2>
          </div>

          <div className="relative mx-auto grid max-w-5xl gap-4 md:grid-cols-4">
            <svg
              className="absolute left-[12%] right-[12%] top-8 -z-0 hidden h-4 md:block"
              viewBox="0 0 800 20"
              preserveAspectRatio="none"
            >
              <path
                d="M0 10 L800 10"
                stroke="var(--primary)"
                strokeWidth="2"
                strokeDasharray="4 6"
                opacity="0.4"
              />
            </svg>

            {[
              { i: Target, n: "01", t: "Capture", b: "Import CSVs, capture leads from forms, sync from webhooks." },
              { i: Bot, n: "02", t: "Qualify", b: "AI scores intent, drafts outreach, and highlights next-best action." },
              { i: Rocket, n: "03", t: "Close", b: "Proposals in seconds, automated follow-ups, pipeline forecasting." },
              { i: TrendingUp, n: "04", t: "Retain", b: "Realtime reports, audit-grade governance, and role-based access." },
            ].map((step) => (
              <div
                key={step.n}
                className="relative rounded-2xl border bg-card p-6 text-center transition-all hover:shadow-elegant"
              >
                <div className="gradient-primary shadow-elegant mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl text-primary-foreground">
                  <step.i className="h-6 w-6" />
                </div>
                <div className="font-mono text-xs text-primary">{step.n}</div>
                <div
                  className="mt-1 font-semibold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {step.t}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {step.b}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { v: "9", l: "core modules" },
              { v: "4", l: "industry CRMs" },
              { v: "38%", l: "avg. win rate lift" },
              { v: "<1s", l: "AI response" },
            ].map((item) => (
              <div key={item.l} className="rounded-xl border bg-card p-6 text-center">
                <div
                  className="bg-clip-text text-3xl font-bold text-transparent md:text-4xl"
                  style={{ backgroundImage: "var(--gradient-primary)" }}
                >
                  {item.v}
                </div>
                <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
                  {item.l}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Colorful infographics gallery */}
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <Badge variant="outline" className="mb-4">
                Visual overview
              </Badge>
              <h2
                className="text-3xl font-bold tracking-tight md:text-4xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                See the whole revenue engine at a glance.
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                { src: infoFunnel, alt: "AI-powered sales funnel infographic", title: "The AI funnel" },
                { src: infoWorkflow, alt: "DigiCRM automation workflow infographic", title: "Automations" },
                { src: infoStack, alt: "DigiCRM full CRM stack infographic", title: "Full stack" },
              ].map((item) => (
                <figure
                  key={item.title}
                  className="group overflow-hidden rounded-2xl border bg-card shadow-card transition-all hover:shadow-elegant"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className="h-56 w-full object-cover transition-transform group-hover:scale-[1.02]"
                  />
                  <figcaption
                    className="p-4 text-sm font-medium"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {item.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Industries strip */}
        <section className="px-6 py-20">
          <div className="mx-auto mb-10 max-w-6xl text-center">
            <Badge variant="outline" className="mb-4">
              Industry-tuned
            </Badge>
            <h2
              className="text-4xl font-bold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Prebuilt for your industry.
            </h2>
          </div>

          <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { i: Landmark, t: "Fintech DSA", to: "/fintech", desc: "Loan pipeline · KYC · payouts" },
              { i: Home, t: "Real Estate", to: "/realestate", desc: "Clients · properties · deals" },
              { i: Laptop, t: "IT Company", to: "/it", desc: "Projects · tickets · pipeline" },
              { i: Package, t: "Product Sales", to: "/productsales", desc: "Catalog · orders · commissions" },
            ].map((item) => (
              <Link
                key={item.t}
                to={item.to}
                className="group rounded-xl border bg-card p-6 transition-all hover:border-primary/40 hover:shadow-elegant"
              >
                <div className="gradient-primary mb-4 flex h-10 w-10 items-center justify-center rounded-lg text-primary-foreground">
                  <item.i className="h-5 w-5" />
                </div>
                <div
                  className="font-semibold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {item.t}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {item.desc}
                </div>
                <div className="mt-3 flex items-center gap-1 text-xs text-primary opacity-0 transition-opacity group-hover:opacity-100">
                  Explore <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Button asChild variant="outline">
              <Link to="/industries">See all industries</Link>
            </Button>
          </div>
        </section>

        {/* Feature grid */}
        <section className="border-t border-border/40 px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <Badge variant="outline" className="mb-4">
                Everything in one workspace
              </Badge>
              <h2
                className="text-4xl font-bold tracking-tight md:text-5xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                One CRM. Nine superpowers.
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: KanbanSquare, title: "Visual pipeline", body: "Drag-and-drop Kanban with realtime updates. Forecast revenue as deals move." },
                { icon: Bot, title: "AI Assistant", body: "Ask the CRM anything. Draft emails, proposals and summaries grounded in your data." },
                { icon: Zap, title: "Automation", body: "Trigger tasks, notifications and follow-ups when stages, priorities or owners change." },
                { icon: UploadCloud, title: "Bulk CSV import/export", body: "Migrate leads, contacts and companies in minutes with templated field mapping." },
                { icon: Search, title: "Global ⌘K search", body: "Jump to any lead, contact, company or task from anywhere with one keystroke." },
                { icon: ScrollText, title: "Audit logs", body: "Every change captured. Diffs, actors and timestamps — audit-grade governance." },
                { icon: BarChart3, title: "Reports & analytics", body: "KPIs, trends, sources, and priorities that stay in sync with your pipeline." },
                { icon: ShieldCheck, title: "RBAC & row-level security", body: "Four roles, RLS-enforced policies, and secure server-side authorization." },
                { icon: FileText, title: "AI proposals", body: "Turn a paragraph of intent into a client-ready proposal with export in one click." },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="group rounded-xl border border-border/60 bg-card p-6 transition-all hover:border-primary/40 hover:shadow-elegant"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <h3
                    className="mb-1.5 font-semibold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {feature.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Button asChild variant="outline">
                <Link to="/features">See all features</Link>
              </Button>
            </div>
          </div>
        </section>

        <HomepageContent />

        {/* Blog teaser */}
        {posts.length > 0 && (
          <section className="border-t border-border/40 bg-muted/20 px-6 py-20">
            <div className="mx-auto max-w-6xl">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <Badge variant="outline" className="mb-3">
                    From the blog
                  </Badge>
                  <h2
                    className="text-3xl font-bold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Latest insights
                  </h2>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link to="/blog">
                    View all <ArrowRight className="ml-1 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts.slice(0, 3).map((post) => (
                  <Link
                    key={post.id}
                    to="/blog/$slug"
                    params={{ slug: post.slug }}
                    className="group rounded-xl border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-elegant"
                  >
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[10px]">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <h3
                      className="font-semibold transition-colors group-hover:text-primary"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {post.excerpt}
                    </p>
                    <div className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {post.reading_minutes} min read
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Final CTA */}
        <section className="px-6 py-24">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border bg-card p-12 text-center shadow-elegant">
            <div
              className="absolute inset-0 -z-10 opacity-30"
              style={{
                background:
                  "radial-gradient(circle at 50% 0%, var(--primary-glow), transparent 60%)",
              }}
            />

            <h2
              className="text-4xl font-bold tracking-tight md:text-5xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              A Connected CRM for Growing Teams
            </h2>
            <p className="mt-4 text-muted-foreground">
              Whether you are managing sales, marketing, customer support or operational workflows, DigiCRM AI brings the essential parts of your customer journey into one workspace.
            </p>
            <p className="mt-3 text-muted-foreground">
              Explore the platform, understand how its capabilities fit your processes and see how CRM, AI agents and workflow automation can work together.
            </p>

            <div className="mt-8 flex justify-center gap-3">
              <Button asChild size="lg">
                <Link to={signedIn ? "/dashboard" : "/contact"}>
                  {signedIn ? "Open dashboard" : "Book a Demo"}
                  <ArrowRight className="ml-1.5 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/contact">Contact Sales</Link>
              </Button>
            </div>
          </div>
        </section>
        <HomepageFAQs />
      </div>
    </SiteShell>
  );
}

const homepageSections = [
  {
    "title": "Your Business Deserves More Than Disconnected Tools",
    "id": "",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "As businesses grow, managing customer relationships across separate tools and manual processes becomes harder. Leads get scattered, follow-ups depend on individual team members, and important updates can be difficult to track."
          ]
        ]
      },
      {
        "kind": "p",
        "items": [
          [
            "DigiCRM AI brings these activities into one connected workspace."
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "Stop Losing Track of Leads",
            "Capture enquiries, organise customer records, assign ownership and manage opportunities through a structured sales pipeline."
          ],
          [
            "Make Follow-ups More Consistent",
            "Use tasks, reminders, workflow automation and AI-assisted follow-ups to keep customer journeys moving."
          ],
          [
            "Connect Your Business Processes",
            "Bring CRM activities, AI agents, workflows and supported integrations together instead of managing every process separately."
          ],
          [
            "Get a Clearer View of Operations",
            "Use dashboards, reports, pipeline visibility and activity records to understand what is happening across your teams."
          ]
        ]
      }
    ]
  },
  {
    "title": "One Connected Platform for Your Business",
    "id": "",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "DigiCRM AI combines six core capabilities to help teams manage customer relationships and repeatable business processes."
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "CRM",
            "Manage leads, contacts, companies, opportunities and sales pipelines in one workspace. Organise customer records, assign ownership, track activities and follow deals through configurable stages.",
            "Explore CRM",
            "#home-crm"
          ],
          [
            "AI Agents",
            "Configure AI agents with instructions, knowledge sources, tools and task lists. Use ready-made Sales, Support and Billing agents to support specific business activities, with permissions and human review where required.",
            "Explore AI Agents",
            "#home-agents"
          ],
          [
            "Workflow Automation",
            "Build workflows around triggers, conditions, actions and approvals. Automate repeatable steps, update records and maintain visibility into workflow execution through run logs.",
            "Explore Workflow Automation",
            "#home-automation"
          ],
          [
            "Integrations",
            "Connect CRM workflows with supported business tools and data sources. Integration availability, connection methods and configuration depend on the specific connector and implementation.",
            "Explore Integrations",
            "#home-integrations"
          ],
          [
            "Analytics & Reports",
            "Review pipeline activity, revenue, team performance and business priorities through dashboards and reports. Use available reporting views to understand activity across your workspace.",
            "Explore Analytics & Reports",
            "/features"
          ],
          [
            "AI Knowledge Base",
            "Organise approved FAQs, PDFs and website content as knowledge sources for AI agents. Give agents relevant business information to support more consistent, context-aware responses.",
            "Explore AI Knowledge Base",
            "/features"
          ]
        ]
      }
    ]
  },
  {
    "title": "CRM That Keeps Your Customer Journey Moving",
    "id": "home-crm",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "From the first enquiry to ongoing customer relationships, DigiCRM AI gives teams a structured way to manage their sales activities."
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "Lead Management",
            "Capture, organise, score and assign leads."
          ],
          [
            "Contact and Company Records",
            "Maintain connected customer information in one place."
          ],
          [
            "Visual Sales Pipeline",
            "Track opportunities through Kanban stages with stage timing."
          ],
          [
            "Tasks and Activities",
            "Manage follow-ups, meetings, notes and sales activities."
          ],
          [
            "Proposal Management",
            "Create versioned proposals and manage approval steps."
          ],
          [
            "Lead Sources",
            "Bring in leads from supported sources such as Meta, Google Sheets and web forms."
          ],
          [
            "Customisation",
            "Configure modules, fields, lookups and pipelines to suit your business processes."
          ],
          [
            "Dashboards",
            "Review pipeline activity and business performance."
          ]
        ]
      },
      {
        "kind": "!",
        "items": [
          [
            "Your team gets a clearer view of each opportunity, its current stage and the activities needed to move it forward."
          ]
        ]
      },
      {
        "kind": ">",
        "items": [
          [
            "Explore the CRM Platform",
            "/features"
          ]
        ]
      }
    ]
  },
  {
    "title": "AI Agents That Work Within Your Business Rules",
    "id": "home-agents",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "AI can support more than conversations. With DigiCRM AI, teams can configure agents around specific business goals, knowledge sources and available tools."
          ]
        ]
      },
      {
        "kind": "p",
        "items": [
          [
            "Use the Agent Builder to define instructions, connect knowledge and configure task lists. The Agent Marketplace also includes ready-made Sales, Support and Billing agents."
          ]
        ]
      },
      {
        "kind": "+",
        "items": [
          [
            "What Can AI Agents Help With?"
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "Lead Qualification",
            "Support the process of reviewing and qualifying incoming leads."
          ],
          [
            "Sales Assistance",
            "Draft messages, proposals and summaries using relevant CRM context."
          ],
          [
            "Customer Support",
            "Help answer questions using approved business knowledge."
          ],
          [
            "Billing Support",
            "Use configured billing-related agent capabilities."
          ],
          [
            "CRM Updates",
            "Assist with updating records within assigned permissions."
          ],
          [
            "Knowledge-Based Responses",
            "Use approved FAQs, PDFs and website pages as knowledge sources."
          ]
        ]
      },
      {
        "kind": "!",
        "items": [
          [
            "AI agent capabilities depend on their configured instructions, knowledge, tools and permissions. Actions requiring approval or human involvement should remain subject to those controls."
          ]
        ]
      },
      {
        "kind": ">",
        "items": [
          [
            "Explore AI Agents",
            "/features"
          ]
        ]
      }
    ]
  },
  {
    "title": "Automate Repeatable Workflows Without Losing Control",
    "id": "home-automation",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "Business processes often involve multiple steps, teams and decisions. DigiCRM AI's workflow builder helps organise these activities into structured workflows."
          ]
        ]
      },
      {
        "kind": "+",
        "items": [
          [
            "Configure automation around:"
          ]
        ]
      },
      {
        "kind": "~",
        "items": [
          [
            "Triggers and conditions",
            "Workflow actions",
            "Stage-based automation",
            "Record updates",
            "Task creation and follow-ups",
            "Approval steps",
            "Workflow execution history and run logs"
          ]
        ]
      },
      {
        "kind": "+",
        "items": [
          [
            "A Simple Lead Follow-up Workflow"
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "1. Capture",
            "A new lead enters the CRM through a supported form or connected source."
          ],
          [
            "2. Qualify",
            "The lead is reviewed using configured qualification criteria and available information."
          ],
          [
            "3. Assign",
            "The workflow directs the lead to the appropriate owner based on its configured rules."
          ],
          [
            "4. Follow Up",
            "Tasks or follow-up activities are created according to the workflow."
          ],
          [
            "5. Review",
            "The team can monitor activity and workflow execution through available records and run logs."
          ]
        ]
      },
      {
        "kind": "!",
        "items": [
          [
            "Automation rules and agent actions depend on configuration, available integrations and assigned permissions."
          ]
        ]
      },
      {
        "kind": ">",
        "items": [
          [
            "Explore Workflow Automation",
            "/features"
          ]
        ]
      }
    ]
  },
  {
    "title": "Connect the Tools Your Team Already Uses",
    "id": "home-integrations",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "Your CRM should fit into your existing business processes. DigiCRM AI supports integrations and connected workflows that help bring information into the workspace."
          ]
        ]
      },
      {
        "kind": "p",
        "items": [
          [
            "The platform includes integration capabilities for sources and systems such as Google Sheets, Salesforce, HubSpot and Zoho, as displayed in its platform overview."
          ]
        ]
      },
      {
        "kind": "~",
        "items": [
          [
            "Google Sheets",
            "Salesforce",
            "HubSpot",
            "Zoho"
          ]
        ]
      },
      {
        "kind": "!",
        "items": [
          [
            "Specific connector availability, authentication, field mapping, synchronisation and setup requirements depend on the integration."
          ]
        ]
      },
      {
        "kind": "!",
        "items": [
          [
            "Explore the integration options relevant to your business and understand how your tools can work alongside your CRM."
          ]
        ]
      },
      {
        "kind": ">",
        "items": [
          [
            "Explore Integrations",
            "/features"
          ]
        ]
      }
    ]
  },
  {
    "title": "Built Around the Way Your Industry Works",
    "id": "",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "Different industries manage different customer journeys. DigiCRM AI offers industry-specific workspaces designed around relevant business records, pipelines and operational processes."
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "Financial Services",
            "Manage enquiries, applications, customer records and related workflows across fintech, lending, banking, insurance, wealth management, broking and payments."
          ],
          [
            "Property",
            "Organise property enquiries, site visits, projects, bookings and client relationships across real estate, construction and property management."
          ],
          [
            "Healthcare",
            "Manage enquiries, appointments, patient service workflows and operational relationships across hospitals, clinics, diagnostics and health technology."
          ],
          [
            "Education",
            "Support student enquiries, counselling, applications, admissions and learner engagement across higher education, edtech, coaching and career training."
          ],
          [
            "Commerce",
            "Manage customer relationships, orders, campaigns, distribution activities and retail workflows across retail, e-commerce, consumer goods and distribution."
          ],
          [
            "Industrial",
            "Organise business enquiries, quotations, projects, dealer relationships and service workflows across manufacturing, energy, engineering and B2B services."
          ],
          [
            "Professional Services",
            "Manage client relationships, proposals, contracts, delivery activities and renewals across consulting, agencies, legal, IT services and staffing."
          ],
          [
            "Mobility & Supply Chain",
            "Support customer, booking, shipment, fleet and service workflows across logistics, transportation, automotive and travel and hospitality."
          ],
          [
            "Creators & Influencers",
            "Organise brand relationships, creator deals, campaigns, deliverables and related commercial records."
          ],
          [
            "Distribution & Channel Sales",
            "Manage dealer and distributor relationships, orders, collections and channel activities through industry-specific workspaces."
          ]
        ]
      },
      {
        "kind": ">",
        "items": [
          [
            "Explore All Industries",
            "/industries"
          ]
        ]
      }
    ]
  },
  {
    "title": "How DigiCRM AI Fits Into Your Workflow",
    "id": "",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "A connected CRM platform should be understandable to configure and practical for everyday use."
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "1. Connect Your Business Tools",
            "Identify the data sources and supported integrations your team needs to connect."
          ],
          [
            "2. Configure Your CRM",
            "Set up relevant modules, fields, pipelines, teams and roles around your business processes."
          ],
          [
            "3. Configure Your AI Agents",
            "Define agent instructions, knowledge sources, available tools and permissions for the tasks they are intended to support."
          ],
          [
            "4. Build and Test Workflows",
            "Set up triggers, conditions and actions. Review workflow behaviour and approval requirements before using it in your processes."
          ],
          [
            "5. Monitor Activities and Results",
            "Use CRM records, workflow run logs, dashboards and reports to review activity and understand how your processes are progressing."
          ]
        ]
      }
    ]
  },
  {
    "title": "Practical AI Use Cases Across Your Business",
    "id": "",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "DigiCRM AI brings CRM, agents and automation together to support everyday business workflows."
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "Lead Capture",
            "Bring enquiries into the CRM from supported forms and sources."
          ],
          [
            "Lead Qualification",
            "Use configured AI-assisted qualification and lead scoring capabilities."
          ],
          [
            "Sales Follow-ups",
            "Organise tasks, reminders and follow-up activities."
          ],
          [
            "Proposal Preparation",
            "Use AI-assisted proposal creation and manage proposal versions and approvals."
          ],
          [
            "Customer Support",
            "Use support agents and approved knowledge sources to assist with customer queries."
          ],
          [
            "Workflow Automation",
            "Configure triggers, conditions, actions and approval steps for repeatable processes."
          ],
          [
            "Business Reporting",
            "Review pipeline, revenue, team activity and other available dashboard information."
          ]
        ]
      },
      {
        "kind": "!",
        "items": [
          [
            "The exact workflow depends on the selected tools, configuration, permissions and available integrations."
          ]
        ]
      }
    ]
  },
  {
    "title": "Visibility, Permissions and Operational Control",
    "id": "",
    "blocks": [
      {
        "kind": "p",
        "items": [
          [
            "AI and automation should work within defined business boundaries. DigiCRM AI provides platform capabilities for managing team access, records and operational activity."
          ]
        ]
      },
      {
        "kind": "-",
        "items": [
          [
            "Roles and Permissions",
            "Organise team access through role-based controls and configured permissions."
          ],
          [
            "Row-Level Access",
            "The platform includes row-level security controls for managing access to records."
          ],
          [
            "Audit Logs",
            "Review recorded changes with information about the actor and timestamp."
          ],
          [
            "Approval Workflows",
            "Configure approval steps within supported workflows and business processes."
          ],
          [
            "Agent Permissions",
            "Define the tools and tasks available to configured AI agents. Agent actions should remain within their assigned permissions and approval requirements."
          ]
        ]
      },
      {
        "kind": "!",
        "items": [
          [
            "Security configurations and data-handling practices should be evaluated against your organisation's specific requirements."
          ]
        ]
      }
    ]
  }
];
const homepageFAQs = [
  [
    "What is DigiCRM AI?",
    "DigiCRM AI is an AI-powered CRM and workflow automation platform that helps businesses manage leads and customers, configure AI agents, connect business tools and organise repeatable workflows from one workspace."
  ],
  [
    "What can I manage with DigiCRM AI?",
    "You can manage leads, contacts, companies, sales pipelines, proposals, tasks, customer activities, service tickets and other business records through the relevant platform modules and industry workspaces."
  ],
  [
    "How is DigiCRM AI different from a traditional CRM?",
    "DigiCRM AI brings CRM capabilities together with configurable AI agents, workflow automation, integrations and reporting. This allows teams to manage customer records and automate supported business processes within a connected workspace."
  ],
  [
    "Does DigiCRM AI support AI agents?",
    "Yes. The platform includes an Agent Builder for configuring instructions, knowledge, tools and task lists. It also offers ready-made Sales, Support and Billing agents."
  ],
  [
    "Can I configure AI agents for my business?",
    "Yes. Agents can be configured around your business requirements using instructions, approved knowledge sources and available tools. Their capabilities depend on assigned permissions and configuration."
  ],
  [
    "Can AI agents update CRM records?",
    "The platform's AI Assistant and Copilot support CRM updates. Specific agent actions depend on the tools, permissions and approval controls configured for the relevant agent."
  ],
  [
    "What is workflow automation in DigiCRM AI?",
    "Workflow automation allows teams to configure processes using triggers, conditions, actions and approvals. Workflows can support repeatable activities such as stage-based tasks, record updates and follow-ups."
  ],
  [
    "Can I customise my CRM pipeline?",
    "Yes. DigiCRM AI supports configurable pipelines, modules, fields and lookups so businesses can organise CRM records around their processes."
  ],
  [
    "Does DigiCRM AI support lead capture?",
    "Yes. The platform supports lead capture through web forms and available sources such as Meta and Google Sheets, as shown in its Sales Cloud capabilities."
  ],
  [
    "Can I import existing CRM data?",
    "The platform supports CSV import and export for leads, contacts and companies, with templated field mapping."
  ],
  [
    "Does DigiCRM AI support integrations?",
    "Yes. The platform includes integration capabilities and displays sources and systems such as Google Sheets, Salesforce, HubSpot and Zoho. Specific connector availability and setup requirements should be confirmed for the intended integration."
  ],
  [
    "Can I use DigiCRM AI for customer support?",
    "Yes. DigiCRM AI includes Service Cloud capabilities such as ticket management, SLA timers, macros, canned replies and policy controls. It also provides a Support Agent through its AI agent capabilities."
  ],
  [
    "Does DigiCRM AI provide analytics and reports?",
    "Yes. The platform includes reports and dashboards for reviewing available KPIs, trends, pipeline activity, revenue and team performance."
  ],
  [
    "Can DigiCRM AI be used across different industries?",
    "Yes. DigiCRM AI provides industry-specific workspaces for sectors including financial services, property, healthcare, education, commerce, industrial services, professional services, mobility and supply chain, and creator businesses."
  ],
  [
    "Does DigiCRM AI support role-based access?",
    "Yes. The platform includes role-based access controls and row-level security capabilities for managing access to records and workspace information."
  ],
  [
    "Can I track changes made within the CRM?",
    "Yes. Audit logs capture recorded changes with information about the actors and timestamps."
  ],
  [
    "Can I create proposals using AI?",
    "Yes. DigiCRM AI includes AI-assisted proposal creation, allowing users to generate a proposal from a paragraph of intent and export it. Proposal versions and approval workflows are also available within Sales Cloud."
  ],
  [
    "Can DigiCRM AI support multiple teams?",
    "Yes. The platform includes team, department and role management capabilities, alongside CRM and industry workflows that support different business functions."
  ],
  [
    "Does DigiCRM AI offer a free trial?",
    "The current website advertises a 14-day free trial with no credit card required. Check the sign-up page for the applicable trial terms."
  ],
  [
    "How can I get started with DigiCRM AI?",
    "You can book a demo or contact the sales team to discuss your requirements and explore how the platform fits your business workflows."
  ]
];

function HomepageContent() {
  const icons = [Users, Bot, Zap, Building2, BarChart3, FileText, ShieldCheck, Target, CheckSquare, Rocket];
  return <>
    {homepageSections.map((section, index) => (
      <section key={section.title} id={section.id || undefined} className={`scroll-mt-24 border-t border-border/40 px-6 py-20 md:py-24 ${index % 2 === 0 ? "bg-muted/20" : ""}`}>
        <div className="mx-auto max-w-6xl">
          <h2 className="mx-auto mb-6 max-w-4xl text-center text-3xl font-bold tracking-tight md:text-5xl" style={{ fontFamily: "var(--font-display)" }}>{section.title}</h2>
          {section.blocks.map((block, bi) => {
            if (block.kind === "p" || block.kind === "!") return <p key={bi} className="mx-auto my-4 max-w-3xl text-center leading-relaxed text-muted-foreground">{block.items[0][0]}</p>;
            if (block.kind === "+") return <h3 key={bi} className="mt-10 text-center text-xl font-semibold">{block.items[0][0]}</h3>;
            if (block.kind === "~") return <div key={bi} className="my-8 flex flex-wrap justify-center gap-3">{block.items[0].map(item => <span key={item} className="rounded-full border bg-card px-4 py-2 text-sm transition-colors hover:border-primary/50"><Check className="mr-2 inline h-4 w-4 text-primary" />{item}</span>)}</div>;
            if (block.kind === ">") return <div key={bi} className="mt-8 text-center"><Button asChild variant="outline"><Link to={block.items[0][1]}>{block.items[0][0]} <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div>;
            const table = section.title.startsWith("Practical AI");
            if (table) return <div key={bi} className="my-8 overflow-hidden rounded-2xl border bg-card"><table className="w-full text-left text-sm"><thead className="bg-muted/50"><tr><th className="p-4">Business Use Case</th><th className="p-4">How DigiCRM AI Supports It</th></tr></thead><tbody>{block.items.map(([title, body]) => <tr key={title} className="border-t transition-colors hover:bg-primary/5"><th scope="row" className="p-4 font-medium">{title}</th><td className="p-4 text-muted-foreground">{body}</td></tr>)}</tbody></table></div>;
            const steps = block.items.every(item => /^\d+\./.test(item[0]));
            return <div key={bi} className={`my-8 grid gap-4 ${steps ? "sm:grid-cols-2 lg:grid-cols-5" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {block.items.map(([title, body, cta, url], i) => {
                const Icon = icons[i % icons.length];
                return <article key={title} className="group flex flex-col rounded-2xl border bg-card p-6 transition-all duration-300 hover:border-primary/40 hover:shadow-elegant motion-safe:hover:-translate-y-1">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">{steps ? <span className="font-bold">{i+1}</span> : <Icon className="h-5 w-5" />}</div>
                  <h3 className="mb-2 font-semibold">{title}</h3><p className="flex-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
                  {cta && url && (url.startsWith("#") ? <a href={url} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline" onClick={event => { const target = document.getElementById(url.slice(1)); if (target) { event.preventDefault(); target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } }}>{cta}<ArrowRight className="h-4 w-4" /></a> : <Link to={url} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">{cta}<ArrowRight className="h-4 w-4" /></Link>)}
                </article>;
              })}
            </div>;
          })}
        </div>
      </section>
    ))}
  </>;
}

function HomepageFAQs() {
  const [open, setOpen] = useState<number | null>(null);
  return <section className="border-t border-border/40 bg-muted/20 px-6 py-24" id="home-faq">
    <div className="mx-auto max-w-4xl">
      <h2 className="mb-12 text-center text-3xl font-bold tracking-tight md:text-5xl" style={{ fontFamily: "var(--font-display)" }}>Frequently Asked Questions</h2>
      <div className="flex flex-col gap-3">
        {homepageFAQs.map(([question, answer], i) => {
          const expanded = open === i;
          return <div key={question} className={`overflow-hidden rounded-2xl border bg-card transition-all duration-300 ${expanded ? "border-primary/40 shadow-elegant" : "hover:border-primary/30"}`}>
            <h3><button type="button" id={`home-faq-question-${i}`} aria-expanded={expanded} aria-controls={`home-faq-answer-${i}`} onClick={() => setOpen(current => current === i ? null : i)} className="flex w-full items-center gap-4 px-5 py-5 text-left font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-[-3px] sm:px-6">
              <span className="text-xs font-mono text-primary">{String(i+1).padStart(2, "0")}</span><span className="flex-1">{question}</span>
              <span aria-hidden="true" className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform duration-300 motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}><span className="absolute h-0.5 w-3.5 rounded bg-current" /><span className={`absolute h-3.5 w-0.5 rounded bg-current transition-transform duration-300 motion-reduce:transition-none ${expanded ? "scale-y-0" : ""}`} /></span>
            </button></h3>
            <div id={`home-faq-answer-${i}`} aria-labelledby={`home-faq-question-${i}`} aria-hidden={!expanded} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="min-h-0 overflow-hidden"><p className="mx-5 border-t border-border/60 pb-6 pt-4 text-sm leading-relaxed text-muted-foreground sm:mx-6 sm:text-base">{answer}</p></div>
            </div>
          </div>;
        })}
      </div>
    </div>
  </section>;
}
