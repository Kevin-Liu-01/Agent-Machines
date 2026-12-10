#!/usr/bin/env node
/**
 * Sync skill content from Kevin-Wiki into `knowledge/skills/`.
 *
 * Source: `$KEVIN_WIKI_ROOT` or `~/repos/Kevin-Wiki`, layout
 * `skills/<category>/<slug>/SKILL.md`, plus skills folded into a parent at
 * `skills/<category>/<parent>/references/skills/<slug>/SKILL.md`. The
 * `deprecated` and `in-progress` categories are never synced.
 *
 * With no arguments it refreshes the skills already in `knowledge/skills/`;
 * name slugs to add skills to the catalog:
 *   node scripts/sync-from-wiki.mjs            refresh the shipped set
 *   node scripts/sync-from-wiki.mjs <slug>...  sync only these, adding new ones
 *
 * A bundled skill is one SKILL.md. Markdown files the wiki SKILL.md links
 * (references/details.md and the like) are appended to it, since the loadout
 * installs nothing else. A wiki skill that runs its own scripts cannot work
 * from one file, so its shipped copy is kept and reported instead.
 *
 * Skills with no wiki source (the rig originals) are left alone.
 *
 * The wiki copies name Kevin and his machine. Strip names, home paths and
 * employer content from what this writes before committing it (C379 of the
 * 2026-12-09 prompt audit): this repository is public.
 *
 * Run after editing wiki skills:  node scripts/sync-from-wiki.mjs
 * Then commit knowledge/skills/ + run web sync (predev/prebuild handles).
 */

