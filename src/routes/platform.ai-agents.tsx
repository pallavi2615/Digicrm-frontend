
import { useState } from "react";
import { defineRoute, Link } from "@/lib/router-compat";
import { SiteShell } from "@/components/site-shell";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Bot,
  Workflow,
  BookOpen,
  MessageSquareText,
  Settings2,
  ShieldCheck,
  Wrench,
  ListChecks,
  Headset,
  ShoppingBag,
  ReceiptText,
  Users,
  FileText,
  Globe,
  Sparkles,
  Activity,
  BrainCircuit,
  Database,
  LockKeyhole,
  ClipboardList,
  Building2,
} from "lucide-react";
import hero from "@/assets/dsa-hero.jpg";

export const Route = defineRoute("/platform/ai-agents")({
  component: AIAgentsPage,
});

const components = [
  {
    number: "01",
    icon: Bot,
    title: "Agent Builder",
    description:
      "Configure agents using instructions, knowledge, tools and task lists.",
    features: [
      "Agent instructions",
      "Knowledge configuration",
      "Tool access",
      "Task lists",
      "Agent permissions",
    ],
  },
  {
    number: "02",
    icon: ShoppingBag,
    title: "Agent Marketplace",
    description:
      "Access ready-made Support, Sales and Billing agents.",
    features: [
      "Support Agent",
      "Sales Agent",
      "Billing Agent",
      "Ready-made agent starting points",
    ],
  },
  {
    number: "03",
    icon: Workflow,
    title: "Workflow Builder",
    description:
      "Set up stage-triggered automations and monitor activity through run logs.",
    features: [
      "Stage-triggered automations",
      "Workflow execution",
      "Run logs",
      "Workflow monitoring",
    ],
  },
  {
    number: "04",
    icon: BookOpen,
    title: "Knowledge Base",
    description:
      "Organise FAQs, PDFs and website pages for individual workspaces.",
    features: [
      "FAQs",
      "PDF documents",
      "Website pages",
      "Workspace-based knowledge",
    ],
  },
  {
    number: "05",
    icon: MessageSquareText,
    title: "AI Assistant & Copilot",
    description:
      "Ask questions, draft messages and update CRM information.",
    features: [
      "Ask questions",
      "Draft messages",
      "Update CRM information",
    ],
  },
];

const builderFeatures = [
  {
    icon: Settings2,
    title: "Configure Agent Instructions",
    description:
      "Instructions establish the purpose and expected behaviour of an AI agent. They help define the context in which an agent operates and the tasks it is expected to support.",
    detail:
      "Businesses can configure instructions according to the responsibilities assigned to an agent and the processes it needs to follow.",
  },
  {
    icon: BookOpen,
    title: "Connect Relevant Knowledge",
    description:
      "AI agents need access to appropriate information to provide useful responses and support business activities. The Agent Builder allows teams to configure knowledge as part of an agent's setup.",
    detail:
      "This makes it possible to organise agents around the information relevant to their assigned responsibilities.",
  },
  {
    icon: Wrench,
    title: "Configure Tools and Task Lists",
    description:
      "Tools and task lists help define the resources and activities associated with an agent. Businesses can configure these elements according to the intended use of the agent and the requirements of the workspace.",
    detail:
      "The available permissions and settings determine how records and actions are accessed within the configured environment.",
  },
  {
    icon: LockKeyhole,
    title: "Manage Agent Access",
    description:
      "Agent configuration should reflect the access requirements of the business. DigiCRM-AI provides configurable permissions and workspace settings to help keep records and actions within authorised access.",
    detail:
      "Agent Builder gives businesses a structured way to configure AI agents around defined responsibilities, relevant knowledge and permitted tools.",
  },
];

