"use client";

import { useActionState } from "react";
import { createPartner, type PartnerFormState } from "@/lib/actions/partners";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: PartnerFormState = { status: "idle" };

export function PartnerForm() {
  const [state, formAction, pending] = useActionState(createPartner, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Name" name="name" error={state.fieldErrors?.name} />
        <FormField label="Website" name="website" required={false} placeholder="https://" error={state.fieldErrors?.website} />
        <FormField
          label="Display Order"
          name="sortOrder"
          type="number"
          required={false}
          defaultValue="0"
          error={state.fieldErrors?.sortOrder}
        />
      </div>

      <div>
        <label htmlFor="logo" className="text-sm font-medium text-neutral-800">
          Logo <span className="text-brand-600">*</span>
        </label>
        <input
          id="logo"
          name="logo"
          type="file"
          accept="image/*"
          required
          className="mt-1.5 block w-full text-sm text-neutral-600 file:mr-4 file:rounded-md file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
        />
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Uploading..." : "Add Partner"}
      </Button>
    </form>
  );
}
