export type PublicIconName =
	| "activity"
	| "bar-chart"
	| "book"
	| "bot"
	| "boxes"
	| "braces"
	| "code"
	| "clock"
	| "cpu"
	| "database"
	| "file"
	| "git-branch"
	| "hard-drive"
	| "key"
	| "layers"
	| "life-buoy"
	| "message"
	| "mouse"
	| "newspaper"
	| "route"
	| "search"
	| "server"
	| "shield"
	| "terminal"
	| "zap";

export type MarketingMetric = {
	label: string;
	value: string;
	detail: string;
};

export type MarketingStep = {
	label: string;
	body: string;
};

export type ProductFeature = {
	slug: string;
	href: string;
	title: string;
	navTitle: string;
	description: string;
	longDescription: string;
	icon: PublicIconName;
	/** Page metadata only. */
	keywords: ReadonlyArray<string>;
	metrics: ReadonlyArray<MarketingMetric>;
	steps: ReadonlyArray<MarketingStep>;
	terminal: ReadonlyArray<string>;
};

export type AgentTemplate = {
	slug: string;
	href: string;
	title: string;
	navTitle: string;
	category: string;
	description: string;
	longDescription: string;
	icon: PublicIconName;
	runtime: string;
	modelPath: string;
	providerLane: string;
	loadout: ReadonlyArray<string>;
	metrics: ReadonlyArray<MarketingMetric>;
	workflow: ReadonlyArray<MarketingStep>;
};

export type ResourcePage = {
	slug: string;
	href: string;
	title: string;
	navTitle: string;
	description: string;
	icon: PublicIconName;
	sections: ReadonlyArray<MarketingStep>;
};

