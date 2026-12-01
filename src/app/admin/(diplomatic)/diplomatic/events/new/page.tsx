import type { Metadata } from "next";
import { createDiplomaticEvent } from "@/lib/actions/events";
import { OwnChapterEventForm } from "@/components/admin/OwnChapterEventForm";

export const metadata: Metadata = { title: "New Event" };

export default function NewDiplomaticEventPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">New Event</h1>
      <div className="mt-6">
        <OwnChapterEventForm action={createDiplomaticEvent} />
      </div>
    </div>
  );
}
