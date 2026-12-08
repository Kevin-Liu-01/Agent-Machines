const DAYTONA_FIELD_LABEL = { apiKey: "API key", apiUrl: "API URL", target: "target" } as const;

/** Validate nonsecret connection settings without ever echoing submitted keys. */
export function daytonaCredentialsError(input: unknown): string | null {
	if (!input || typeof input !== "object" || Array.isArray(input)) return "Daytona credentials must be an object.";
	const fields = input as Record<string, unknown>;
	for (const name of ["apiKey", "apiUrl", "target"] as const) {
		if (fields[name] !== undefined && (typeof fields[name] !== "string" || fields[name].length > 4096)) return `Enter a valid Daytona ${DAYTONA_FIELD_LABEL[name]}.`;
	}
	const url = typeof fields.apiUrl === "string" ? fields.apiUrl.trim() : "";
	if (url) {
		try {
			const parsed = new URL(url);
			if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash) return "Use an HTTPS Daytona API URL with no credentials, query parameters or fragment.";
		} catch { return "Enter a valid Daytona API URL."; }
	}
	const target = typeof fields.target === "string" ? fields.target.trim() : "";
	if (target && !/^[a-zA-Z0-9_-]{1,64}$/.test(target)) return "Enter a valid Daytona target.";
	return null;
}
