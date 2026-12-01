import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Diplomatic Section Events",
  description: "Events and conferences hosted by the AVENUE JAM Diplomatic Section.",
};

export default async function DiplomaticEventsPage() {
  const events = await prisma.event.findMany({
    where: { scope: "DIPLOMATIC" },
    orderBy: { startsAt: "asc" },
  });

  return (
    <>
      <PageHero
        eyebrow="AVENUE JAM Diplomatic Section"
        title="Events & Conferences"
        description="Diplomatic Section events, conferences, and convenings."
      />

      <Section>
        <div className="space-y-5">
          {events.map((event) => (
            <div
              key={event.id}
              className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-lg font-semibold text-brand-950">{event.title}</h2>
                <p className="mt-1 text-sm text-neutral-600">{event.location}</p>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600">{event.description}</p>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-sm font-semibold text-brand-900">
                  {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(event.startsAt)}
                </p>
                {event.registerUrl && (
                  <a
                    href={event.registerUrl}
                    className="mt-2 inline-block rounded-md bg-brand-800 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-900"
                  >
                    Register
                  </a>
                )}
              </div>
            </div>
          ))}

          {events.length === 0 && (
            <p className="py-10 text-center text-neutral-500">No Diplomatic Section events are currently scheduled.</p>
          )}
        </div>
      </Section>
    </>
  );
}
