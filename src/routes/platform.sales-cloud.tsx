
import { useState } from "react";
import { defineRoute, Link } from "@/lib/router-compat";
import { SiteShell } from "@/components/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Users,
  GitBranch,
  FileCheck,
  Building2,
  Inbox,
  CalendarDays,
  Settings2,
  Target,
  Workflow,
  ShieldCheck,
} from "lucide-react";
import hero from "@/assets/crm-website-hero.jpg";

export const Route = defineRoute("/platform/sales-cloud")({
  component: SalesCloudPage,
});

const journeyStages = [
  {
    title: "Enquiry Management",
    description:
      "The journey begins when a potential customer expresses interest in a product or service. Capturing and organising enquiry information gives the sales team a starting point for understanding the prospect and managing the opportunity.",
  },
  {
    title: "Account Management",
    description:
      "As an enquiry develops into a business opportunity, customer and company information becomes important. Organised account and contact records help teams maintain visibility into the relationships they are managing.",
  },
  {
    title: "Sales Funnel Management",
    description:
      "Opportunities progress through different stages of the sales process. A structured pipeline gives sales teams a visual understanding of deal progress and the stages where opportunities currently stand.",
  },
  {
    title: "Contract Management",
    description:
      "Contracts represent an important stage in the commercial relationship. Keeping the customer journey organised across the contract stage helps teams maintain continuity as an opportunity moves towards a transaction.",
  },
  {
    title: "Invoice Management",
    description:
      "Once a commercial agreement progresses towards billing, invoice information becomes part of the customer journey. Maintaining visibility across the invoice stage helps businesses organise their commercial records.",
  },
  {
    title: "Payment Tracking",
    description:
      "The payment stage completes the commercial journey. Payment and payout entries in the current workflow are recorded manually with a reference, providing a record of the transaction information entered by the team.",
  },
];

