import { HARNESS, HARNESS_TOOLS_ANSWER, PRODUCT } from "@/lib/platform/harness";

/**
 * Single source of truth for site-level SEO/GEO/AEO data. Used by
 * `app/layout.tsx` (metadata + JSON-LD), `app/sitemap.ts`, `app/robots.ts`,
 * the FAQ section on the landing, and `public/llms.txt`.
 *
 * Every field that points to a URL uses an absolute URL so structured
 * data validators stop complaining and so OpenGraph / Twitter render
 * correctly even when the page is fetched by a crawler that doesn't
 * resolve relative paths.
 */

/** Compact separator for document titles and social metadata. */
export const TITLE_SEPARATOR = " | ";

export const SITE = {
	name: "Agent Machines",
	wordmark: "agent-machines",
	url: "https://www.agent-machines.dev",
	description:
		"Agent Machines is a set of open-source building blocks for agent harnesses. Pick an agent and a cloud machine, add tools and memory, then run its CLI in your browser.",
	longDescription:
		`${PRODUCT.summary} The machine can come from Daytona, E2B, Sprites or Vercel Sandbox. Models connect through Vercel AI Gateway, OpenRouter, native keys or a compatible endpoint, depending on the agent. The catalog lists ${HARNESS.skillCount} skills and ${HARNESS.mcpServerCount} MCP servers.`,
	tagline: PRODUCT.tagline,
	ogImage: "/opengraph-image?v=5",
	ogImageAlt:
		"An agent, a sandbox and a model route combine into one Agent Machines Worker.",
	aiSummary: PRODUCT.summary,
	twitterHandle: "@kevskgs",
	authorName: "Kevin Liu",
	authorUrl: "https://www.kevinliu.studio",
	// the profiles Kevin's portfolio (www.kevinliu.studio) lists, for the JSON-LD Person
	authorSameAs: ["https://github.com/Kevin-Liu-01", "https://x.com/kevskgs", "https://www.linkedin.com/in/kevin-liu-princeton"],
	githubRepo: "Kevin-Liu-01/agent-machines",
	githubUrl: "https://github.com/Kevin-Liu-01/agent-machines",
	keywords: [
		"persistent agent",
		"agent machine",
		"agent infrastructure",
		"Hermes agent",
		"OpenClaw agent",
		"Daytona sandboxes",
		"VM agent",
		"OpenAI-compatible chat completions",
		"agent fleet",
		"per-account agent",
		"MCP server",
		"optional Cursor SDK delegation",
		"agent memory",
		"agent sleep wake",
		"stateful agent",
		"sandbox agent",
		"AI agent runtime",
		"agent router",
		"sandbox router",
		"model router",
		"harness agnostic agent",
		"sandbox agnostic agent",
		"agent SDK",
		"persistent worker",
		"digital worker",
		"open source agent harness",
		"long-running agent",
		"modular agent building blocks",
		"agent worker",
		"agent observability",
		"agent loadout",
		"agent cron",
		"agent artifacts",
		"agent logs",
		"agent usage tracking",
		"browser agent console",
		"E2B agent",
		"Sprites.dev agent",
		"Vercel Sandbox agent",
		"Daytona agent",
	],
} as const;

export const LEGAL_EFFECTIVE_DATE = "May 8, 2026";

export type SiteConfig = typeof SITE;

/* ------------------------------------------------------------------ */
/* FAQ source -- mirrored on-page AND in JSON-LD per Princeton GEO    */
/* methods (FAQPage schema is one of the highest AI-citability boosts) */
/* ------------------------------------------------------------------ */

export type FaqEntry = {
	question: string;
	answer: string;
};

