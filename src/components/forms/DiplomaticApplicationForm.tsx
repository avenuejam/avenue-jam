"use client";

import { useActionState } from "react";
import { submitDiplomaticApplication, type DiplomaticApplicationState } from "@/lib/actions/diplomaticApplications";
import { FormField } from "@/components/forms/FormField";
import { Honeypot } from "@/components/forms/Honeypot";
import { Button } from "@/components/Button";

const initialState: DiplomaticApplicationState = { status: "idle" };

const PROGRAM_OPTIONS = [
  "International Affairs Education",
  "Institutional Engagement",
  "Youth Delegations",
  "Human Rights & International Cooperation",
  "Other / Not Listed",
];

export function DiplomaticApplicationForm() {
  const [state, formAction, pending] = useActionState(submitDiplomaticApplication, initialState);

  if (state.status === "success") {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-8 text-center">
        <h3 className="text-lg font-semibold text-green-900">Application Submitted</h3>
        <p className="mt-2 text-green-800">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-6">
      <Honeypot />
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField label="Full Name" name="applicantName" error={state.fieldErrors?.applicantName} />
        <FormField label="Email" name="email" type="email" error={state.fieldErrors?.email} />
        <FormField
          label="School or Organization"
          name="schoolOrOrganization"
          required={false}
          error={state.fieldErrors?.schoolOrOrganization}
        />
        <FormField label="Country" name="country" required={false} error={state.fieldErrors?.country} />
        <FormField
          label="Program of Interest"
          name="programInterest"
          options={PROGRAM_OPTIONS}
          error={state.fieldErrors?.programInterest}
        />
      </div>

      <FormField
        label="Why are you interested in the Diplomatic Section?"
        name="motivation"
        textarea
        error={state.fieldErrors?.motivation}
        placeholder="Tell us about your interest in international affairs and what you hope to contribute."
      />

      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Submitting..." : "Submit Application"}
      </Button>
    </form>
  );
}
