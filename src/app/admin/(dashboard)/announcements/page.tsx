import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireOrgManagementSession } from "@/lib/auth";
import { deleteAnnouncement } from "@/lib/actions/announcements";
import { Table } from "@/components/admin/Table";
import { AnnouncementForm } from "@/components/admin/AnnouncementForm";

export const metadata: Metadata = { title: "Internal Announcements" };

export const dynamic = "force-dynamic";

function formatDate(date: Date | null) {
  if (!date) return "No expiration";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export default async function AnnouncementsPage() {
  await requireOrgManagementSession();
  const announcements = await prisma.internalAnnouncement.findMany({ orderBy: { publishedAt: "desc" } });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Internal Announcements</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Shown as a banner to the targeted audience(s) on their respective dashboard until expiration.
      </p>

      <div className="mt-6">
        {announcements.length === 0 ? (
          <p className="rounded-xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">
            No announcements published yet.
          </p>
        ) : (
          <Table
            columns={[
              { key: "title", label: "Title" },
              { key: "audiences", label: "Audience" },
              { key: "expiresAt", label: "Expires" },
              { key: "actions", label: "" },
            ]}
            rows={announcements.map((a) => ({
              title: a.title,
              audiences: a.audiences.join(", "),
              expiresAt: formatDate(a.expiresAt),
              actions: (
                <form action={deleteAnnouncement.bind(null, a.id)}>
                  <button type="submit" className="text-red-600 hover:underline">
                    Remove
                  </button>
                </form>
              ),
            }))}
          />
        )}
      </div>

      <h2 className="mt-12 text-lg font-semibold text-neutral-900">Publish Announcement</h2>
      <div className="mt-4">
        <AnnouncementForm />
      </div>
    </div>
  );
}
