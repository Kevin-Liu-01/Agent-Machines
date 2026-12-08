/**
 * GET / POST /api/dashboard/admin/settings
 *
 * Full account configuration surface. Onboarding writes the first
 * draft; this route lets the user update durable provider, gateway,
 * agent, environment, bootstrap, and custom loadout settings later.
 *
 * Terminal compatibility: if the active machine has
 * `/home/machine/.agent-machines/settings.json`, POST `{ syncFromMachine: true }`
 * imports the same shape from disk, so config edited from the terminal
 * can be reflected back into the UI.
 */

import { auth } from "@clerk/nextjs/server";
import { isRemovedDedalusRouter } from "@/lib/agents/upstreams";
import { readTextFile, withActiveMachine } from "@/lib/storage/machine-fs";
import { getUserConfig, setUserConfig } from "@/lib/user-config/clerk";
import { getEffectiveUserId } from "@/lib/user-config/identity";
import { daytonaCredentialsError } from "@/lib/user-config/daytona-credentials";
import { parseCredentialRemoval } from "@/lib/user-config/credential-removal";
import { removeSavedCredentialsForUser } from "@/lib/user-config/remove-credentials";
import {
	DEFAULT_MODEL,
	toPublicConfig,
	type AiProviderKeys,
	type BootstrapPreset,
	type CustomLoadoutEntry,
	type EnvironmentProfile,
	type GatewayProfile,
	type LoadoutSource,
	type ProviderCredentials,
} from "@/lib/user-config/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type SettingsBody = Partial<{
	providers: ProviderCredentials;
	aiProviderKeys: AiProviderKeys;
	cursorApiKey: string | null;
	gatewayProfiles: Array<Partial<GatewayProfile>>;
	environmentProfiles: Array<Partial<EnvironmentProfile>>;
	bootstrapPresets: BootstrapPreset[];
	customLoadout: CustomLoadoutEntry[];
	loadoutSources: LoadoutSource[];
	syncFromMachine: boolean;
}>;

