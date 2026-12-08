import type { AgentKind, AgentMeta, AgentOperationModel } from "@/lib/types";

/**
 * Canonical agent metadata registry.
 *
 * Used by landing-page components, the dashboard setup wizard,
 * and the command-toggle panel. Agents are grouped by operation
 * model: autonomous agents have a built-in driver that wakes
 * them up on schedule; task-driven CLIs require per-task human
 * instruction but can be automated via headless command flags.
 */
export const AGENTS: ReadonlyArray<AgentMeta> = [
	{
		id: "hermes",
		name: "Hermes",
		by: "Nous Research",
		operationModel: "autonomous",
		tagline: "memory . cron . sessions . MCP-native",
		capabilities: "Hermes keeps persistent memory and session history, runs cron jobs, connects to MCP servers, starts subagents and searches past sessions with FTS5. It works with any OpenAI-compatible endpoint.",
		providerKeys: ["AI_GATEWAY_API_KEY", "OPENROUTER_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY"],
		providerOptions: [
			{ key: "AI_GATEWAY_API_KEY", label: "Vercel AI Gateway", hint: "preferred gateway with OIDC auth and provider failover, vercel.com/ai-gateway" },
			{ key: "OPENROUTER_API_KEY", label: "OpenRouter", hint: "fallback gateway to 200+ models" },
			{ key: "OPENAI_API_KEY", label: "OpenAI direct", hint: "platform.openai.com" },
			{ key: "ANTHROPIC_API_KEY", label: "Anthropic direct", hint: "console.anthropic.com" },
			{ key: "AI_GATEWAY_URL + AI_GATEWAY_KEY", label: "Any OpenAI-compatible", hint: "LiteLLM, Portkey, RelayPlane, self-hosted" },
		],
		installCmd: "curl -fsSL https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.sh | bash",
		runCmd: "hermes",
		headlessCmd: "hermes gateway",
		docsUrl: "https://hermes-agent.nousresearch.com/docs/",
		githubUrl: "https://github.com/NousResearch/hermes-agent",
		logoMark: "nous",
		serviceSlug: null,
		nativeToolNames: [
			"terminal", "read_file", "write_file", "patch", "search",
			"browser_navigate", "browser_click", "browser_type", "browser_snapshot", "browser_screenshot",
			"computer_use", "vision_analyze", "image_generate", "tts",
			"execute_code", "delegate_task", "cronjob",
			"skills_list", "skill_view", "memory", "session_search",
			"web_search", "web_extract",
		],
	},
	{
		id: "openclaw",
		name: "OpenClaw",
		by: "OpenClaw",
		operationModel: "autonomous",
		tagline: "computer use . browser . shell . vision",
		capabilities: "OpenClaw is an autonomous agent with browser, screenshot, shell, vision and computer use tools. Its gateway connects to Telegram, Slack and WhatsApp, with built-in skills and scheduling. It accepts any provider key.",
		providerKeys: ["AI_GATEWAY_API_KEY", "OPENROUTER_API_KEY", "ANTHROPIC_API_KEY", "OPENAI_API_KEY"],
		providerOptions: [
			{ key: "AI_GATEWAY_API_KEY", label: "Vercel AI Gateway", hint: "preferred gateway with OIDC auth and provider failover, vercel.com/ai-gateway" },
			{ key: "OPENROUTER_API_KEY", label: "OpenRouter", hint: "fallback gateway to 200+ models" },
			{ key: "ANTHROPIC_API_KEY", label: "Anthropic direct", hint: "console.anthropic.com" },
			{ key: "OPENAI_API_KEY", label: "OpenAI direct", hint: "platform.openai.com" },
			{ key: "AI_GATEWAY_URL + AI_GATEWAY_KEY", label: "Any OpenAI-compatible", hint: "LiteLLM, Portkey, self-hosted" },
		],
		installCmd: "npm install -g openclaw@latest",
		runCmd: "openclaw",
		headlessCmd: "openclaw gateway run",
		docsUrl: "https://documentation.openclaw.ai/",
		githubUrl: "https://github.com/openclaw/openclaw",
		logoMark: "openclaw",
		serviceSlug: null,
		nativeToolNames: [
			"terminal", "read_file", "write_file", "search",
			"browser_navigate", "browser_click", "browser_type", "browser_snapshot", "browser_screenshot",
			"computer_use", "vision_analyze",
			"web_search", "web_extract",
			"delegate_task", "cronjob",
			"skills_list", "skill_view", "memory",
		],
	},
	{
		id: "claude-code",
		name: "Claude Code",
		by: "Anthropic",
		operationModel: "task-driven",
		tagline: "edit repos . run shell . SDK . headless",
		capabilities: "Claude Code is a terminal coding agent that works across a whole repository and chains tool calls over many steps. The Agent SDK runs it headless from code. A cron job can run it with claude -p --dangerously-skip-permissions.",
		providerKeys: ["ANTHROPIC_API_KEY"],
		providerOptions: [
			{ key: "ANTHROPIC_API_KEY", label: "Anthropic API key", hint: "console.anthropic.com/settings/keys" },
			{ key: "claude auth login", label: "Anthropic subscription", hint: "Pro / Max / Team / Enterprise" },
		],
		installCmd: "curl -fsSL https://claude.ai/install.sh | bash",
		runCmd: "claude",
		headlessCmd: 'claude -p "task description"',
		docsUrl: "https://code.claude.com/docs/",
		githubUrl: "https://github.com/anthropics/claude-code",
		logoMark: "claudecode",
		serviceSlug: "anthropic",
		nativeToolNames: [
			"terminal", "read_file", "write_file", "patch", "search",
			"delegate_task", "cronjob",
			"skills_list", "skill_view",
			"web_search", "web_extract",
		],
	},
	{
		id: "codex",
		name: "Codex CLI",
		by: "OpenAI",
		operationModel: "task-driven",
		tagline: "ship tasks . sandbox . JSONL . CI",
		capabilities: "Codex is a terminal coding agent with sandbox isolation plus workspace-write and full-access modes. The codex exec command runs it non-interactively for CI and automation, with JSONL output that scripts can parse.",
		providerKeys: ["OPENAI_API_KEY"],
		providerOptions: [
			{ key: "OPENAI_API_KEY", label: "OpenAI API key", hint: "platform.openai.com/api-keys" },
			{ key: "codex login", label: "ChatGPT subscription", hint: "Plus / Pro / Business / Edu / Enterprise" },
		],
		installCmd: "npm install -g @openai/codex",
		runCmd: "codex",
		headlessCmd: 'codex exec "task description"',
		docsUrl: "https://developers.openai.com/codex/",
		githubUrl: "https://github.com/openai/codex",
		logoMark: "codex",
		serviceSlug: "openai",
		nativeToolNames: [
			"terminal", "read_file", "write_file", "patch", "search",
			"execute_code", "delegate_task",
			"web_search", "image_generate",
		],
	},
];

export const AGENT_KINDS: ReadonlyArray<AgentKind> = AGENTS.map((a) => a.id);

export function getAgentMeta(id: AgentKind): AgentMeta {
	const found = AGENTS.find((a) => a.id === id);
	if (!found) throw new Error(`Unknown agent kind: ${id}`);
	return found;
}

export function agentsByModel(model: AgentOperationModel): AgentMeta[] {
	return AGENTS.filter((a) => a.operationModel === model);
}

export const AUTONOMOUS_AGENTS = agentsByModel("autonomous");
export const TASK_DRIVEN_AGENTS = agentsByModel("task-driven");
