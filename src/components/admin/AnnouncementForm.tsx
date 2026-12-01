"use client";

import { useActionState } from "react";
import { createAnnouncement, type AnnouncementFormState } from "@/lib/actions/announcements";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: AnnouncementFormState = { status: "idle" };

const AUDIENCE_OPTIONS = [
  { name: "ALL_STAFF", label: "All National Staff" },
  { name: "EXECUTIVE", label: "Executive Leadership" },
  { name: "REGIONAL", label: "Regional Leadership" },
  { name: "DIPLOMATIC", label: "Diplomatic Section" },
  { name: "CHAPTER", label: "Chapter Leadership" },
];

export function AnnouncementForm() {
  const [state, formAction, pending] = useActionState(createAnnouncement, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}

      <FormField label="Title" name="title" error={state.fieldErrors?.title} />
      <FormField label="Message" name="body" textarea error={state.fieldErrors?.body} />
      <FormField label="Expires On" name="expiresAt" type="date" required={false} error={state.fieldErrors?.expiresAt} />

      <div>
        <p className="text-sm font-medium text-neutral-800">Audience</p>
        <div className="mt-2 flex flex-wrap gap-4">
          {AUDIENCE_OPTIONS.map((opt) => (
            <label key={opt.name} className="flex items-center gap-2 text-sm text-neutral-700">
              <input type="checkbox" name={opt.name} value="true" className="rounded border-neutral-300" />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Publishing..." : "Publish Announcement"}
      </Button>
    </form>
  );
}
