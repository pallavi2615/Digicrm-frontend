
import { useState } from "react";
import { defineRoute, Link } from "@/lib/router-compat";
import { SiteShell } from "@/components/site-shell";
import {
  ChevronDown,
  ArrowRight,
  ReceiptText,
  BookOpen,
  Landmark,
  Wallet,
  ChartNoAxesCombined,
  BellRing,
  CalendarClock,
  HandCoins,
  Users,
  Settings2,
  ShieldCheck,
  ClipboardList,
  FileText,
  CircleDollarSign,
  Banknote,
  Workflow,
  CheckCircle2,
  ArrowDownToLine,
  RefreshCw,
} from "lucide-react";
import hero from "@/assets/crm-service-slide.jpg";

export const Route = defineRoute("/platform/finance-cloud")({
  component: FinanceCloudPage,
});

const capabilities = [
  {
    number: "01",
    icon: ReceiptText,
    title: "Payments and Ledger",
    description:
      "Organise invoices, Unified Transaction Reference (UTR) entries and bank account information.",
  },
  {
    number: "02",
    icon: ChartNoAxesCombined,
    title: "Cash Flow Tracker",
    description:
      "Monitor overdue amounts and coordinate payment follow-ups.",
  },
  {
    number: "03",
    icon: HandCoins,
    title: "Partner Payouts",
    description:
      "Manage commission information and payout requests.",
  },
];

const modules = [
  {
    number: "01",
    title: "Payments and Ledger",
    subtitle: "Keep Financial Records Organised",
    description:
      "Businesses handle multiple financial transactions as part of their daily operations. Invoices need to be maintained, payment information needs to be recorded and relevant bank account details need to remain organised.",
    intro:
      "DigiCRM-AI Finance Cloud includes a Payments and Ledger module that brings invoices, UTR entries and bank account information into a common workspace. The module provides a structured environment for maintaining financial records and configuring the fields and permissions used by the team.",
    areas: [
      {
        icon: ReceiptText,
        title: "Invoice Management",
        description:
          "Invoices are an important part of the commercial relationship between a business and its customers. Maintaining organised invoice information helps teams keep track of billing records and coordinate related financial activities. Finance Cloud includes invoice management as part of its Payments and Ledger capabilities. Businesses can organise invoice-related information within their financial workspace.",
      },
      {
        icon: FileText,
        title: "UTR Entries",
        description:
          "A Unified Transaction Reference (UTR) is a reference used to identify a financial transaction. Maintaining UTR information helps businesses organise payment records and refer to transaction details when reviewing financial activity. Finance Cloud supports UTR entries, allowing teams to maintain transaction reference information within their workspace.",
      },
      {
        icon: Landmark,
        title: "Bank Account Information",
        description:
          "Bank account information is an important part of financial administration. Businesses need to maintain relevant account details as part of their payment and ledger records. Finance Cloud includes bank account information within its Payments and Ledger module, providing a place to organise these details alongside other financial records.",
      },
      {
        icon: Settings2,
        title: "Configurable Financial Records",
        description:
          "Different businesses maintain different types of financial information. Finance Cloud allows teams to configure fields, permissions and workspace settings according to their processes. This helps businesses organise financial records around their operational requirements while keeping records and actions within authorised access.",
      },
    ],
    why:
      "Organised invoice, UTR and bank account information gives teams a structured way to maintain financial records and refer to relevant transaction details.",
  },
  {
    number: "02",
    title: "Cash Flow Tracker",
    subtitle: "Monitor Overdue Amounts and Follow-Ups",
    description:
      "Cash flow management requires visibility into money coming into and going out of a business. One important part of this process is monitoring overdue amounts and ensuring that payment follow-ups are not overlooked.",
    intro:
      "DigiCRM-AI Finance Cloud includes a Cash Flow Tracker with overdue alerts and follow-ups. These capabilities help teams identify outstanding payment matters and coordinate the next steps in their collection process.",
    areas: [
      {
        icon: BellRing,
        title: "Overdue Alerts",
        description:
          "Delayed payments can affect financial planning and day-to-day business operations. Identifying overdue amounts is therefore an important part of maintaining financial visibility. The Cash Flow Tracker includes overdue alerts to help teams identify payment matters that require attention.",
      },
      {
        icon: CalendarClock,
        title: "Payment Follow-Ups",
        description:
          "Once an amount becomes overdue, businesses may need to coordinate communication and follow-up activities. Finance Cloud includes follow-up capabilities as part of its Cash Flow Tracker. These support the process of managing outstanding payment matters and keeping collection activities organised.",
      },
      {
        icon: Settings2,
        title: "Configurable Cash Flow Information",
        description:
          "Businesses may have different requirements for monitoring financial activity. Finance Cloud provides configurable fields and workspace settings to help teams organise information according to their processes. Permissions can also be configured to align access with the team's requirements.",
      },
    ],
    why:
      "Overdue alerts and follow-ups help businesses maintain visibility into outstanding payment matters and organise collection-related activities.",
  },
  {
    number: "03",
    title: "Partner Payouts",
    subtitle: "Organise Commissions and Payout Requests",
    description:
      "Many businesses work with external partners, agencies, distributors, affiliates or other business associates who receive commissions or payouts based on agreed commercial arrangements. Managing these relationships requires organised commission information and a clear process for handling payout requests.",
    intro:
      "DigiCRM-AI Finance Cloud includes a Partner Payouts module focused on commissions and payout requests. It provides a dedicated area for organising partner-related payout information within the financial workspace.",
    areas: [
      {
        icon: HandCoins,
        title: "Commission Management",
        description:
          "Commission information is an important part of partner-based business operations. Businesses need to maintain relevant details to organise commission-related financial activities. Finance Cloud includes commissions within its Partner Payouts module, helping teams manage this aspect of their financial administration.",
      },
      {
        icon: ClipboardList,
        title: "Payout Requests",
        description:
          "Partner payout requests need to be organised and reviewed as part of the business's financial process. Finance Cloud includes payout requests as a listed capability, providing a structured area for managing partner payout-related information.",
      },
      {
        icon: Settings2,
        title: "Configurable Partner Payout Records",
        description:
          "Businesses may have different processes for managing partner commissions and payouts. Configurable fields, permissions and workspace settings help teams align the module with their operational requirements.",
      },
    ],
    why:
      "A dedicated Partner Payouts workspace helps businesses organise commission information and payout requests rather than managing every partner-related financial activity through disconnected records.",
  },
];

