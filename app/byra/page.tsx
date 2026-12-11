import { redirect } from "next/navigation";

/** The firm area starts at the list of open assignments. */
export default function AgencyIndexPage() {
  redirect("/byra/uppdrag");
}