export const PRODUCT_FEATURES: ReadonlyArray<ProductFeature> = [
	{
		slug: "persistent-machines",
		href: "/product/persistent-machines",
		title: "Persistent machines",
		navTitle: "Persistent machines",
		description: "Save an agent's setup and workspace, then choose the provider that runs it.",
		longDescription:
			"A Worker saves the runtime, model, memory, environment and schedules. Agent Machines tracks the Worker's machine and its lifecycle operations. The provider decides which files and runtime state persist. Agent Machines does not back up files or guarantee uptime.",
		icon: "server",
		keywords: ["persistence", "runtime root", "logs", "cron", "artifacts"],
		metrics: [
			{ label: "Runtime root", value: "~/.agent-machines", detail: "Stored on the machine's disk" },
			{ label: "Providers", value: "4", detail: "Daytona, E2B, Sprites and Vercel Sandbox" },
			{ label: "Dashboard views", value: "7", detail: "Chat, terminal, logs, usage, cron, loadout and files" },
		],
		steps: [
			{ label: "Configure", body: "Choose a runtime and a model, then edit the memory and loadout." },
			{ label: "Run", body: "Choose a provider you have a key for, then launch the machine and check the launch status." },
			{ label: "Continue", body: "Return to the saved files and any session history the runtime keeps." },
		],
		terminal: [
			"saved configuration → runtime + model",
			"memory → persona + instructions + context",
			"compute → selected provider",
			"workspace → files + native history",
			"lifecycle → operation status",
		],
	},
	{
		slug: "model-routing",
		href: "/product/model-routing",
		title: "Model routes",
		navTitle: "Model routes",
		description: "Choose a model and its route separately from the machine that runs the agent.",
		longDescription:
			"Hosted Claude Code needs an Anthropic key and hosted Codex needs an OpenAI key. Hermes and OpenClaw can use Vercel AI Gateway, OpenRouter or another OpenAI-compatible endpoint. The direct SDK supports a different set of routes. The model you pick has to work with both the runtime and the route.",
		icon: "boxes",
		keywords: ["models", "BYOK", "OpenAI-compatible", "model routes"],
		metrics: [
			{ label: "Model choice", value: "Per Worker", detail: "Saved with each Worker" },
			{ label: "Keys", value: "Your own", detail: "From your model provider accounts" },
			{ label: "Compatibility", value: "Per runtime", detail: "Hosted and direct SDK routes differ" },
		],
		steps: [
			{ label: "Connect", body: "Add a model provider key in Settings." },
			{ label: "Choose", body: "Choose a model and a route that the runtime supports." },
			{ label: "Test", body: "Run a small task to check that the key and model work." },
		],
		terminal: [
			"hosted Claude Code → native Anthropic",
			"hosted Codex → native OpenAI",
			"hosted Hermes / OpenClaw → gateway or custom endpoint",
			"model → valid ID for that endpoint",
			"compute choice → configured separately",
		],
	},
	{
		slug: "isolation",
		href: "/product/isolation",
		title: "Runtime and account boundaries",
		navTitle: "Isolation",
		description: "Agent commands run on the provider's machine. Your account controls access to them.",
		longDescription:
			"Agent commands run inside the selected provider's sandbox. Your account controls access to saved Workers and machine operations. Standard configuration responses redact saved keys. The provider's isolation, the runtime's permissions and the keys you supply set the security boundary. A template does not set a safety policy.",
		icon: "shield",
		keywords: ["security", "isolation", "scoped env", "private keys", "provider boundary"],
		metrics: [
			{ label: "Saved keys", value: "Redacted", detail: "In standard configuration responses" },
			{ label: "Machine records", value: "Per account", detail: "Each account sees its own machines" },
			{ label: "Isolation", value: "Provider", detail: "Check the selected provider's sandbox" },
		],
		steps: [
			{ label: "Connect", body: "Add keys for the provider and model you plan to use." },
			{ label: "Limit", body: "Review the runtime's permissions. Give each service key only the access the task needs." },
			{ label: "Inspect", body: "Read the operations, command output and any session history." },
		],
		terminal: [
			"account → access to saved configurations",
			"provider → remote execution boundary",
			"runtime → native permissions and tools",
			"service keys → permissions you grant",
		],
	},
	{
		slug: "lifecycle",
		href: "/product/lifecycle",
		title: "Lifecycle controls",
		navTitle: "Lifecycle controls",
		description: "Launch, inspect, repair, move and stop machines where the provider supports it.",
		longDescription:
			"Each provider supports a different set of lifecycle operations. The dashboard uses one layout for every provider and shows only the controls the selected provider supports.",
		icon: "zap",
		keywords: ["lifecycle", "provision", "wake", "stream", "delete"],
		metrics: [
			{ label: "Providers", value: "4", detail: "One dashboard layout" },
			{ label: "Machine status", value: "Polled", detail: "The dashboard refreshes it" },
			{ label: "Controls", value: "Per provider", detail: "Only supported controls appear" },
		],
		steps: [
			{ label: "Save", body: "Save the runtime, provider, machine size and whether the machine should run." },
			{ label: "Control", body: "Wake, pause, stream output and run commands where the provider supports it." },
			{ label: "Recover", body: "Retry operations that expired or failed." },
		],
		terminal: [
			"request → recorded operation",
			"launch → install and readiness checks",
			"run → streamed command output",
			"sleep → supported providers only",
			"move → copies saved files, restarts processes",
		],
	},
	{
		slug: "snapshots-volumes",
		href: "/product/snapshots-volumes",
		title: "Persistent state and checkpoints",
		navTitle: "Persistent state",
		description: "Keep runtime state on disk across sleep and wake, with each provider's own checkpoints.",
		longDescription:
			"Each provider keeps state differently. E2B keeps memory and files when you pause it. Vercel Sandbox restores filesystem snapshots. Sprites keep their disk and suspend when idle. Daytona stop/start keeps files and ends running processes. The dashboard shows only the controls each provider supports.",
		icon: "git-branch",
		keywords: ["state", "checkpoints", "snapshots", "provider-specific", "artifacts"],
		metrics: [
			{ label: "State", value: "Files", detail: "Retention depends on the provider" },
			{ label: "Checkpoints", value: "Per provider", detail: "No cross-provider snapshot API" },
			{ label: "Artifacts", value: "Tracked", detail: "Files, outputs and reports" },
		],
		steps: [
			{ label: "Save", body: "Write runtime and app output under ~/.agent-machines." },
			{ label: "Checkpoint", body: "Use your provider's pause, resume or snapshot behavior." },
			{ label: "Inspect", body: "Find artifacts next to logs and usage in the dashboard." },
		],
		terminal: [
			"E2B → pause preserves memory and files",
			"Daytona → stop/start preserves files",
			"Vercel → filesystem snapshots",
			"Sprites → persistent disk, suspends when idle",
		],
	},
	{
		slug: "api",
		href: "/product/api",
		title: "SDK and API",
		navTitle: "SDK and API",
		description: "Use the TypeScript SDK with your own provider keys, or call the hosted API.",
		longDescription:
			"The MIT-licensed package has three entry points. createMux runs a runtime on a provider directly with your keys. AgentMachines creates and runs agents through the hosted API. AgentMachinesControlPlane manages desired state, with storage and runtime driver interfaces you can replace. Each entry point supports different configuration.",
		icon: "terminal",
		keywords: ["SDK", "API", "TypeScript", "MIT", "streaming", "control plane"],
		metrics: [
			{ label: "Direct SDK", value: "createMux", detail: "Runtime and provider adapters" },
			{ label: "Hosted client", value: "AgentMachines", detail: "Creates and runs agents over HTTP" },
			{ label: "Control plane", value: "WorkerSpec", detail: "Desired state and operations" },
		],
		steps: [
			{ label: "Choose", body: "Use the hosted client, or call your provider directly through createMux." },
			{ label: "Configure", body: "Add your keys and choose a runtime, model and provider." },
			{ label: "Run", body: "Stream events from the direct SDK, or wait for a hosted run's result." },
		],
		terminal: [
			"direct → createMux().create(...)",
			"stream → machine.run(prompt)",
			"hosted → new AgentMachines(...)",
			"state → AgentMachinesControlPlane",
		],
	},
];

