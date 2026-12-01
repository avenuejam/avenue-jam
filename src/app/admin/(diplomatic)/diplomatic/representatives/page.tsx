import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { archiveRepresentative } from "@/lib/actions/diplomatic";
import { Table } from "@/components/admin/Table";
import { Button } from "@/components/Button";

export const metadata: Metadata = { title: "Diplomatic Representatives" };

export const dynamic = "force-dynamic";

export default async function RepresentativesPage() {
  const representatives = await prisma.organizationalProfile.findMany({
    where: { division: "DIPLOMATIC_SECTION", status: "ACTIVE" },
    include: { diplomaticAssignment: { include: { delegation: true } } },
    orderBy: { fullName: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Representatives</h1>
          <p className="mt-1 text-sm text-neutral-500">{representatives.length} total</p>
        </div>
        <Button href="/admin/diplomatic/representatives/new">New Representative</Button>
      </div>

      <div className="mt-6">
        {representatives.length === 0 ? (
          <p className="rounded-xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">
            No representatives appointed yet.
          </p>
        ) : (
          <Table
            columns={[
              { key: "name", label: "Name" },
              { key: "role", label: "Role" },
              { key: "country", label: "Country" },
              { key: "delegation", label: "Delegation" },
              { key: "visibility", label: "Public" },
              { key: "actions", label: "" },
            ]}
            rows={representatives.map((r) => ({
              name: r.fullName,
              role: r.diplomaticAssignment?.role ?? r.title,
              country: r.diplomaticAssignment?.country ?? "—",
              delegation: r.diplomaticAssignment?.delegation?.name ?? "—",
              visibility: r.publicVisible ? "Visible" : "Hidden",
              actions: (
                <div className="flex gap-3">
                  <Link href={`/admin/diplomatic/representatives/${r.id}/edit`} className="text-brand-700 hover:underline">
                    Edit
                  </Link>
                  <form action={archiveRepresentative.bind(null, r.id)}>
                    <button type="submit" className="text-neutral-500 hover:underline">
                      Archive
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
