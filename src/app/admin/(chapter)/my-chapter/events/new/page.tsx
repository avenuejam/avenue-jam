import type { Metadata } from "next";
import { OwnChapterEventForm } from "@/components/admin/OwnChapterEventForm";

export const metadata: Metadata = { title: "New Event" };

export default function NewMyChapterEventPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">New Event</h1>
      <div className="mt-6">
        <OwnChapterEventForm />
      </div>
    </div>
  );
}