const capabilities = [
  {
    number: "01",
    icon: Users,
    title: "Lead Management: Capture, Score and Assign Leads",
    paragraphs: [
      "Leads are the starting point of most sales processes. However, collecting enquiries is only the first step. Teams also need to organise prospect information, assess incoming opportunities and establish responsibility for follow-up.",
      "DigiCRM-AI Sales Cloud provides lead management capabilities that help businesses capture, score and assign leads within their sales workspace.",
      "Lead scoring helps teams organise prospects according to their configured evaluation approach. Lead assignment helps establish ownership so that enquiries can be managed within the team's sales process.",
      "Businesses can also configure fields and workspace settings to match the information they need to maintain about potential customers.",
    ],
    points: [
      "Lead capture and management",
      "Lead scoring",
      "Lead assignment",
      "Configurable lead fields",
      "Lead source organisation",
      "Workspace and permission configuration",
    ],
    why:
      "A structured lead management process helps reduce scattered prospect information and gives sales teams a clearer way to organise incoming opportunities.",
  },
  {
    number: "02",
    icon: GitBranch,
    title: "Sales Pipeline Management: Visualise Every Deal",
    paragraphs: [
      "A sales pipeline provides visibility into how opportunities move through the sales process. Without a structured pipeline, it can become difficult for teams to understand which deals are progressing, which are delayed and where attention may be required.",
      "Sales Cloud includes a Kanban-style deal pipeline that presents opportunities across different stages. The visual layout makes it easier to understand the position of deals within the sales funnel.",
      "Stage timing adds another layer of visibility by helping teams monitor how long an opportunity remains at a particular stage. This information can support sales reviews and help managers identify opportunities that may need further attention.",
      "Businesses can configure workspace settings and fields to align the pipeline with their sales operations.",
    ],
    points: [
      "Kanban-style deal management",
      "Visual sales pipeline",
      "Sales stage tracking",
      "Deal progress visibility",
      "Stage timing",
      "Configurable workspace settings",
    ],
    why:
      "A visual pipeline helps sales teams and managers maintain a clearer understanding of active opportunities instead of relying entirely on separate updates and manual status checks.",
  },
  {
    number: "03",
    icon: FileCheck,
    title: "Proposal Management: Organise Versions and Approvals",
    paragraphs: [
      "Proposals are an important part of sales processes that involve quotations, commercial discussions, customised requirements or formal offers.",
      "As proposals move between customers and internal teams, revisions may become necessary. Managing multiple versions without a structured process can create confusion about which proposal is current and which version has been reviewed.",
      "DigiCRM-AI Sales Cloud includes versioned proposal management and approval workflows. These capabilities help businesses organise proposal revisions and maintain a structured review process.",
      "Version management supports visibility into proposal changes, while approval workflows help coordinate internal review before proposals progress through the sales process.",
    ],
    points: [
      "Proposal management",
      "Versioned proposals",
      "Proposal approval workflows",
      "Configurable workspace settings",
      "Permission-based access",
    ],
    why:
      "Organised proposal versions and approvals help teams maintain clarity during commercial discussions and reduce confusion when proposals go through multiple revisions.",
  },
  {
    number: "04",
    icon: Building2,
    title: "Contacts and Companies: Maintain 360-Degree Customer Records",
    paragraphs: [
      "Customer information is central to every sales relationship. Sales representatives need access to relevant contact and company details when handling enquiries, discussing opportunities or managing existing accounts.",
      "Sales Cloud provides 360-degree customer records through its contact and company management capabilities. These records help businesses maintain organised customer and business information within the sales workspace.",
      "A centralised view of customer records makes it easier for teams to refer to relevant information while managing their sales activities. Configurable fields also allow businesses to organise records around the information required for their processes.",
    ],
    points: [
      "Contact management",
      "Company management",
      "Account records",
      "360-degree customer records",
      "Configurable record fields",
      "Permission-based access",
    ],
    why:
      "Organised customer records help sales teams maintain continuity across customer interactions and make relevant information easier to access during the sales journey.",
  },
  {
    number: "05",
    icon: Inbox,
    title: "Inbound Leads and Lead Sources: Organise Incoming Enquiries",
    paragraphs: [
      "Businesses receive enquiries through different channels. Depending on the organisation, these may include social media campaigns, website forms and spreadsheet-based lead records.",
      "DigiCRM-AI Sales Cloud lists Meta, Google Sheets and website forms among its inbound lead sources. This allows businesses to organise enquiries from these sources within their lead management process.",
      "Maintaining lead source information also helps teams understand where opportunities originate. This can support discussions around marketing activity, enquiry volumes and sales follow-up processes.",
    ],
    points: [
      "Meta",
      "Google Sheets",
      "Website forms",
    ],
    note:
      "Messaging and external integrations require setup. The availability and configuration of individual connections depend on the integration being used.",
    why:
      "Organising enquiries from supported sources gives sales teams a more structured way to manage incoming opportunities and maintain lead information.",
  },
  {
    number: "06",
    icon: CalendarDays,
    title: "Tasks, Calendar and Meetings: Coordinate Sales Activities",
    paragraphs: [
      "Sales opportunities often require multiple activities before they progress. Representatives may need to schedule meetings, coordinate discussions, manage follow-ups and keep track of upcoming responsibilities.",
      "DigiCRM-AI Sales Cloud includes tasks, calendar and meeting capabilities to support the organisation of these activities.",
      "These capabilities help teams coordinate their schedules and maintain visibility into the activities associated with their sales process. A structured approach to tasks and scheduling can make it easier to manage ongoing opportunities and upcoming customer interactions.",
    ],
    points: [
      "Task management",
      "Calendar management",
      "Meeting scheduling",
      "Follow-up coordination",
      "Sales activity organisation",
    ],
    why:
      "Organised tasks and scheduling help teams manage their sales responsibilities and maintain a more consistent approach to customer follow-ups.",
  },
];

