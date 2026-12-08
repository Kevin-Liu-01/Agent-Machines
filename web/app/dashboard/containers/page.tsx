import { redirect } from "next/navigation";

/**
 * `Containers` was a second fleet listing that duplicated `Machines`. The
 * fleet now lives in one place: the Machines page.
 */
export default function ContainersPage() {
	redirect("/dashboard/machines");
}
