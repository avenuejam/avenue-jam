import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHeading } from "@/components/Section";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "Programs & Initiatives",
  description: "How the AVENUE JAM Diplomatic Section connects students to international diplomacy, including United Nations events.",
};

const PROGRAMS = [
  {
    title: "United Nations Visits",
    body: "Opportunities for students to attend United Nations events and other international diplomacy convenings in New York City — complementing AVENUE JAM's civic education curriculum with firsthand exposure to global institutions.",
  },
  {
    title: "Open to Students Nationwide",
    body: "The Diplomatic Section is currently based in New York City, but students from any AVENUE JAM chapter nationwide can apply to take part.",
  },
  {
    title: "International Affairs Education",
    body: "Programming that introduces students to diplomacy, international institutions, and global cooperation, building on AVENUE JAM's civic education work.",
  },
  {
    title: "Human Rights & International Cooperation",
    body: "Programming connecting AVENUE JAM's human rights education with international human rights frameworks and cooperation.",
  },
];

export default function DiplomaticProgramsPage() {
  return (
    <>
      <PageHero
        eyebrow="AVENUE JAM Diplomatic Section"
        title="Programs & Initiatives"
        description="The Diplomatic Section's programming extends AVENUE JAM's civic education, human rights education, and legal rights literacy work into the international arena."
      />

      <Section>
        <SectionHeading eyebrow="Focus Areas" title="What the Diplomatic Section does" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {PROGRAMS.map((program) => (
            <div key={program.title} className="rounded-xl border border-neutral-200 bg-white p-6">
              <h3 className="font-semibold text-brand-950">{program.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{program.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="neutral">
        <div className="rounded-2xl bg-white p-8 text-center">
          <h3 className="text-lg font-semibold text-brand-950">Interested in getting involved?</h3>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-neutral-600">
            Students and partner institutions interested in the Diplomatic Section&apos;s programs can apply or
            reach out directly.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button href="/diplomatic/apply" size="md">
              Apply
            </Button>
            <Button href="/contact" variant="outline" size="md">
              Contact Us
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
