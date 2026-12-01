"use client";

import { useActionState } from "react";
import { createInstitutionalPartnership, type InstitutionalPartnershipFormState } from "@/lib/actions/diplomatic";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: InstitutionalPartnershipFormState = { status: "idle" };

export function PartnershipForm() {
  const [state, formAction, pending] = useActionState(createInstitutionalPartnership, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Name" name="name" error={state.fieldErrors?.name} />
        <FormField
          label="Type"
          name="type"
          required={false}
          placeholder="e.g. International Organization"
          error={state.fieldErrors?.type}
        />
        <FormField label="Website" name="website" required={false} placeholder="https://" error={state.fieldErrors?.website} />
      </div>

      <FormField label="Description" name="description" textarea required={false} />

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : "Add Partnership"}
      </Button>
    </form>
  );
}
