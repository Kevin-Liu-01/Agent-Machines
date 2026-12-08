/**
 * GET / POST /api/dashboard/admin/setup
 *
 * GET  -- returns the user's `PublicUserConfig` + the project owner's
 *         env-derived defaults. The wizard hydrates from this.
 * POST -- applies a partial wizard patch:
 *         { providerCredentials, cursorApiKey,
 *           draftAgentKind, draftProviderKind, draftSpec, draftModel,
 *           setupStep }
 *
 * Validation lives here so wire-shape errors land as 400s with a
 * useful message; storage is `setUserConfig` in clerk.ts.
 */

import { getEffectiveUserId } from "@/lib/user-config/identity";
import { daytonaCredentialsError } from "@/lib/user-config/daytona-credentials";

import {
	getUserConfig,
	setUserConfig,
} from "@/lib/user-config/clerk";
import {
	AGENT_KINDS,
	PROVIDER_KINDS,
	SETUP_STEPS,
	toPublicConfig,
	type AgentKind,
	type AiProviderKeys,
	type MachineSpec,
	type ProviderCredentials,
	type ProviderKind,
	type SetupStep,
} from "@/lib/user-config/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAgent(value: unknown): value is AgentKind {
	return typeof value === "string" && (AGENT_KINDS as ReadonlyArray<string>).includes(value);
}

function isProvider(value: unknown): value is ProviderKind {
	return (
		typeof value === "string" &&
		(PROVIDER_KINDS as ReadonlyArray<string>).includes(value)
	);
}

function isStep(value: unknown): value is SetupStep {
	return typeof value === "string" && (SETUP_STEPS as ReadonlyArray<string>).includes(value);
}

function asSpec(value: unknown): MachineSpec | null {
	if (!value || typeof value !== "object") return null;
	const v = value as Record<string, unknown>;
	const vcpu = Number(v.vcpu);
	const mem = Number(v.memoryMib);
	const stor = Number(v.storageGib);
	if (!Number.isFinite(vcpu) || vcpu < 1 || vcpu > 16) return null;
	if (!Number.isFinite(mem) || mem < 512 || mem > 65_536) return null;
	if (!Number.isFinite(stor) || stor < 5 || stor > 200) return null;
	return { vcpu, memoryMib: mem, storageGib: stor };
}

type CredsBody = {
	daytona?: { apiKey?: string; apiUrl?: string; target?: string };
	dedalus?: { apiKey?: string };
	e2b?: { apiKey?: string };
	sprites?: { apiKey?: string };
	vercel?: {
		token?: string;
		apiKey?: string;
		teamId?: string;
		projectId?: string;
	};
};

type AiKeysBody = {
	anthropic?: string;
	openai?: string;
	openrouter?: string;
	google?: string;
	vercelAiGateway?: string;
	custom?: { url?: string; key?: string; label?: string };
};

type SetupBody = {
	providerCredentials?: CredsBody;
	aiProviderKeys?: AiKeysBody;
	cursorApiKey?: string;
	draftAgentKind?: AgentKind;
	draftProviderKind?: ProviderKind;
	draftSpec?: MachineSpec;
	draftModel?: string;
	setupStep?: SetupStep;
};

function validateCreds(input: CredsBody): {
	ok: true;
	value: ProviderCredentials;
} | { ok: false; error: string; message: string } {
	const out: ProviderCredentials = {};
	if (input.daytona !== undefined) {
		const message = daytonaCredentialsError(input.daytona);
		if (message) return { ok: false, error: "invalid_daytona_credentials", message };
		const apiKey = input.daytona.apiKey?.trim();
		if (apiKey) out.daytona = { apiKey, apiUrl: input.daytona.apiUrl?.trim() || undefined, target: input.daytona.target?.trim() || undefined };
	}
	if (input.dedalus) {
		return { ok: false, error: "retired_provider", message: "This sandbox provider is retired. Choose Daytona, E2B, Sprites or Vercel Sandbox." };
	}
	if (input.e2b) {
		const k = (input.e2b.apiKey ?? "").trim();
		if (k) out.e2b = { apiKey: k };
	}
	if (input.sprites) {
		const k = (input.sprites.apiKey ?? "").trim();
		if (k) out.sprites = { apiKey: k };
	}
	if (input.vercel) {
		const token = (input.vercel.token ?? input.vercel.apiKey ?? "").trim();
		const teamId = (input.vercel.teamId ?? "").trim();
		const projectId = (input.vercel.projectId ?? "").trim();
		if (token || teamId || projectId) {
			if (!token || !teamId || !projectId) {
				return {
					ok: false,
					error: "incomplete_vercel_creds",
					message:
						"Vercel Sandbox needs an access token, team ID and project ID. Deployments on Vercel can use OIDC.",
				};
			}
			out.vercel = { token, teamId, projectId };
		}
	}
	return { ok: true, value: out };
}

