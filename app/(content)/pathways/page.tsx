import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getPathways } from "@/lib/pathways";

export const metadata: Metadata = { title: "Pathways" };

/** Opens the first pathway. */
export default async function PathwaysPage() {
  const [first] = await getPathways();
  if (first) redirect(`/pathways/${first.slug}`);

  return (
    <section className="relative z-10 flex h-full items-center justify-center p-4">
      <p className="font-outfit text-muted-foreground">
        Pathways are coming soon. Check back later!
      </p>
    </section>
  );
}
