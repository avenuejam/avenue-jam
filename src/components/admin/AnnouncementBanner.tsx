import { prisma } from "@/lib/prisma";
import type { AnnouncementAudience } from "@prisma/client";

export async function AnnouncementBanner({ audiences }: { audiences: AnnouncementAudience[] }) {
  const announcements = await prisma.internalAnnouncement.findMany({
    where: {
      audiences: { hasSome: audiences },
      OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }],
    },
    orderBy: { publishedAt: "desc" },
  });

  if (announcements.length === 0) return null;

  return (
    <div className="space-y-2 border-b border-amber-200 bg-amber-50 px-4 py-3 sm:px-6 lg:px-8">
      {announcements.map((a) => (
        <p key={a.id} className="text-sm text-amber-900">
          <span className="font-semibold">{a.title}:</span> {a.body}
        </p>
      ))}
    </div>
  );
}
