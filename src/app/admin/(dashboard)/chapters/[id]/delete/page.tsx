import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getChapterDeletionImpact } from "@/lib/actions/chapters";
import { DeleteChapterConfirm } from "@/components/admin/DeleteChapterConfirm";

export const metadata: Metadata = { title: "Delete Chapter" };

export default async function DeleteChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { chapter, leadershipCount, eventCount } = await getChapterDeletionImpact(id);
  if (!chapter) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Delete Chapter</h1>
      <div className="mt-6">
        <DeleteChapterConfirm
          chapterId={chapter.id}
          chapterName={chapter.name}
          leadershipCount={leadershipCount}
          eventCount={eventCount}
        />
      </div>
    </div>
  );
}
