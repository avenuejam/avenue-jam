"use client";

import { useActionState } from "react";
import type { Delegation } from "@prisma/client";
import { createDelegation, type DelegationFormState } from "@/lib/actions/diplomatic";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: DelegationFormState = { status: "idle" };

function toDateInputValue(date?: Date | null) {
  if (!date) return undefined;
  return date.toISOString().slice(0, 10);
}

export function DelegationForm({
  delegation,
  action = createDelegation,
}: {
  delegation?: Delegation;
  action?: (prevState: DelegationFormState, formData: FormData) => Promise<DelegationFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Name" name="name" defaultValue={delegation?.name} error={state.fieldErrors?.name} />
        <FormField
          label="Country"
          name="country"
          required={false}
          defaultValue={delegation?.country ?? undefined}
          error={state.fieldErrors?.country}
        />
        <FormField
          label="Status"
          name="status"
          options={["PLANNED", "ACTIVE", "COMPLETED"]}
          defaultValue={delegation?.status}
          error={state.fieldErrors?.status}
        />
        <FormField
          label="Start Date"
          name="startDate"
          type="date"
          required={false}
          defaultValue={toDateInputValue(delegation?.startDate)}
          error={state.fieldErrors?.startDate}
        />
        <FormField
          label="End Date"
          name="endDate"
          type="date"
          required={false}
          defaultValue={toDateInputValue(delegation?.endDate)}
          error={state.fieldErrors?.endDate}
        />
      </div>

      <FormField
        label="Description"
        name="description"
        textarea
        required={false}
        defaultValue={delegation?.description ?? undefined}
      />

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : delegation ? "Save Changes" : "Create Delegation"}
      </Button>
    </form>
  );
}
