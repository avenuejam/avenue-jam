import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateRepresentative } from "@/lib/actions/diplomatic";
import { RepresentativeForm } from "@/components/admin/RepresentativeForm";

export const metadata: Metadata = { title: "Edit Representative" };

export default async function EditRepresentativePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [representative, delegations] = await Promise.all([
    prisma.organizationalProfile.findUnique({ where: { id }, include: { diplomaticAssignment: true } }),
    prisma.delegation.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!representative?.diplomaticAssignment) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Edit {representative.fullName}</h1>
      <div className="mt-6">
        <RepresentativeForm
          representative={{ ...representative, diplomaticAssignment: representative.diplomaticAssignment }}
          delegations={delegations}
          action={updateRepresentative.bind(null, id)}
        />
      </div>
    </div>
  );
}
