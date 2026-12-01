"use client";

import { useActionState } from "react";
import Image from "next/image";
import type { OrganizationalProfile } from "@prisma/client";
import { createProfile, type ProfileFormState } from "@/lib/actions/profiles";
import { DIVISION_LABELS, DIVISION_ORDER } from "@/lib/divisionLabels";
import { profilePhotoUrl } from "@/lib/publicAssetUrl";
import { FormField } from "@/components/forms/FormField";
import { Button } from "@/components/Button";

const initialState: ProfileFormState = { status: "idle" };

function toDateInputValue(date?: Date | null) {
  if (!date) return undefined;
  return date.toISOString().slice(0, 10);
}

export function ProfileForm({
  profile,
  unlinkedUsers,
  action,
}: {
  profile?: OrganizationalProfile;
  unlinkedUsers: { id: string; name: string; email: string }[];
  action?: (prevState: ProfileFormState, formData: FormData) => Promise<ProfileFormState>;
}) {
  const [state, formAction, pending] = useActionState(action ?? createProfile, initialState);

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Full Name" name="fullName" defaultValue={profile?.fullName} error={state.fieldErrors?.fullName} />
        <FormField
          label="Preferred Display Name"
          name="displayName"
          required={false}
          defaultValue={profile?.displayName ?? undefined}
          error={state.fieldErrors?.displayName}
        />
        <FormField label="Title / Position" name="title" defaultValue={profile?.title} error={state.fieldErrors?.title} />
        <div>
          <label htmlFor="division" className="text-sm font-medium text-neutral-800">
            Organizational Division <span className="text-brand-600">*</span>
          </label>
          <select
            id="division"
            name="division"
            required
            defaultValue={profile?.division ?? ""}
            className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          >
            <option value="" disabled>
              Select a division
            </option>
            {DIVISION_ORDER.map((d) => (
              <option key={d} value={d}>
                {DIVISION_LABELS[d]}
              </option>
            ))}
          </select>
        </div>
        <FormField
          label="Department"
          name="department"
          required={false}
          defaultValue={profile?.department ?? undefined}
          error={state.fieldErrors?.department}
        />
        <FormField
          label="Leadership Category"
          name="leadershipCategory"
          required={false}
          placeholder="e.g. Executive Board"
          defaultValue={profile?.leadershipCategory ?? undefined}
          error={state.fieldErrors?.leadershipCategory}
        />
        <FormField
          label="Region"
          name="region"
          required={false}
          defaultValue={profile?.region ?? undefined}
          error={state.fieldErrors?.region}
        />
        <FormField
          label="Country / State"
          name="countryOrState"
          required={false}
          defaultValue={profile?.countryOrState ?? undefined}
          error={state.fieldErrors?.countryOrState}
        />
        <FormField
          label="Email"
          name="email"
          type="email"
          required={false}
          defaultValue={profile?.email ?? undefined}
          error={state.fieldErrors?.email}
        />
        <FormField
          label="Public Contact"
          name="publicContact"
          required={false}
          placeholder="Shown publicly instead of email, if set"
          defaultValue={profile?.publicContact ?? undefined}
          error={state.fieldErrors?.publicContact}
        />
        <FormField
          label="Appointed On"
          name="appointedAt"
          type="date"
          required={false}
          defaultValue={toDateInputValue(profile?.appointedAt)}
          error={state.fieldErrors?.appointedAt}
        />
        <FormField
          label="Display Order"
          name="sortOrder"
          type="number"
          required={false}
          defaultValue={profile ? String(profile.sortOrder) : "0"}
          error={state.fieldErrors?.sortOrder}
        />
      </div>

      <FormField label="Biography" name="bio" textarea required={false} defaultValue={profile?.bio ?? undefined} />

      <div>
        <label htmlFor="photo" className="text-sm font-medium text-neutral-800">
          Photograph
        </label>
        {profile?.photoUrl && (
          <Image
            src={profilePhotoUrl(profile.id)}
            alt={profile.fullName}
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

      <div>
        <label htmlFor="userId" className="text-sm font-medium text-neutral-800">
          Linked Staff Account
        </label>
        <select
          id="userId"
          name="userId"
          defaultValue={profile?.userId ?? ""}
          className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        >
          <option value="">None — public-only profile, no login</option>
          {unlinkedUsers.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-neutral-500">
          Optional. Deactivating or deleting the linked account never deletes this profile.
        </p>
      </div>

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm font-medium text-neutral-800">
          <input
            type="checkbox"
            name="publicVisible"
            value="true"
            defaultChecked={profile?.publicVisible ?? false}
            className="rounded border-neutral-300"
          />
          Visible on public Leadership/Directory pages
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-neutral-800">
          <input
            type="checkbox"
            name="featuredOnHomepage"
            value="true"
            defaultChecked={profile?.featuredOnHomepage ?? false}
            className="rounded border-neutral-300"
          />
          Featured on homepage
        </label>
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : profile ? "Save Changes" : "Create Profile"}
      </Button>
    </form>
  );
}
