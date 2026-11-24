
import { useState } from "react";
import { defineRoute, Link } from "@/lib/router-compat";
import { SiteShell } from "@/components/site-shell";
import {
  ChevronDown,
  Check,
  ArrowRight,
  Blocks,
  BarChart3,
  Users,
  Plug,
  History,
  Settings2,
  Database,
  GitBranch,
  Network,
  LayoutDashboard,
  Building2,
  UserPlus,
  ShieldCheck,
  FileSpreadsheet,
  Cloud,
  Clock,
  Eye,
  Workflow,
  Layers3,
  LockKeyhole,
  ClipboardList,
  ChartNoAxesCombined,
} from "lucide-react";
import hero from "@/assets/platform-hero.png";

export const Route = defineRoute("/platform/platform")({
  component: PlatformPage,
});

const capabilities = [
  {
    number: "01",
    icon: Blocks,
    title: "Module Builder",
    description:
      "Create a CRM structure that fits your business with custom modules, fields, lookups and pipelines.",
  },
  {
    number: "02",
    icon: BarChart3,
    title: "Report Builder",
    description:
      "Turn CRM information into visual charts and pin selected reports to dashboards.",
  },
  {
    number: "03",
    icon: Users,
    title: "Teams & Invites",
    description:
      "Organise departments, teams, roles and team invitations within your CRM workspace.",
  },
  {
    number: "04",
    icon: Plug,
    title: "Integrations",
    description:
      "Explore connections with Google Sheets, Salesforce, HubSpot, Zoho and other business tools.",
  },
  {
    number: "05",
    icon: History,
    title: "Audit Logs",
    description:
      "Maintain visibility into CRM changes, including who made a change and when it happened.",
  },
];

const moduleFeatures = [
  {
    icon: Database,
    title: "Custom Modules",
    description:
      "Custom modules allow businesses to organise different categories of business information within their CRM environment. Instead of keeping unrelated records together, teams can structure information into modules that reflect their operations.",
    example:
      "For example, an organisation may need separate areas for projects, vendors, service requests, partners or other business records. Custom modules provide a configurable starting point for organising these categories.",
  },
  {
    icon: Settings2,
    title: "Custom Fields",
    description:
      "Different businesses collect different information. A real estate team may need property-related details, while an education business may maintain information relevant to courses and admissions.",
    example:
      "Custom fields allow businesses to configure the information stored within their CRM records. This helps teams align their data structure with the requirements of their processes.",
  },
  {
    icon: Network,
    title: "Lookups",
    description:
      "Lookups help establish relationships between records in different modules. Businesses often need to associate one record with another to maintain context across their CRM data.",
    example:
      "For example, an organisation may need to relate a contact to a company or associate a business record with another relevant record. Lookups provide a way to organise these relationships within the CRM structure.",
  },
  {
    icon: GitBranch,
    title: "Pipelines",
    description:
      "Pipelines help businesses represent processes that move through different stages.",
    example:
      "Sales teams commonly use pipelines to organise opportunities, while other departments may have their own stage-based processes. DigiCRM-AI Module Builder includes pipelines as part of its configurable structure, allowing businesses to organise relevant workflows around their processes.",
  },
];

const reportFeatures = [
  {
    icon: ChartNoAxesCombined,
    title: "Build Visual Reports",
    description:
      "Charts provide a visual way to review information maintained within the CRM environment. They can help teams understand patterns and review relevant business information without relying exclusively on individual records.",
  },
  {
    icon: LayoutDashboard,
    title: "Pin Charts to Dashboards",
    description:
      "The Report Builder allows charts to be pinned to dashboards, making selected visual reports accessible from a central workspace. This gives teams a way to organise the reports they need to review regularly.",
  },
  {
    icon: Eye,
    title: "Support Team-Level Visibility",
    description:
      "Different teams may need to review different types of business information. A sales manager may focus on sales-related records, while an operations team may need visibility into its own activities. Dashboard-based reporting provides a structured way to present relevant charts within the CRM environment.",
  },
];

