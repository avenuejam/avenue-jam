"use client";

import { useActionState } from "react";
import { createPartner, type PartnerFormState } from "@/lib/actions/partners";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: PartnerFormState = { status: "idle" };

export function PartnerForm({
  existingPartners = [],
}: {
  existingPartners?: { name: string; sortOrder: number }[];
}) {
  const [state, formAction, pending] = useActionState(createPartner, initialState);

  const nextOrder =
    existingPartners.length === 0 ? 0 : Math.max(...existingPartners.map((p) => p.sortOrder)) + 1;

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Name" name="name" error={state.fieldErrors?.name} />
        <FormField label="Website" name="website" required={false} placeholder="https://" error={state.fieldErrors?.website} />
        <div>
          <FormField
            label="Display Order"
            name="sortOrder"
            type="number"
            required={false}
            defaultValue={String(nextOrder)}
            error={state.fieldErrors?.sortOrder}
          />
          <p className="mt-1.5 text-xs text-neutral-500">
            Lower numbers show first on the Partners page.{" "}
            {existingPartners.length > 0 ? (
              <>
                Already in use:{" "}
                {existingPartners
                  .slice()
                  .sort((a, b) => a.sortOrder - b.sortOrder)
                  .map((p) => `${p.sortOrder} (${p.name})`)
                  .join(", ")}
                . We filled in the next open number — change it if you want this logo to appear earlier.
              </>
            ) : (
              "No partners added yet, so 0 will show first."
            )}
          </p>
        </div>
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
