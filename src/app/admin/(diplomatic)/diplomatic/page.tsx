import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Diplomatic Section Overview" };

export const dynamic = "force-dynamic";

export default async function DiplomaticOverviewPage() {
  const [representatives, delegations, partnerships, pendingApplications, upcomingEvents] = await Promise.all([
    prisma.organizationalProfile.count({ where: { division: "DIPLOMATIC_SECTION", status: "ACTIVE" } }),
    prisma.delegation.count(),
    prisma.institutionalPartnership.count(),
    prisma.diplomaticApplication.count({ where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } } }),
    prisma.event.count({ where: { scope: "DIPLOMATIC", startsAt: { gte: new Date() } } }),
  ]);

  const cards = [
    { label: "Representatives", value: representatives, href: "/admin/diplomatic/representatives" },
    { label: "Delegations", value: delegations, href: "/admin/diplomatic/delegations" },
    { label: "Institutional partnerships", value: partnerships, href: "/admin/diplomatic/partnerships" },
    { label: "Applications awaiting review", value: pendingApplications, href: "/admin/diplomatic/applications" },
    { label: "Upcoming events", value: upcomingEvents, href: "/admin/diplomatic/events" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Diplomatic Section</h1>
      <p className="mt-1 text-sm text-neutral-500">
        AVENUE JAM Diplomatic Section — a program connecting students to international diplomacy, based in New York
        City and open to AVENUE JAM students nationwide.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