const marketplaceAgents = [
  {
    icon: Headset,
    title: "Support Agent",
    description:
      "Customer support teams regularly handle enquiries, requests and questions about business products or services. A Support Agent can be configured to assist with support-related activities using relevant instructions and knowledge.",
    detail:
      "A properly maintained knowledge base is particularly important when the agent is expected to provide information about business policies, services or procedures.",
  },
  {
    icon: Users,
    title: "Sales Agent",
    description:
      "Sales teams manage enquiries, prospect information and customer communication throughout the sales journey. A Sales Agent provides a ready-made starting point for AI-assisted sales activities.",
    detail:
      "Its configuration can be aligned with the team's sales process, relevant information and permitted tools.",
  },
  {
    icon: ReceiptText,
    title: "Billing Agent",
    description:
      "Billing activities involve customer and transaction-related information that needs to be handled carefully. The Billing Agent provides a ready-made option for billing-related AI assistance.",
    detail:
      "Its use should reflect the information available in the workspace and the actions permitted through the configured environment.",
  },
];

const agentChecklist = [
  "The purpose and responsibilities of each agent",
  "Instructions relevant to the assigned tasks",
  "Knowledge sources required for its responses",
  "Tools available to the agent",
  "Permissions and workspace settings",
  "The information and actions within its authorised access",
];

const workflowFeatures = [
  {
    icon: Workflow,
    title: "Stage-Triggered Automations",
    paragraphs: [
      "Stage-triggered automation allows a workflow to be associated with a particular stage in a business process.",
      "For example, a business may organise activities around the stages of its sales pipeline or a customer service process. The specific actions available depend on the configured workflow and supported capabilities.",
    ],
  },
  {
    icon: Activity,
    title: "Workflow Execution Logs",
    paragraphs: [
      "Automation needs visibility. Run logs help teams review workflow activity and understand which configured processes have been executed.",
      "This provides a record that can support workflow monitoring and troubleshooting.",
    ],
  },
  {
    icon: Settings2,
    title: "Organise Workflows Around Business Processes",
    paragraphs: [
      "Different departments have different operational requirements. Sales teams may organise workflows around opportunities, while support teams may structure activities around service processes.",
      "A configurable workflow environment helps businesses align automation with the stages and requirements of their operations.",
    ],
  },
];

const knowledgeFeatures = [
  {
    icon: MessageSquareText,
    title: "FAQs",
    description:
      "Frequently asked questions provide structured answers to recurring customer and employee queries.",
    detail:
      "Businesses can organise relevant FAQs as knowledge resources so that AI-assisted responses can draw on approved information.",
  },
  {
    icon: FileText,
    title: "PDF Documents",
    description:
      "Business information often exists in documents such as product guides, policy documents, service information and internal reference material.",
    detail:
      "The Knowledge Base supports PDFs as a knowledge source, allowing businesses to organise relevant document-based information for their workspaces.",
  },
  {
    icon: Globe,
    title: "Website Pages",
    description:
      "Businesses may already publish important information on their websites.",
    detail:
      "The Knowledge Base supports website pages as a source of information for individual workspaces. This can help organise published business information alongside other knowledge resources.",
  },
];

const copilotFeatures = [
  {
    icon: BrainCircuit,
    title: "Ask Questions",
    paragraphs: [
      "Teams can use the AI Assistant to ask questions within the available CRM environment. This provides an AI-assisted way to interact with information and seek relevant answers.",
      "The usefulness of responses depends on the information available and the configured capabilities of the workspace.",
    ],
  },
  {
    icon: MessageSquareText,
    title: "Draft Messages",
    paragraphs: [
      "Preparing customer communication can take time, particularly when teams handle frequent enquiries and follow-ups.",
      "The AI Assistant can help draft messages, giving users a starting point for communication that can be reviewed and adapted to the situation.",
    ],
  },
  {
    icon: Database,
    title: "Update CRM Information",
    paragraphs: [
      "Maintaining CRM records is an important part of managing customer relationships and sales activities.",
      "The AI Assistant and Copilot include CRM update capabilities. The records and actions available depend on the configured tools and authorised permissions.",
    ],
  },
];