const teamTypes = [
  {
    title: "Inside Sales Teams",
    paragraphs: [
      "Inside sales teams often manage a large number of incoming enquiries and need a structured approach to lead ownership and follow-ups.",
      "Sales Cloud supports their workflow through lead capture, scoring, assignment, pipeline tracking and task management. Teams can organise prospects, monitor deal progress and coordinate upcoming activities within the sales workspace.",
    ],
  },
  {
    title: "Business Development Teams",
    paragraphs: [
      "Business development teams work on identifying opportunities, maintaining business relationships and moving potential deals towards commercial agreements.",
      "Contact and company records help organise business information, while the sales pipeline provides visibility into active opportunities. Proposal versioning and approval workflows support the process when commercial proposals require revisions and internal review.",
    ],
  },
  {
    title: "Sales Managers",
    paragraphs: [
      "Sales managers need visibility into the team's opportunities and the progress of deals across the pipeline.",
      "The Kanban-style pipeline provides a visual overview of opportunities, while stage timing helps managers understand how long deals remain at different stages. Lead assignment and configurable workspace settings also support the organisation of team responsibilities.",
    ],
  },
  {
    title: "Sales Operations Teams",
    paragraphs: [
      "Sales operations teams help maintain the processes and records that support daily selling activities.",
      "Sales Cloud brings together lead records, customer information, proposals, tasks and pipeline management. These capabilities provide a structured environment for coordinating sales processes and maintaining organised records.",
    ],
  },
  {
    title: "Growing Businesses",
    paragraphs: [
      "As businesses expand, their sales operations may involve more enquiries, customer records and opportunities. Managing these activities through disconnected systems can make it harder to maintain consistency.",
      "A centralised sales workspace provides a common structure for organising leads, tracking opportunities and maintaining customer information as sales operations develop.",
    ],
  },
];

const benefits = [
  "Better lead organisation: Capture, score and assign incoming opportunities through a structured lead management process.",
  "Pipeline visibility: View deals across different sales stages through a Kanban-style pipeline.",
  "Organised proposals: Maintain proposal versions and coordinate approval workflows.",
  "Centralised customer records: Maintain contact and company information in one organised workspace.",
  "Structured lead sources: Organise incoming enquiries from supported sources.",
  "Coordinated sales activities: Manage tasks, calendars and meetings as part of the sales process.",
  "Controlled workspace access: Configure permissions and workspace settings according to business requirements.",
];

