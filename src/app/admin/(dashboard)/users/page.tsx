import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireUserManagementSession } from "@/lib/auth";
import { setStaffUserActive } from "@/lib/actions/users";
import { getChapters } from "@/lib/data/chapters";
import { Table } from "@/components/admin/Table";
import { UserForm } from "@/components/admin/UserForm";
import { InactiveUsersSection } from "@/components/admin/InactiveUsersSection";
import { ROLE_LABELS } from "@/lib/roleLabels";

export const metadata: Metadata = { title: "Staff Users" };

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireUserManagementSession();
  const [users, chapters] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "desc" }, include: { chapter: true } }),
    getChapters(),
  ]);

  const active = users.filter((u) => u.active);
  const inactive = users.filter((u) => !u.active);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Staff Users</h1>
      <p className="mt-1 text-sm text-neutral-500">
        National Administrator and Executive Director only. Deactivating an account blocks new sign-ins
        immediately; an existing session expires on its own. Deactivated accounts can be permanently deleted below.
      </p>

      <h2 className="mt-8 text-lg font-semibold text-neutral-900">Active ({active.length})</h2>
      <div className="mt-4">
        <Table
          columns={[
            { key: "name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "role", label: "Role" },
            { key: "chapter", label: "Chapter / Region" },
            { key: "actions", label: "" },
          ]}
          rows={active.map((u) => ({
            name: u.name,
            email: u.email,
            role: ROLE_LABELS[u.role] ?? u.role,
            chapter: u.chapter?.name ?? u.regionAssignment ?? "—",
            actions: (
              <div className="flex gap-3">
                <Link href={`/admin/users/${u.id}/edit`} className="text-brand-700 hover:underline">
                  Edit
                </Link>
                <form action={setStaffUserActive.bind(null, u.id, false)}>
                  <button type="submit" className="text-brand-700 hover:underline">
                    Deactivate
                  </button>
                </form>
              </div>
            ),
          }))}
        />
      </div>

      <h2 className="mt-12 text-lg font-semibold text-neutral-900">Deactivated ({inactive.length})</h2>
      <p className="mt-1 text-sm text-neutral-500">
        Reactivate to restore sign-in access, or select accounts below to permanently delete them.
      </p>
      <InactiveUsersSection
        users={inactive.map((u) => ({ id: u.id, name: u.name, email: u.email, role: ROLE_LABELS[u.role] ?? u.role }))}
      />

      <h2 className="mt-12 text-lg font-semibold text-neutral-900">Create Staff Account</h2>
      <div className="mt-4">
        <UserForm chapters={chapters} />
      </div>
    </div>
  );
}