export const FAQ: ReadonlyArray<FaqEntry> = [
	{
		question: "Can I run several agents for different jobs?",
		answer:
			"Yes. Start each one from a template for coding, research, browser work or another job. A template suggests an agent, instructions and tools. Connect your keys and install the tools before you run it. One dashboard shows every machine with its terminal, files, logs and usage.",
	},
	{
		question: "What is Agent Machines?",
		answer: PRODUCT.summary,
	},
	{
		question: "How is this different from a chatbot?",
		answer:
			"A chatbot mostly answers messages. Agent Machines gives each agent its own machine with a terminal, files, logs, schedules, sessions and tools you install. The agent's state stays on that machine between requests.",
	},
	{
		question: "Which agents can I run?",
		answer:
			"Claude Code, Codex, Hermes and OpenClaw. You can use each agent's own CLI in a browser terminal or send it prompts from the dashboard. Tools, model options and session formats differ by agent. Picking an agent does not install every tool in the catalog.",
	},
	{
		question: "Which providers can host the machine?",
		answer:
			"Daytona, E2B, Sprites and Vercel Sandbox. When you stop and start a Daytona machine, it keeps its files and restarts its processes. E2B can pause and resume a machine. Sprites suspends idle machines on its own. Vercel resumes from filesystem snapshots. Each provider offers only the lifecycle and terminal actions it supports. Older benchmark results were measured on other providers, so they do not describe Daytona.",
	},
	{
		question: "How is this different from a sandbox like E2B or Daytona?",
		answer:
			"Those services supply the machine. Agent Machines adds the agent setup, editable instructions and memory, tool settings, terminals, files and logs. You can reuse and change the open-source adapters, so you do not have to build this layer yourself. Pause, snapshots and preview URLs work only where the provider supports them.",
	},
	{
		question: "How do I get my own machine today?",
		answer:
			"Sign in and add your provider and model keys in Settings. Open Studio, pick a template and save it. Saving a setup does not start a machine, so launch one when the setup looks right. You can also launch a workspace from the Overview page. Compute and model calls bill to your own accounts.",
	},
	{
		question: "What tools and skills can I add?",
		answer: HARNESS_TOOLS_ANSWER,
	},
	{
		question: "Is Cursor required?",
		answer:
			"No. Cursor is optional. It lets the agent hand code edits to Cursor through cursor-bridge and @cursor/sdk. Without CURSOR_API_KEY, the rest of the machine still runs, including chat, files, browser automation, skills, schedules, memory, saved files and provider controls.",
	},
	{
		question: "What is ~/.agent-machines?",
		answer:
			"~/.agent-machines is the folder that holds the Worker's settings, memory, skills, schedules, logs, chats and saved files. Each agent also keeps its own state folder. The ~ stands for the sandbox user's home folder, which is /home/daytona, /home/user, /home/sprite or /vercel/sandbox. Knowledge updates go to ~/.agent-machines/knowledge-source, which is separate from the Worker's project at ~/agent-machines.",
	},
	{
		question: "Which model providers can I use?",
		answer:
			"It depends on the agent and on how you run it. In the hosted dashboard, Claude Code needs Anthropic and Codex needs OpenAI. Hermes and OpenClaw try Vercel AI Gateway first and OpenRouter second, and they can also use a native key. The direct mux SDK has its own map. There, Claude Code and Codex accept native keys, OpenRouter or Vercel AI Gateway. Hermes uses Anthropic or OpenAI directly. A custom endpoint may not work with every agent.",
	},
	{
		question: "What happens when a machine sleeps?",
		answer:
			"It depends on the provider. Daytona keeps files through a stop and start and restarts processes. E2B can pause and resume. Sprites suspends idle machines on its own, and you cannot put one to sleep by hand. Vercel uses filesystem snapshots, and its sessions have a time limit. Moving files to another provider does not move process memory, and a native conversation may not resume as it was.",
	},
	{
		question: "Can I share or customize a setup?",
		answer: "You can fork the MIT-licensed source, reuse SDK config files, bring your own skills and export memory as Markdown. Importing or exporting a full runnable setup is not available yet. There is also no public marketplace and no installer that copies components into the app. The shadcn comparison describes how the source is meant to be used. Agent Machines does not integrate with shadcn.",
	},
	{
		question: "Where does my data live?",
		answer:
			"Agent Machines stores your provider and model keys privately for your account, along with Worker settings and history. Workspace files and agent state live on the sandbox in the user's home folder, including ~/.agent-machines. Your browser only receives redacted key and machine status.",
	},
];