import {
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");
const SKILLS_DEST = join(REPO_ROOT, "knowledge", "skills");

const WIKI_ROOT = process.env.KEVIN_WIKI_ROOT || join(homedir(), "repos", "Kevin-Wiki");
const CATEGORIES = ["engineering", "productivity", "personal", "misc"];
const SOURCES = CATEGORIES.map((label) => ({ root: join(WIKI_ROOT, "skills", label), label }));

/**
 * Skills that physically can't run on the Hermes Linux VM and
 * shouldn't be synced. Everything else gets imported.
 */
const DENYLIST = new Set([
	"imessage-to-people",       // macOS Messages.app SQLite paths
	"import-spinner-frames",    // wiki-internal workflow
	"codex-automation-admin",   // Codex Desktop sqlite paths
	"skill-audit",              // reads ~/.cursor transcript dirs that don't exist on VM
]);

/** Vendored from upstream; refresh from there, not the wiki (C356). */
const PINNED = new Set(["last30days"]);

/**
 * The wiki copies of these are the user's own voice, accounts or wiki
 * workflow. The shipped copy is a generic rewrite; edit it here instead.
 */
const KEEP_SHIPPED = new Set([
	"commit",
	"commit-and-push",
	"content-strategy",
	"doctor-enforcement",
	"frontend-frontier",
	"mintlify-mdx",
	"skill-creator",
	"social-content",
	"social-draft",
]);

function isSkillDir(dir) {
	try {
		return statSync(join(dir, "SKILL.md")).isFile();
	} catch {
		return false;
	}
}

/** Top-level skills first, then skills folded under a parent's references/skills/. */
function listSkills(rootDir) {
	if (!existsSync(rootDir)) return [];
	const top = [];
	const folded = [];
	for (const entry of readdirSync(rootDir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const dir = join(rootDir, entry.name);
		if (isSkillDir(dir)) top.push({ slug: entry.name, dir });
		const nested = join(dir, "references", "skills");
		if (!existsSync(nested)) continue;
		for (const sub of readdirSync(nested, { withFileTypes: true })) {
			const subDir = join(nested, sub.name);
			if (sub.isDirectory() && isSkillDir(subDir)) folded.push({ slug: sub.name, dir: subDir });
		}
	}
	return [...top, ...folded];
}

/** Files in a skill folder other than SKILL.md, leaving out folded skills. */
function siblingFiles(dir) {
	const out = [];
	const walk = (current) => {
		for (const entry of readdirSync(current, { withFileTypes: true })) {
			const full = join(current, entry.name);
			const rel = relative(dir, full).split(sep).join("/");
			if (entry.isDirectory()) {
				if (rel !== "references/skills") walk(full);
			} else if (rel !== "SKILL.md") {
				out.push(rel);
			}
		}
	};
	walk(dir);
	return out.sort();
}

/** Sibling files the SKILL.md names, by path or by their folder. */
function linkedFiles(dir, body) {
	return siblingFiles(dir).filter((rel) => {
		const folder = rel.includes("/") ? `${rel.slice(0, rel.lastIndexOf("/"))}/` : null;
		return body.includes(rel) || (folder !== null && body.includes(folder));
	});
}

/** The skill as one file, or null when it needs files a SKILL.md cannot carry. */
function bundle(dir) {
	const body = readFileSync(join(dir, "SKILL.md"), "utf8");
	const linked = linkedFiles(dir, body);
	const markdown = linked.filter((rel) => rel.endsWith(".md"));
	const other = linked.filter((rel) => !rel.endsWith(".md"));
	// A data file with a markdown twin (catalogs/x.json beside catalogs/x.md) is covered by the twin.
	const needed = other.filter((rel) => !markdown.includes(rel.replace(/\.[^./]+$/, ".md")));
	if (needed.length > 0) return { body: null, needed };
	if (markdown.length === 0) return { body, needed };
	const appendix = markdown.map(
		(rel) => `\n---\n\n## Appendix: ${rel}\n\n${readFileSync(join(dir, rel), "utf8").trim()}\n`,
	);
	const intro = "\n---\n\nThe files this skill links are appended below, each under its path.\n";
	return { body: `${body.trimEnd()}\n${intro}${appendix.join("")}`, needed };
}

function copyOne(slug, dir, label) {
	const { body, needed } = bundle(dir);
	if (body === null) return { slug, source: label, kept: needed };
	const dest = join(SKILLS_DEST, slug, "SKILL.md");
	mkdirSync(dirname(dest), { recursive: true });
	writeFileSync(dest, body);
	return { slug, source: label, bytes: Buffer.byteLength(body, "utf8") };
}

function main() {
	if (!existsSync(WIKI_ROOT)) {
		console.error(`sync-from-wiki: wiki not present at ${WIKI_ROOT}`);
		console.error("nothing to do; aborting");
		process.exit(1);
	}
	mkdirSync(SKILLS_DEST, { recursive: true });

	const shipped = readdirSync(SKILLS_DEST, { withFileTypes: true })
		.filter((entry) => entry.isDirectory() && entry.name !== "custom")
		.map((entry) => entry.name);
	const named = process.argv.slice(2);
	const wanted = new Set(named.length > 0 ? named : shipped);

	// First category, then top-level over folded, wins a slug.
	const sources = new Map();
	for (const { root, label } of SOURCES) {
		for (const { slug, dir } of listSkills(root)) {
			if (!sources.has(slug)) sources.set(slug, { dir, label });
		}
	}

	const synced = [];
	const kept = [];
	const skipped = [];
	const missing = [];
	for (const slug of [...wanted].sort()) {
		if (DENYLIST.has(slug) || PINNED.has(slug) || KEEP_SHIPPED.has(slug)) {
			skipped.push(slug);
			continue;
		}
		const source = sources.get(slug);
		if (!source) {
			missing.push(slug);
			continue;
		}
		const result = copyOne(slug, source.dir, source.label);
		if (result.kept) kept.push(result);
		else synced.push(result);
	}

	console.log("");
	console.log(`sync-from-wiki: ${WIKI_ROOT} -> ${SKILLS_DEST}`);
	console.log("");
	console.log(`  synced   ${synced.length}`);
	if (kept.length > 0) {
		console.log(`  kept     ${kept.length} shipped copies (the wiki skill needs files a SKILL.md cannot carry):`);
		for (const { slug, kept: needed } of kept) console.log(`             ${slug}: ${needed.join(", ")}`);
	}
	if (skipped.length > 0) console.log(`  skipped  ${skipped.length} (denylisted, pinned or kept): ${skipped.join(", ")}`);
	if (missing.length > 0) {
		const label = named.length > 0 ? "not in the wiki" : "no wiki source (rig originals, left alone)";
		console.log(`  ${label}: ${missing.join(", ")}`);
	}
	console.log("");
	console.log("Next: strip private content (see the header), then node web/scripts/sync-data.mjs");
}

main();
