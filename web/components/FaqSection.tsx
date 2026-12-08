import { GearDetail } from "@/components/marketing/MechanicalDetails";
import { cn } from "@/lib/cn";
import { LANDING_BODY, LANDING_INSET, LANDING_SECTION_SPACE, LANDING_SPLIT, LANDING_TITLE } from "@/lib/marketing/layout";
import { FAQ } from "@/lib/seo/config";

export function FaqSection() {
	return (
		<section aria-labelledby="faq-heading" className={cn(LANDING_INSET, LANDING_SECTION_SPACE)}>
			<header data-landing-header className={cn(LANDING_SPLIT, "items-end pb-8")}>
				<div>
					<h2 id="faq-heading" className={cn(LANDING_TITLE, "max-w-[20ch]")}>
						Common questions
					</h2>
				</div>
				<span className={cn("hidden justify-self-end sm:block")}><GearDetail /></span>
			</header>

			<dl className={cn("divide-y divide-[var(--ret-border)]/30 border-y border-[var(--ret-border)]/30")}>
				{FAQ.map(({ question, answer }) => (
					<div
						key={question}
						className={cn(LANDING_SPLIT, "relative items-start py-7")}
					>
						<dt>
							<h3 className={cn("max-w-[42ch] text-lg font-semibold leading-7 tracking-tight text-[var(--ret-text)]")}>
								{question}
							</h3>
						</dt>
						<dd className={cn(LANDING_BODY)}>
							{answer}
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
