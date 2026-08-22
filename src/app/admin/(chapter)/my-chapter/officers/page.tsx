import type { Metadata } from "next";
import { requireOwnChapter } from "@/lib/auth";
import { parseOfficers } from "@/lib/data/chapters";
import { OfficersForm } from "@/components/admin/OfficersForm";

export const metadata: Metadata = { title: "Officer Roster" };

export const dynamic = "force-dynamic";

export default async function MyChapterOfficersPage() {
  const { chapter } = await requireOwnChapter();
  const officers = parseOfficers(chapter.officers);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Officer Roster</h1>
      <p className="mt-1 text-sm text-neutral-500">Shown on your chapter&apos;s public profile page.</p>
      <div className="mt-6">
        <OfficersForm officers={officers} />
      </div>
    </div>
  );
}
