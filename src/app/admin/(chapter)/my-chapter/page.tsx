import type { Metadata } from "next";
import { requireOwnChapter } from "@/lib/auth";
import { ChapterProfileForm } from "@/components/admin/ChapterProfileForm";

export const metadata: Metadata = { title: "Chapter Profile" };

export const dynamic = "force-dynamic";

export default async function MyChapterProfilePage() {
  const { chapter } = await requireOwnChapter();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Chapter Profile</h1>
      <p className="mt-1 text-sm text-neutral-500">Shown on your chapter&apos;s public profile page.</p>
      <div className="mt-6">
        <ChapterProfileForm chapter={chapter} />
      </div>
    </div>
  );
}