export async function GET(): Promise<Response> {
	const userId = await getEffectiveUserId();
	if (!userId) {
		return Response.json({ error: "unauthorized" }, { status: 401 });
	}
	try {
		const config = await getUserConfig();
		return Response.json({
			config: toPublicConfig(config),
			secretStatus: {
				gatewayProfiles: Object.fromEntries(
					config.gatewayProfiles.map((profile) => [profile.id, Boolean(profile.apiKey)]),
				),
				environmentProfiles: Object.fromEntries(
					config.environmentProfiles.map((profile) => [
						profile.id,
						Object.keys(profile.vars).length,
					]),
				),
			},
		});
	} catch (err) {
		const message = err instanceof Error ? err.message : "Could not read settings. Try again.";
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
	try {
		const current = await getUserConfig();
		const input = (await request.json().catch(() => ({}))) as SettingsBody;
		let body = input;
		if (input.syncFromMachine) {
			try {
				body = await readMachineSettings();
			} catch (err) {
				return Response.json(
					{
						error: "machine_settings_unavailable",
						message:
							err instanceof Error
								? err.message
								: "Could not read settings.json from the machine.",
					},
					{ status: 502 },
				);
			}
		}
		if (body.gatewayProfiles?.some((profile) => isRemovedDedalusRouter(profile))) {
			return Response.json(
				{
					error: "unsupported_gateway",
					message:
						"This model gateway is no longer supported. Use Vercel AI Gateway, OpenRouter or another supported OpenAI-compatible endpoint.",
				},
				{ status: 400 },
			);
		}

		const patch: Parameters<typeof setUserConfig>[0] = {};
		if (body.providers) {
			if (body.providers.dedalus) return Response.json({ error: "retired_provider", message: "This sandbox provider is retired. Choose Daytona, E2B, Sprites or Vercel Sandbox." }, { status: 400 });
			if (body.providers.daytona !== undefined) {
				const message = daytonaCredentialsError(body.providers.daytona);
				if (message) return Response.json({ error: "invalid_daytona_credentials", message }, { status: 400 });
			}
			patch.providers = mergeProviderCredentials(body.providers, current.providers);
		}
		if (body.aiProviderKeys) {
			patch.aiProviderKeys = mergeAiProviderKeys(
				body.aiProviderKeys,
				current.aiProviderKeys,
			);
		}
		if (body.cursorApiKey !== undefined) {
			patch.cursorApiKey = body.cursorApiKey;
		}
		if (body.gatewayProfiles) {
			patch.gatewayProfiles = body.gatewayProfiles.map((profile) =>
				mergeGatewayProfile(profile, current.gatewayProfiles),
			);
		}
		if (body.environmentProfiles) {
			patch.environmentProfiles = body.environmentProfiles.map((profile) =>
				mergeEnvironmentProfile(profile, current.environmentProfiles),
			);
		}
		if (body.bootstrapPresets) patch.bootstrapPresets = body.bootstrapPresets;
		if (body.customLoadout) patch.customLoadout = body.customLoadout;
		if (body.loadoutSources) patch.loadoutSources = body.loadoutSources;

		const next = await setUserConfig(patch);
		return Response.json({ config: toPublicConfig(next) });
	} catch (err) {
		const message = err instanceof Error ? err.message : "Could not save settings. Try again.";
		return Response.json(
			{ error: "save_failed", message },
			{ status: 500 },
		);
	}
}

/** Explicit removal of selected saved account copies, never vendor revocation. */
export async function DELETE(request: Request): Promise<Response> {
	const headers = { "Cache-Control": "private, no-store" };
	let userId: string | null = null;
	try { userId = (await auth()).userId; } catch { /* No SDK/dev/admin fallback. */ }
	if (!userId) return Response.json({ error: "unauthorized" }, { status: 401, headers });
	const credentials = parseCredentialRemoval(await request.json().catch(() => null));
	if (!credentials) {
		return Response.json({ error: "invalid_credentials", message: "Select one or more supported saved credentials to remove." }, { status: 400, headers });
	}
	try {
		return Response.json(await removeSavedCredentialsForUser(userId, credentials), { headers });
	} catch {
		// Do not return provider keys, metadata, or Clerk exception details.
		return Response.json({ error: "credential_removal_unverified", message: "Could not verify that the credential was removed. Refresh Settings before you try again." }, { status: 503, headers });
	}
}

async function readMachineSettings(): Promise<SettingsBody> {
	const config = await getUserConfig();
	const handle = await withActiveMachine(config.activeMachineId);
	if ("ok" in handle) {
		throw new Error(handle.message);
	}
	const text = await readTextFile(
		`${handle.storage.appDataRoot}/settings.json`,
		handle.storage,
	);
	if (!text) return {};
	const parsed = JSON.parse(text) as SettingsBody;
	return parsed;
}

function mergeGatewayProfile(
	partial: Partial<GatewayProfile>,
	current: GatewayProfile[],
): GatewayProfile {
	const existing = current.find((profile) => profile.id === partial.id);
	const now = new Date().toISOString();
	const id = partial.id ?? existing?.id ?? crypto.randomUUID();
	return {
		id,
		name: clean(partial.name) ?? existing?.name ?? id,
		kind: partial.kind ?? existing?.kind ?? "openai-compatible",
		model: clean(partial.model) ?? existing?.model ?? DEFAULT_MODEL,
		baseUrl:
			clean(partial.baseUrl ?? undefined) ?? existing?.baseUrl ?? null,
		apiKey: clean(partial.apiKey ?? undefined) ?? existing?.apiKey ?? null,
		createdAt: partial.createdAt ?? existing?.createdAt ?? now,
		updatedAt: now,
	};
}

function mergeEnvironmentProfile(
	partial: Partial<EnvironmentProfile>,
	current: EnvironmentProfile[],
): EnvironmentProfile {
	const existing = current.find((profile) => profile.id === partial.id);
	const now = new Date().toISOString();
	const id = partial.id ?? existing?.id ?? crypto.randomUUID();
	return {
		id,
		name: partial.name ?? existing?.name ?? id,
		vars: partial.vars ?? existing?.vars ?? {},
		createdAt: partial.createdAt ?? existing?.createdAt ?? now,
		updatedAt: now,
	};
}

function clean(value: string | undefined): string | undefined {
	const trimmed = typeof value === "string" ? value.trim() : undefined;
	return trimmed ? trimmed : undefined;
}

function mergeProviderCredentials(
	partial: ProviderCredentials,
	current: ProviderCredentials,
): ProviderCredentials {
	const next: ProviderCredentials = {};
	if (partial.daytona || current.daytona) {
		const apiKey = clean(partial.daytona?.apiKey) ?? current.daytona?.apiKey;
		const apiUrl = clean(partial.daytona?.apiUrl) ?? current.daytona?.apiUrl;
		const target = clean(partial.daytona?.target) ?? current.daytona?.target;
		if (apiKey) next.daytona = { apiKey, ...(apiUrl ? { apiUrl } : {}), ...(target ? { target } : {}) };
	}
	if (partial.dedalus || current.dedalus) {
		const apiKey = clean(partial.dedalus?.apiKey) ?? current.dedalus?.apiKey;
		const baseUrl = clean(partial.dedalus?.baseUrl) ?? current.dedalus?.baseUrl;
		if (apiKey || baseUrl) next.dedalus = { apiKey: apiKey ?? "", ...(baseUrl ? { baseUrl } : {}) };
	}
	if (partial.e2b || current.e2b) {
		const apiKey = clean(partial.e2b?.apiKey) ?? current.e2b?.apiKey;
		if (apiKey) next.e2b = { apiKey };
	}
	if (partial.sprites || current.sprites) {
		const apiKey = clean(partial.sprites?.apiKey) ?? current.sprites?.apiKey;
		if (apiKey) next.sprites = { apiKey };
	}
	if (partial.vercel || current.vercel) {
		const token = clean(partial.vercel?.token) ?? current.vercel?.token;
		const teamId = clean(partial.vercel?.teamId) ?? current.vercel?.teamId;
		const projectId = clean(partial.vercel?.projectId) ?? current.vercel?.projectId;
		if (token && teamId && projectId) next.vercel = { token, teamId, projectId };
	}
	return next;
}

function mergeAiProviderKeys(
	partial: AiProviderKeys,
	current: AiProviderKeys,
): AiProviderKeys {
	const next: AiProviderKeys = {};
	const anthropic = clean(partial.anthropic) ?? current.anthropic;
	const openai = clean(partial.openai) ?? current.openai;
	const openrouter = clean(partial.openrouter) ?? current.openrouter;
	const google = clean(partial.google) ?? current.google;
	const vercelAiGateway =
		clean(partial.vercelAiGateway) ?? current.vercelAiGateway;
	if (anthropic) next.anthropic = anthropic;
	if (openai) next.openai = openai;
	if (openrouter) next.openrouter = openrouter;
	if (google) next.google = google;
	if (vercelAiGateway) next.vercelAiGateway = vercelAiGateway;

	if (partial.custom || current.custom) {
		const url = clean(partial.custom?.url) ?? current.custom?.url;
		const key = clean(partial.custom?.key) ?? current.custom?.key;
		const label = clean(partial.custom?.label) ?? current.custom?.label;
		if (url && key) next.custom = { url, key, ...(label ? { label } : {}) };
	}

	return next;
}
