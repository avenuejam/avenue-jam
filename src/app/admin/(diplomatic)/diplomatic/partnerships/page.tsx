import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { deleteInstitutionalPartnership } from "@/lib/actions/diplomatic";
import { Table } from "@/components/admin/Table";
import { PartnershipForm } from "@/components/admin/PartnershipForm";

export const metadata: Metadata = { title: "Institutional Partnerships" };

export const dynamic = "force-dynamic";

export default async function PartnershipsPage() {
  const partnerships = await prisma.institutionalPartnership.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Institutional Partnerships</h1>
      <p className="mt-1 text-sm text-neutral-500">{partnerships.length} total</p>

      <div className="mt-6">
        {partnerships.length === 0 ? (
          <p className="rounded-xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">
            No institutional partnerships yet.
          </p>
        ) : (
          <Table
            columns={[
              { key: "name", label: "Name" },
              { key: "type", label: "Type" },
              { key: "website", label: "Website" },
              { key: "actions", label: "" },
            ]}
            rows={partnerships.map((p) => ({
              name: p.name,
              type: p.type ?? "—",
              website: p.website ?? "—",
              actions: (
                <form action={deleteInstitutionalPartnership.bind(null, p.id)}>
                  <button type="submit" className="text-red-600 hover:underline">
                    Remove
                  </button>
                </form>
              ),
            }))}
          />
        )}
      </div>

      <h2 className="mt-12 text-lg font-semibold text-neutral-900">Add Partnership</h2>
      <div className="mt-4">
        <PartnershipForm />
      </div>
    </div>
  );
}
