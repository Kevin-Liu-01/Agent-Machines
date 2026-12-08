import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

type Props = {
	children: ReactNode;
	className?: string;
};

/** Small panel or field label in the body face, sentence case. */
export function ReticleLabel({ children, className }: Props) {
	return (
		<p
			className={cn(
				"text-xs font-medium text-[var(--ret-text-dim)]",
				className,
			)}
		>
			{children}
		</p>
	);
}