const teamFeatures = [
  {
    icon: Building2,
    title: "Department Organisation",
    description:
      "Businesses often divide their operations into departments with different responsibilities. Organising departments within the CRM environment helps establish a structure for managing users and their business activities.",
  },
  {
    icon: Users,
    title: "Team Management",
    description:
      "Teams bring employees together around shared responsibilities. A business may have separate sales, support, finance or operations teams. The Teams & Invites capability provides a way to organise these teams within the platform.",
  },
  {
    icon: ShieldCheck,
    title: "Role Management",
    description:
      "Employees may require different levels of access depending on their responsibilities. Role management helps businesses organise access according to these requirements. Configurable permissions support a more controlled approach to who can access relevant records and actions.",
  },
  {
    icon: UserPlus,
    title: "Team Invitations",
    description:
      "The platform includes team invitations as part of its user and team management capabilities. This provides an organised way to bring relevant team members into the CRM workspace.",
  },
];

const integrationFeatures = [
  {
    icon: FileSpreadsheet,
    title: "Google Sheets",
    description:
      "Businesses frequently use spreadsheets to organise business information, maintain records and review data. The platform lists Google Sheets among its integration options, providing a connection point for organisations that use spreadsheets as part of their business processes.",
  },
  {
    icon: Cloud,
    title: "Salesforce",
    description:
      "Salesforce is used by organisations for customer and sales management. DigiCRM-AI lists Salesforce among its supported integration options, allowing businesses to explore connections with an existing CRM environment subject to the required setup.",
  },
  {
    icon: Plug,
    title: "HubSpot",
    description:
      "HubSpot is commonly used for customer relationship management and marketing-related activities. The platform includes HubSpot among its listed integration options, providing businesses with an option to connect their CRM environment with this external tool.",
  },
  {
    icon: Layers3,
    title: "Zoho",
    description:
      "Zoho offers a range of business applications used for CRM and other organisational processes. DigiCRM-AI lists Zoho among its integration options for businesses that use its applications.",
  },
];

const auditFeatures = [
  {
    icon: ClipboardList,
    title: "Track Changes",
    description:
      "Audit Logs help maintain visibility into changes made within the CRM environment. A record of changes provides a reference when teams need to understand how information or configurations have been updated.",
  },
  {
    icon: Users,
    title: "Identify Who Made a Change",
    description:
      "Knowing who performed an action can help administrators review activity and understand responsibility for changes. DigiCRM-AI Audit Logs include information about who made a change.",
  },
  {
    icon: Clock,
    title: "Review When Changes Happened",
    description:
      "The timing of a change is another important part of maintaining a useful activity record. Audit Logs include when a change occurred, providing additional context for reviewing system activity.",
  },
  {
    icon: Eye,
    title: "Support Administrative Oversight",
    description:
      "Businesses need visibility into how their CRM environment is being used and maintained. Audit Logs support administrative oversight by providing a record of changes within the platform.",
  },
];

const connectedSteps = [
  {
    title: "Define Your CRM Structure",
    description:
      "Start by defining the structure of your CRM through Module Builder. Custom modules, fields, lookups and pipelines help organise business information and processes.",
  },
  {
    title: "Organise Your Teams",
    description:
      "Teams & Invites can help organise the people who use the workspace, including departments, teams and roles.",
  },
  {
    title: "Build and Pin Reports",
    description:
      "As the organisation maintains information, Report Builder can present selected data through charts pinned to dashboards.",
  },
  {
    title: "Connect External Tools",
    description:
      "Integrations provide options for connecting external tools such as Google Sheets, Salesforce, HubSpot and Zoho, subject to setup requirements.",
  },
  {
    title: "Maintain Change Visibility",
    description:
      "Audit Logs provide visibility into changes made within the system, including who made them and when.",
  },
];

