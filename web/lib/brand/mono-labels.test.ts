import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { describe, expect, it } from "vitest";

// Mono is for text a person types or copies: code, ids, paths and logs. A
// mono label in capitals or with letter spacing is the generated-UI eyebrow,
// so no class string may pair font-mono with uppercase or a tracking- class.
const webRoot = fileURLToPath(new URL("../../", import.meta.url));

const sourceFiles = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
	const full = join(dir, entry.name);
	return entry.isDirectory() ? sourceFiles(full) : /\.tsx?$/.test(entry.name) ? [full] : [];
});

// Every string literal, so class strings in className, cn() and constants all
// count. A template literal is read with "…" in place of each ${}.
function strings(file: string) {
	const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
	const found: Array<{ line: number; text: string }> = [];
	const visit = (node: ts.Node) => {
		const text = ts.isStringLiteralLike(node) ? node.text
			: ts.isTemplateExpression(node) ? [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(" … ")
				: undefined;
		if (text !== undefined) found.push({ line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1, text: text.trim().replace(/\s+/g, " ") });
		ts.forEachChild(node, visit);
	};
	visit(source);
	return found;
}

// Drop variants and the important marker, so md:uppercase and !tracking-wide count.
const utilityNames = (text: string) => text.split(" ").map((token) => token.slice(token.lastIndexOf(":") + 1).replace(/^!|!$/g, ""));

describe("mono type", () => {
	it("never pairs font-mono with uppercase or a tracking- class in components or routes", () => {
		const mono = ["components", "app"].flatMap((dir) => sourceFiles(join(webRoot, dir)))
			.flatMap((file) => strings(file).map((found) => ({ ...found, file: relative(webRoot, file), names: utilityNames(found.text) })))
			.filter(({ names }) => names.includes("font-mono"));
		// The scan has to see the mono that stays, or a pass proves nothing.
		expect(mono.length).toBeGreaterThan(0);
		const offenders = mono
			.filter(({ names }) => names.some((name) => name === "uppercase" || name.startsWith("tracking-")))
			.map(({ file, line, text }) => `${file}:${line} ${text}`);
		expect(offenders, "Set labels in the body face. Keep mono for code, ids, paths and logs, in normal case and spacing.").toEqual([]);
	});
});
