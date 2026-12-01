import type { Metadata } from "next";
import { requireOrgManagementSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileForm } from "@/components/admin/ProfileForm";

export const metadata: Metadata = { title: "New Profile" };

export default async function NewProfilePage() {
  await requireOrgManagementSession();
  const unlinkedUsers = await prisma.user.findMany({
    where: { profile: null },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">New Profile</h1>
      <div className="mt-6">
        <ProfileForm unlinkedUsers={unlinkedUsers} />
      </div>
    </div>
  );
}
