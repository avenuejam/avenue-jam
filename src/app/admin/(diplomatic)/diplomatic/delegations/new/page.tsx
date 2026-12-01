import type { Metadata } from "next";
import { DelegationForm } from "@/components/admin/DelegationForm";

export const metadata: Metadata = { title: "New Delegation" };

export default function NewDelegationPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">New Delegation</h1>
      <div className="mt-6">
        <DelegationForm />
      </div>
    </div>
  );
}
