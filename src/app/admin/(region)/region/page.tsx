import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRegionAssignment } from "@/lib/auth";
import { stateMatchesRegion } from "@/lib/regions";
import { PortalGreeting, greetingForHour } from "@/components/admin/PortalGreeting";

export const metadata: Metadata = { title: "Regional Overview" };

export const dynamic = "force-dynamic";

export default async function RegionOverviewPage() {
  const { session, regionAssignment } = await requireRegionAssignment();

  const [pendingApplications, chapterCount] = await Promise.all([
    prisma.chapterApplication.findMany({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    prisma.chapter.count({ where: { region: regionAssignment } }),
  ]);
  const pendingInRegion = pendingApplications.filter((a) => stateMatchesRegion(a.state, regionAssignment));

  const cards = [
    { label: "Applications awaiting review", value: pendingInRegion.length, href: "/admin/region/applications" },
    { label: "Chapters in your region", value: chapterCount, href: "/admin/region/chapters" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PortalGreeting
        greeting={greetingForHour(new Date().getHours())}
        name={session.user.name ?? session.user.email ?? "there"}
        role={session.user.role}
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-neutral-200 p-5 transition-colors hover:border-brand-300 hover:bg-brand-50/40"
          >
            <p className="text-3xl font-bold text-brand-950">{card.value}</p>
            <p className="mt-1 text-sm text-neutral-600">{card.label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
