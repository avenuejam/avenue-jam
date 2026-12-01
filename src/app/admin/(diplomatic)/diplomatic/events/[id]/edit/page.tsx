import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { updateDiplomaticEvent } from "@/lib/actions/events";
import { OwnChapterEventForm } from "@/components/admin/OwnChapterEventForm";

export const metadata: Metadata = { title: "Edit Event" };

export default async function EditDiplomaticEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event || event.scope !== "DIPLOMATIC") notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Edit {event.title}</h1>
      <div className="mt-6">
        <OwnChapterEventForm event={event} action={updateDiplomaticEvent.bind(null, id)} />
      </div>
    </div>
  );
}
