
import { useState } from "react";
import { defineRoute, Link } from "@/lib/router-compat";
import { SiteShell } from "@/components/site-shell";
import {
  ChevronDown,
  Check,
  Building2,
  Landmark,
  GraduationCap,
  BriefcaseBusiness,
  Camera,
  Truck,
  Utensils,
  Laptop,
  MapPin,
  Home,
  Users,
  FileText,
  ClipboardList,
  Settings2,
  ShieldCheck,
  Workflow,
  ArrowRight,
  Layers3,
  Handshake,
  ReceiptText,
  CalendarDays,
  Ticket,
  Package,
  BookOpen,
} from "lucide-react";
import hero from "@/assets/crm-industry-slide.jpg";

export const Route = defineRoute("/platform/industry-clouds")({
  component: IndustryCloudsPage,
});

const industries = [
  {
    number: "01",
    icon: Building2,
    title: "Real Estate",
    subtitle: "Manage Projects, Units, Site Visits and Bookings",
    description:
      "Real estate businesses manage multiple projects, property units, prospective buyers, site visits and booking activities. Maintaining organised records helps teams keep visibility across the property sales journey.",
    areas: [
      {
        icon: Building2,
        title: "Project Management",
        description:
          "Organise residential, commercial and other property projects. Maintain relevant project information within a structured workspace.",
      },
      {
        icon: Home,
        title: "Property Unit Management",
        description:
          "Maintain information about the units associated with projects and organise relevant property records.",
      },
      {
        icon: MapPin,
        title: "Site Visit Management",
        description:
          "Organise site visits as prospective buyers explore properties before making booking decisions.",
      },
      {
        icon: ClipboardList,
        title: "Booking Management",
        description:
          "Maintain organised booking information and keep track of relevant property-related activities.",
      },
    ],
    why:
      "A dedicated real estate workspace brings projects, units, site visits and bookings into an industry-oriented environment, helping property businesses organise their operations more effectively.",
  },
  {
    number: "02",
    icon: Landmark,
    title: "Fintech DSA",
    subtitle: "Organise Loan Applications, Lenders and Commissions",
    description:
      "Fintech businesses and Direct Selling Agents work with multiple loan-related activities. These may involve collecting application information, coordinating with lenders and maintaining commission-related records.",
    areas: [
      {
        icon: FileText,
        title: "Loan Application Management",
        description:
          "Organise and maintain application-related information throughout the loan-related business process.",
      },
      {
        icon: Landmark,
        title: "Lender Management",
        description:
          "Maintain lender information and organise the business relationships and records associated with lending operations.",
      },
      {
        icon: ReceiptText,
        title: "Commission Management",
        description:
          "Maintain relevant commission information as part of the commercial operations of a DSA business.",
      },
    ],
    why:
      "A dedicated Fintech DSA workspace brings loan applications, lenders and commissions together, giving businesses a structured environment for managing important parts of their lending-related operations.",
  },
  {
    number: "03",
    icon: GraduationCap,
    title: "Education",
    subtitle: "Organise Coaching, Schools, Colleges and Admissions",
    description:
      "Educational organisations manage enquiries and relationships across different stages of the student journey. Coaching centres, schools and colleges may receive enquiries from prospective students, maintain institutional information and coordinate admission-related activities.",
    areas: [
      {
        icon: BookOpen,
        title: "Coaching Management",
        description:
          "Organise coaching-related business information, enquiries and relationships with prospective students across courses and programmes.",
      },
      {
        icon: Building2,
        title: "School Management",
        description:
          "Maintain organised information related to schools, parents, students and other stakeholders.",
      },
      {
        icon: GraduationCap,
        title: "College Management",
        description:
          "Organise college-related business records, institutional information and admission activities across academic programmes.",
      },
      {
        icon: ClipboardList,
        title: "Admission Management",
        description:
          "Organise information related to prospective students and their admission activities.",
      },
    ],
    why:
      "Education Cloud brings coaching, schools, colleges and admissions into an industry-focused workspace, helping educational organisations structure their business information around the student journey.",
  },
  {
    number: "04",
    icon: BriefcaseBusiness,
    title: "Agency & Services",
    subtitle: "Manage Retainers, Briefs and Approvals",
    description:
      "Agencies and professional service businesses manage ongoing client relationships, project requirements, commercial arrangements and approval processes. A typical agency engagement may involve an initial client brief, a defined service scope, a retainer arrangement and multiple rounds of review or approval.",
    areas: [
      {
        icon: ReceiptText,
        title: "Retainer Management",
        description:
          "Organise information about recurring service arrangements and retainers that form part of ongoing client engagements.",
      },
      {
        icon: FileText,
        title: "Client Brief Management",
        description:
          "Maintain client briefs containing the requirements, expectations and objectives associated with an engagement.",
      },
      {
        icon: ClipboardList,
        title: "Approval Management",
        description:
          "Organise approval-related processes that may involve briefs, deliverables or other client-facing activities.",
      },
    ],
    why:
      "Agency & Services Cloud brings retainers, briefs and approvals together, helping agencies organise important aspects of client relationships and service delivery.",
  },
  {
    number: "05",
    icon: Camera,
    title: "Creator CRM",
    subtitle: "Manage Brand Deals, Deliverables and Invoices",
    description:
      "Creators and influencers often work with brands, marketing teams and agencies on commercial partnerships. These engagements may involve negotiations, agreed deliverables, timelines and invoice-related activities.",
    areas: [
      {
        icon: Handshake,
        title: "Brand Deal Management",
        description:
          "Maintain organised information about commercial arrangements and partnerships between creators and businesses.",
      },
      {
        icon: ClipboardList,
        title: "Deliverable Management",
        description:
          "Organise specific deliverables agreed between creators and brands alongside other partnership information.",
      },
      {
        icon: ReceiptText,
        title: "Invoice Management",
        description:
          "Maintain invoice information and commercial records associated with creator partnerships and brand deals.",
      },
    ],
    why:
      "Creator CRM brings brand deals, deliverables and invoices into one industry-focused environment, helping creators organise the business side of their partnerships.",
  },
  {
    number: "06",
    icon: Truck,
    title: "Distribution OS",
    subtitle: "Manage Partners, Orders, Schemes and Field Visits",
    description:
      "Distribution businesses operate through networks of partners, dealers, distributors and field teams. Managing these relationships involves coordinating orders, maintaining scheme information and organising field activities.",
    areas: [
      {
        icon: Handshake,
        title: "Partner Management",
        description:
          "Maintain organised partner information to manage distribution networks and business relationships.",
      },
      {
        icon: Package,
        title: "Order Management",
        description:
          "Organise order information and maintain visibility into commercial activities across the partner network.",
      },
      {
        icon: ReceiptText,
        title: "Scheme Management",
        description:
          "Maintain structured information about commercial schemes used in partner and sales programmes.",
      },
      {
        icon: MapPin,
        title: "Field Visit Management",
        description:
          "Organise field visit information for teams visiting partners, dealers and other business locations.",
      },
    ],
    why:
      "Distribution OS brings partners, orders, schemes and field visits together, helping businesses organise important activities across their distribution operations.",
  },
  {
    number: "07",
    icon: Utensils,
    title: "Restaurant OS",
    subtitle: "Organise Reservations, Guests and Loyalty",
    description:
      "Restaurant businesses manage customer reservations, guest information and loyalty-related activities as part of their day-to-day operations. Maintaining organised guest and reservation information can help restaurants coordinate customer-facing activities and manage ongoing guest relationships.",
    areas: [
      {
        icon: CalendarDays,
        title: "Reservation Management",
        description:
          "Organise reservation-related information to manage expected guest visits.",
      },
      {
        icon: Users,
        title: "Guest Management",
        description:
          "Maintain records associated with customer relationships and organise guest-related information within the workspace.",
      },
      {
        icon: Handshake,
        title: "Loyalty Management",
        description:
          "Organise loyalty-related activities as part of maintaining ongoing guest relationships.",
      },
    ],
    why:
      "Restaurant OS brings reservations, guests and loyalty together in an industry-focused workspace, helping restaurants organise important aspects of their customer operations.",
  },
  {
    number: "08",
    icon: Laptop,
    title: "IT & Product Sales",
    subtitle: "Manage Projects, Tickets and Product Orders",
    description:
      "IT service providers and businesses selling technology products may handle multiple customer projects, support requests and product orders. These activities often involve different teams and records.",
    areas: [
      {
        icon: BriefcaseBusiness,
        title: "Project Management",
        description:
          "Organise information about client projects, their requirements and related activities.",
      },
      {
        icon: Ticket,
        title: "Ticket Management",
        description:
          "Maintain ticket-related information for customer requests, service enquiries and support issues.",
      },
      {
        icon: Package,
        title: "Product Order Management",
        description:
          "Organise product orders and related commercial activities for technology product sales.",
      },
    ],
    why:
      "IT & Product Sales Cloud brings projects, tickets and product orders into one industry-focused workspace, supporting a more organised approach to customer and product-related activities.",
  },
];

