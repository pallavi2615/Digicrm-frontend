
import { useState } from "react";
import { defineRoute, Link } from "@/lib/router-compat";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Headset,
  Timer,
  Workflow,
  MessageSquareText,
  ShieldCheck,
  ClipboardCheck,
  FileSignature,
  FileText,
  Settings2,
  Users,
  ReceiptText,
  BookOpen,
  Building2,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import hero from "@/assets/crm-website-hero.jpg";

export const Route = defineRoute("/platform/service-cloud")({
  component: ServiceCloudPage,
});

const coreAreas = [
  {
    number: "01",
    icon: Headset,
    title: "Tickets",
    description:
      "Organise support requests with SLA timers, macros and canned replies.",
    features: [
      "Customer support requests",
      "SLA timers",
      "Macros for repeatable activities",
      "Canned replies for consistent communication",
    ],
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Policy Center",
    description:
      "Manage approved policies, refund reviews and agent tests.",
    features: [
      "Approved policy management",
      "Refund reviews",
      "Agent tests",
      "Approved knowledge for AI policy answers",
    ],
  },
  {
    number: "03",
    icon: FileSignature,
    title: "Client Portals",
    description:
      "Organise client-facing briefs, e-signed contracts, approvals and invoices.",
    features: [
      "Client briefs",
      "E-signed contracts",
      "Approvals",
      "Invoice information",
    ],
  },
];

const ticketFeatures = [
  {
    icon: Timer,
    title: "SLA Timers",
    paragraphs: [
      "A service-level agreement (SLA) defines expected service response or resolution timelines. Tracking these timelines is important for businesses that need to manage support commitments and monitor service performance.",
      "Service Cloud includes SLA timers to help teams maintain visibility into support timelines. These timers provide a way to track time-related aspects of ticket handling within the configured support process.",
      "For support teams, SLA tracking can help bring attention to requests that need timely action and support more organised service operations.",
    ],
  },
  {
    icon: Workflow,
    title: "Macros for Repeatable Support Activities",
    paragraphs: [
      "Support teams often perform similar activities across different tickets. Macros help organise repeatable actions and provide a more consistent approach to handling recurring support processes.",
      "Instead of treating every routine activity as a completely separate task, teams can use configured macros as part of their ticket management workflow.",
      "This is particularly useful when support teams handle recurring categories of requests that follow similar processes.",
    ],
  },
  {
    icon: MessageSquareText,
    title: "Canned Replies for Consistent Communication",
    paragraphs: [
      "Many customer enquiries involve questions that have standard responses. Canned replies help support teams prepare consistent responses for recurring queries.",
      "They can be useful for common service questions, routine instructions and frequently repeated communication.",
      "By maintaining reusable replies, teams can reduce the need to draft similar messages repeatedly while keeping customer communication more consistent.",
    ],
  },
];

const policyFeatures = [
  {
    icon: BookOpen,
    title: "Approved Policy Management",
    paragraphs: [
      "Businesses need a consistent source of approved information for customer-facing service processes.",
      "The Policy Center supports approved policy management, helping organisations maintain a structured approach to policy-related information.",
      "This is especially important when support teams need to refer to company rules while responding to customer requests or reviewing specific cases.",
    ],
  },
  {
    icon: ReceiptText,
    title: "Refund Review",
    paragraphs: [
      "Refund requests can involve different circumstances and may require review before a decision is made.",
      "The Policy Center includes refund review capabilities, providing a structured area for organising refund-related reviews as part of the service process.",
      "A defined review process helps teams maintain consistency when handling requests that require consideration against business policies.",
    ],
  },
  {
    icon: ClipboardCheck,
    title: "Agent Tests",
    paragraphs: [
      "AI-assisted support needs to be evaluated against the information and policies it is expected to use.",
      "The Policy Center includes agent tests, providing a capability for testing agents in relation to policy-related requirements.",
      "Testing is important when businesses use AI to support customer-facing processes, particularly where responses need to reflect approved business information.",
    ],
  },
  {
    icon: Sparkles,
    title: "Approved Knowledge for AI Policy Answers",
    paragraphs: [
      "AI-generated policy answers require published, approved knowledge. Businesses should ensure that the relevant policy information has been reviewed and published before relying on AI to respond to policy-related questions.",
      "The quality and relevance of the available knowledge are important considerations when configuring AI-assisted support.",
    ],
  },
];

