import Image from "next/image";
import { ServerOff } from "@/components/ui/icons";

import { VercelMark } from "@/components/VercelMark";
import { CODEX_THEME_ASSETS } from "@/lib/brand/logo-assets";
import { cn } from "@/lib/cn";

export type Mark =
	| "am"
	| "daytona"
	| "retired"
	| "dedalus"
	| "nous"
	| "cursor"
	| "openclaw"
	| "claudecode"
	| "codex"
	| "anthropic"
	| "openai"
	| "e2b"
	| "sprites"
	| "vercel"
	| "npm"
	| "typescript";

/**
 * Pseudo-mark for "either agent". Wherever a UI surface represents the
 * agent layer abstractly (not a specific Hermes vs OpenClaw choice),
 * use `<Logo mark="agent" />`. It renders the Nous + OpenClaw marks
 * side-by-side with a slight overlap so the rig's multi-agent story
 * reads at a glance.
 */
export type CompositeMark = Mark | "agent";

type Props = {
	mark: CompositeMark;
	size?: number;
	className?: string;
	/**
	 * "auto" -- pick a recoloring strategy per mark:
	 *   am      -> light/dark image swap
	 *   daytona -> official monochrome glyph, filled with currentColor
	 *   nous    -> official SVG in a contrast chip so the portrait is visible
	 *   cursor  -> light/dark image swap (Cursor ships their own variants)
	 *
	 * "currentColor" -- force CSS mask on every mark, useful when you want
	 * the logo to inherit a parent text color rather than its native palette.
	 *
	 * "native" -- never recolor; use the SVG as-is (single fixed variant).
	 */
	tone?: "auto" | "currentColor" | "native";
};

type BrandedMark = Exclude<Mark, "retired" | "dedalus">;

const NATIVE_SRC: Record<BrandedMark, { light: string; dark: string }> = {
	am: {
		light: "/brand/agent-machines-mark-dark.svg",
		dark: "/brand/agent-machines-mark.svg",
	},
	daytona: {
		light: "/brand/services/daytona.svg",
		dark: "/brand/services/daytona.svg",
	},
	nous: {
		light: "/brand/nous-mark.svg",
		dark: "/brand/nous-mark.svg",
	},
	cursor: {
		light: "/brand/thesvg/cursor-light.svg",
		dark: "/brand/thesvg/cursor-dark.svg",
	},
	openclaw: {
		light: "/brand/openclaw-mark-color.svg",
		dark: "/brand/openclaw-mark-color.svg",
	},
	claudecode: {
		light: "/brand/thesvg/claude-code-color.svg",
		dark: "/brand/thesvg/claude-code-color.svg",
	},
	codex: {
		light: CODEX_THEME_ASSETS.light,
		dark: CODEX_THEME_ASSETS.dark,
	},
	anthropic: {
		light: "/brand/services/anthropic.svg",
		dark: "/brand/services/anthropic.svg",
	},
	openai: {
		light: "/brand/services/openai.svg",
		dark: "/brand/services/openai.svg",
	},
	e2b: {
		light: "/brand/services/e2b.svg",
		dark: "/brand/services/e2b.svg",
	},
	sprites: {
		light: "/brand/services/sprites.svg",
		dark: "/brand/services/sprites.svg",
	},
	vercel: {
		light: "/brand/services/vercel.svg",
		dark: "/brand/services/vercel.svg",
	},
	npm: {
		light: "/brand/thesvg/npm-mono.svg",
		dark: "/brand/thesvg/npm-mono.svg",
	},
	typescript: {
		light: "/brand/thesvg/typescript-mono.svg",
		dark: "/brand/thesvg/typescript-mono.svg",
	},
};

const MASK_SRC: Record<BrandedMark, string> = {
	am: "/brand/agent-machines-mark-mask.svg",
	daytona: "/brand/services/daytona.svg",
	nous: "/brand/nous-mark.svg",
	cursor: "/brand/thesvg/cursor-mono.svg",
	openclaw: "/brand/openclaw-mark.svg",
	claudecode: "/brand/thesvg/claude-code-mono.svg",
	codex: "/brand/thesvg/codex-default.svg",
	anthropic: "/brand/thesvg/anthropic-mono.svg",
	openai: "/brand/services/openai.svg",
	e2b: "/brand/services/e2b.svg",
	sprites: "/brand/services/sprites.svg",
	vercel: "/brand/services/vercel.svg",
	npm: "/brand/thesvg/npm-mono.svg",
	typescript: "/brand/thesvg/typescript-mono.svg",
};

const DEFAULT_TONE: Record<BrandedMark, NonNullable<Props["tone"]>> = {
	am: "auto",
	daytona: "currentColor",
	nous: "native",
	cursor: "auto",
	openclaw: "currentColor",
	claudecode: "currentColor",
	codex: "auto",
	anthropic: "currentColor",
	openai: "currentColor",
	e2b: "native",
	sprites: "native",
	// Vercel's mark is a monochrome triangle — render it via currentColor
	// so it adapts to the theme (black on light, white on dark) instead of
	// a fixed black that vanishes in dark mode.
	vercel: "currentColor",
	npm: "currentColor",
	typescript: "currentColor",
};

