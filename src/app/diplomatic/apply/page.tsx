import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { DiplomaticApplicationForm } from "@/components/forms/DiplomaticApplicationForm";

export const metadata: Metadata = {
  title: "Apply — Diplomatic Section",
  description: "Apply to the AVENUE JAM Diplomatic Section's programs and opportunities.",
};

export default function DiplomaticApplyPage() {
  return (
    <>
      <PageHero
        eyebrow="AVENUE JAM Diplomatic Section"
        title="Opportunities & Applications"
        description="Interested in international diplomacy, including United Nations events in New York City? The Diplomatic Section is open to AVENUE JAM students nationwide — apply below."
      />

      <Section>
        <div className="mx-auto max-w-3xl rounded-2xl border border-neutral-200 p-6 sm:p-10">
          <h2 className="text-2xl font-bold text-brand-950">Diplomatic Section Application</h2>
          <p className="mt-2 text-neutral-600">
            Fields marked with <span className="text-brand-600">*</span> are required.
          </p>
          <div className="mt-8">
            <DiplomaticApplicationForm />
          </div>
        </div>
      </Section>
    </>
  );
}
