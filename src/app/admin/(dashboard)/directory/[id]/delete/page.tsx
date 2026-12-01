import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireOrgManagementSession } from "@/lib/auth";
import { getProfileById } from "@/lib/data/profiles";
import { DeleteProfileConfirm } from "@/components/admin/DeleteProfileConfirm";

export const metadata: Metadata = { title: "Delete Profile" };

export default async function DeleteProfilePage({ params }: { params: Promise<{ id: string }> }) {
  await requireOrgManagementSession();
  const { id } = await params;
  const profile = await getProfileById(id);
  if (!profile) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Delete Profile</h1>
      <div className="mt-6">
        <DeleteProfileConfirm profileId={profile.id} fullName={profile.fullName} />
      </div>
    </div>
  );
}