const configurationItems = [
  {
    icon: Settings2,
    title: "Configurable Fields",
    description:
      "Organise financial information around the fields relevant to your business. This helps teams maintain records that reflect their operational requirements.",
  },
  {
    icon: Workflow,
    title: "Workspace Settings",
    description:
      "Configure the workspace to match the way your team manages invoices, transaction references, cash flow follow-ups and partner payouts.",
  },
  {
    icon: ShieldCheck,
    title: "Permissions and Authorised Access",
    description:
      "Financial information requires appropriate access management. Finance Cloud supports configurable permissions and workspace settings, with records and actions kept within authorised access. These configuration options help businesses establish a more organised environment for managing financial information and coordinating related activities.",
  },
];

const workflowSteps = [
  {
    title: "Maintain Invoice Information",
    description:
      "Organise invoice-related records within the Payments and Ledger module. Keep relevant financial information available in the workspace.",
  },
  {
    title: "Record Transaction References",
    description:
      "Maintain UTR entries to organise transaction reference information and make it easier for teams to refer to recorded payment details.",
  },
  {
    title: "Organise Bank Account Information",
    description:
      "Maintain bank account information as part of the financial workspace alongside invoices and ledger-related records.",
  },
  {
    title: "Monitor Overdue Amounts",
    description:
      "Use the Cash Flow Tracker's overdue alerts to identify payment matters that require attention.",
  },
  {
    title: "Coordinate Follow-Ups",
    description:
      "Organise follow-up activities for overdue payments so that outstanding collection matters can be managed through a structured process.",
  },
  {
    title: "Manage Partner Commissions",
    description:
      "Maintain commission-related information for business partners as part of the Partner Payouts module.",
  },
  {
    title: "Organise Payout Requests",
    description:
      "Use the payout request capability to maintain visibility into partner-related payout activities.",
  },
];

