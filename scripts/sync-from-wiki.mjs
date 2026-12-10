#!/usr/bin/env node
/**
 * Sync skill content from Kevin-Wiki into `knowledge/skills/`.
 *
 * Source: `$KEVIN_WIKI_ROOT` or `~/repos/Kevin-Wiki`, layout
 * `skills/<category>/<slug>/SKILL.md`, plus skills folded into a parent at
 * `skills/<category>/<parent>/references/skills/<slug>/SKILL.md`. The
 * `deprecated` and `in-progress` categories are never synced.
 *
 * For each skill we copy `SKILL.md` (only) into a folder named after the
 * skill slug. SKILL assets (rules/, scripts/, references/) are left
 * upstream -- the agent loads SKILL.md as a single file. Skills that need
 * sub-references can fetch them at runtime.
 *
 * Rig-original skills are preserved unless an upstream skill of the same
 * slug overwrites them. Wiki-version wins on collision.
 *
 * The wiki copies name Kevin and his machine. Strip names, home paths and
 * employer content from what this writes before committing it (C379 of the
 * 2026-12-09 prompt audit): this repository is public.
 *
 * Run after editing wiki skills:  node scripts/sync-from-wiki.mjs
 * Then commit knowledge/skills/ + run web sync (predev/prebuild handles).
 */

import {
	cpSync,
	existsSync,
	mkdirSync,
	readFileSync,
	readdirSync,
	rmSync,
	statSync,
	writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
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

/**
 * Rig-original skills the repo shipped with. Preserved unless the wiki
 * has a same-slug version (wiki wins -- it's the canonical personal copy).
 */
const RIG_ORIGINALS = new Set([
	"agent-ethos",
	"empirical-verification",
	"production-safety",
	"git-workflow",
	"plan-mode-review",
	"security-audit",
	"reticle-design-system",
	"automation-cron",
	"computer-use",
	"dedalus-machines",
	"cursor-coding",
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

function copyOne(slug, dir, label) {
	const dest = join(SKILLS_DEST, slug, "SKILL.md");
	mkdirSync(dirname(dest), { recursive: true });
	const body = readFileSync(join(dir, "SKILL.md"), "utf8");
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

	const before = new Set(
		readdirSync(SKILLS_DEST, { withFileTypes: true })
			.filter((entry) => entry.isDirectory())
			.map((entry) => entry.name),
	);

	// Wiki wins on slug collision with a rig original.
	const claimed = new Set();
	const synced = [];
	const skippedDenylist = [];

	for (const { root, label } of SOURCES) {
		for (const { slug, dir } of listSkills(root)) {
			if (DENYLIST.has(slug)) {
				skippedDenylist.push(`${label}/${slug}`);
				continue;
			}
			if (claimed.has(slug)) continue; // first category, then top-level over folded, wins
			claimed.add(slug);
			synced.push(copyOne(slug, dir, label));
		}
	}

	const preserved = [...before].filter(
		(slug) => RIG_ORIGINALS.has(slug) && !claimed.has(slug),
	);
	const overwrittenRigOriginals = [...before].filter(
		(slug) => RIG_ORIGINALS.has(slug) && claimed.has(slug),
	);

	console.log("");
	console.log(`sync-from-wiki -> ${SKILLS_DEST}`);
	console.log("");
	console.log(`  synced     ${synced.length} skills from wiki`);
	console.log(`  preserved  ${preserved.length} rig-original skills (no wiki conflict)`);
	if (overwrittenRigOriginals.length > 0) {
		console.log(`  replaced   ${overwrittenRigOriginals.length} rig originals (wiki has same slug):`);
		for (const slug of overwrittenRigOriginals) {
			console.log(`               ${slug}`);
		}
	}
	if (skippedDenylist.length > 0) {
		console.log(`  skipped    ${skippedDenylist.length} (denylist -- can't run on Linux VM):`);
		for (const item of skippedDenylist) {
			console.log(`               ${item}`);
		}
	}
	console.log("");
	console.log(`Total skill folders: ${synced.length + preserved.length}`);
	console.log("");
	console.log("Next: cd web && npm run sync-skills && git add knowledge web/data/skills.json");
}

main();
