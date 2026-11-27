// import { Link } from "@/lib/router-compat";
// import { useEffect, useState } from "react";
// import { useQuery } from "@/lib/react-data-client";
// import { Menu, X, ArrowRight } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { supabase } from "@/integrations/supabase/client";
// import { listMenuItems } from "@/lib/cms.functions";
// import { PRODUCTS } from "@/lib/products";
// import { INDUSTRY_GROUPS } from "@/lib/industry-taxonomy";

// function MegaMenu({ label, children }: { label: string; children: React.ReactNode }) {
//   return (
//     <div className="relative group/mega">
//       <button className="text-muted-foreground hover:text-foreground transition-colors py-5">{label}</button>
//       <div className="invisible opacity-0 group-hover/mega:visible group-hover/mega:opacity-100 transition-all absolute left-1/2 -translate-x-1/2 top-full z-50">
//         <div className="mt-1 rounded-2xl border bg-popover p-5 shadow-2xl">{children}</div>
//       </div>
//     </div>
//   );
// }


// export function SiteHeader() {
//   const [signedIn, setSignedIn] = useState(false);
//   const [open, setOpen] = useState(false);
//   const fetchMenu = listMenuItems;
//   const { data: menu = [] } = useQuery({ queryKey: ["cms-menu"], queryFn: () => fetchMenu() });

//   useEffect(() => {
//     supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
//     const { data: sub } = supabase.auth.onAuthStateChange((_, s) => setSignedIn(!!s));
//     return () => sub.subscription.unsubscribe();
//   }, []);

//   const header = menu.filter((m) => m.location === "header");

//   return (
//     <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border/50">
//       <div className="max-w-7xl mx-auto flex items-center h-16 px-4 sm:px-6">
//         <Link to="/" className="flex items-center gap-2">
//           <img src="/logo.png" alt="DigiCRM AI" width={36} height={36} className="h-9 w-9 rounded-xl shadow-elegant" />
//           <div className="flex flex-col leading-none">
//             <span className="font-bold text-sm tracking-tight" style={{ fontFamily: "var(--font-display)" }}>DigiCRM AI</span>
//             <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Enterprise</span>
//           </div>
//         </Link>
//         <nav className="hidden md:flex items-center gap-6 mx-auto text-sm">
//           <MegaMenu label="Products">
//             <div className="grid grid-cols-2 gap-1 w-[520px]">
//               {PRODUCTS.map((p) => (
//                 <Link key={p.slug} to="/products/$slug" params={{ slug: p.slug }} className="rounded-lg p-3 hover:bg-muted transition-colors">
//                   <div className="text-sm font-semibold">{p.name}</div>
//                   <div className="text-xs text-muted-foreground">{p.tagline}</div>
//                 </Link>
//               ))}
//               <Link to="/products" className="col-span-2 rounded-lg p-3 text-sm font-medium text-primary hover:bg-muted">
//                 See the full suite →
//               </Link>
//             </div>
//           </MegaMenu>
//           <MegaMenu label="Industries">
//             <div className="grid grid-cols-4 gap-4 w-[860px]">
//               {INDUSTRY_GROUPS.map((g) => (
//                 <div key={g.slug}>
//                   <Link to="/industries/$group" params={{ group: g.slug }} className="text-xs font-bold uppercase tracking-wide text-primary">
//                     {g.name}
//                   </Link>
//                   <div className="mt-2 flex flex-col gap-1">
//                     {g.children.map((c) => (
//                       <Link
//                         key={c.slug}
//                         to="/industries/$group/$slug"
//                         params={{ group: g.slug, slug: c.slug }}
//                         className="text-xs text-muted-foreground hover:text-foreground"
//                       >
//                         {c.name}
//                       </Link>
//                     ))}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </MegaMenu>
//           {header.map((m) => (
//             <Link key={m.id} to={m.url} className="text-muted-foreground hover:text-foreground transition-colors">
//               {m.label}
//             </Link>
//           ))}
//         </nav>

//         <div className="ml-auto flex items-center gap-2">
//           {signedIn ? (
//             <Button asChild size="sm"><Link to="/dashboard">Open app <ArrowRight className="ml-1 h-4 w-4" /></Link></Button>
//           ) : (
//             <>
//               <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex"><Link to="/auth">Sign in</Link></Button>
//               <Button asChild size="sm"><Link to="/auth">Start free trial</Link></Button>
//             </>
//           )}
//           <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu">
//             {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
//           </button>
//         </div>
//       </div>
//       {open && (
//         <div className="md:hidden border-t bg-background">
//           <nav className="flex flex-col p-4 gap-1">
//             {header.map((m) => (
//               <Link key={m.id} to={m.url} onClick={() => setOpen(false)}
//                 className="px-3 py-2 rounded-md text-sm hover:bg-muted">{m.label}</Link>
//             ))}
//           </nav>
//         </div>
//       )}
//     </header>
//   );
// }









