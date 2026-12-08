import {
	DocList,
	DocListItem,
	DocSection,
	PublicDocPage,
} from "@/components/PublicDocPage";
import { FAQ, SITE } from "@/lib/seo/config";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
	title: "FAQ",
	description:
		"Answers about Agent Machines Workers, runtimes, sandbox providers, model routes, tools, skills and machine data.",
	path: "/faq",
	keywords: ["Agent Machines FAQ", "persistent agent FAQ", "sandbox agent FAQ"],
});

export default function FaqPage() {
	return (
		<PublicDocPage
			title="Common questions"
			description="These answers cover setup, costs and what Agent Machines supports today."
			aside={
				<DocList>
					<DocListItem>
						<a href="/#worker-system" className="hover:text-[var(--ret-text)]">
							Architecture map
						</a>
					</DocListItem>
					<DocListItem>
						<a href="/components#abilities" className="hover:text-[var(--ret-text)]">
							Skills and tools
						</a>
					</DocListItem>
					<DocListItem>
						<a href={SITE.githubUrl} className="hover:text-[var(--ret-text)]">
							Source repository
						</a>
					</DocListItem>
				</DocList>
			}
		>
			<div className="mx-auto max-w-[920px]">
				{FAQ.map((item) => (
					<DocSection key={item.question}>
						<h2 className="text-[17px] font-semibold tracking-tight text-[var(--ret-text)]">
							{item.question}
						</h2>
						<p>{item.answer}</p>
					</DocSection>
				))}
			</div>
		</PublicDocPage>
	);
}