const portalFeatures = [
  {
    icon: ClipboardList,
    title: "Client Briefs",
    paragraphs: [
      "A client brief captures important information about a project, service requirement or business engagement.",
      "Organising briefs helps businesses maintain a reference for the requirements and expectations associated with a client relationship.",
      "Service Cloud includes briefs within its Client Portals capabilities, helping teams organise this information as part of their client-facing processes.",
    ],
  },
  {
    icon: FileSignature,
    title: "E-Signed Contracts",
    paragraphs: [
      "Contracts are an important part of formal business relationships. They document agreed terms and provide a reference for the responsibilities of the parties involved.",
      "Client Portals include e-signed contracts as a listed capability, supporting the organisation of contract-related information within the client-facing environment.",
    ],
  },
  {
    icon: ClipboardCheck,
    title: "Approvals",
    paragraphs: [
      "Client engagements often involve decisions and approvals before work or other activities can progress.",
      "Service Cloud includes approvals within its Client Portals module, providing a structured way to organise approval-related activities.",
      "This can support business processes where client confirmation or approval is required at different stages.",
    ],
  },
  {
    icon: FileText,
    title: "Invoice Information",
    paragraphs: [
      "Invoices are an important part of ongoing commercial relationships. Maintaining invoice-related information alongside other client records can help businesses keep relevant commercial details organised.",
      "Client Portals include invoices as a listed capability, bringing invoice-related information into the client-facing workflow.",
    ],
  },
];

const configurationItems = [
  {
    icon: Settings2,
    title: "Configurable Fields",
    description:
      "Support teams may need different information depending on the type of ticket or client request being handled. Configurable fields help organise records around the information relevant to the business process.",
  },
  {
    icon: Workflow,
    title: "Workspace Settings",
    description:
      "Workspace settings allow businesses to align their service environment with their support operations and team requirements.",
  },
  {
    icon: ShieldCheck,
    title: "Permissions and Authorised Access",
    description:
      "Customer records, policies and client-related information need appropriate access management. Service Cloud supports configurable permissions and workspace settings to help businesses organise access according to their operational requirements.",
  },
];

const serviceJourney = [
  {
    title: "Organise Customer Support Requests",
    description:
      "Use the Tickets module to organise support requests within the service workspace. Maintain the information needed by your team to handle customer enquiries.",
  },
  {
    title: "Monitor Service Timelines",
    description:
      "Use SLA timers to maintain visibility into support timelines and organise ticket handling around the configured service requirements.",
  },
  {
    title: "Use Repeatable Responses",
    description:
      "Use macros and canned replies to support recurring support activities and standard customer communication.",
  },
  {
    title: "Refer to Approved Policies",
    description:
      "Use the Policy Center to organise approved policy information and support consistent handling of policy-related requests.",
  },
  {
    title: "Review Refund Requests",
    description:
      "Manage refund-related reviews through the Policy Center as part of the business's service process.",
  },
  {
    title: "Test AI Agents",
    description:
      "Use agent tests to evaluate AI-assisted activities against the relevant policy requirements and available approved knowledge.",
  },
  {
    title: "Coordinate Client Activities",
    description:
      "Use Client Portals to organise briefs, e-signed contracts, approvals and invoices as part of ongoing client relationships.",
  },
];