const ARIA_LABEL: Record<BrandedMark, string> = {
	am: "Agent Machines",
	daytona: "Daytona",
	nous: "Nous Research",
	cursor: "Cursor",
	openclaw: "OpenClaw",
	claudecode: "Claude Code",
	codex: "Codex CLI",
	anthropic: "Anthropic",
	openai: "OpenAI",
	e2b: "E2B",
	sprites: "Sprites",
	vercel: "Vercel",
	npm: "npm",
	typescript: "TypeScript",
};

/**
 * Single-mark renderer. Use `<BrandMark>` for the canonical lockup and
 * `<Logo mark=...>` when you need an individual partner mark in a card,
 * footer, or attribution row. Sizing is square: `size` controls both
 * width and height; the SVG is centered and contained.
 */
export function Logo({ mark, size = 18, className, tone }: Props) {
	// Preserve old machine records without advertising a retired integration.
	if (mark === "retired" || mark === "dedalus") {
		return <ServerOff role="img" aria-label="Retired provider" size={size} className={className} />;
	}
	if (mark === "agent") {
		// Render Nous + OpenClaw side-by-side with a small horizontal
		// overlap. Used wherever the UI represents the agent layer
		// abstractly (capability cards, stack rows, architecture
		// nodes) so the multi-agent story is visible at a glance.
		const overlap = Math.max(2, Math.round(size * 0.18));
		const pairWidth = size * 2 - overlap;
		return (
			<span
				role="img"
				aria-label="Agent runtime"
				className={cn("inline-flex items-center", className)}
				style={{ width: `${pairWidth}px`, height: `${size}px` }}
			>
				<Logo mark="nous" size={size} tone={tone} />
				<span
					className="inline-flex"
					style={{ marginLeft: `-${overlap}px` }}
				>
					<Logo mark="openclaw" size={size} tone={tone} />
				</span>
			</span>
		);
	}

	const native = NATIVE_SRC[mark];
	const resolved = mark === "daytona" && tone !== "native"
		? "currentColor"
		: tone ?? DEFAULT_TONE[mark];
	const dim = `${size}px`;
	const aria = ARIA_LABEL[mark] ?? String(mark);

	if (mark === "vercel" && resolved === "currentColor") {
		return <VercelMark size={size} className={className} />;
	}

	if (mark === "nous") {
		const pad = Math.max(1, Math.round(size * 0.14));
		const inner = Math.max(1, size - pad * 2);
		const radius = Math.max(3, Math.round(size * 0.22));
		return (
			<span
				role="img"
				aria-label={aria}
				className={cn(
					"inline-grid shrink-0 place-items-center overflow-hidden bg-white align-middle ring-1 ring-black/10",
					className,
				)}
				style={{
					width: dim,
					height: dim,
					borderRadius: `${radius}px`,
					boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.72)",
				}}
			>
				<Image
					src={native.light}
					alt=""
					width={inner}
					height={inner}
					sizes={`${inner}px`}
					className="object-contain"
				/>
			</span>
		);
	}

	if (resolved === "currentColor") {
		return (
			<span
				role="img"
				aria-label={aria}
				className={cn(
					"inline-block shrink-0 overflow-hidden bg-[currentColor]",
					className,
				)}
				style={{
					width: dim,
					height: dim,
					WebkitMaskImage: `url(${MASK_SRC[mark]})`,
					maskImage: `url(${MASK_SRC[mark]})`,
					WebkitMaskRepeat: "no-repeat",
					maskRepeat: "no-repeat",
					WebkitMaskPosition: "center",
					maskPosition: "center",
					WebkitMaskSize: "contain",
					maskSize: "contain",
				}}
			/>
		);
	}

	if (!native) {
		return (
			<span
				role="img"
				aria-label={aria}
				className={cn(
					"inline-flex shrink-0 items-center justify-center rounded-sm border border-[var(--ret-border)] bg-[var(--ret-surface)] text-[9px] font-medium text-[var(--ret-text-muted)]",
					className,
				)}
				style={{ width: dim, height: dim }}
			>
				{String(mark).slice(0, 2).toUpperCase()}
			</span>
		);
	}
	const { light, dark } = native;
	// Codex's official native mark is monochrome, so "native" still needs the
	// theme-specific source. Other native marks keep one fixed asset.
	if ((resolved === "native" && mark !== "codex") || light === dark) {
		return (
			<span
				role="img"
				aria-label={aria}
				className={cn("relative inline-block shrink-0", className)}
				style={{ width: dim, height: dim }}
			>
				<Image
					src={light}
					alt=""
					fill
					sizes={dim}
					className="object-contain"
				/>
			</span>
		);
	}
	return (
		<span
			role="img"
			aria-label={aria}
			className={cn("relative inline-block shrink-0", className)}
			style={{ width: dim, height: dim }}
		>
			<Image
				src={light}
				alt=""
				fill
				sizes={dim}
				className="object-contain dark:hidden"
			/>
			<Image
				src={dark}
				alt=""
				fill
				sizes={dim}
				className="hidden object-contain dark:block"
			/>
		</span>
	);
}