export async function GET(): Promise<Response> {
	const userId = await getEffectiveUserId();
	if (!userId) {
		return Response.json({ error: "unauthorized" }, { status: 401 });
	}
	try {
		const config = await getUserConfig();
		return Response.json({
			config: toPublicConfig(config),
			defaults: {
				machineSpec: config.draftSpec,
				model: config.draftModel,
				hasOwnerDaytonaKey: Boolean(config.providers.daytona?.apiKey),
				hasOwnerCursorKey: Boolean(config.cursorApiKey),
				hasOwnerMachine: config.machines.length > 0,
			},
		});
	} catch (err) {
		const message = err instanceof Error ? err.message : "Could not read your setup. Try again.";
		return Response.json(
			{ error: "read_failed", message },
			{ status: 500 },
		);
	}
}

export async function POST(request: Request): Promise<Response> {
	const userId = await getEffectiveUserId();
	if (!userId) {
		return Response.json({ error: "unauthorized" }, { status: 401 });
	}

	let body: SetupBody;
	try {
		body = (await request.json()) as SetupBody;
	} catch {
		return Response.json({ error: "invalid_json" }, { status: 400 });
	}

	const patch: Parameters<typeof setUserConfig>[0] = {};

	if (body.providerCredentials) {
		const validated = validateCreds(body.providerCredentials);
		if (!validated.ok) {
			return Response.json(
				{ error: validated.error, message: validated.message },
				{ status: 400 },
			);
		}
		patch.providers = validated.value;
	}
	if (body.aiProviderKeys) {
		const ai: AiProviderKeys = {};
		const k = body.aiProviderKeys;
		if (k.anthropic?.trim()) ai.anthropic = k.anthropic.trim();
		if (k.openai?.trim()) ai.openai = k.openai.trim();
		if (k.openrouter?.trim()) ai.openrouter = k.openrouter.trim();
		if (k.google?.trim()) ai.google = k.google.trim();
		if (k.vercelAiGateway?.trim()) ai.vercelAiGateway = k.vercelAiGateway.trim();
		if (k.custom?.url?.trim() && k.custom?.key?.trim()) {
			ai.custom = {
				url: k.custom.url.trim(),
				key: k.custom.key.trim(),
				label: k.custom.label?.trim() || undefined,
			};
		}
		patch.aiProviderKeys = ai;
	}
	if (body.cursorApiKey !== undefined) {
		const v = String(body.cursorApiKey).trim();
		patch.cursorApiKey = v.length > 0 ? v : null;
	}
	if (body.draftAgentKind !== undefined) {
		if (!isAgent(body.draftAgentKind)) {
			return Response.json({ error: "invalid_agent_kind" }, { status: 400 });
		}
		patch.draftAgentKind = body.draftAgentKind;
	}
	if (body.draftProviderKind !== undefined) {
		if (!isProvider(body.draftProviderKind)) {
			return Response.json({ error: "invalid_provider_kind" }, { status: 400 });
		}
		patch.draftProviderKind = body.draftProviderKind;
	}
	if (body.draftSpec !== undefined) {
		const spec = asSpec(body.draftSpec);
		if (!spec) {
			return Response.json(
				{
					error: "invalid_machine_spec",
					message:
						"Use 1 to 16 vCPU, 512 to 65536 MiB of memory and 5 to 200 GiB of storage.",
				},
				{ status: 400 },
			);
		}
		patch.draftSpec = spec;
	}
	if (body.draftModel !== undefined) {
		const m = String(body.draftModel).trim();
		if (m.length > 0) patch.draftModel = m;
	}
	if (body.setupStep !== undefined) {
		if (!isStep(body.setupStep)) {
			return Response.json({ error: "invalid_setup_step" }, { status: 400 });
		}
		patch.setupStep = body.setupStep;
	}

	try {
		const next = await setUserConfig(patch);
		return Response.json({ config: toPublicConfig(next) });
	} catch (err) {
		const message = err instanceof Error ? err.message : "Could not save your setup. Try again.";
		return Response.json(
			{ error: "save_failed", message },
			{ status: 500 },
		);
	}
}