const teamTypes = [
  {
    title: "Customer Support Teams",
    description:
      "Customer support representatives handle enquiries, complaints and service requests that require timely and consistent responses.",
    detail:
      "The Tickets module supports their activities through SLA timers, macros and canned replies. The Policy Center also provides an area for approved policies and refund reviews.",
  },
  {
    title: "Customer Experience Teams",
    description:
      "Customer experience teams focus on maintaining consistent interactions throughout the customer journey.",
    detail:
      "Service Cloud brings together support requests, approved policy information and client-facing activities. These capabilities help teams organise different parts of the service experience within a structured environment.",
  },
  {
    title: "Service Operations Managers",
    description:
      "Service operations managers need visibility into how support activities are organised and whether teams are following defined processes.",
    detail:
      "SLA timers, configurable fields and workspace permissions support the organisation of service operations. The Policy Center adds a dedicated area for policy-related reviews and agent tests.",
  },
  {
    title: "Billing and Refund Support Teams",
    description:
      "Billing and refund support often involves customer enquiries that need to be checked against business policies.",
    detail:
      "The Policy Center includes refund review capabilities, while Client Portals provide support for organising invoice-related information. These capabilities help businesses maintain a structured approach to related service activities.",
  },
  {
    title: "Client Relationship and Account Management Teams",
    description:
      "Businesses managing ongoing client engagements often need to coordinate briefs, contracts, approvals and invoices.",
    detail:
      "Client Portals bring these activities into a dedicated client-facing environment, helping teams organise important information throughout the relationship.",
  },
];

const serviceBenefits = [
  {
    title: "SLA visibility",
    description: "SLA timers help teams monitor support timelines.",
  },
  {
    title: "Repeatable activities",
    description: "Macros help organise recurring support actions.",
  },
  {
    title: "Consistent communication",
    description:
      "Canned replies support standard responses to common enquiries.",
  },
  {
    title: "Policy management",
    description:
      "The Policy Center provides an area for approved policy information.",
  },
  {
    title: "Refund reviews",
    description:
      "Organise refund-related review activities within the service process.",
  },
  {
    title: "Agent testing",
    description:
      "Use agent tests as part of evaluating AI-assisted policy-related activities.",
  },
  {
    title: "Client coordination",
    description:
      "Organise briefs, e-signed contracts, approvals and invoices through Client Portals.",
  },
  {
    title: "Workspace controls",
    description:
      "Configure fields, permissions and settings according to operational requirements.",
  },
];

