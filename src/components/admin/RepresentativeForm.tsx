"use client";

import { useActionState } from "react";
import Image from "next/image";
import type { Delegation, OrganizationalProfile, DiplomaticAssignment } from "@prisma/client";
import { createRepresentative, type RepresentativeFormState } from "@/lib/actions/diplomatic";
import { profilePhotoUrl } from "@/lib/publicAssetUrl";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: RepresentativeFormState = { status: "idle" };

export function RepresentativeForm({
  representative,
  delegations,
  action = createRepresentative,
}: {
  representative?: OrganizationalProfile & { diplomaticAssignment: DiplomaticAssignment | null };
  delegations: Delegation[];
  action?: (prevState: RepresentativeFormState, formData: FormData) => Promise<RepresentativeFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField
          label="Full Name"
          name="fullName"
          defaultValue={representative?.fullName}
          error={state.fieldErrors?.fullName}
        />
        <FormField
          label="Role"
          name="role"
          placeholder="e.g. National Representative"
          defaultValue={representative?.diplomaticAssignment?.role ?? representative?.title}
          error={state.fieldErrors?.role}
        />
        <FormField
          label="Country"
          name="country"
          required={false}
          defaultValue={representative?.diplomaticAssignment?.country ?? undefined}
          error={state.fieldErrors?.country}
        />
        <FormField
          label="Region"
          name="region"
          required={false}
          defaultValue={representative?.diplomaticAssignment?.region ?? undefined}
          error={state.fieldErrors?.region}
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          required={false}
          defaultValue={representative?.email ?? undefined}
          error={state.fieldErrors?.email}
        />
        <div>
          <label htmlFor="delegationId" className="text-sm font-medium text-neutral-800">
            Delegation
          </label>
          <select
            id="delegationId"
            name="delegationId"
            defaultValue={representative?.diplomaticAssignment?.delegationId ?? ""}
            className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            <option value="">None</option>
            {delegations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <FormField label="Biography" name="bio" textarea required={false} defaultValue={representative?.bio ?? undefined} />

      <div>
        <label htmlFor="photo" className="text-sm font-medium text-neutral-800">
          Photograph
        </label>
        {representative?.photoUrl && (
          <Image
            src={profilePhotoUrl(representative.id)}
            alt={representative.fullName}
            width={64}
            height={64}
            unoptimized
            className="mt-2 h-16 w-16 rounded-full object-cover"
          />
        )}
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/*"
          className="mt-1.5 block w-full text-sm text-neutral-600 file:mr-4 file:rounded-md file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100"
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-neutral-800">
        <input
          type="checkbox"
          name="publicVisible"
          value="true"
          defaultChecked={representative?.publicVisible ?? false}
          className="rounded border-neutral-300"
        />
        Visible on the public Diplomatic Section leadership page
      </label>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : representative ? "Save Changes" : "Appoint Representative"}
      </Button>
    </form>
  );
}