const PROVIDER_CHOICE = "Daytona, E2B, Sprites or Vercel Sandbox";
const OPENAI_MODEL_ROUTE = "OpenAI API key and a supported model";
const GATEWAY_MODEL_ROUTE = "Vercel AI Gateway, OpenRouter or a direct provider key";

export const AGENT_TEMPLATES: ReadonlyArray<AgentTemplate> = [
	{
		slug: "code-reviewer",
		href: "/agents/code-reviewer",
		title: "Code Reviewer",
		navTitle: "Code Reviewer",
		category: "Engineering",
		description: "Codex starts with a review prompt and skills for checking diffs.",
		longDescription:
			"The template gives Codex a code review prompt and selected review skills. Add repository access, choose a model and a provider, then ask for findings in priority order. The template does not connect a repository or run a review on its own.",
		icon: "git-branch",
		runtime: "Codex",
		modelPath: OPENAI_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["code-review", "gstack-review", "deepsec", "rtfm", "cursor-bridge", "playwright"],
		metrics: [
			{ label: "Best for", value: "Diffs", detail: "Review and regression checks" },
			{ label: "Mode", value: "Task", detail: "One run per review" },
			{ label: "Output", value: "Findings", detail: "Severity and file references" },
		],
		workflow: [
			{ label: "Clone", body: "Attach the repository and branch to the Worker." },
			{ label: "Check", body: "Run tests, type checks, lint and targeted searches." },
			{ label: "Report", body: "Return findings in priority order with file references." },
		],
	},
	{
		slug: "coding-agent",
		href: "/agents/coding-agent",
		title: "Coding Agent",
		navTitle: "Coding Agent",
		category: "Engineering",
		description: "Codex starts with a coding prompt and skills to inspect a repository, change it and check the result.",
		longDescription:
			"The template gives Codex an implementation prompt and selected coding and verification skills. You supply the repository, service access, model and provider. Edit the instructions, then run a small task in the Console or the terminal.",
		icon: "code",
		runtime: "Codex",
		modelPath: OPENAI_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["closed-loop-development", "cursor-coding", "rtfm", "commit", "cursor-bridge", "playwright"],
		metrics: [
			{ label: "Best for", value: "Features", detail: "Small, scoped changes" },
			{ label: "Mode", value: "Task", detail: "You give instructions each run" },
			{ label: "State", value: "Files", detail: "Workspace output persists" },
		],
		workflow: [
			{ label: "Plan", body: "Read the repo and define the smallest valid change." },
			{ label: "Edit", body: "Patch files, run checks and capture the output." },
			{ label: "Hand off", body: "Summarize the changed files and how they were checked." },
		],
	},
	{
		slug: "deep-research",
		href: "/agents/deep-research",
		title: "Deep Research",
		navTitle: "Deep Research",
		category: "Research",
		description: "Hermes starts with a research prompt and skills that gather sources for cited briefs.",
		longDescription:
			"The template gives Hermes a research prompt that puts sources first, plus selected research skills. Set up the search services you want, write the question and ask the agent to save source notes and a cited brief. Search keys and connectors need their own setup.",
		icon: "search",
		runtime: "Hermes",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["agent-reach", "last30days", "read-and-review", "exa", "brave-search", "playwright"],
		metrics: [
			{ label: "Best for", value: "Briefs", detail: "Cited research reports" },
			{ label: "Mode", value: "Stateful", detail: "Follow-ups use saved context" },
			{ label: "Output", value: "Artifact", detail: "Source map and synthesis" },
		],
		workflow: [
			{ label: "Scope", body: "Define the question, what to exclude and how recent sources must be." },
			{ label: "Collect", body: "Search, extract and save source notes with their provenance." },
			{ label: "Write", body: "Write a report that ties each claim to a source." },
		],
	},
	{
		slug: "data-analyst",
		href: "/agents/data-analyst",
		title: "Data Analyst",
		navTitle: "Data Analyst",
		category: "Data",
		description: "Hermes starts with an analysis prompt, database skills and selected data connectors.",
		longDescription:
			"The template gives Hermes instructions to check queries and assumptions. It selects database skills, Supabase and memory entries. Add your data and set up connectors with limited access before you ask for analysis. Selecting a connector does not give the agent database access.",
		icon: "bar-chart",
		runtime: "Hermes",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["db", "db-write", "rtfm", "closed-loop-development", "supabase", "memory"],
		metrics: [
			{ label: "Best for", value: "Analysis", detail: "Questions about your data" },
			{ label: "Mode", value: "Guided", detail: "Limited to your connectors" },
			{ label: "Output", value: "Tables", detail: "Charts and files" },
		],
		workflow: [
			{ label: "Connect", body: "Attach a warehouse, file or MCP server with limited access." },
			{ label: "Query", body: "Run queries and checks you can explain." },
			{ label: "Save", body: "Save charts, tables and notes as artifacts." },
		],
	},
	{
		slug: "computer-use",
		href: "/agents/computer-use",
		title: "Computer Use",
		navTitle: "Computer Use",
		category: "Browser",
		description: "OpenClaw starts with a prompt for browser tasks and visual checks.",
		longDescription:
			"The template gives OpenClaw instructions to observe, act and check each step. Set up browser tools, accounts and permissions for your task. Pick a machine with enough resources for the runtime. It does not set up a desktop or guarantee safe behavior.",
		icon: "mouse",
		runtime: "OpenClaw",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["computer-use", "agent-browser", "playwright", "closed-loop-development", "cursor-bridge"],
		metrics: [
			{ label: "Best for", value: "Browser", detail: "Visual workflows" },
			{ label: "Mode", value: "Automation", detail: "Observe, click and verify" },
			{ label: "Output", value: "Screenshots", detail: "Snapshots and logs" },
		],
		workflow: [
			{ label: "Open", body: "Start a browser session on the machine." },
			{ label: "Act", body: "Navigate, click, type and check screenshots." },
			{ label: "Verify", body: "Save browser state, logs and captured artifacts." },
		],
	},
	{
		slug: "support-agent",
		href: "/agents/support-agent",
		title: "Support Agent",
		navTitle: "Support Agent",
		category: "Operations",
		description: "Hermes starts with a support prompt for triage, reply drafts and handoffs.",
		longDescription:
			"The template gives Hermes a prompt to read context, draft short replies and escalate when it is unsure. It selects Linear, Slack and Notion. Set up those services and your approval process before you give it customer work. The template does not create an inbox or subscribe to events.",
		icon: "life-buoy",
		runtime: "Hermes",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["linear", "slack", "read-and-review", "rtfm", "notion"],
		metrics: [
			{ label: "Best for", value: "Tickets", detail: "Triage and reply drafts" },
			{ label: "Mode", value: "Task", detail: "Add a schedule separately" },
			{ label: "Output", value: "Drafts", detail: "Replies and escalation notes" },
		],
		workflow: [
			{ label: "Read", body: "Pull the ticket context and relevant docs." },
			{ label: "Resolve", body: "Draft replies or run approved browser steps." },
			{ label: "Escalate", body: "Hand off uncertain cases with full context." },
		],
	},
	{
		slug: "runbook-operator",
		href: "/agents/runbook-operator",
		title: "Runbook Operator",
		navTitle: "Runbook Operator",
		category: "Infrastructure",
		description: "Hermes starts with a runbook prompt and operations skills.",
		longDescription:
			"The template gives Hermes instructions to follow a runbook, record each check and flag steps that are unclear or unsafe. Set up cloud access and permissions yourself. Approval steps in the prompt are guidance. Nothing enforces them. Review the runtime and service permissions before production work.",
		icon: "terminal",
		runtime: "Hermes",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["production-safety", "gh-fix-ci", "ci-cd-best-practices", "vercel", "datadog", "sentry"],
		metrics: [
			{ label: "Best for", value: "Runbooks", detail: "Repeatable ops tasks" },
			{ label: "Mode", value: "Scoped", detail: "You set the permissions" },
			{ label: "Output", value: "Notes", detail: "Checks and rollback steps" },
		],
		workflow: [
			{ label: "Load", body: "Attach the runbook, environment profile and cloud tools." },
			{ label: "Run", body: "Work through the steps with checkpoints and logs." },
			{ label: "Close", body: "Save outputs, risks and rollback notes." },
		],
	},
	{
		slug: "qa-browser",
		href: "/agents/qa-browser",
		title: "QA Browser",
		navTitle: "QA Browser",
		category: "Quality",
		description: "OpenClaw starts with a browser QA prompt and skills for testing flows and recording findings.",
		longDescription:
			"The template gives OpenClaw a prompt to walk through your app's flows and keep evidence. Set up browser tools and a test account, then give it the URL and scope. It selects QA skills. It does not test your app on its own or create a schedule.",
		icon: "activity",
		runtime: "OpenClaw",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["gstack-qa", "qa", "dogfood", "agent-browser", "playwright", "cursor-bridge"],
		metrics: [
			{ label: "Best for", value: "Flows", detail: "End-to-end product checks" },
			{ label: "Mode", value: "Task", detail: "Add a schedule separately" },
			{ label: "Output", value: "Evidence", detail: "Screenshots and console logs" },
		],
		workflow: [
			{ label: "Navigate", body: "Open the app and follow the target path." },
			{ label: "Observe", body: "Capture UI state, console warnings and artifacts." },
			{ label: "Report", body: "Return failures with repro steps and evidence." },
		],
	},
	{
		slug: "knowledge-curator",
		href: "/agents/knowledge-curator",
		title: "Knowledge Curator",
		navTitle: "Knowledge Curator",
		category: "Knowledge",
		description: "Hermes starts with a curation prompt and documentation skills for reusable notes.",
		longDescription:
			"The template gives Hermes instructions to keep sources and maintain long-lived notes. Add the documents, set up any external knowledge tools and adapt the memory bundle to your conventions. Selecting this template does not create a search index.",
		icon: "book",
		runtime: "Hermes",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["update-docs", "mintlify-mdx", "read-and-review", "rtfm", "notion", "memory"],
		metrics: [
			{ label: "Best for", value: "Memory", detail: "Reusable context" },
			{ label: "Mode", value: "Stateful", detail: "Sessions and notes persist" },
			{ label: "Output", value: "Docs", detail: "Curated files and indexes" },
		],
		workflow: [
			{ label: "Collect", body: "Read notes, docs, transcripts and artifacts." },
			{ label: "Organize", body: "Turn raw context into structured files." },
			{ label: "Index", body: "Update the memory bundle and search indexes." },
		],
	},
	{
		slug: "security-auditor",
		href: "/agents/security-auditor",
		title: "Security Auditor",
		navTitle: "Security Auditor",
		category: "Security",
		description: "Codex starts with a security review prompt plus threat modeling and code audit skills.",
		longDescription:
			"The template gives Codex a prompt to map trust boundaries and rank findings. Add the repository and a clear review scope, then set up any connected services. The skills guide the agent. Its output is not a security assessment and can miss issues.",
		icon: "shield",
		runtime: "Codex",
		modelPath: OPENAI_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["security-audit", "security-best-practices", "security-threat-model", "deepsec", "sentry"],
		metrics: [
			{ label: "Best for", value: "Audits", detail: "Focused risk review" },
			{ label: "Mode", value: "Task", detail: "You define the scope" },
			{ label: "Output", value: "Risks", detail: "Severity and fixes" },
		],
		workflow: [
			{ label: "Scope", body: "Define assets, trust boundaries and files to inspect." },
			{ label: "Review", body: "Search for risky config, dependencies and flows." },
			{ label: "Prioritize", body: "Rank issues by exploitability and impact." },
		],
	},
	{
		slug: "finance-analyst",
		href: "/agents/finance-analyst",
		title: "Finance Analyst",
		navTitle: "Finance Analyst",
		category: "Finance",
		description: "Hermes starts with an analysis prompt that shows source data, assumptions and reconciled totals.",
		longDescription:
			"The template gives Hermes instructions to show its assumptions and reconcile source data. Add files or set up the selected Stripe and Supabase connectors. Check the calculations yourself. The template is a prompt and a skill selection. It has not been verified for financial work.",
		icon: "database",
		runtime: "Hermes",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["db", "db-write", "read-and-review", "rtfm", "stripe", "supabase"],
		metrics: [
			{ label: "Best for", value: "Reports", detail: "Structured financial analysis" },
			{ label: "Mode", value: "Guided", detail: "Limited to your sources" },
			{ label: "Output", value: "Tables", detail: "Summaries and files" },
		],
		workflow: [
			{ label: "Load", body: "Attach exports, sheets or approved connectors." },
			{ label: "Analyze", body: "Check assumptions and build reconciled tables." },
			{ label: "Export", body: "Save the report and supporting calculations." },
		],
	},
	{
		slug: "growth-researcher",
		href: "/agents/growth-researcher",
		title: "Growth Researcher",
		navTitle: "Growth Researcher",
		category: "Growth",
		description: "Hermes starts with a source-first prompt plus research and writing skills for market briefs.",
		longDescription:
			"The template gives Hermes selected research, SEO and writing skills. Set up search services, define the market question and ask for a brief backed by sources. Edit the persona and writing instructions to fit your team before you use the output.",
		icon: "route",
		runtime: "Hermes",
		modelPath: GATEWAY_MODEL_ROUTE,
		providerLane: PROVIDER_CHOICE,
		loadout: ["agent-reach", "seo-audit", "content-strategy", "copywriting", "exa", "brave-search"],
		metrics: [
			{ label: "Best for", value: "Markets", detail: "Strategy backed by sources" },
			{ label: "Mode", value: "Stateful", detail: "Keeps a research trail" },
			{ label: "Output", value: "Briefs", detail: "Angles and evidence" },
		],
		workflow: [
			{ label: "Map", body: "Define segments, competitors and target questions." },
			{ label: "Collect", body: "Gather public sources and summarize what they show." },
			{ label: "Brief", body: "Write up findings, claims and next steps." },
		],
	},
];

