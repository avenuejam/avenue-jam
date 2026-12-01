import Link from "next/link";
import type { Metadata } from "next";
import { requireOrgManagementSession } from "@/lib/auth";
import { getActiveProfiles } from "@/lib/data/profiles";
import { DIVISION_LABELS } from "@/lib/divisionLabels";
import { setProfilePublicVisible, archiveProfile } from "@/lib/actions/profiles";
import { Table } from "@/components/admin/Table";
import { Button } from "@/components/Button";

export const metadata: Metadata = { title: "Organizational Directory" };

export const dynamic = "force-dynamic";

export default async function AdminDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ division?: string }>;
}) {
  await requireOrgManagementSession();
  const { division } = await searchParams;

  const profiles = await getActiveProfiles();
  const filtered = division ? profiles.filter((p) => p.division === division) : profiles;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Organizational Directory</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {profiles.length} profile{profiles.length === 1 ? "" : "s"} — internal directory and public
            Leadership/Directory page management.
          </p>
        </div>
        <Button href="/admin/directory/new">New Profile</Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/admin/directory"
          className={`rounded-full border px-3 py-1.5 text-sm font-medium ${!division ? "border-brand-600 bg-brand-50 text-brand-800" : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100"}`}
        >
          All
        </Link>
        {Object.entries(DIVISION_LABELS).map(([key, label]) => (
          <Link
            key={key}
            href={`/admin/directory?division=${key}`}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium ${division === key ? "border-brand-600 bg-brand-50 text-brand-800" : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100"}`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="mt-6">
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">
            No profiles yet{division ? " in this division" : ""}. Create one to get started.
          </p>
        ) : (
          <Table
            columns={[
              { key: "name", label: "Name" },
              { key: "title", label: "Title" },
              { key: "division", label: "Division" },
              { key: "visibility", label: "Public" },
              { key: "actions", label: "" },
            ]}
            rows={filtered.map((p) => ({
              name: p.fullName,
              title: p.title,
              division: DIVISION_LABELS[p.division],
              visibility: p.publicVisible ? "Visible" : "Hidden",
              actions: (
                <div className="flex flex-wrap gap-3">
                  <Link href={`/admin/directory/${p.id}/edit`} className="text-brand-700 hover:underline">
                    Edit
                  </Link>
                  <form action={setProfilePublicVisible.bind(null, p.id, !p.publicVisible)}>
                    <button type="submit" className="text-brand-700 hover:underline">
                      {p.publicVisible ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                  <form action={archiveProfile.bind(null, p.id)}>
                    <button type="submit" className="text-neutral-500 hover:underline">
                      Archive
                    </button>
                  </form>
                  <Link href={`/admin/directory/${p.id}/delete`} className="text-red-600 hover:underline">
                    Delete
                  </Link>
                </div>
              ),
            }))}
          />
        )}
      </div>
    </div>
  );
}