const aiJourney = [
  {
    title: "Define the Business Requirement",
    description:
      "Identify the activity that needs AI assistance. This could involve sales support, customer enquiries, billing-related assistance or a repeatable workflow.",
  },
  {
    title: "Select or Build an Agent",
    description:
      "Choose a relevant ready-made option from the Agent Marketplace or configure an agent using Agent Builder.",
  },
  {
    title: "Provide Instructions and Knowledge",
    description:
      "Define the agent's responsibilities and organise the relevant knowledge sources. FAQs, PDFs and website pages can be maintained through the Knowledge Base.",
  },
  {
    title: "Configure Tools and Permissions",
    description:
      "Set up the tools and task lists required for the agent. Configure permissions and workspace settings so that records and actions remain within authorised access.",
  },
  {
    title: "Configure Relevant Workflows",
    description:
      "Use Workflow Builder to organise stage-triggered automations around the business process.",
  },
  {
    title: "Use AI Assistance in CRM Activities",
    description:
      "Use AI Assistant and Copilot to ask questions, draft messages and update CRM information through the configured capabilities.",
  },
  {
    title: "Monitor Workflow Activity",
    description:
      "Review workflow run logs to maintain visibility into automation activity.",
  },
];

const businessFunctions = [
  {
    icon: Users,
    title: "Sales and Business Development",
    paragraphs: [
      "Sales teams manage enquiries, customer conversations, prospect information and opportunities. AI agents can be configured around sales-related responsibilities, while the AI Assistant can support message drafting and CRM updates.",
      "The ready-made Sales Agent provides a starting point for AI-assisted sales activities.",
    ],
  },
  {
    icon: Headset,
    title: "Customer Support",
    paragraphs: [
      "Support teams handle recurring questions and customer requests that often require access to accurate service information.",
      "The ready-made Support Agent can be configured with relevant instructions and approved knowledge. The Knowledge Base provides support for organising FAQs, PDFs and website pages.",
    ],
  },
  {
    icon: ReceiptText,
    title: "Billing and Finance Operations",
    paragraphs: [
      "Billing teams work with customer and transaction-related information. The ready-made Billing Agent provides an option for billing-related AI assistance, subject to the available knowledge, tools and permissions.",
      "Payment and payout entries are currently recorded manually with a reference. AI agent availability should not be interpreted as automatic payment processing or bank reconciliation.",
    ],
  },
  {
    icon: Workflow,
    title: "Operations Teams",
    paragraphs: [
      "Operations teams manage repeatable activities that may involve multiple stages and responsibilities.",
      "Workflow Builder supports stage-triggered automations and run logs, giving teams a way to organise and monitor configured processes.",
    ],
  },
  {
    icon: Building2,
    title: "Business Owners and Managers",
    paragraphs: [
      "Business owners and managers need to understand how AI is being used across their operations.",
      "Agent instructions, knowledge, tools, permissions and workflow logs provide important elements for organising AI-assisted business activities.",
    ],
  },
];

const responsibleAI = [
  {
    title: "Relevant knowledge",
    description:
      "Provide information that matches the agent's responsibilities.",
  },
  {
    title: "Approved information",
    description:
      "Publish and approve knowledge before relying on AI for policy-related answers.",
  },
  {
    title: "Defined instructions",
    description:
      "Clearly establish the purpose and expected behaviour of each agent.",
  },
  {
    title: "Appropriate tools",
    description:
      "Configure the tools required for the intended tasks.",
  },
  {
    title: "Authorised access",
    description:
      "Keep records and actions within the configured permissions.",
  },
  {
    title: "Workflow visibility",
    description:
      "Use run logs to monitor configured workflow activity.",
  },
];