const configurationFeatures = [
  {
    icon: Database,
    title: "Organise Business Information",
    description:
      "Different departments may need different records and information. Configurable modules and fields help businesses structure their CRM around these requirements.",
  },
  {
    icon: LockKeyhole,
    title: "Establish Access Responsibilities",
    description:
      "Not every employee needs access to every record or action. Configurable permissions help businesses organise access according to team responsibilities.",
  },
  {
    icon: Settings2,
    title: "Align the Workspace with Team Processes",
    description:
      "Workspace settings provide additional configuration options to help businesses organise their CRM environment. The aim is to maintain a workspace that reflects the organisation's processes while keeping records and actions within authorised access.",
  },
];

const businessTypes = [
  {
    title: "Growing Businesses",
    description:
      "As businesses expand, their CRM requirements may become more complex. They may need additional fields, custom modules, more structured pipelines and different team roles. The platform's configuration capabilities provide a starting point for adapting the CRM environment as business requirements evolve.",
  },
  {
    title: "Sales and Marketing Teams",
    description:
      "Sales and marketing teams manage different types of customer and campaign-related information. Custom modules, pipelines and dashboard charts can help organise relevant records and provide visibility into business activity.",
  },
  {
    title: "Operations Teams",
    description:
      "Operations teams may manage internal processes that do not fit neatly into a standard sales pipeline. Custom modules, fields and lookups provide a configurable structure for organising operational information.",
  },
  {
    title: "CRM Administrators",
    description:
      "Administrators are responsible for maintaining the CRM environment, organising users and managing configuration. Module Builder, Teams & Invites, permissions and Audit Logs provide relevant administrative capabilities within the platform.",
  },
  {
    title: "Businesses Using Multiple Business Applications",
    description:
      "Organisations that already use tools such as Google Sheets, Salesforce, HubSpot or Zoho may want to connect their CRM environment with those applications. DigiCRM-AI lists these tools among its integration options, with external connections requiring setup.",
  },
];

const productAreas = [
  {
    title: "Sales Cloud",
    description:
      "Organises leads, contacts, companies, sales pipelines and proposals.",
  },
  {
    title: "Service Cloud",
    description:
      "Supports ticket management, SLA timers, approved policies and client portals.",
  },
  {
    title: "Finance Cloud",
    description:
      "Organises invoices, ledger information, overdue payment follow-ups and partner payout requests.",
  },
  {
    title: "AI & Agents",
    description:
      "Provides tools for configuring AI agents, managing knowledge sources and organising workflow automation.",
  },
  {
    title: "Industry Clouds",
    description:
      "Provides industry-focused workspaces for real estate, fintech DSA, education, agencies, creators, distribution, restaurants and IT & product sales.",
  },
  {
    title: "Platform",
    description:
      "Provides module configuration, reporting, team management, integrations and audit logs.",
  },
];

