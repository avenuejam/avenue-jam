import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireOrgManagementSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getProfileById } from "@/lib/data/profiles";
import { updateProfile } from "@/lib/actions/profiles";
import { ProfileForm } from "@/components/admin/ProfileForm";

export const metadata: Metadata = { title: "Edit Profile" };

export default async function EditProfilePage({ params }: { params: Promise<{ id: string }> }) {
  await requireOrgManagementSession();
  const { id } = await params;
  const profile = await getProfileById(id);
  if (!profile) notFound();

  const unlinkedUsers = await prisma.user.findMany({
    where: { OR: [{ profile: null }, { profile: { id } }] },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Edit {profile.fullName}</h1>
      <div className="mt-6">
        <ProfileForm profile={profile} unlinkedUsers={unlinkedUsers} action={updateProfile.bind(null, id)} />
      </div>
    </div>
  );
}