const faqs = [
  {
    question: "What is DigiCRM-AI Sales Cloud?",
    answer:
      "DigiCRM-AI Sales Cloud is a sales management workspace that helps businesses organise leads, contacts, companies, sales opportunities, proposals and sales activities. It supports the customer journey from initial enquiry through the sales pipeline and commercial stages.",
  },
  {
    question: "What is the lead-to-revenue journey in Sales Cloud?",
    answer:
      "The lead-to-revenue journey covers enquiry, account, sales funnel, contract, invoice and payment stages. These stages provide a structured view of how a potential customer progresses through the sales process.",
  },
  {
    question: "Can I capture leads from multiple sources?",
    answer:
      "Sales Cloud lists Meta, Google Sheets and website forms among its inbound lead sources. External connections and messaging integrations may require additional setup.",
  },
  {
    question: "Does Sales Cloud support lead scoring?",
    answer:
      "Yes. Lead scoring is included among the lead management capabilities. It helps businesses organise prospects according to their lead evaluation approach.",
  },
  {
    question: "Can I assign leads to sales representatives?",
    answer:
      "Yes. Lead assignment is one of the listed capabilities of Sales Cloud. It helps businesses organise lead ownership within their sales process.",
  },
  {
    question: "Does DigiCRM-AI Sales Cloud have a visual sales pipeline?",
    answer:
      "Yes. Sales Cloud includes a Kanban-style deal pipeline that allows teams to view opportunities across different sales stages and monitor their progress.",
  },
  {
    question: "What is stage timing in sales pipeline management?",
    answer:
      "Stage timing helps teams monitor how long opportunities remain at particular stages of the sales pipeline. This provides additional visibility into deal progression and helps identify opportunities that may require attention.",
  },
  {
    question: "Can I manage sales proposals through Sales Cloud?",
    answer:
      "Yes. Sales Cloud includes proposal management with versioned proposals and approval workflows. These capabilities help teams organise proposal revisions and internal reviews.",
  },
  {
    question: "Does Sales Cloud provide customer and company records?",
    answer:
      "Yes. Contact and company management provides 360-degree customer records, helping businesses maintain organised information about their customers and business relationships.",
  },
  {
    question: "Can I manage tasks and meetings through Sales Cloud?",
    answer:
      "Yes. Sales Cloud includes tasks, calendar and meeting capabilities to help sales teams organise activities, scheduling and follow-ups.",
  },
  {
    question: "Does Sales Cloud support Meta lead sources?",
    answer:
      "Meta is listed among the inbound lead sources supported by the Sales Cloud page. The specific connection and setup requirements depend on the available integration configuration.",
  },
  {
    question: "Can I connect Google Sheets with Sales Cloud?",
    answer:
      "Google Sheets is listed as an inbound lead source. External integrations may require setup depending on the connection and workflow requirements.",
  },
  {
    question: "Does Sales Cloud support website form leads?",
    answer:
      "Yes. Website forms are listed among the inbound lead sources, allowing website enquiries to be organised within the lead management process.",
  },
  {
    question: "Does Sales Cloud support WhatsApp automation?",
    answer:
      "The current WhatsApp functionality uses click-to-send links. This allows users to initiate messages through links, but it should not be confused with complete WhatsApp Business API automation.",
  },
  {
    question: "Can Sales Cloud process payments automatically?",
    answer:
      "Payment and payout entries are recorded manually with a reference. Automatic payment processing and bank reconciliation are not included in this described workflow.",
  },
  {
    question: "Can businesses configure Sales Cloud according to their sales process?",
    answer:
      "Yes. Sales Cloud provides configurable fields, permissions and workspace settings so businesses can align the workspace with their operational requirements.",
  },
  {
    question: "How does Sales Cloud help sales managers?",
    answer:
      "Sales Cloud provides a visual view of deal progress through its Kanban-style pipeline. Stage timing and lead assignment capabilities also help managers organise opportunities and monitor the sales process.",
  },
  {
    question: "Is Sales Cloud suitable for businesses with different sales cycles?",
    answer:
      "Its lead management, customer records, proposal workflows and configurable workspace settings can support different sales processes. The exact suitability depends on the business's requirements and configuration.",
  },
  {
    question: "Can multiple teams use the same sales workspace?",
    answer:
      "Sales Cloud provides configurable permissions and workspace settings to help businesses organise access for their teams. The specific access structure depends on the configuration.",
  },
  {
    question: "How does Sales Cloud help organise the sales process?",
    answer:
      "Sales Cloud brings lead management, pipeline tracking, proposal management, customer records, inbound lead sources and sales activities together. This gives teams a structured environment for managing opportunities from enquiry through the commercial journey.",
  },
];

function SalesCloudPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <SiteShell>
      {/* Hero */}
      