const businessTypes = [
  {
    title: "Businesses Managing Customer Invoices",
    description:
      "Organisations that regularly issue invoices need an organised way to maintain billing information and related transaction records. Finance Cloud provides invoice and UTR entry capabilities that help teams maintain relevant financial information within their workspace.",
  },
  {
    title: "Businesses Managing Collections",
    description:
      "Businesses that depend on timely customer payments need visibility into outstanding amounts and follow-up activities. The Cash Flow Tracker includes overdue alerts and follow-ups to support the organisation of collection-related activities.",
  },
  {
    title: "Partner-Based Businesses",
    description:
      "Businesses working with partners, agencies, distributors or commission-based associates need to maintain information related to partner compensation. The Partner Payouts module provides a dedicated area for managing commissions and payout requests.",
  },
  {
    title: "Finance and Administration Teams",
    description:
      "Finance and administration teams handle financial records, payment references, bank account information and related operational responsibilities. Finance Cloud brings invoices, ledger information, overdue tracking and partner payouts into a common workspace, supporting a more organised approach to these activities.",
  },
  {
    title: "Business Owners and Managers",
    description:
      "Business owners and managers need an organised view of important financial information to coordinate business operations. Finance Cloud provides dedicated areas for payments and ledger records, cash flow tracking and partner payouts. Configurable fields and permissions help align the workspace with business requirements.",
  },
];

