import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateDelegation } from "@/lib/actions/diplomatic";
import { DelegationForm } from "@/components/admin/DelegationForm";

export const metadata: Metadata = { title: "Edit Delegation" };

export default async function EditDelegationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const delegation = await prisma.delegation.findUnique({ where: { id } });
  if (!delegation) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Edit {delegation.name}</h1>
      <div className="mt-6">
        <DelegationForm delegation={delegation} action={updateDelegation.bind(null, id)} />
      </div>
    </div>
  );
}
