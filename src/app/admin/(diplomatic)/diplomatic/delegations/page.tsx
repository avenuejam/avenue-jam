import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { deleteDelegation } from "@/lib/actions/diplomatic";
import { Table } from "@/components/admin/Table";
import { Button } from "@/components/Button";

export const metadata: Metadata = { title: "Delegations" };

export const dynamic = "force-dynamic";

export default async function DelegationsPage() {
  const delegations = await prisma.delegation.findMany({
    include: { _count: { select: { members: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Delegations</h1>
          <p className="mt-1 text-sm text-neutral-500">{delegations.length} total</p>
        </div>
        <Button href="/admin/diplomatic/delegations/new">New Delegation</Button>
      </div>

      <div className="mt-6">
        {delegations.length === 0 ? (
          <p className="rounded-xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">
            No delegations yet.
          </p>
        ) : (
          <Table
            columns={[
              { key: "name", label: "Name" },
              { key: "country", label: "Country" },
              { key: "status", label: "Status" },
              { key: "members", label: "Members" },
              { key: "actions", label: "" },
            ]}
            rows={delegations.map((d) => ({
              name: d.name,
              country: d.country ?? "—",
              status: d.status,
              members: d._count.members,
              actions: (
                <div className="flex gap-3">
                  <Link href={`/admin/diplomatic/delegations/${d.id}/edit`} className="text-brand-700 hover:underline">
                    Edit
                  </Link>
                  <form action={deleteDelegation.bind(null, d.id)}>
                    <button type="submit" className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </form>
                </div>
              ),
            }))}
          />
        )}
      </div>
    </div>
  );
}
