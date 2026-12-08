import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { Footer } from "@/components/Footer";
import { HeroBlock } from "@/components/HeroBlock";
import { PublicNavbar } from "@/components/PublicNavbar";
import { HarnessComponentsSection } from "@/components/marketing/HarnessComponents";
import { cn } from "@/lib/cn";
import { HARNESS_PRIMITIVES } from "./harness-primitives";

beforeAll(() => vi.stubGlobal("React", React));
afterAll(() => vi.unstubAllGlobals());

type Element = React.ReactElement<Record<string, unknown>>;
function elements(value: unknown): Element[] {
	if (Array.isArray(value)) return value.flatMap(elements);
	if (!React.isValidElement<Record<string, unknown>>(value)) return [];
	return [value, ...elements(value.props.children)];
}

describe("focused landing journey", () => {
	it("restores the deployed hero and keeps its real starting destinations", () => {
		const html = renderToStaticMarkup(React.createElement(HeroBlock));
		expect(html.match(/<h1\b/g)).toHaveLength(1);
		expect(html).toContain('href="/agents"');
		expect(html).toContain('href="/sign-in"');
		expect(html).toContain("Choose a Worker");
		expect(html).toContain("Build Your Own");
		expect(html).not.toContain("data-starter-cta");
	});

	it("retains all six source-backed building block destinations", () => {
		const blocks = renderToStaticMarkup(React.createElement(HarnessComponentsSection));
		for (const block of HARNESS_PRIMITIVES) expect(blocks).toContain(`href="/components#${block.id}"`);
		expect(blocks.match(/data-home-primitive=/g)).toHaveLength(6);
	});

	it("retains the deployed section order and its original artwork", () => {
		const page = readFileSync(resolve(process.cwd(), "app/page.tsx"), "utf8");
		const components = ["HeroBlock", "WorkerSystemThesis", "FleetDemo", "ProductShowcase", "CapabilityAtlas", "StatsRow", "ContributionGrid", "FaqSection"];
		const positions = components.map(component => page.indexOf(`<${component}`));
		expect(positions.every(position => position >= 0)).toBe(true);
		expect(positions).toEqual([...positions].sort((a, b) => a - b));
		expect(page).not.toContain("<HarnessComponentsSection");
		for (const anchor of ["workflow", "capabilities", "sdk", "faq"]) expect(page).toContain(`id="${anchor}"`);
	});

	it("uses working local routes and safe external links in both responsive navigation and the footer", () => {
		const navbar = renderToStaticMarkup(React.createElement(PublicNavbar, { githubRepo: "Kevin-Liu-01/Agent-Machines" }));

		const footer = renderToStaticMarkup(React.createElement(Footer));
		for (const html of [navbar, footer]) {
			for (const [anchor, href] of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)) {
				if (href.startsWith("/")) {
					const pathname = new URL(href, "https://agent-machines.dev").pathname;
					const route = pathname.startsWith("/product/") ? "product/[slug]" : pathname.startsWith("/agents/") ? "agents/[slug]" : pathname === "/sign-in" ? "sign-in/[[...sign-in]]" : pathname.slice(1);
					expect(existsSync(resolve(process.cwd(), "app", route, "page.tsx")), href).toBe(true);
				} else {
					expect(href).toMatch(/^https:\/\//);
					if (anchor.includes('target="_blank"')) expect(anchor).toMatch(/rel="[^"]*noreferrer[^"]*"/);
				}
			}
			expect(html).not.toMatch(/free credits|href="#"/i);
		}
	});
});
