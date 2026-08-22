import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRegionAssignment } from "@/lib/auth";
import { Table } from "@/components/admin/Table";

export const metadata: Metadata = { title: "Regional Chapters" };

export const dynamic = "force-dynamic";

export default async function RegionChaptersPage() {
  const { regionAssignment } = await requireRegionAssignment();
  const chapters = await prisma.chapter.findMany({
    where: { region: regionAssignment },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Chapters — {regionAssignment}</h1>
        <p className="mt-1 text-sm text-neutral-500">{chapters.length} total</p>
      </div>

      <div className="mt-6">
        <Table
          columns={[
            { key: "name", label: "Name" },
            { key: "location", label: "Location" },
            { key: "status", label: "Status" },
            { key: "president", label: "President" },
            { key: "actions", label: "" },
          ]}
          rows={chapters.map((c) => ({
            name: c.name,
            location: `${c.city}, ${c.state}`,
            status: c.status,
            president: c.president,
            actions: (
              <Link href={`/admin/region/chapters/${c.id}/edit`} className="text-brand-700 hover:underline">
                Edit
              </Link>
            ),
          }))}
        />
      </div>
    </div>
  );
}
