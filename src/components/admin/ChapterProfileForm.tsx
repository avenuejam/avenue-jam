"use client";

import { useActionState } from "react";
import type { Chapter } from "@prisma/client";
import { updateOwnChapterProfile, type ChapterProfileFormState } from "@/lib/actions/chapters";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: ChapterProfileFormState = { status: "idle" };

export function ChapterProfileForm({ chapter }: { chapter: Chapter }) {
  const [state, formAction, pending] = useActionState(updateOwnChapterProfile, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}
      {state.status === "success" && state.message && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {state.message}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Chapter Name" name="name" defaultValue={chapter.name} error={state.fieldErrors?.name} />
        <FormField label="City" name="city" defaultValue={chapter.city} error={state.fieldErrors?.city} />
        <FormField
          label="President"
          name="president"
          defaultValue={chapter.president}
          error={state.fieldErrors?.president}
        />
        <FormField
          label="Founded Year"
          name="foundedYear"
          type="number"
          required={false}
          defaultValue={chapter.foundedYear ? String(chapter.foundedYear) : undefined}
          error={state.fieldErrors?.foundedYear}
        />
        <FormField label="Advisor" name="advisor" defaultValue={chapter.advisor} error={state.fieldErrors?.advisor} />
        <FormField
          label="Advisor Email"
          name="advisorEmail"
          type="email"
          defaultValue={chapter.advisorEmail}
          error={state.fieldErrors?.advisorEmail}
        />
      </div>

      <FormField
        label="Summary"
        name="summary"
        textarea
        defaultValue={chapter.summary}
        error={state.fieldErrors?.summary}
      />
      <p className="text-xs text-neutral-500">
        Slug, status, state, and region are managed by national/regional staff. Contact them for changes.
      </p>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