const comparisonRows = [
  {
    business: "Property developers, brokers and real estate businesses",
    workspace: "Real Estate",
    areas: "Projects, units, site visits and bookings",
  },
  {
    business: "Fintech companies and Direct Selling Agents",
    workspace: "Fintech DSA",
    areas: "Loan applications, lenders and commissions",
  },
  {
    business: "Coaching centres, schools and colleges",
    workspace: "Education",
    areas: "Coaching, schools, colleges and admissions",
  },
  {
    business: "Agencies and professional service providers",
    workspace: "Agency & Services",
    areas: "Retainers, briefs and approvals",
  },
  {
    business: "Creators and influencer businesses",
    workspace: "Creator CRM",
    areas: "Brand deals, deliverables and invoices",
  },
  {
    business: "Distributors and channel-based businesses",
    workspace: "Distribution OS",
    areas: "Partners, orders, schemes and field visits",
  },
  {
    business: "Restaurants and food service businesses",
    workspace: "Restaurant OS",
    areas: "Reservations, guests and loyalty",
  },
  {
    business: "IT service providers and technology product sellers",
    workspace: "IT & Product Sales",
    areas: "Projects, tickets and product orders",
  },
];

const platformAreas = [
  {
    title: "Sales Cloud",
    description:
      "Organise leads, contacts, companies, sales pipelines and proposals.",
  },
  {
    title: "Service Cloud",
    description:
      "Manage support tickets, SLA timers, approved policies and client-facing activities.",
  },
  {
    title: "Finance Cloud",
    description:
      "Organise invoices, ledger information, overdue payment follow-ups and partner payout requests.",
  },
  {
    title: "AI & Agents",
    description:
      "Configure AI agents, organise knowledge sources and use workflow automation and AI-assisted CRM activities.",
  },
];