{/* Hero */}
<section className="website-hero relative min-h-[480px] overflow-hidden">
  <img
    src={hero}
    alt="Sales team managing customer relationships"
    width={1600}
    height={900}
    className="absolute inset-0 h-full w-full object-cover"
  />

  {/* Dark overlay */}
  <div className="absolute inset-0 z-10 bg-[#002f2b]/80" />

  {/* Hero content */}
  <div className="relative z-20 mx-auto flex min-h-[480px] max-w-7xl flex-col items-start justify-center px-6 py-20">
    <p className="text-base font-medium text-white">
      DigiCRM AI 
    </p>

    <h1 className="mt-8 text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
      Sales Cloud
    </h1>

    <p className="mt-7 text-xl text-white sm:text-2xl">
      Leads to revenue in one pipeline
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
            Sales Cloud
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Turn Every Sales Enquiry into a Managed Customer Journey
          </h2>

          <div className="mt-6 space-y-4 text-base leading-8 text-muted-foreground">
            <p>
              Managing sales involves much more than collecting enquiries and
              tracking potential customers. Sales teams need to capture leads,
              understand prospect requirements, assign responsibilities,
              maintain customer information, coordinate follow-ups, prepare
              proposals and monitor opportunities as they move towards a
              transaction.
            </p>
            <p>
              DigiCRM-AI Sales Cloud brings these essential sales activities
              together in one structured workspace. It helps businesses
              organise the journey from the first enquiry to account
              management, sales pipeline progression, contracts, invoices and
              payment records.
            </p>
            <p>
              Instead of managing different stages of the sales process
              through disconnected records and scattered activities, teams can
              maintain a more organised view of their opportunities and
              customer relationships. With configurable fields, permissions
              and workspace settings, Sales Cloud can be aligned with the way
              a business manages its sales operations.
            </p>
            <p>
              Whether your team handles a high volume of incoming enquiries or
              manages longer sales cycles involving multiple discussions and
              proposals, a structured sales workspace helps maintain clarity
              throughout the customer journey.
            </p>
          </div>
        </div>
      </section>

      {/* Lead-to-revenue journey */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Connected sales process
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Manage the Complete Lead-to-Revenue Journey
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              A customer journey passes through several stages before an
              enquiry becomes a completed business transaction. Each stage
              involves information, responsibilities and activities that
              need to be managed consistently.
            </p>
            <p className="mt-4 leading-8 text-muted-foreground">
              DigiCRM-AI Sales Cloud organises this journey through the
              following stages:
            </p>
          </div>

          <div className="mt-10 rounded-2xl border bg-card p-5 md:p-8">
            <div className="flex flex-wrap items-center justify-center gap-3 text-center">
              {[
                "Enquiry",
                "Account",
                "Sales Funnel",
                "Contract",
                "Invoice",
                "Payment",
              ].map((stage, index, array) => (
                <div key={stage} className="flex items-center gap-3">
                  <div className="rounded-xl border bg-background px-4 py-3 text-sm font-semibold shadow-sm">
                    {stage}
                  </div>
                  {index !== array.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-primary" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {journeyStages.map((stage, index) => (
              <article
                key={stage.title}
                className="rounded-2xl border bg-card p-6 transition-shadow hover:shadow-lg"
              >
                <div className="text-sm font-semibold text-primary">
                  0{index + 1}
                </div>
                <h3 className="mt-3 text-lg font-semibold">{stage.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {stage.description}
                </p>
              </article>
            ))}
          </div>

          <p className="mt-8 max-w-4xl leading-8 text-muted-foreground">
            By connecting these stages within one sales journey, Sales Cloud
            provides a structured way to manage opportunities from initial
            enquiry through the commercial process.
          </p>
        </div>
      </section>

      {/* Core capabilities */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            What you can manage
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Core Capabilities of DigiCRM-AI Sales Cloud
          </h2>
        </div>

        <div className="mt-10 space-y-5">
          {capabilities.map((capability) => {
            const Icon = capability.icon;

            return (
              <article
                key={capability.number}
                className="rounded-2xl border bg-card p-6 md:p-8"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-widest text-primary">
                      CAPABILITY {capability.number}
                    </p>
                    <h3 className="mt-2 text-xl font-bold tracking-tight md:text-2xl">
                      {capability.title}
                    </h3>
                  </div>
                </div>

                <div className="mt-6 space-y-4 text-sm leading-7 text-muted-foreground md:text-base">
                  {capability.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-6 rounded-xl bg-muted/40 p-5">
                  <h4 className="text-sm font-semibold text-foreground">
                    Key capabilities
                  </h4>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {capability.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {"note" in capability && capability.note && (
                  <p className="mt-5 rounded-lg border border-dashed p-4 text-sm leading-7 text-muted-foreground">
                    {capability.note}
                  </p>
                )}

                <p className="mt-5 text-sm leading-7">
                  <strong className="text-foreground">Why it matters: </strong>
                  <span className="text-muted-foreground">
                    {capability.why}
                  </span>
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Configuration */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 md:grid-cols-[1fr_0.8fr] md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Flexible workspace
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Configure Sales Cloud Around Your Business
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Every organisation has its own sales structure. A business
                handling inbound enquiries may follow a different process
                from an organisation managing enterprise accounts, channel
                partners or proposal-led opportunities.
              </p>
              <p>
                A CRM should support the way a team operates rather than
                force every business to follow an identical structure.
              </p>
              <p>
                DigiCRM-AI Sales Cloud provides configurable fields,
                permissions and workspace settings to help businesses
                organise their sales environment according to their
                requirements.
              </p>
            </div>
          </div>

          <div className="grid gap-4">
            {[
              {
                icon: Settings2,
                title: "Configurable Fields",
                description:
                  "Businesses can configure fields to match the information they need to maintain across their sales records. This helps teams organise relevant lead, contact, company and opportunity information.",
              },
              {
                icon: Workflow,
                title: "Workspace Settings",
                description:
                  "Workspace settings allow businesses to align their sales environment with their operational requirements and team processes.",
              },
              {
                icon: ShieldCheck,
                title: "Permissions and Authorised Access",
                description:
                  "Sales records and actions are kept within authorised access. Configurable permissions help businesses organise access according to their workspace requirements.",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="rounded-2xl border bg-card p-5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-semibold">{item.title}</h3>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="text-sm leading-7 text-muted-foreground md:col-span-2">
            Together, these configuration capabilities support a more
            structured sales environment in which customer information and
            sales activities can be managed according to the organisation's
            processes.
          </p>
        </div>
      </section>

      {/* Teams */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Built around team workflows
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            How Sales Cloud Supports Different Sales Teams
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
              <div className="mt-4 space-y-3 text-sm leading-7 text-muted-foreground">
                {team.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}
          <article className="rounded-2xl border bg-card p-6 md:col-span-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
              05
            </div>
            <h3 className="mt-4 text-xl font-semibold">
              Growing Businesses
            </h3>
            <div className="mt-4 space-y-3 text-sm leading-7 text-muted-foreground">
              {teamTypes[4].paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </article>
        </div>
      </section>

      {/* Summary */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Everyday sales management
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              A More Organised Approach to Everyday Sales Management
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Sales performance depends on how consistently a team manages
                its processes. Capturing enquiries, maintaining accurate
                records, tracking opportunities and coordinating follow-ups
                are all important parts of the customer journey.
              </p>
              <p>
                DigiCRM-AI Sales Cloud brings these activities into a
                connected workspace.
              </p>
              <p>
                Instead of treating lead management, pipeline tracking,
                proposal handling and customer records as separate
                activities, teams can organise them around a common sales
                journey.
              </p>
              <p>This approach supports:</p>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {benefits.map((benefit) => {
              const [title, description] = benefit.split(": ");

              return (
                <div
                  key={title}
                  className="flex gap-3 rounded-xl border bg-card p-5"
                >
                  <Check className="mt-1 h-5 w-5 shrink-0 text-primary" />
                  <p className="text-sm leading-7 text-muted-foreground">
                    <strong className="text-foreground">{title}: </strong>
                    {description}
                  </p>
                </div>
              );
            })}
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
            Frequently Asked Questions About DigiCRM-AI Sales Cloud
          </h2>
          <p className="mt-4 text-muted-foreground">
            Find answers to common questions about Sales Cloud and its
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
                  isOpen ? "border-primary/40 shadow-sm" : "hover:border-primary/30"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`sales-cloud-faq-answer-${index}`}
                  onClick={() =>
                    setOpenFaq((current) => (current === index ? null : index))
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
                    id={`sales-cloud-faq-answer-${index}`}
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
            <Target className="h-7 w-7" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">
            Manage Your Sales Journey with DigiCRM-AI
          </h2>
          <p className="mx-auto mt-5 max-w-3xl leading-8 text-muted-foreground">
            A well-organised sales process helps teams maintain visibility
            into opportunities, customer relationships and the activities
            required to move deals forward.
          </p>
          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            DigiCRM-AI Sales Cloud brings lead management, sales pipelines,
            proposal workflows, contact records and sales coordination
            together in one workspace. Configure the environment around your
            business requirements and give your team a structured way to
            manage the customer journey from enquiry to revenue.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link to="/launch-crm">
                Book Your Demo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
