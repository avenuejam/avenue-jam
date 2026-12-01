"use client";

import { useActionState } from "react";
import { uploadDocument, type DocumentFormState } from "@/lib/actions/documents";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: DocumentFormState = { status: "idle" };

const CATEGORY_OPTIONS = [
  "GOVERNANCE",
  "EXECUTIVE_BOARD",
  "NATIONAL_OPERATIONS",
  "DIPLOMATIC_SECTION",
  "REGIONAL_LEADERSHIP",
  "CHAPTERS",
  "POLICIES",
  "REPORTS",
  "INSTITUTIONAL_PARTNERSHIPS",
];

const VISIBILITY_OPTIONS = [
  { name: "nationalStaff", label: "National Staff" },
  { name: "regionalLeadership", label: "Regional Leadership" },
  { name: "chapterLeadership", label: "Chapter Leadership" },
  { name: "diplomaticSection", label: "Diplomatic Section" },
];

export function DocumentUploadForm() {
  const [state, formAction, pending] = useActionState(uploadDocument, initialState);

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
        <FormField label="Title" name="title" error={state.fieldErrors?.title} />
        <FormField label="Category" name="category" options={CATEGORY_OPTIONS} error={state.fieldErrors?.category} />
      </div>

      <FormField label="Description" name="description" textarea required={false} />

      <div>
        <label htmlFor="file" className="text-sm font-medium text-neutral-800">
          File <span className="text-brand-600">*</span>
        </label>
        <input
          id="file"
          name="file"
          type="file"
          required
          className="mt-1.5 block w-full text-sm text-neutral-600 file:mr-4 file:rounded-md file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
        />
      </div>

      <div>
        <p className="text-sm font-medium text-neutral-800">Visible to (beyond National Administrators)</p>
        <div className="mt-2 flex flex-wrap gap-4">
          {VISIBILITY_OPTIONS.map((opt) => (
            <label key={opt.name} className="flex items-center gap-2 text-sm text-neutral-700">
              <input type="checkbox" name={opt.name} value="true" className="rounded border-neutral-300" />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Uploading..." : "Upload Document"}
      </Button>
    </form>
  );
}
