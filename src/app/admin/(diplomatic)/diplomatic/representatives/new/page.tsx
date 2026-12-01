import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { RepresentativeForm } from "@/components/admin/RepresentativeForm";

export const metadata: Metadata = { title: "New Representative" };

export default async function NewRepresentativePage() {
  const delegations = await prisma.delegation.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">New Representative</h1>
      <div className="mt-6">
        <RepresentativeForm delegations={delegations} />
      </div>
    </div>
  );
}