const faqs = [
  {
    question: "What is DigiCRM-AI Platform?",
    answer:
      "DigiCRM-AI Platform is the configurable CRM environment that allows businesses to organise modules, fields, pipelines, reports, teams, integrations and system activity according to their operational requirements.",
  },
  {
    question: "What are the main features of DigiCRM-AI Platform?",
    answer:
      "The platform includes five main capabilities: Module Builder, Report Builder, Teams & Invites, Integrations and Audit Logs.",
  },
  {
    question: "What is a Module Builder in CRM software?",
    answer:
      "A Module Builder allows businesses to organise their CRM data structure through custom modules, fields, lookups and pipelines. It helps align the CRM with the information and processes relevant to the organisation.",
  },
  {
    question: "Can businesses create custom modules in DigiCRM-AI?",
    answer:
      "Yes. DigiCRM-AI Module Builder supports custom modules, allowing businesses to structure different categories of information within their CRM environment.",
  },
  {
    question: "What are custom fields in a CRM?",
    answer:
      "Custom fields allow businesses to define the information they want to maintain within their CRM records. They help organisations adapt their data structure to their specific operational requirements.",
  },
  {
    question: "What are lookups in DigiCRM-AI?",
    answer:
      "Lookups are part of the Module Builder and support relationships between records. They help businesses associate related information across their CRM modules.",
  },
  {
    question: "Does DigiCRM-AI support custom pipelines?",
    answer:
      "Yes. Pipelines are included within Module Builder, allowing businesses to organise relevant processes around different stages.",
  },
  {
    question: "What is the purpose of Report Builder?",
    answer:
      "Report Builder helps businesses present CRM information through charts that can be pinned to dashboards. It provides a visual way to review selected business information.",
  },
  {
    question: "Can charts be added to dashboards?",
    answer:
      "Yes. DigiCRM-AI Report Builder supports charts that can be pinned to dashboards.",
  },
  {
    question: "What is Teams & Invites?",
    answer:
      "Teams & Invites is the platform capability for organising departments, teams and roles, as well as managing team invitations.",
  },
  {
    question: "Can businesses manage user roles and permissions?",
    answer:
      "The platform includes role organisation and configurable permissions. These help businesses manage access according to team responsibilities, keeping records and actions within authorised access.",
  },
  {
    question: "Which integrations are listed on DigiCRM-AI Platform?",
    answer:
      "The platform lists Google Sheets, Salesforce, HubSpot, Zoho and other integrations. External integrations require setup.",
  },
  {
    question: "Does DigiCRM-AI connect with Google Sheets?",
    answer:
      "Google Sheets is listed among the platform's integration options. The required setup depends on the intended connection and business process.",
  },
  {
    question: "Can DigiCRM-AI integrate with Salesforce and HubSpot?",
    answer:
      "Salesforce and HubSpot are listed among the integration options. Businesses need to complete the required setup before using an external integration.",
  },
  {
    question: "What are Audit Logs in DigiCRM-AI?",
    answer:
      "Audit Logs maintain records of changes within the CRM environment, including information about who made a change and when it happened.",
  },
  {
    question: "Why are Audit Logs important for businesses?",
    answer:
      "Audit Logs help administrators review system activity and understand changes made within the CRM. They provide useful information for operational oversight.",
  },
  {
    question: "Can DigiCRM-AI be configured for different business processes?",
    answer:
      "Yes. The platform supports configurable fields, permissions and workspace settings, helping businesses align their CRM environment with their team's processes.",
  },
  {
    question: "Is DigiCRM-AI suitable for businesses with multiple departments?",
    answer:
      "The Teams & Invites capability supports departments, teams and roles. This provides a structured way to organise users and responsibilities within the CRM environment.",
  },
  {
    question: "Does DigiCRM-AI provide automatic WhatsApp messaging?",
    answer:
      "WhatsApp currently uses click-to-send links. Full WhatsApp Business API automation should not be assumed.",
  },
  {
    question: "Does DigiCRM-AI automatically process payments and payouts?",
    answer:
      "Payments and payouts are recorded manually with a reference. Automatic payment processing and bank reconciliation are not included in this stated workflow.",
  },
  {
    question: "How does DigiCRM-AI Platform work with other product areas?",
    answer:
      "The Platform area provides configuration and administration capabilities that complement Sales Cloud, Service Cloud, Finance Cloud, AI & Agents and Industry Clouds.",
  },
  {
    question: "Who should use DigiCRM-AI Platform?",
    answer:
      "Businesses that need configurable CRM modules, dashboard reporting, team organisation, external integration options and visibility into system changes can explore DigiCRM-AI Platform.",
  },
];

function DemoButton() {
  return (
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
  );
}

function PlatformPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative min-h-[480px] overflow-hidden">
        <img
          src={hero}
          alt="DigiCRM-AI configurable business platform"
          width={1600}
          height={900}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 z-10 bg-[#002f2b]/80" />

        <div className="relative z-20 mx-auto flex min-h-[480px] max-w-7xl flex-col items-start justify-center px-6 py-20">
          <p className="text-base font-medium text-white">
            DigiCRM AI / Platform / Platform
          </p>

          <h1 className="mt-8 text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Platform
          </h1>

          <p className="mt-7 max-w-3xl text-xl text-white sm:text-2xl">
            Configure Your CRM Around Your Business Processes
          </p>

          <div className="mt-12">
            <DemoButton />
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            DigiCRM-AI Platform
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            A Flexible CRM Platform Built Around Your Business Processes
          </h2>

          <div className="mt-6 space-y-4 text-base leading-8 text-muted-foreground">
            <p>
              Every business has its own way of managing information, teams,
              customers and operations. Some organisations need customised
              data structures and sales pipelines, while others require
              specific reporting views, team permissions and connections
              with their existing business tools.
            </p>
            <p>
              A CRM platform should support these differences instead of
              forcing every organisation to follow the same predefined
              structure.
            </p>
            <p>
              DigiCRM-AI Platform provides a configurable environment where
              businesses can organise their CRM modules, customise fields,
              build reports, manage teams, configure integrations and
              maintain records of system activity.
            </p>
            <p>
              It brings essential CRM configuration and administration
              capabilities into one workspace. Businesses can structure
              their records, define how information is organised, assign
              access according to team responsibilities and connect
              supported external tools after the required setup.
            </p>
            <p>
              The platform is designed for organisations that want greater
              control over how their CRM operates, without treating every
              business process as a fixed template.
            </p>
          </div>
        </div>
      </section>

      {/* What is Platform */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Platform overview
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              What Is DigiCRM-AI Platform?
            </h2>

            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                DigiCRM-AI Platform is the configuration and administration
                layer of the DigiCRM-AI ecosystem. It provides the tools
                businesses need to organise their CRM environment according
                to their operational requirements.
              </p>
              <p>
                Rather than limiting teams to a fixed set of modules and
                fields, the platform includes a Module Builder for custom
                modules, fields, lookups and pipelines. A Report Builder
                supports charts that can be pinned to dashboards, while
                Teams & Invites provides a structure for departments, teams
                and roles.
              </p>
              <p>
                The platform also includes integration capabilities for
                tools such as Google Sheets, Salesforce, HubSpot and Zoho,
                along with Audit Logs that record changes and show who made
                them and when.
              </p>
              <p>
                These capabilities help businesses manage not only their
                customer information but also the structure, access and
                administration of their CRM workspace.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Five capabilities */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Explore the core capabilities
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Explore the Core Capabilities of DigiCRM-AI Platform
          </h2>
          <p className="mt-5 leading-8 text-muted-foreground">
            DigiCRM-AI Platform is organised around five main capabilities.
            Each one addresses a different part of CRM configuration and
            administration.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {capabilities.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.number}
                className="rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-semibold tracking-widest text-primary">
                    {item.number}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Module Builder */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              01 / Module Builder
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Module Builder: Create a CRM Structure That Fits Your Business
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Every organisation maintains different types of business
                information. A sales team may need to manage leads, contacts
                and opportunities, while a real estate business may require
                project and property unit records. A distribution company
                may need to organise partners, orders and schemes.
              </p>
              <p>
                A standard CRM structure may not always reflect these
                requirements. Module Builder provides a way to configure
                the data structure around the information a business needs
                to maintain.
              </p>
              <p>
                DigiCRM-AI Module Builder supports custom modules, fields,
                lookups and pipelines.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {moduleFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="rounded-2xl border bg-card p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{feature.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {feature.description}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {feature.example}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="mt-8 rounded-xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
            <strong className="text-foreground">Why Module Builder matters: </strong>
            A configurable module structure helps businesses maintain
            relevant information in an organised way. It reduces dependence
            on a single fixed data model and provides greater flexibility
            when business processes change.
          </p>
        </div>
      </section>

      {/* Report Builder */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            02 / Report Builder
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Report Builder: Turn CRM Information into Dashboard Views
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Business information becomes more useful when teams can
              organise and review it through reports.
            </p>
            <p>
              Managers may need to understand sales activity, review
              operational records or monitor information across different
              business areas. Without organised reporting, teams may have
              to rely on separate records or manually prepared summaries.
            </p>
            <p>
              DigiCRM-AI Report Builder supports charts that can be pinned
              to dashboards.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {reportFeatures.map((feature) => {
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
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>

        <p className="mt-8 rounded-xl border bg-muted/20 p-5 text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">Why Report Builder matters: </strong>
          Visual reporting helps businesses review CRM information in a more
          accessible format. Pinning charts to dashboards also makes it
          easier to keep important reports together.
        </p>
      </section>

      {/* Teams and Invites */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              03 / Teams & Invites
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Teams & Invites: Organise Departments, Teams and Roles
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                A CRM is used by people across different departments and
                business functions. Sales representatives, managers,
                support employees and administrators may all need access to
                the same platform, but their responsibilities are not
                identical.
              </p>
              <p>
                DigiCRM-AI Teams & Invites provides a structure for managing
                departments, teams and roles.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {teamFeatures.map((feature) => {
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
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="mt-8 rounded-xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
            <strong className="text-foreground">Why Teams & Invites matters: </strong>
            A structured approach to departments, teams and roles helps
            businesses organise user access and responsibilities as more
            employees begin using the CRM.
          </p>
        </div>
      </section>

      {/* Integrations */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            04 / Integrations
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Integrations: Connect Your CRM with Business Tools
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Businesses often use multiple applications to manage their
              operations. Customer information, spreadsheets, sales records
              and other business data may exist across different systems.
            </p>
            <p>
              Integrations can help connect a CRM environment with external
              tools, reducing the need to treat every application as an
              isolated workspace.
            </p>
            <p>
              DigiCRM-AI Platform lists integrations with Google Sheets,
              Salesforce, HubSpot, Zoho and other tools.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {integrationFeatures.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="rounded-2xl border bg-card p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold">{feature.title}</h3>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>

        <article className="mt-6 rounded-2xl border bg-muted/20 p-6">
          <div className="flex items-center gap-3">
            <Settings2 className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-bold">Integration Setup</h3>
          </div>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            External integrations require setup. The availability of an
            integration option should not be interpreted as an automatic
            connection or as a guarantee that every data flow is available
            by default. The required configuration depends on the
            integration and the intended business process.
          </p>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">
            <strong className="text-foreground">Why Integrations matter: </strong>
            Connecting relevant business tools can help organisations work
            across their existing technology environment while maintaining
            DigiCRM-AI as part of their CRM operations.
          </p>
        </article>
      </section>

      {/* Audit Logs */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              05 / Audit Logs
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Audit Logs: Maintain Visibility into CRM Changes
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Business records and CRM configurations may change as
                employees update information, manage processes and carry
                out daily activities.
              </p>
              <p>
                For administrators and managers, knowing what changed, who
                made the change and when it happened can be important for
                maintaining operational visibility.
              </p>
              <p>
                DigiCRM-AI Audit Logs provide a record of system changes,
                including who made each change and when.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {auditFeatures.map((feature) => {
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
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="mt-8 rounded-xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
            <strong className="text-foreground">Why Audit Logs matter: </strong>
            Change records help businesses maintain visibility into CRM
            activity and provide useful context when reviewing updates made
            by team members.
          </p>
        </div>
      </section>

      {/* How capabilities work together */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Connected capabilities
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            How the Five Platform Capabilities Work Together
          </h2>
          <p className="mt-6 leading-8 text-muted-foreground">
            The five capabilities address different parts of CRM
            configuration and administration. Their value becomes clearer
            when considered as components of one business environment.
          </p>
        </div>

        <div className="mt-10 space-y-4">
          {connectedSteps.map((step, index) => (
            <article
              key={step.title}
              className="flex gap-5 rounded-2xl border bg-card p-5 md:p-6"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
                {index + 1}
              </div>
              <div>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 leading-8 text-muted-foreground">
          Together, these capabilities support a configurable CRM environment
          that businesses can organise around their operational requirements.
        </p>
      </section>

      {/* Configuration */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              CRM configuration
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Configure Your CRM Around Your Business Processes
            </h2>
            <p className="mt-6 leading-8 text-muted-foreground">
              A CRM configuration should reflect the way an organisation
              manages information and responsibilities.
            </p>
            <p className="mt-4 leading-8 text-muted-foreground">
              DigiCRM-AI provides configurable fields, permissions and
              workspace settings so businesses can align their CRM
              environment with their team's processes.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {configurationFeatures.map((feature) => {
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
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Who can benefit */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Who can benefit
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Who Can Benefit from DigiCRM-AI Platform?
          </h2>
          <p className="mt-6 leading-8 text-muted-foreground">
            DigiCRM-AI Platform is relevant to businesses that need more
            control over their CRM structure, reporting, user organisation
            and external tool connections.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {businessTypes.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border bg-card p-6"
            >
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Wider ecosystem */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Wider product ecosystem
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              DigiCRM-AI Platform Across the Wider Product Ecosystem
            </h2>
            <p className="mt-6 leading-8 text-muted-foreground">
              The Platform area provides configuration and administration
              capabilities that complement the other DigiCRM-AI product
              areas.
            </p>
            <p className="mt-4 leading-8 text-muted-foreground">
              Each area addresses a different part of business operations:
            </p>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {productAreas.map((area) => (
              <article
                key={area.title}
                className="rounded-2xl border bg-card p-6"
              >
                <h3 className="text-lg font-bold">{area.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {area.description}
                </p>
              </article>
            ))}
          </div>

          <p className="mt-8 leading-8 text-muted-foreground">
            Together, these areas form the broader DigiCRM-AI environment,
            bringing business records, operational activities, AI
            capabilities and CRM administration into a connected platform.
          </p>
        </div>
      </section>

      {/* Integrations and operational requirements */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Operational requirements
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Integrations, Permissions and Operational Requirements
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              A configurable CRM platform needs to account for how
              information is accessed, how external applications are
              connected and how business activities are recorded.
            </p>
            <p>
              DigiCRM-AI provides configurable fields, permissions and
              workspace settings to help businesses organise their
              environment. Records and actions remain within authorised
              access.
            </p>
            <p>
              External integrations and messaging require setup. WhatsApp
              currently uses click-to-send links rather than full WhatsApp
              Business API automation.
            </p>
            <p>
              Payments and payouts are recorded manually with a reference.
              Automatic payment processing and bank reconciliation should
              not be assumed.
            </p>
            <p>
              These distinctions are important when businesses plan their
              CRM configuration and decide which operational processes
              will be managed within DigiCRM-AI and which will continue
              through connected or separate systems.
            </p>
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
            Frequently Asked Questions About DigiCRM-AI Platform
          </h2>
          <p className="mt-4 text-muted-foreground">
            Find answers about CRM configuration, reporting, teams,
            integrations and audit logs.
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
                  aria-controls={`platform-faq-answer-${index}`}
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
                    id={`platform-faq-answer-${index}`}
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
            <Blocks className="h-7 w-7" />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">
            Build a CRM Environment That Reflects Your Business
          </h2>

          <p className="mx-auto mt-5 max-w-3xl leading-8 text-muted-foreground">
            A business CRM should be structured around the information
            teams manage, the responsibilities employees hold and the
            processes that keep operations moving.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            DigiCRM-AI Platform brings together Module Builder, Report
            Builder, Teams & Invites, Integrations and Audit Logs to support
            this approach.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            Configure custom modules, fields, lookups and pipelines.
            Organise departments, teams and roles. Pin charts to dashboards,
            explore external integration options and maintain visibility
            into system changes.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            With configurable fields, permissions and workspace settings,
            DigiCRM-AI provides businesses with a flexible foundation for
            organising their CRM environment around the way they work.
          </p>

          <div className="mt-8 flex justify-center">
            <DemoButton />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
