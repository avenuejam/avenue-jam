import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHeading } from "@/components/Section";
import { PEOPLE } from "@/lib/constants";
import { getPublicProfiles } from "@/lib/data/profiles";
import { DIVISION_LABELS } from "@/lib/divisionLabels";
import { profilePhotoUrl } from "@/lib/publicAssetUrl";

export const metadata: Metadata = {
  title: "Leadership",
  description: "Meet AVENUE JAM's Executive Director and Executive Board.",
};

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);
}

function LeaderCard({ name, role, photo }: { name: string; role: string; photo?: string | null }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-6">
      {photo ? (
        <Image
          src={photo}
          alt={name}
          width={56}
          height={56}
          unoptimized={photo.startsWith("http")}
          className="h-14 w-14 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-800 text-lg font-semibold text-white">
          {initials(name)}
        </div>
      )}
      <h3 className="mt-4 font-semibold text-brand-950">{name}</h3>
      <p className="text-sm font-medium text-brand-600">{role}</p>
    </div>
  );
}

const executiveDirector = PEOPLE.find((p) => p.department === "Office of the Executive Director")!;
const executiveBoard = PEOPLE.filter((p) => p.department === "Office of the National Executive Board");

export default async function LeadershipPage() {
  // Additive merge with the real, hand-maintained PEOPLE array above — the
  // centralized profile system (/admin/directory) lets administrators add
  // to this page without touching source code, but existing real entries
  // are never altered or removed by it.
  const profiles = await getPublicProfiles();
  const byDivision = (division: string) => profiles.filter((p) => p.division === division);

  const execOfficeProfiles = byDivision("EXECUTIVE_OFFICE");
  const execBoardProfiles = byDivision("EXECUTIVE_BOARD");
  const otherDivisions = (["NATIONAL_CENTRAL_OPERATIONS", "GEOGRAPHIC_LEADERSHIP", "DIPLOMATIC_SECTION"] as const)
    .map((division) => ({ division, profiles: byDivision(division) }))
    .filter((d) => d.profiles.length > 0);

  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="Leadership"
        description="AVENUE JAM is led by an Executive Director and a National Executive Board."
      />

      <Section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Office of the Executive Director" title="Executive Director" />
          <Link href="/about/directory" className="text-sm font-semibold text-brand-700 hover:underline">
            View full directory &rarr;
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <LeaderCard
            name={executiveDirector.name}
            role={executiveDirector.role}
            photo={executiveDirector.photo}
          />
          {execOfficeProfiles.map((p) => (
            <LeaderCard key={p.id} name={p.displayName || p.fullName} role={p.title} photo={p.photoUrl ? profilePhotoUrl(p.id) : null} />
          ))}
        </div>
      </Section>

      <Section tone="neutral">
        <SectionHeading eyebrow="Governance" title="Office of the National Executive Board" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {executiveBoard.map((m) => (
            <LeaderCard key={m.name} name={m.name} role={m.role} photo={m.photo} />
          ))}
          {execBoardProfiles.map((p) => (
            <LeaderCard key={p.id} name={p.displayName || p.fullName} role={p.title} photo={p.photoUrl ? profilePhotoUrl(p.id) : null} />
          ))}
        </div>
        <p className="mt-6 text-sm text-neutral-500">
          For the full organizational structure — the Department of National Central Operations,
          geographic leadership, and how it all connects to chapters — see the{" "}
          <Link href="/about/directory" className="font-semibold text-brand-700 hover:underline">
            Directory
          </Link>
          .
        </p>
      </Section>

      {otherDivisions.map(({ division, profiles: divisionProfiles }) => (
        <Section key={division}>
          <SectionHeading eyebrow="Leadership" title={DIVISION_LABELS[division]} />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {divisionProfiles.map((p) => (
              <LeaderCard key={p.id} name={p.displayName || p.fullName} role={p.title} photo={p.photoUrl ? profilePhotoUrl(p.id) : null} />
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
