import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserManagementSession } from "@/lib/auth";
import { getChapters } from "@/lib/data/chapters";
import { updateStaffUser } from "@/lib/actions/users";
import { UserForm } from "@/components/admin/UserForm";

export const metadata: Metadata = { title: "Edit Staff Account" };

export default async function EditStaffUserPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUserManagementSession();
  const { id } = await params;
  const [user, chapters] = await Promise.all([prisma.user.findUnique({ where: { id } }), getChapters()]);
  if (!user) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Edit {user.name}</h1>
      <div className="mt-6">
        <UserForm
          chapters={chapters}
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            chapterId: user.chapterId,
            regionAssignment: user.regionAssignment,
          }}
          action={updateStaffUser.bind(null, id)}
        />
      </div>
    </div>
  );
}