import { Link } from "@/lib/router-compat";
import { useEffect, useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { PRODUCTS } from "@/lib/products";
import { INDUSTRY_GROUPS } from "@/lib/industry-taxonomy";

function MegaMenu({
  label,
  children,
  align = "left",
}: {
  label: string;
  children: React.ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className="relative group/mega">
      <button className="text-muted-foreground hover:text-foreground transition-colors py-5">
        {label}
      </button>

      {align === "center" ? (
        <div className="invisible opacity-0 group-hover/mega:visible group-hover/mega:opacity-100 transition-all fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-2rem)] max-w-[860px]">
          <div className="mt-1 rounded-2xl border bg-popover p-5 shadow-2xl w-full max-h-[calc(100vh-5rem)] overflow-y-auto">
            {children}
          </div>
        </div>
      ) : (
        <div className="invisible opacity-0 group-hover/mega:visible group-hover/mega:opacity-100 transition-all absolute left-0 top-full z-50">
          <div className="mt-1 rounded-2xl border bg-popover p-5 shadow-2xl">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const [signedIn, setSignedIn] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));

    const { data: sub } = supabase.auth.onAuthStateChange((_, s) =>
      setSignedIn(!!s)
    );

    return () => sub.subscription.unsubscribe();
  }, []);

  // Hide DigiAI and DigiPortal from the Products dropdown.
  const visibleProducts = PRODUCTS.filter(
    (p) => !["digiai", "digiportal"].includes(p.name.trim().toLowerCase())
  );

  const platformItems = [
    {
      title: "Sales Cloud",
      description: "Leads to revenue in one pipeline",
      slug: "sales-cloud",
    },
    {
      title: "Service Cloud",
      description: "Support with SLAs and policy control",
      slug: "service-cloud",
    },
    {
      title: "AI & Agents",
      description: "Agents trained on your own knowledge",
      slug: "ai-agents",
    },
    {
      title: "Industry Clouds",
      description: "Plug-and-play workspaces by industry",
      slug: "industry-clouds",
    },
    {
      title: "Finance Cloud",
      description: "Invoices, ledger and payouts",
      slug: "finance-cloud",
    },
    {
      title: "Platform",
      description: "Configure it like Zoho or Salesforce",
      slug: "platform",
    },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border/50">
      <div className="max-w-7xl mx-auto flex items-center h-16 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="DigiCRM AI"
            width={36}
            height={36}
            className="h-9 w-9 rounded-xl shadow-elegant"
          />

          <div className="flex flex-col leading-none">
            <span
              className="font-bold text-sm tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              DigiCRM AI
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
              Enterprise
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 mx-auto text-sm">
          {/* Book Your Demo */}
          {/* <Link
            to="/contact"
            className="font-semibold text-primary hover:text-primary/80 transition-colors whitespace-nowrap"
          >
            Book Your Demo
          </Link> */}

          {/* Platform dropdown */}
          <MegaMenu label="Platform" align="left">
            <div className="grid grid-cols-2 gap-1 w-[520px] max-w-[calc(100vw-3rem)]">
              {platformItems.map((item) => (
                <Link
                  key={item.slug}
                  to="/platform/$slug"
                  params={{ slug: item.slug }}
                  className="rounded-lg p-3 hover:bg-muted transition-colors"
                >
                  <div className="text-sm font-semibold">
                    {item.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {item.description}
                  </div>
                </Link>
              ))}
            </div>
          </MegaMenu>

          {/* Products dropdown */}
          <MegaMenu label="Products" align="left">
            <div className="grid grid-cols-2 gap-1 w-[520px] max-w-[calc(100vw-3rem)]">
              {visibleProducts.map((p) => (
                <Link
                  key={p.slug}
                  to="/products/$slug"
                  params={{ slug: p.slug }}
                  className="rounded-lg p-3 hover:bg-muted transition-colors"
                >
                  <div className="text-sm font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {p.tagline}
                  </div>
                </Link>
              ))}

              <Link
                to="/products"
                className="col-span-2 rounded-lg p-3 text-sm font-medium text-primary hover:bg-muted"
              >
                See the full suite →
              </Link>
            </div>
          </MegaMenu>

          {/* Industries dropdown */}
          <MegaMenu label="Industries" align="center">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
              {INDUSTRY_GROUPS.map((g) => (
                <div key={g.slug}>
                  <Link
                    to="/industries/$group"
                    params={{ group: g.slug }}
                    className="text-xs font-bold uppercase tracking-wide text-primary"
                  >
                    {g.name}
                  </Link>

                  <div className="mt-2 flex flex-col gap-1">
                    {g.children.map((c) => (
                      <Link
                        key={c.slug}
                        to="/industries/$group/$slug"
                        params={{ group: g.slug, slug: c.slug }}
                        className="text-xs text-muted-foreground hover:text-foreground"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </MegaMenu>

          {/* Resources */}
          <Link
            to="/blog"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Resources
          </Link>

          {/* Contact */}
          <Link
            to="/contact"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Contact
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {signedIn ? (
            <Button asChild size="sm">
              <Link to="/dashboard">
                Open app <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex"
              >
                <Link to="/auth">Sign in</Link>
              </Button>

              <Button asChild size="sm">
                <Link to="/contact">Book Your Demo</Link>
              </Button>
            </>
          )}

          <button
            className="md:hidden p-2"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t bg-background">
          <nav className="flex flex-col p-4 gap-1">
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-md text-sm font-semibold text-primary hover:bg-muted"
            >
              Book Your Demo
            </Link>

            <div className="px-3 py-2 text-sm font-semibold">
              Platform
            </div>

            {platformItems.map((item) => (
              <Link
                key={item.slug}
                to="/platform/$slug"
                params={{ slug: item.slug }}
                onClick={() => setOpen(false)}
                className="px-5 py-2 rounded-md hover:bg-muted"
              >
                <div className="text-sm font-medium">{item.title}</div>
                <div className="text-xs text-muted-foreground">
                  {item.description}
                </div>
              </Link>
            ))}

            <Link
              to="/products"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-md text-sm hover:bg-muted"
            >
              Products
            </Link>

            <Link
              to="/industries"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-md text-sm hover:bg-muted"
            >
              Industries
            </Link>

            <Link
              to="/blog"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-md text-sm hover:bg-muted"
            >
              Resources
            </Link>

            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-md text-sm hover:bg-muted"
            >
              Contact
            </Link>

            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="px-3 py-2 rounded-md text-sm font-semibold text-primary hover:bg-muted"
            >
              Book Your Demo
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