const faqs = [
  {
    question: "What is DigiCRM-AI Service Cloud?",
    answer:
      "DigiCRM-AI Service Cloud is a customer service management workspace that brings together ticket management, SLA tracking, policy controls and client-facing activities. It helps businesses organise support requests, approved policies, refund reviews and client documents.",
  },
  {
    question: "What are the main features of Service Cloud?",
    answer:
      "Service Cloud has three main areas: Tickets, Policy Center and Client Portals. Tickets include SLA timers, macros and canned replies. Policy Center includes approved policies, refund reviews and agent tests. Client Portals include briefs, e-signed contracts, approvals and invoices.",
  },
  {
    question: "What is ticket management in Service Cloud?",
    answer:
      "Ticket management helps businesses organise customer support requests within a structured workspace. Service Cloud includes SLA timers, macros and canned replies as part of its Tickets module.",
  },
  {
    question: "What are SLA timers?",
    answer:
      "SLA timers help support teams monitor service timelines associated with support requests. They provide visibility into time-related aspects of ticket handling within the configured support process.",
  },
  {
    question: "What are macros in customer support?",
    answer:
      "Macros are used to organise repeatable support activities. They help teams follow more consistent processes when handling recurring types of customer requests.",
  },
  {
    question: "What are canned replies?",
    answer:
      "Canned replies are reusable responses for common customer enquiries. They help support representatives respond to recurring questions without having to prepare similar messages from scratch every time.",
  },
  {
    question: "What is the Policy Center in DigiCRM-AI?",
    answer:
      "The Policy Center is a Service Cloud component for managing approved policies, refund reviews and agent tests. It helps businesses organise policy-related information and review activities.",
  },
  {
    question: "Can I manage refund reviews through Service Cloud?",
    answer:
      "Yes. Refund review is one of the listed Policy Center capabilities, providing a dedicated area for organising refund-related reviews.",
  },
  {
    question: "What are agent tests in the Policy Center?",
    answer:
      "Agent tests are included as a Policy Center capability. They provide a way to test agents as part of the policy-related service environment.",
  },
  {
    question: "Does DigiCRM-AI support AI-generated policy answers?",
    answer:
      "AI policy answers require published, approved knowledge. Businesses should ensure that relevant policy information is reviewed and published before relying on AI for policy-related responses.",
  },
  {
    question: "What are Client Portals in Service Cloud?",
    answer:
      "Client Portals provide a client-facing environment for organising briefs, e-signed contracts, approvals and invoices. They support the coordination of documents and activities associated with client relationships.",
  },
  {
    question: "Can I manage client briefs through Service Cloud?",
    answer:
      "Yes. Briefs are included among the listed Client Portals capabilities, allowing businesses to organise client-related information.",
  },
  {
    question: "Does Service Cloud support e-signed contracts?",
    answer:
      "Yes. E-signed contracts are included among the listed Client Portals capabilities.",
  },
  {
    question: "Can clients manage approvals through Client Portals?",
    answer:
      "Approvals are included as a listed Client Portals capability, supporting approval-related activities within client-facing workflows.",
  },
  {
    question: "Does Service Cloud include invoice information?",
    answer:
      "Yes. Invoices are included among the listed Client Portals capabilities. This should be distinguished from automatic payment processing.",
  },
  {
    question: "Can I customise Service Cloud for my support team?",
    answer:
      "Yes. Service Cloud provides configurable fields, permissions and workspace settings. Businesses can organise the environment according to their support processes and operational requirements.",
  },
  {
    question: "Does Service Cloud support WhatsApp automation?",
    answer:
      "WhatsApp currently uses click-to-send links. This functionality should not be confused with full WhatsApp Business API automation.",
  },
  {
    question: "Does Service Cloud automatically process payments and payouts?",
    answer:
      "No. Payments and payouts are recorded manually with a reference. Automatic payment processing and bank transfers should not be assumed.",
  },
  {
    question: "Do external integrations require setup?",
    answer:
      "Yes. Messaging and outside integrations require setup. The configuration requirements depend on the integration and the intended business workflow.",
  },
  {
    question: "Which businesses can use DigiCRM-AI Service Cloud?",
    answer:
      "Businesses that manage customer support requests, service timelines, policy-related reviews and ongoing client activities can explore Service Cloud. Its suitability depends on their support processes and configuration requirements.",
  },
];

function ServiceCloudPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <SiteShell>
      {/* Hero */}
      <section className="website-hero relative min-h-[480px] overflow-hidden">
        <img
          src={hero}
          alt="Customer service team managing support operations"
          width={1600}
          height={900}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 z-10 bg-[#002f2b]/80" />

        <div className="relative z-20 mx-auto flex min-h-[480px] max-w-7xl flex-col items-start justify-center px-6 py-20">
          <p className="text-base font-medium text-white">
            DigiCRM AI 
          </p>

          <h1 className="mt-8 text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Service Cloud
          </h1>

          <p className="mt-7 max-w-3xl text-xl text-white sm:text-2xl">
            Deliver Consistent Customer Support with Better Process Control
          </p>

          <div className="mt-12">
            <Link
              to="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "179px",
                height: "48px",
                padding: "0 18px",
                backgroundColor: "#2853cc",
                color: "#ffffff",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: 600,
                textDecoration: "none",
                boxShadow: "0 2px 5px rgba(0, 0, 0, 0.15)",
                cursor: "pointer",
              }}
            >
              Book Your Demo
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Service Cloud
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Manage Customer Support, SLAs and Service Operations in One Place
          </h2>

          <div className="mt-6 space-y-4 text-base leading-8 text-muted-foreground">
            <p>
              Customer support involves more than responding to questions and
              resolving complaints. Support teams need to organise incoming
              requests, track response timelines, maintain approved service
              policies, coordinate internal reviews and keep customers
              informed throughout the resolution process.
            </p>
            <p>
              When these activities are spread across disconnected
              communication channels and manual records, maintaining
              consistency becomes difficult. Requests can require repeated
              follow-ups, important service timelines may be overlooked and
              teams may struggle to identify the latest status of a customer
              issue.
            </p>
            <p>
              DigiCRM-AI Service Cloud brings customer support management,
              service-level agreement (SLA) tracking, policy controls and
              client-facing workflows into one structured workspace.
            </p>
            <p>
              With ticket management, SLA timers, macros, canned replies,
              policy reviews and client portals, businesses can organise
              their support operations around defined processes. Configurable
              fields, permissions and workspace settings allow teams to align
              the environment with their service requirements while keeping
              records and actions within authorised access.
            </p>
            <p>
              Whether your business manages customer complaints, refund
              requests, service enquiries or ongoing client engagements,
              Service Cloud provides a structured environment for coordinating
              support activities.
            </p>
          </div>
        </div>
      </section>

      {/* Core areas */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Explore the key capabilities
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Explore the Key Capabilities of Service Cloud
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              DigiCRM-AI Service Cloud brings together three core areas of
              customer service management:
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {coreAreas.map((area) => {
              const Icon = area.icon;

              return (
                <article
                  key={area.number}
                  className="rounded-2xl border bg-card p-6 transition-shadow hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <p className="mt-5 text-xs font-semibold tracking-widest text-primary">
                    AREA {area.number}
                  </p>
                  <h3 className="mt-2 text-xl font-bold">{area.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {area.description}
                  </p>
                  <ul className="mt-5 space-y-3">
                    {area.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          <p className="mt-8 max-w-4xl leading-8 text-muted-foreground">
            Together, these capabilities support a structured approach to
            managing customer requests, maintaining policy consistency and
            coordinating client-related activities.
          </p>
        </div>
      </section>

      {/* Tickets */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            01 / Tickets
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Ticket Management: Organise Every Customer Support Request
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Customer support teams handle different types of requests every
              day. These may include product questions, service complaints,
              account-related enquiries, refund requests and issues that
              require internal attention.
            </p>
            <p>
              Without an organised ticket management process, it can become
              difficult to maintain visibility into individual requests,
              monitor response timelines and ensure that support activities
              are handled consistently.
            </p>
            <p>
              DigiCRM-AI Service Cloud includes a Tickets module with SLA
              timers, macros and canned replies. These capabilities help teams
              organise support activities and maintain a more structured
              approach to customer communication.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {ticketFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="rounded-2xl border bg-card p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold">{feature.title}</h3>
                <div className="mt-4 space-y-3 text-sm leading-7 text-muted-foreground">
                  {feature.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <article className="mt-6 rounded-2xl border bg-muted/20 p-6 md:p-8">
          <div className="flex items-center gap-3">
            <Settings2 className="h-6 w-6 text-primary" />
            <h3 className="text-xl font-bold">Configurable Ticket Management</h3>
          </div>
          <div className="mt-4 space-y-3 leading-8 text-muted-foreground">
            <p>
              Every support team has its own process for handling customer
              requests. The information required for a technical support
              ticket may differ from what is needed for a billing enquiry or
              a service complaint.
            </p>
            <p>
              Service Cloud supports configurable fields, permissions and
              workspace settings. Businesses can organise the ticket
              management environment according to their operational
              requirements.
            </p>
          </div>
          <p className="mt-5 border-t pt-5 text-sm leading-7 text-muted-foreground">
            <strong className="text-foreground">Why it matters: </strong>
            Ticket management brings support requests, response timelines
            and reusable communication processes into a structured workspace,
            helping teams coordinate customer service activities more
            consistently.
          </p>
        </article>
      </section>

      {/* Policy Center */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              02 / Policy Center
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Policy Center: Maintain Approved Policies and Structured Reviews
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Customer support teams frequently handle requests that require
                decisions based on company policies. Refund enquiries,
                cancellation requests, service exceptions and other customer
                concerns may need to be reviewed against approved business
                rules.
              </p>
              <p>
                If support representatives rely on outdated documents or
                inconsistent information, customers may receive different
                answers to similar questions.
              </p>
              <p>
                DigiCRM-AI Service Cloud includes a Policy Center focused on
                approved policies, refund reviews and agent tests. It provides
                a dedicated area for organising policy-related information
                and review activities.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {policyFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border bg-card p-6 md:p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{feature.title}</h3>
                  <div className="mt-4 space-y-3 text-sm leading-7 text-muted-foreground">
                    {feature.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-8 rounded-xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
            <strong className="text-foreground">Why it matters: </strong>
            The Policy Center helps businesses organise approved policies,
            refund reviews and agent testing, supporting greater consistency
            in policy-related customer service activities.
          </p>
        </div>
      </section>

      {/* Client Portals */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            03 / Client Portals
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Client Portals: Organise Client Documents and Approvals
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Customer and client relationships often involve more than
              support conversations. Businesses may need to share briefs,
              coordinate contract-related activities, obtain approvals and
              manage invoice information.
            </p>
            <p>
              When these activities are handled through scattered email
              conversations and separate documents, keeping track of the
              latest information can become difficult.
            </p>
            <p>
              DigiCRM-AI Service Cloud includes Client Portals with support
              for briefs, e-signed contracts, approvals and invoices. This
              provides a structured environment for organising client-facing
              activities and related information.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {portalFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="rounded-2xl border bg-card p-6 md:p-7"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold">{feature.title}</h3>
                <div className="mt-4 space-y-3 text-sm leading-7 text-muted-foreground">
                  {feature.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-8 rounded-xl border bg-muted/20 p-5 text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">Why it matters: </strong>
          Client Portals bring briefs, e-signed contracts, approvals and
          invoices together within a structured client-facing environment,
          helping businesses coordinate important parts of their customer
          and client relationships.
        </p>
      </section>

      {/* Configuration */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Flexible workspace
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Configure Service Cloud Around Your Support Process
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Every business has different service requirements. A company
                providing technical support may handle a different range of
                requests from a business managing refunds, account enquiries
                or ongoing client engagements.
              </p>
              <p>
                A service management platform should accommodate these
                operational differences while maintaining a consistent
                structure for support activities.
              </p>
              <p>
                DigiCRM-AI Service Cloud provides configurable fields,
                permissions and workspace settings to help businesses
                organise their support environment according to their
                requirements.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {configurationItems.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="rounded-2xl border bg-card p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="mt-8 max-w-4xl leading-8 text-muted-foreground">
            Together, these capabilities help establish a structured service
            environment where support records, policy information and
            client-facing activities can be managed according to defined
            processes.
          </p>
        </div>
      </section>

      {/* Customer service journey */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Connected service process
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            How Service Cloud Supports the Customer Service Journey
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Customer service involves multiple activities, from receiving
              an initial request to reviewing the issue and coordinating the
              appropriate response.
            </p>
            <p>
              DigiCRM-AI Service Cloud brings together ticket management,
              policy reviews and client-facing workflows to support different
              parts of this journey.
            </p>
          </div>
        </div>

        <div className="mt-10 space-y-4">
          {serviceJourney.map((step, index) => (
            <article
              key={step.title}
              className="flex gap-5 rounded-2xl border bg-card p-5 md:p-6"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                {index + 1}
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  Step {index + 1}: {step.title}
                </h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 leading-8 text-muted-foreground">
          This approach provides a common structure for managing support
          requests, policy-related activities and client-facing processes.
        </p>
      </section>

      {/* Teams */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Built around team workflows
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Service Cloud for Different Customer Service Teams
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {teamTypes.map((team, index) => (
              <article
                key={team.title}
                className="rounded-2xl border bg-card p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                  0{index + 1}
                </div>
                <h3 className="mt-4 text-xl font-semibold">{team.title}</h3>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {team.description}
                </p>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {team.detail}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Service operations */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Service operations
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            SLA Tracking, Policy Control and Consistent Service Operations
          </h2>
          <p className="mt-6 leading-8 text-muted-foreground">
            Customer service quality depends on more than response speed.
            Teams also need to follow approved processes, use relevant
            information and maintain consistency across customer interactions.
          </p>
          <p className="mt-4 leading-8 text-muted-foreground">
            DigiCRM-AI Service Cloud brings together capabilities that address
            different aspects of service management.
          </p>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          {serviceBenefits.map((benefit) => (
            <div
              key={benefit.title}
              className="flex gap-3 rounded-xl border bg-card p-5"
            >
              <Check className="mt-1 h-5 w-5 shrink-0 text-primary" />
              <p className="text-sm leading-7 text-muted-foreground">
                <strong className="text-foreground">
                  {benefit.title}:{" "}
                </strong>
                {benefit.description}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-8 leading-8 text-muted-foreground">
          These capabilities provide a structured foundation for managing
          customer support and client-related activities.
        </p>
      </section>

      {/* Messaging and operational requirements */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Integrations and operational requirements
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Messaging, Integrations and Payment Workflows
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Businesses may use multiple channels and external systems as
                part of their customer service operations. It is important
                to understand how these connections work when configuring a
                service environment.
              </p>
              <p>
                Messaging and outside integrations require setup. WhatsApp
                currently uses click-to-send links, which should not be
                confused with full WhatsApp Business API automation.
              </p>
              <p>
                Payments and payouts are recorded manually with a reference.
                The presence of invoice information in Client Portals does not
                imply automatic payment processing or bank reconciliation.
              </p>
              <p>
                AI-generated policy answers require published, approved
                knowledge. Businesses should maintain reviewed policy
                information before relying on AI for policy-related customer
                responses.
              </p>
              <p>
                Understanding these distinctions helps organisations align
                Service Cloud with their actual support processes and
                integration requirements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Frequently asked questions
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Frequently Asked Questions About DigiCRM-AI Service Cloud
          </h2>
          <p className="mt-4 text-muted-foreground">
            Find answers to common questions about Service Cloud and its
            capabilities.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;

            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-xl border bg-card transition-all duration-200 ${
                  isOpen
                    ? "border-primary/40 shadow-sm"
                    : "hover:border-primary/30"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`service-cloud-faq-answer-${index}`}
                  onClick={() =>
                    setOpenFaq((current) =>
                      current === index ? null : index
                    )
                  }
                  className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left md:px-6"
                >
                  <span className="text-sm font-semibold leading-6 md:text-base">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div
                    id={`service-cloud-faq-answer-${index}`}
                    className="border-t px-5 pb-5 pt-4 md:px-6"
                  >
                    <p className="text-sm leading-7 text-muted-foreground md:text-base">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="border-t bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Headset className="h-7 w-7" />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">
            Organise Customer Support with DigiCRM-AI Service Cloud
          </h2>

          <p className="mx-auto mt-5 max-w-3xl leading-8 text-muted-foreground">
            Consistent customer service requires organised requests, clear
            service timelines, approved policies and structured client
            communication.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            DigiCRM-AI Service Cloud brings Tickets, Policy Center and Client
            Portals into one workspace. Manage support activities with SLA
            timers, macros and canned replies, organise approved policies
            and refund reviews, and coordinate briefs, e-signed contracts,
            approvals and invoices through Client Portals.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            Build a more structured approach to customer support and service
            operations with DigiCRM-AI.
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              to="/contact"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "179px",
                height: "48px",
                padding: "0 18px",
                backgroundColor: "#2853cc",
                color: "#ffffff",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: 600,
                textDecoration: "none",
                boxShadow: "0 2px 5px rgba(0, 0, 0, 0.15)",
                cursor: "pointer",
              }}
            >
              Book Your Demo
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