const NAV_AGENT_SLUGS = [
	"code-reviewer",
	"coding-agent",
	"deep-research",
	"data-analyst",
	"computer-use",
	"support-agent",
] as const;

export const NAV_AGENT_TEMPLATES: ReadonlyArray<AgentTemplate> =
	NAV_AGENT_SLUGS.flatMap((slug) => {
		const template = AGENT_TEMPLATES.find((agent) => agent.slug === slug);
		return template ? [template] : [];
	});

export const RESOURCE_PAGES: ReadonlyArray<ResourcePage> = [
	{
		slug: "docs",
		href: "/docs",
		title: "Documentation",
		navTitle: "Documentation",
		description:
			"Start from a template or the TypeScript SDK, choose a runtime and a provider, then edit instructions and set up tools. The guides show how the parts connect and where support differs.",
		icon: "book",
		sections: [
			{ label: "Start", body: "Open a template, save your own setup or import createMux from the SDK." },
			{ label: "Customize", body: "Choose a runtime, model and provider that work together. Edit the memory documents and set up the tools your task needs." },
			{ label: "Reuse", body: "Your account keeps your setups. Copy or export memory as Markdown and adapt the MIT-licensed source. Full harness export and public sharing are not available yet." },
		],
	},
	{
		slug: "api-reference",
		href: "/api-reference",
		title: "API reference",
		navTitle: "API reference",
		description:
			"Look up the SDK exports and hosted endpoints that configure, run and inspect agents. The hosted client and the direct SDK need different setup.",
		icon: "braces",
		sections: [
			{ label: "Direct SDK", body: "createMux picks the runtime and provider adapters and returns a machine with streaming run and PTY methods. Install the provider's SDK and supply your own keys." },
			{ label: "Hosted client", body: "AgentMachines creates and runs a managed agent over HTTP. Create an API key in Settings and set the hosted base URL." },
			{ label: "Control plane", body: "WorkerSpec, a store and a runtime driver run lifecycle operations from a declared state. The default direct SDK driver does not apply hosted memory or profile settings." },
		],
	},
	{
		slug: "blog",
		href: "/blog",
		title: "Blog",
		navTitle: "Blog",
		description: "Posts will cover agent runtimes, providers and running many agents.",
		icon: "newspaper",
		sections: [],
	},
	{
		slug: "contact",
		href: "/contact",
		title: "Get help",
		navTitle: "Contact",
		description: "Open a GitHub issue about provider setup, security, templates or running agents in production.",
		icon: "message",
		sections: [],
	},
];

export function productFeatureBySlug(slug: string): ProductFeature | undefined {
	return PRODUCT_FEATURES.find((feature) => feature.slug === slug);
}

export function agentTemplateBySlug(slug: string): AgentTemplate | undefined {
	return AGENT_TEMPLATES.find((agent) => agent.slug === slug);
}

export function resourcePageBySlug(slug: string): ResourcePage | undefined {
	return RESOURCE_PAGES.find((page) => page.slug === slug);
}