const faqs = [
  {
    question: "What is DigiCRM-AI Finance Cloud?",
    answer:
      "DigiCRM-AI Finance Cloud is a financial operations workspace that helps businesses organise invoices, ledger entries, bank account information, overdue payment tracking and partner payouts.",
  },
  {
    question: "What are the main features of Finance Cloud?",
    answer:
      "Finance Cloud includes three main modules: Payments and Ledger, Cash Flow Tracker and Partner Payouts. These cover invoice and transaction records, overdue alerts and follow-ups, commissions and payout requests.",
  },
  {
    question: "Does Finance Cloud support invoice management?",
    answer:
      "Yes. Invoice management is included within the Payments and Ledger module, allowing businesses to organise invoice-related information in their financial workspace.",
  },
  {
    question: "What is a UTR entry?",
    answer:
      "UTR stands for Unified Transaction Reference. It is a reference used to identify a financial transaction. Finance Cloud supports UTR entries to help businesses maintain transaction reference information.",
  },
  {
    question: "Can I manage bank account information in Finance Cloud?",
    answer:
      "Yes. Bank account information is included within the Payments and Ledger module, allowing businesses to organise relevant account details alongside their financial records.",
  },
  {
    question: "What is the Cash Flow Tracker?",
    answer:
      "The Cash Flow Tracker is a Finance Cloud module that includes overdue alerts and follow-ups. It helps businesses monitor outstanding payment matters and coordinate related collection activities.",
  },
  {
    question: "Does Finance Cloud provide overdue payment alerts?",
    answer:
      "Yes. Overdue alerts are one of the listed capabilities of the Cash Flow Tracker. They help teams identify payment matters that require attention.",
  },
  {
    question: "Can I manage payment follow-ups through Finance Cloud?",
    answer:
      "Yes. Follow-ups are included in the Cash Flow Tracker, supporting the organisation of activities related to overdue payments.",
  },
  {
    question: "What is the Partner Payouts module?",
    answer:
      "Partner Payouts is a Finance Cloud module for managing commission information and payout requests. It provides a dedicated area for organising partner-related financial activities.",
  },
  {
    question: "Can I manage partner commissions?",
    answer:
      "Yes. Commissions are included among the Partner Payouts capabilities, helping businesses organise partner compensation information.",
  },
  {
    question: "Does Finance Cloud support payout requests?",
    answer:
      "Yes. Payout requests are included in the Partner Payouts module.",
  },
  {
    question: "Does Finance Cloud automatically process payments?",
    answer:
      "No. Payments and payouts are currently recorded manually with a reference. Automatic payment processing should not be assumed.",
  },
  {
    question: "Does Finance Cloud support automatic bank reconciliation?",
    answer:
      "Automatic bank reconciliation is not established as a capability of the current Finance Cloud offering. Its listed Payments and Ledger functionality includes invoices, UTR entries and bank account information.",
  },
  {
    question: "Can businesses customise Finance Cloud?",
    answer:
      "Finance Cloud provides configurable fields, permissions and workspace settings. Businesses can use these options to organise their financial workspace according to their processes.",
  },
  {
    question: "How does Finance Cloud help finance teams?",
    answer:
      "Finance Cloud brings invoice records, transaction references, bank account information, overdue alerts, follow-ups and partner payout information into a structured workspace. This helps finance teams organise important financial activities.",
  },
  {
    question: "Can Finance Cloud be used by businesses that work with external partners?",
    answer:
      "Yes. The Partner Payouts module includes commissions and payout requests, making it relevant to businesses that manage partner-related financial activities.",
  },
  {
    question: "Does Finance Cloud include WhatsApp payment reminders?",
    answer:
      "WhatsApp currently uses click-to-send links. Full WhatsApp Business API automation or automatic payment reminder functionality should not be assumed.",
  },
  {
    question: "Do external integrations require configuration?",
    answer:
      "Yes. Messaging and external integrations require setup. The requirements depend on the specific integration and the business's intended workflow.",
  },
  {
    question: "Can Finance Cloud manage invoices and overdue payments together?",
    answer:
      "Finance Cloud includes invoice management within Payments and Ledger and overdue alerts and follow-ups within Cash Flow Tracker. These modules address different parts of financial administration within the same Finance Cloud environment.",
  },
  {
    question: "Which businesses can use DigiCRM-AI Finance Cloud?",
    answer:
      "Businesses that need to organise invoices, transaction references, overdue payment follow-ups, commissions and partner payout requests can explore Finance Cloud. Its suitability depends on the financial processes and configuration requirements of the organisation.",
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

function FinanceCloudPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative min-h-[480px] overflow-hidden">
        <img
          src={hero}
          alt="Financial operations and partner commission management"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 z-10 bg-[#002f2b]/80" />

        <div className="relative z-20 mx-auto flex min-h-[480px] max-w-7xl flex-col items-start justify-center px-6 py-20">
          <p className="text-base font-medium text-white">
            DigiCRM AI 
          </p>

          <h1 className="mt-8 text-5xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Finance Cloud
          </h1>

          <p className="mt-7 max-w-3xl text-xl text-white sm:text-2xl">
            Manage Invoices, Payments, Cash Flow and Partner Payouts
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
            Finance Cloud
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Bring Your Financial Operations into One Organised Workspace
          </h2>

          <div className="mt-6 space-y-4 text-base leading-8 text-muted-foreground">
            <p>
              Managing financial operations involves more than creating
              invoices and recording payments. Businesses also need to
              maintain transaction records, monitor outstanding amounts,
              coordinate payment follow-ups and manage commissions and
              partner payouts.
            </p>
            <p>
              When these activities are handled across different
              spreadsheets, documents and disconnected systems, keeping
              financial information organised can become difficult. Teams
              may spend additional time checking payment references,
              tracking overdue invoices and coordinating payout requests.
            </p>
            <p>
              DigiCRM-AI Finance Cloud provides a structured workspace for
              managing invoices, ledger entries, bank account information,
              cash flow tracking and partner payouts. It brings these
              financial activities together so businesses can maintain
              organised records and coordinate routine financial processes.
            </p>
            <p>
              With configurable fields, permissions and workspace settings,
              Finance Cloud can be aligned with the way your team manages
              financial information and responsibilities.
            </p>
            <p>
              From recording payment references to tracking overdue amounts
              and organising partner commissions, Finance Cloud supports a
              more structured approach to everyday financial administration.
            </p>
          </div>
        </div>
      </section>

      {/* Key capabilities */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Explore the capabilities
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Explore the Key Capabilities of Finance Cloud
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              DigiCRM-AI Finance Cloud brings together three core areas of
              financial management. These capabilities help businesses
              maintain visibility into important financial records and
              organise activities related to payments, collections and
              partner compensation.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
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
                    <span className="text-sm font-semibold tracking-widest text-primary">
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
        </div>
      </section>

      {/* Detailed modules */}
      {modules.map((module, index) => (
        <section
          key={module.number}
          className={
            index % 2 === 1
              ? "border-y bg-muted/20 py-16 md:py-20"
              : "py-16 md:py-20"
          }
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-4xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                Module {module.number}
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
                {module.title}: {module.subtitle}
              </h2>
              <p className="mt-6 leading-8 text-muted-foreground">
                {module.description}
              </p>
              <p className="mt-4 leading-8 text-muted-foreground">
                {module.intro}
              </p>
            </div>

            <div className="mt-9 grid gap-5 md:grid-cols-2">
              {module.areas.map((area) => {
                const Icon = area.icon;
                return (
                  <article
                    key={area.title}
                    className="rounded-2xl border bg-card p-6"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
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
              {module.why}
            </p>
          </div>
        </section>
      ))}

      {/* Configuration */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Workspace configuration
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Configure Finance Cloud Around Your Financial Processes
          </h2>
          <p className="mt-6 leading-8 text-muted-foreground">
            Financial processes vary depending on the size, structure and
            operating model of a business. An organisation managing a small
            number of invoices may have different requirements from a
            company coordinating collections and partner payouts across
            multiple teams.
          </p>
          <p className="mt-4 leading-8 text-muted-foreground">
            DigiCRM-AI Finance Cloud provides configurable fields,
            permissions and workspace settings to help businesses organise
            their financial workspace according to their processes.
          </p>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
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
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Everyday workflow */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Financial workflow
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              How Finance Cloud Supports Everyday Financial Operations
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              Finance Cloud brings together financial record management,
              overdue tracking and partner payout organisation. These
              capabilities support different stages of everyday financial
              administration.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {workflowSteps.map((step, index) => (
              <div
                key={step.title}
                className="flex gap-5 rounded-2xl border bg-card p-5 md:p-6"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {index + 1}
                </div>
                <div>
                  <h3 className="font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-7 leading-8 text-muted-foreground">
            This structured approach helps businesses organise different
            financial responsibilities within one workspace.
          </p>
        </div>
      </section>

      {/* Business types */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Who can use Finance Cloud
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Finance Cloud for Different Business Operations
          </h2>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {businessTypes.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border bg-card p-6"
            >
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Important capability clarification */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Important information
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Financial Records, Manual Entries and Integration Requirements
            </h2>
            <p className="mt-6 leading-8 text-muted-foreground">
              A clear understanding of how financial information is
              recorded is important when selecting a finance management
              platform.
            </p>
            <p className="mt-4 leading-8 text-muted-foreground">
              DigiCRM-AI Finance Cloud supports the organisation of
              invoices, UTR entries, bank account information, overdue
              alerts, follow-ups, commissions and payout requests.
            </p>
            <p className="mt-4 leading-8 text-muted-foreground">
              Payments and payouts are currently recorded manually with a
              reference. This means the financial workspace supports the
              recording and organisation of transaction information, rather
              than automatically processing payments or executing bank
              transfers.
            </p>
            <p className="mt-4 leading-8 text-muted-foreground">
              Similarly, messaging and external integrations require setup.
              WhatsApp currently uses click-to-send links.
            </p>
            <p className="mt-4 leading-8 text-muted-foreground">
              Understanding these distinctions helps businesses align
              Finance Cloud with their actual financial workflows and avoid
              assuming that record management is the same as automatic
              transaction processing.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="flex gap-3 rounded-xl border bg-card p-5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h3 className="font-semibold">Manual transaction records</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Payments and payouts are recorded manually with a
                  reference.
                </p>
              </div>
            </div>
            <div className="flex gap-3 rounded-xl border bg-card p-5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <h3 className="font-semibold">Integration setup required</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Messaging and external integrations require setup.
                  WhatsApp currently uses click-to-send links.
                </p>
              </div>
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
            Frequently Asked Questions About DigiCRM-AI Finance Cloud
          </h2>
          <p className="mt-4 text-muted-foreground">
            Learn more about invoices, transaction records, cash flow
            tracking and partner payouts.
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
                  aria-controls={`finance-cloud-faq-answer-${index}`}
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
                    id={`finance-cloud-faq-answer-${index}`}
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
            <Wallet className="h-7 w-7" />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">
            Organise Your Financial Operations with DigiCRM-AI
          </h2>

          <p className="mx-auto mt-5 max-w-3xl leading-8 text-muted-foreground">
            Financial administration depends on accurate records,
            organised follow-ups and clear processes for managing payments
            and partner-related activities.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            DigiCRM-AI Finance Cloud brings Payments and Ledger, Cash Flow
            Tracker and Partner Payouts into one workspace. Maintain
            invoice and transaction reference information, monitor overdue
            payment matters and organise commissions and payout requests
            through configurable financial workflows.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            Create a more structured approach to everyday financial
            operations with DigiCRM-AI Finance Cloud.
          </p>

          <div className="mt-8 flex justify-center">
            <DemoButton />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