const faqs = [
  {
    question: "What are DigiCRM-AI Industry Clouds?",
    answer:
      "DigiCRM-AI Industry Clouds are industry-focused CRM workspaces designed around the records and activities relevant to different business sectors. They include Real Estate, Fintech DSA, Education, Agency & Services, Creator CRM, Distribution OS, Restaurant OS and IT & Product Sales.",
  },
  {
    question: "How many industry workspaces does DigiCRM-AI offer?",
    answer:
      "The Industry Clouds page lists eight workspaces: Real Estate, Fintech DSA, Education, Agency & Services, Creator CRM, Distribution OS, Restaurant OS and IT & Product Sales.",
  },
  {
    question: "What is Real Estate Cloud used for?",
    answer:
      "Real Estate Cloud provides a workspace for organising projects, property units, site visits and bookings. It is designed around important activities in property-related business operations.",
  },
  {
    question: "Does DigiCRM-AI offer a CRM for Fintech and DSA businesses?",
    answer:
      "Yes. Fintech DSA Cloud focuses on loan applications, lenders and commissions, providing an industry-focused environment for organising these business activities.",
  },
  {
    question: "What does Education Cloud include?",
    answer:
      "Education Cloud covers coaching, schools, colleges and admissions. It provides an industry-focused workspace for organising education-related business information.",
  },
  {
    question: "Is there a CRM workspace for agencies?",
    answer:
      "Yes. Agency & Services Cloud includes retainers, briefs and approvals. It is designed around important activities involved in managing agency and service-based client relationships.",
  },
  {
    question: "What is Creator CRM?",
    answer:
      "Creator CRM is an industry-focused workspace for managing brand deals, deliverables and invoices. It is designed for organising the business activities associated with creator and influencer partnerships.",
  },
  {
    question: "What is Distribution OS?",
    answer:
      "Distribution OS is a workspace for managing partners, orders, schemes and field visits. It is designed around important activities in distribution and channel-based business operations.",
  },
  {
    question: "Does DigiCRM-AI offer software for restaurants?",
    answer:
      "Yes. Restaurant OS includes reservations, guests and loyalty as its core areas, providing an industry-focused workspace for organising restaurant-related customer activities.",
  },
  {
    question: "What is IT & Product Sales Cloud?",
    answer:
      "IT & Product Sales is an industry-focused workspace for managing projects, tickets and product orders. It is intended for organising activities associated with IT services and technology product sales.",
  },
  {
    question: "Can businesses customise their Industry Cloud workspace?",
    answer:
      "Yes. DigiCRM-AI allows businesses to configure fields, permissions and workspace settings to match their team's processes and operational requirements.",
  },
  {
    question: "Are Industry Clouds suitable for businesses with different operational processes?",
    answer:
      "The industry-focused workspaces provide different starting points based on the activities relevant to each business sector. Configurable fields, permissions and workspace settings allow businesses to align the environment with their processes.",
  },
  {
    question: "Can a real estate business manage projects and site visits?",
    answer:
      "Yes. Projects, units, site visits and bookings are the core areas listed for the Real Estate workspace.",
  },
  {
    question: "Can DSA businesses organise lender and commission information?",
    answer:
      "Yes. Fintech DSA Cloud includes loan applications, lenders and commissions as its core management areas.",
  },
  {
    question: "Can educational institutions manage admissions?",
    answer:
      "Yes. Education Cloud includes coaching, schools, colleges and admissions within its industry-focused structure.",
  },
  {
    question: "Can agencies organise client retainers and approvals?",
    answer:
      "Yes. Agency & Services Cloud includes retainers, briefs and approvals, helping agencies organise important parts of their client engagement processes.",
  },
  {
    question: "Can creators manage brand collaborations?",
    answer:
      "Creator CRM includes brand deals, deliverables and invoices, providing a structured workspace for organising creator partnerships and related business information.",
  },
  {
    question: "Can distribution businesses manage partners and orders?",
    answer:
      "Yes. Distribution OS includes partners, orders, schemes and field visits as its core areas.",
  },
  {
    question: "Does Restaurant OS include reservation and loyalty management?",
    answer:
      "Yes. Reservations, guests and loyalty are the three core areas listed for Restaurant OS.",
  },
  {
    question: "Does IT & Product Sales include project and ticket management?",
    answer:
      "Yes. IT & Product Sales includes projects, tickets and product orders as its core management areas.",
  },
  {
    question: "Do external integrations require configuration?",
    answer:
      "Yes. Messaging and external integrations require setup. WhatsApp currently uses click-to-send links rather than full WhatsApp Business API automation.",
  },
  {
    question: "Does DigiCRM-AI automatically process payments and payouts?",
    answer:
      "Payments and payouts are recorded manually with a reference. Automatic payment processing and bank transfers should not be assumed.",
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

function IndustryCloudsPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <SiteShell>
      {/* Hero */}
      <section className="website-hero relative min-h-[480px] overflow-hidden">
        <img
          src={hero}
          alt="Industry-focused business workspaces"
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
            Industry Clouds
          </h1>

          <p className="mt-7 max-w-3xl text-xl text-white sm:text-2xl">
            Industry-Focused CRM Workspaces for the Way Your Business Works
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
            Industry Clouds
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            A CRM Workspace Designed Around the Way Your Industry Works
          </h2>

          <div className="mt-6 space-y-4 text-base leading-8 text-muted-foreground">
            <p>
              Every industry has its own customers, processes, operational
              requirements and business workflows. A real estate business
              manages projects, properties, site visits and bookings. A
              fintech or Direct Selling Agent (DSA) business works with loan
              applications, lenders and commissions. Educational institutions
              manage students, admissions and enquiries, while agencies
              coordinate client briefs, retainers and approvals.
            </p>
            <p>
              A generic CRM may not always reflect the way these different
              businesses operate. Teams need a workspace that accommodates
              the records, activities and processes relevant to their
              industry.
            </p>
            <p>
              DigiCRM-AI Industry Clouds brings industry-focused workspaces
              together within one configurable CRM environment. It provides
              dedicated workspace structures for Real Estate, Fintech DSA,
              Education, Agency & Services, Creator CRM, Distribution OS,
              Restaurant OS and IT & Product Sales.
            </p>
            <p>
              Each industry workspace focuses on the records and activities
              relevant to its business environment. Teams can configure
              fields, permissions and workspace settings to match their
              processes, with records and actions kept within authorised
              access.
            </p>
            <p>
              Whether you manage property projects, loan applications,
              student admissions, client engagements, creator partnerships,
              distribution networks, restaurant operations or IT product
              sales, Industry Clouds provides a structured starting point
              for organising your business activities.
            </p>
          </div>
        </div>
      </section>

      {/* Explore eight workspaces */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Explore the platform
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Explore DigiCRM-AI Industry Clouds
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              DigiCRM-AI brings together eight industry-focused workspaces.
              Each one provides an industry-specific starting point that
              businesses can configure according to their operational
              requirements.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {industries.map((industry) => {
              const Icon = industry.icon;

              return (
                <a
                  key={industry.number}
                  href={`#industry-${industry.number}`}
                  className="group rounded-2xl border bg-card p-5 transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-xs font-semibold tracking-widest text-primary">
                    INDUSTRY {industry.number}
                  </p>
                  <h3 className="mt-2 text-lg font-bold">{industry.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {industry.subtitle}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    Explore workspace
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Individual industry sections */}
      {industries.map((industry, index) => {
        const Icon = industry.icon;
        const isAlternate = index % 2 === 1;

        return (
          <section
            key={industry.number}
            id={`industry-${industry.number}`}
            className={isAlternate ? "border-y bg-muted/20 py-16 md:py-20" : "py-16 md:py-20"}
          >
            <div className="mx-auto max-w-6xl px-6">
              <div className="max-w-4xl">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                  Industry {industry.number}
                </p>

                <div className="mt-3 flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                      {industry.title} CRM
                    </h2>
                    <p className="mt-1 text-base text-muted-foreground">
                      {industry.subtitle}
                    </p>
                  </div>
                </div>

                <p className="mt-6 leading-8 text-muted-foreground">
                  {industry.description}
                </p>
              </div>

              <div className={`mt-9 grid gap-5 ${
                industry.areas.length === 4 ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"
              }`}>
                {industry.areas.map((area) => {
                  const AreaIcon = area.icon;

                  return (
                    <article
                      key={area.title}
                      className="rounded-2xl border bg-card p-6"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <AreaIcon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-5 text-lg font-bold">{area.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-muted-foreground">
                        {area.description}
                      </p>
                    </article>
                  );
                })}
              </div>

              <p className="mt-7 rounded-xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
                <strong className="text-foreground">Why it matters: </strong>
                {industry.why}
              </p>
            </div>
          </section>
        );
      })}

      {/* Configurable platform */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            One configurable platform
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            One Configurable Platform Across Different Industries
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Different industries require different records and workflows,
              but businesses also share common operational needs. They need
              to organise information, establish responsibilities and manage
              access to relevant business records.
            </p>
            <p>
              DigiCRM-AI Industry Clouds provides industry-focused workspaces
              within a configurable environment.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <article className="rounded-2xl border bg-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Settings2 className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-xl font-bold">Industry-Relevant Fields</h3>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              A real estate business may need to organise project and unit
              information, while a DSA business may focus on loan applications
              and lenders. Configurable fields help businesses align their
              workspace information with the requirements of their operations.
            </p>
          </article>

          <article className="rounded-2xl border bg-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-xl font-bold">Configurable Permissions</h3>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Different employees and teams may have different
              responsibilities within an organisation. Configurable
              permissions help businesses organise access according to their
              operational requirements, keeping records and actions within
              authorised access.
            </p>
          </article>

          <article className="rounded-2xl border bg-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Workflow className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-xl font-bold">Workspace Settings</h3>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">
              Workspace settings allow businesses to configure their
              environment according to the way they manage their activities.
              This helps teams organise industry-specific information without
              treating every business process as identical.
            </p>
          </article>
        </div>
      </section>

      {/* Choosing the right workspace */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Workspace selection guide
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              How to Choose the Right Industry Workspace
            </h2>
            <p className="mt-6 leading-8 text-muted-foreground">
              Selecting an appropriate industry workspace begins with
              understanding the main activities your business needs to
              organise. Businesses can use these industry categories as a
              starting point and configure fields, permissions and workspace
              settings according to their actual processes.
            </p>
          </div>

          <div className="mt-9 overflow-x-auto rounded-2xl border bg-card">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-5 py-4 font-semibold">Business Type</th>
                  <th className="px-5 py-4 font-semibold">Industry Workspace</th>
                  <th className="px-5 py-4 font-semibold">Core Areas</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.workspace} className="border-b last:border-0">
                    <td className="px-5 py-4 text-muted-foreground">
                      {row.business}
                    </td>
                    <td className="px-5 py-4 font-semibold">
                      {row.workspace}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {row.areas}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Wider platform */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Connected platform
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Industry Clouds and the Wider DigiCRM-AI Platform
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Industry-specific workspaces address the records and activities
              relevant to particular business environments. They sit within
              the broader DigiCRM-AI platform, which includes capabilities
              for sales, service, finance and AI-assisted operations.
            </p>
            <p>
              Depending on the business requirements and available
              configuration, organisations can explore the wider platform
              areas.
            </p>
          </div>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2">
          {platformAreas.map((area) => (
            <article
              key={area.title}
              className="rounded-2xl border bg-card p-6"
            >
              <div className="flex items-center gap-3">
                <Layers3 className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-bold">{area.title}</h3>
              </div>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                {area.description}
              </p>
            </article>
          ))}
        </div>

        <p className="mt-8 leading-8 text-muted-foreground">
          The industry workspace provides the business-specific context,
          while the wider platform areas address different operational
          requirements.
        </p>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Frequently asked questions
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Frequently Asked Questions About DigiCRM-AI Industry Clouds
          </h2>
          <p className="mt-4 text-muted-foreground">
            Find answers about industry workspaces, their core areas and
            configuration options.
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
                  aria-controls={`industry-clouds-faq-answer-${index}`}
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
                    id={`industry-clouds-faq-answer-${index}`}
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
            <Layers3 className="h-7 w-7" />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">
            Find the Right Industry Workspace for Your Business
          </h2>

          <p className="mx-auto mt-5 max-w-3xl leading-8 text-muted-foreground">
            Different industries require different ways of managing
            customers, records and daily operations. A real estate business
            needs visibility into projects and bookings, while a DSA business
            focuses on loan applications, lenders and commissions. Agencies
            manage retainers and briefs, and distribution businesses
            coordinate partners, orders and field visits.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            DigiCRM-AI Industry Clouds brings these industry-focused
            workspaces together within one configurable CRM environment.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            Choose a workspace aligned with your business activities,
            configure its fields and permissions, and organise your
            operations around the processes that matter to your team.
          </p>

          <div className="mt-8 flex justify-center">
            <DemoButton />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
