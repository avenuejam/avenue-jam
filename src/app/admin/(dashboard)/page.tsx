import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, requirePortalSession } from "@/lib/auth";
import { PortalGreeting, greetingForHour } from "@/components/admin/PortalGreeting";

export const metadata: Metadata = { title: "Overview" };

export const dynamic = "force-dynamic";

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default async function AdminOverviewPage() {
  const session = await requirePortalSession();
  const canManageOperations = ADMIN_ROLES.includes(session.user.role);

  const [chapterCount, activeChapterCount, newsCount, upcomingEventCount] = await Promise.all([
    prisma.chapter.count(),
    prisma.chapter.count({ where: { status: "ACTIVE" } }),
    prisma.newsArticle.count(),
    prisma.event.count({ where: { startsAt: { gte: new Date() } } }),
  ]);

  const cards = [
    { label: "Chapters", value: chapterCount, href: "/admin/chapters" },
    { label: "Active chapters", value: activeChapterCount, href: "/admin/chapters" },
    { label: "News articles", value: newsCount, href: "/admin/news" },
    { label: "Upcoming events", value: upcomingEventCount, href: "/admin/events" },
  ];

  let orgCards: { label: string; value: number; href: string }[] = [];
  let recentActivity: { id: string; summary: string; createdAt: Date; actorName: string | null }[] = [];

  if (canManageOperations) {
    const [
      totalUsers,
      activeStaff,
      inactiveAccounts,
      nationalLeadership,
      diplomaticPersonnel,
      pendingChapterApplications,
      pendingVolunteerApplications,
      auditLog,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { active: true } }),
      prisma.user.count({ where: { active: false } }),
      prisma.organizationalProfile.count({
        where: {
          status: "ACTIVE",
          division: { in: ["EXECUTIVE_OFFICE", "EXECUTIVE_BOARD", "NATIONAL_CENTRAL_OPERATIONS"] },
        },
      }),
      prisma.organizationalProfile.count({ where: { status: "ACTIVE", division: "DIPLOMATIC_SECTION" } }),
      prisma.chapterApplication.count({ where: { archivedAt: null, status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
      prisma.volunteerApplication.count({ where: { archivedAt: null } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { actor: true } }),
    ]);

    orgCards = [
      { label: "Total registered users", value: totalUsers, href: "/admin/users" },
      { label: "Active staff", value: activeStaff, href: "/admin/users" },
      { label: "Inactive accounts", value: inactiveAccounts, href: "/admin/users" },
      { label: "National leadership profiles", value: nationalLeadership, href: "/admin/directory" },
      { label: "Diplomatic Section personnel", value: diplomaticPersonnel, href: "/admin/diplomatic/representatives" },
      { label: "Pending chapter applications", value: pendingChapterApplications, href: "/admin/applications" },
      { label: "Pending volunteer applications", value: pendingVolunteerApplications, href: "/admin/submissions" },
    ];

    recentActivity = auditLog.map((entry) => ({
      id: entry.id,
      summary: entry.summary,
      createdAt: entry.createdAt,
      actorName: entry.actor?.name ?? null,
    }));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PortalGreeting
        greeting={greetingForHour(new Date().getHours())}
        name={session.user.name ?? session.user.email ?? "there"}
        role={session.user.role}
      />

      {canManageOperations && (
        <>
          <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-neutral-500">Organization</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {orgCards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className="rounded-xl border border-neutral-200 p-5 transition-colors hover:border-brand-300 hover:bg-brand-50/40"
              >
                <p className="text-3xl font-bold text-brand-950">{card.value}</p>
                <p className="mt-1 text-sm text-neutral-600">{card.label}</p>
              </Link>
            ))}
          </div>
        </>
      )}

      <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-neutral-500">Content</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-neutral-200 p-5 transition-colors hover:border-brand-300 hover:bg-brand-50/40"
          >
            <p className="text-3xl font-bold text-brand-950">{card.value}</p>
            <p className="mt-1 text-sm text-neutral-600">{card.label}</p>
          </Link>
        ))}
      </div>

      {canManageOperations && (
        <>
          <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-neutral-500">Recent Activity</h2>
          <div className="mt-4 rounded-xl border border-neutral-200">
            {recentActivity.length === 0 ? (
              <p className="p-6 text-sm text-neutral-500">No recorded activity yet.</p>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {recentActivity.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                    <span className="text-neutral-800">
                      {entry.summary}
                      {entry.actorName && <span className="text-neutral-500"> — {entry.actorName}</span>}
                    </span>
                    <span className="shrink-0 text-xs text-neutral-400">{formatDateTime(entry.createdAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