const faqs = [
  {
    question: "What is DigiCRM-AI AI & Agents?",
    answer:
      "DigiCRM-AI AI & Agents is a platform area that brings together AI agent configuration, ready-made agents, workflow automation, knowledge management and AI-assisted CRM activities. It helps businesses organise AI around their operational requirements.",
  },
  {
    question: "What is an AI Agent Builder?",
    answer:
      "An AI Agent Builder is an environment for configuring AI agents according to specific business requirements. DigiCRM-AI Agent Builder includes instructions, knowledge, tools and task lists to help define how agents are configured.",
  },
  {
    question: "Does DigiCRM-AI provide ready-made AI agents?",
    answer:
      "Yes. The Agent Marketplace includes ready-made Support, Sales and Billing agents. Businesses can use these as starting points for AI-assisted activities across different business functions.",
  },
  {
    question: "What does the DigiCRM-AI Support Agent do?",
    answer:
      "The Support Agent is a ready-made agent option for customer support-related activities. Its configuration can use relevant instructions and approved knowledge to support the intended tasks.",
  },
  {
    question: "What is the Sales Agent used for?",
    answer:
      "The Sales Agent is a ready-made option for AI-assisted sales activities. Its intended use depends on the instructions, knowledge, tools and permissions configured for the agent.",
  },
  {
    question: "Does DigiCRM-AI include a Billing Agent?",
    answer:
      "Yes. The Agent Marketplace includes a ready-made Billing Agent for billing-related AI assistance. Its capabilities depend on the configured environment and authorised access.",
  },
  {
    question: "What is Workflow Builder in DigiCRM-AI?",
    answer:
      "Workflow Builder is a workflow automation component that supports stage-triggered automations. It also provides run logs, helping businesses monitor workflow activity.",
  },
  {
    question: "What are stage-triggered automations?",
    answer:
      "Stage-triggered automations are configured workflows associated with stages in a business process. They allow businesses to organise repeatable activities around relevant process stages.",
  },
  {
    question: "Can I monitor workflow execution?",
    answer:
      "DigiCRM-AI Workflow Builder includes run logs that provide visibility into workflow activity.",
  },
  {
    question: "What is the DigiCRM-AI Knowledge Base?",
    answer:
      "The Knowledge Base is a workspace-based knowledge management component that supports FAQs, PDF documents and website pages as information sources.",
  },
  {
    question: "Which knowledge sources does DigiCRM-AI support?",
    answer:
      "The Knowledge Base lists three types of sources: FAQs, PDFs and website pages. These can be organised for individual workspaces.",
  },
  {
    question: "Why does an AI agent need a knowledge base?",
    answer:
      "An AI agent needs relevant information to support business-specific questions and tasks. A knowledge base helps organise the information available to the agent. Policy-related AI answers require published, approved knowledge.",
  },
  {
    question: "What is AI Assistant and Copilot?",
    answer:
      "AI Assistant and Copilot is the AI assistance component of DigiCRM-AI. It supports asking questions, drafting messages and updating CRM information.",
  },
  {
    question: "Can AI Assistant help draft customer messages?",
    answer:
      "Yes. Drafting messages is one of the listed AI Assistant and Copilot capabilities. Users can use AI assistance to prepare message drafts for their communication needs.",
  },
  {
    question: "Can the AI Assistant update CRM records?",
    answer:
      "Yes. Updating CRM information is among the listed AI Assistant and Copilot capabilities. The available records and actions depend on configured tools and authorised permissions.",
  },
  {
    question: "Can businesses create agents for specific tasks?",
    answer:
      "Agent Builder allows businesses to configure agents using instructions, knowledge, tools and task lists. This provides a way to align agent configuration with specific business requirements.",
  },
  {
    question: "Can AI agents use business documents as knowledge?",
    answer:
      "The Knowledge Base supports PDFs, along with FAQs and website pages, as knowledge sources for individual workspaces.",
  },
  {
    question: "Does DigiCRM-AI support WhatsApp AI automation?",
    answer:
      "WhatsApp currently uses click-to-send links. This should not be confused with full WhatsApp Business API automation. Messaging and outside integrations require setup.",
  },
  {
    question: "Can AI agents process payments automatically?",
    answer:
      "The presence of a Billing Agent does not imply automatic payment processing. Payment and payout entries are currently recorded manually with a reference.",
  },
  {
    question: "Are AI policy answers automatically available?",
    answer:
      "No. AI policy answers require published, approved knowledge. Businesses need to ensure that the relevant information has been reviewed and published before relying on it for policy-related responses.",
  },
  {
    question: "How are AI agent permissions managed?",
    answer:
      "DigiCRM-AI allows businesses to configure permissions and workspace settings. These settings help keep records and actions within authorised access.",
  },
  {
    question: "What is the difference between an AI agent and an AI assistant?",
    answer:
      "An AI agent is configured around defined instructions, knowledge, tools and task lists for particular business responsibilities. The AI Assistant and Copilot supports users with activities such as asking questions, drafting messages and updating CRM information.",
  },
  {
    question: "Can workflow automation and AI agents be used together?",
    answer:
      "DigiCRM-AI provides both Agent Builder and Workflow Builder within its AI & Agents platform. They address different parts of the business process: agent configuration and stage-triggered workflow automation. The exact way they can be connected depends on the available configuration.",
  },
  {
    question: "Which businesses can use DigiCRM-AI AI & Agents?",
    answer:
      "Businesses that want to organise AI-assisted sales, support, billing and workflow activities can explore the platform's capabilities. Specific suitability depends on the processes, knowledge sources, tools and permissions required.",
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

function AIAgentsPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <SiteShell>
      {/* Hero */}
      <section className="website-hero relative min-h-[480px] overflow-hidden">
        <img
          src={hero}
          alt="AI-powered business automation and digital workspace"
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
            AI & Agents
          </h1>

          <p className="mt-7 max-w-3xl text-xl text-white sm:text-2xl">
            Build, Configure and Manage AI Agents with DigiCRM-AI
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
            AI & Agents
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Put AI to Work Across Your Business Operations
          </h2>

          <div className="mt-6 space-y-4 text-base leading-8 text-muted-foreground">
            <p>
              Businesses handle a wide range of repetitive activities every
              day, from answering routine questions and preparing customer
              messages to updating CRM records and managing workflow tasks.
              When these activities are handled manually across disconnected
              tools, teams can spend valuable time switching between systems
              and managing routine work.
            </p>
            <p>
              DigiCRM-AI AI & Agents brings AI agents, workflow automation,
              knowledge resources and CRM assistance into one connected
              workspace. It gives businesses a structured environment to
              configure AI agents, provide them with relevant knowledge,
              define the tools they can access and organise the tasks they
              are expected to perform.
            </p>
            <p>
              From ready-made Sales, Support and Billing agents to a
              configurable Agent Builder, the platform supports different
              AI-assisted business activities. Teams can also use the AI
              Assistant and Copilot to ask questions, draft messages and
              update CRM information.
            </p>
            <p>
              The objective is to make AI useful within everyday business
              processes, with the knowledge, tools, permissions and workspace
              settings configured around organisational requirements.
            </p>
          </div>
        </div>
      </section>

      {/* Five components */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Explore the platform
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Explore the AI & Agents Platform
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              DigiCRM-AI brings together five key components to support
              AI-assisted business operations:
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {components.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.number}
                  className="rounded-2xl border bg-card p-6 transition-shadow hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <p className="mt-5 text-xs font-semibold tracking-widest text-primary">
                    COMPONENT {item.number}
                  </p>
                  <h3 className="mt-2 text-xl font-bold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {item.description}
                  </p>
                  <ul className="mt-5 space-y-2">
                    {item.features.map((feature) => (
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
            Together, these components provide a structured approach to
            configuring AI capabilities and connecting them with business
            workflows.
          </p>
        </div>
      </section>

      {/* Agent Builder */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            01 / Agent Builder
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Agent Builder: Create AI Agents Around Your Business Requirements
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Every business has different processes, responsibilities and
              information requirements. A useful AI agent needs more than a
              general instruction. It needs relevant knowledge, access to
              appropriate tools and a clearly defined set of tasks.
            </p>
            <p>
              DigiCRM-AI Agent Builder provides a configurable environment
              where teams can set up agents using instructions, knowledge,
              tools and task lists.
            </p>
            <p>
              Businesses can define what an agent is expected to do, provide
              the information it should use and configure the tools available
              within its workspace. Permissions and workspace settings help
              align agent access with organisational requirements.
            </p>
            <p>
              This allows businesses to configure agents around specific
              operational needs rather than relying on a single generic
              assistant for every activity.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {builderFeatures.map((feature) => {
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
                <p className="mt-4 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {feature.detail}
                </p>
              </article>
            );
          })}
        </div>

        <p className="mt-8 rounded-xl border bg-muted/20 p-5 text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">Why it matters: </strong>
          Agent Builder gives businesses a structured way to configure AI
          agents around defined responsibilities, relevant knowledge and
          permitted tools.
        </p>
      </section>

      {/* Agent Marketplace */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              02 / Agent Marketplace
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Agent Marketplace: Access Ready-Made Business Agents
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Not every business needs to begin by configuring an AI agent
                from scratch. Some teams have recurring requirements that
                can be addressed through ready-made agent options.
              </p>
              <p>
                DigiCRM-AI Agent Marketplace includes ready-made agents for
                Support, Sales and Billing. These provide starting points for
                AI-assisted activities across important business functions.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {marketplaceAgents.map((agent) => {
              const Icon = agent.icon;

              return (
                <article
                  key={agent.title}
                  className="rounded-2xl border bg-card p-6"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{agent.title}</h3>
                  <p className="mt-4 text-sm leading-7 text-muted-foreground">
                    {agent.description}
                  </p>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {agent.detail}
                  </p>
                </article>
              );
            })}
          </div>

          <article className="mt-6 rounded-2xl border bg-card p-6 md:p-8">
            <h3 className="text-xl font-bold">
              Configure Agents for Your Business
            </h3>
            <p className="mt-3 leading-8 text-muted-foreground">
              Ready-made agents provide a starting point, but their usefulness
              depends on how they are configured.
            </p>
            <p className="mt-5 text-sm font-semibold text-foreground">
              Businesses should consider:
            </p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {agentChecklist.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t pt-5 text-sm leading-7 text-muted-foreground">
              <strong className="text-foreground">Why it matters: </strong>
              The Agent Marketplace helps teams explore ready-made AI agent
              options for different business functions without treating every
              use case as an identical AI workflow.
            </p>
          </article>
        </div>
      </section>

      {/* Workflow Builder */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            03 / Workflow Builder
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Workflow Builder: Automate Stage-Triggered Business Processes
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              Many business activities follow a predictable sequence. A new
              lead enters the sales pipeline, a customer request reaches a
              particular stage or a record progresses through an established
              business process.
            </p>
            <p>
              These events can provide the basis for configured workflow
              automation.
            </p>
            <p>
              DigiCRM-AI Workflow Builder supports stage-triggered automations
              and provides run logs to monitor workflow activity. This helps
              businesses organise repeatable processes around defined stages
              and maintain visibility into workflow execution.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {workflowFeatures.map((feature) => {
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

        <p className="mt-8 rounded-xl border bg-muted/20 p-5 text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">Why it matters: </strong>
          Workflow Builder helps reduce dependence on manually coordinating
          every repeatable process and provides run logs for greater
          visibility into automation activity.
        </p>
      </section>

      {/* Knowledge Base */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              04 / Knowledge Base
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Knowledge Base: Give AI Agents Relevant Business Information
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                AI agents are only as useful as the information available to
                them. When agents need to answer questions about business
                policies, services, products or procedures, they require access
                to relevant and approved information.
              </p>
              <p>
                DigiCRM-AI Knowledge Base allows businesses to organise FAQs,
                PDFs and website pages for individual workspaces.
              </p>
              <p>
                These knowledge sources help provide context for AI-assisted
                interactions and allow businesses to organise information
                around their operational requirements.
              </p>
            </div>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {knowledgeFeatures.map((feature) => {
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
                    {feature.detail}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <article className="rounded-2xl border bg-card p-6">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-bold">
                  Workspace-Based Knowledge Organisation
                </h3>
              </div>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                Different teams may need access to different information.
                Organising knowledge sources by workspace helps businesses
                maintain relevant information for their operational
                environment.
              </p>
            </article>

            <article className="rounded-2xl border bg-card p-6">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-bold">
                  Approved Knowledge for Policy Answers
                </h3>
              </div>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                AI-generated policy answers require published, approved
                knowledge. Businesses should ensure that relevant information
                is reviewed and published before relying on an AI agent to
                respond to policy-related questions.
              </p>
            </article>
          </div>

          <p className="mt-8 rounded-xl border bg-card p-5 text-sm leading-7 text-muted-foreground">
            <strong className="text-foreground">Why it matters: </strong>
            A structured knowledge base helps provide AI agents with relevant
            business context and supports more consistent information
            handling.
          </p>
        </div>
      </section>

      {/* AI Assistant and Copilot */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            05 / AI Assistant & Copilot
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            AI Assistant & Copilot: Support Everyday CRM Activities
          </h2>
          <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
            <p>
              AI assistance can be useful beyond dedicated agents and
              automated workflows. Sales, support and operations teams often
              need help understanding information, preparing communication
              and working with CRM records.
            </p>
            <p>
              DigiCRM-AI AI Assistant and Copilot supports three key
              activities: asking questions, drafting messages and updating
              CRM information.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {copilotFeatures.map((feature) => {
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

        <p className="mt-8 rounded-xl border bg-muted/20 p-5 text-sm leading-7 text-muted-foreground">
          <strong className="text-foreground">Why it matters: </strong>
          AI Assistant and Copilot bring AI support into everyday CRM
          activities, helping teams work with information, prepare messages
          and maintain records.
        </p>
      </section>

      {/* Components work together */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Connected AI environment
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              How the AI & Agents Components Work Together
            </h2>
            <p className="mt-6 leading-8 text-muted-foreground">
              The five components address different parts of an AI-assisted
              business environment. Their value comes from how businesses
              configure them around their processes.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {aiJourney.map((step, index) => (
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
            This approach helps businesses organise AI around defined business
            requirements instead of treating it as a standalone chatbot or
            disconnected tool.
          </p>
        </div>
      </section>

      {/* Business functions */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-20">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Business applications
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            AI & Agents Across Different Business Functions
          </h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {businessFunctions.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="rounded-2xl border bg-card p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
                <div className="mt-4 space-y-3 text-sm leading-7 text-muted-foreground">
                  {item.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Responsible AI */}
      <section className="border-y bg-muted/20 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Responsible AI usage
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Knowledge, Permissions and Responsible AI Usage
            </h2>
            <div className="mt-6 space-y-4 leading-8 text-muted-foreground">
              <p>
                Introducing AI into business operations requires more than
                selecting an agent. Businesses need to understand what
                information the agent uses, which tools it can access and
                which actions it is configured to perform.
              </p>
              <p>
                DigiCRM-AI provides configurable instructions, knowledge,
                tools, task lists, permissions and workspace settings to help
                businesses organise their AI environment.
              </p>
              <p>
                A well-configured AI environment should account for the
                following:
              </p>
            </div>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {responsibleAI.map((item) => (
              <article
                key={item.title}
                className="rounded-xl border bg-card p-5"
              >
                <div className="flex items-center gap-2">
                  <Check className="h-5 w-5 shrink-0 text-primary" />
                  <h3 className="font-semibold">{item.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>
              </article>
            ))}
          </div>

          <p className="mt-8 leading-8 text-muted-foreground">
            These considerations help businesses approach AI adoption with
            greater clarity and control.
          </p>
        </div>
      </section>

      {/* FAQs */}
      <section className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Frequently asked questions
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
            Frequently Asked Questions About DigiCRM-AI AI & Agents
          </h2>
          <p className="mt-4 text-muted-foreground">
            Find answers to common questions about AI agents, workflow
            automation and AI-assisted CRM activities.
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
                  aria-controls={`ai-agents-faq-answer-${index}`}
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
                    id={`ai-agents-faq-answer-${index}`}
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
            <BrainCircuit className="h-7 w-7" />
          </div>

          <h2 className="mt-6 text-3xl font-bold tracking-tight md:text-4xl">
            Build a More Structured AI-Powered Business Environment
          </h2>

          <p className="mx-auto mt-5 max-w-3xl leading-8 text-muted-foreground">
            AI becomes more useful when it is connected to the information and
            processes that teams work with every day.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            DigiCRM-AI AI & Agents brings agent configuration, ready-made
            business agents, workflow automation, knowledge resources and
            AI-assisted CRM activities into one workspace.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8 text-muted-foreground">
            Configure agents around defined responsibilities, organise
            approved knowledge, set up relevant tools and permissions, and
            monitor workflow activity through run logs. Give your teams a
            structured environment to introduce AI into everyday business
            operations.
          </p>

          <div className="mt-8 flex justify-center">
            <DemoButton />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
