import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireOwnChapter } from "@/lib/auth";
import { ChapterDashboardNav } from "@/components/admin/ChapterDashboardNav";
import { AnnouncementBanner } from "@/components/admin/AnnouncementBanner";

export const metadata: Metadata = {
  title: "My Chapter",
  robots: { index: false, follow: false },
};

export default async function MyChapterLayout({ children }: { children: ReactNode }) {
  const { session, chapter } = await requireOwnChapter();

  return (
    <div>
      <ChapterDashboardNav userName={session.user.name ?? session.user.email ?? "Chapter Leader"} chapterName={chapter.name} />
      <AnnouncementBanner audiences={["ALL_STAFF", "CHAPTER"]} />
      {children}
    </div>
  );
}
