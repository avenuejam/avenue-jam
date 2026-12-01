import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { Section, SectionHeading } from "@/components/Section";
import { prisma } from "@/lib/prisma";
import { profilePhotoUrl } from "@/lib/publicAssetUrl";

export const metadata: Metadata = {
  title: "Diplomatic Representatives",
  description: "The students and staff leading AVENUE JAM's Diplomatic Section, based in New York City.",
};

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);
}

export default async function DiplomaticLeadershipPage() {
  const representatives = await prisma.organizationalProfile.findMany({
    where: { division: "DIPLOMATIC_SECTION", status: "ACTIVE", publicVisible: true },
    include: { diplomaticAssignment: true },
    orderBy: [{ sortOrder: "asc" }, { fullName: "asc" }],
  });

  return (
    <>
      <PageHero
        eyebrow="AVENUE JAM Diplomatic Section"
        title="Diplomatic Representatives"
        description="The students and staff leading AVENUE JAM's Diplomatic Section, based in New York City and open to students nationwide."
      />

      <Section>
        <SectionHeading eyebrow="Leadership" title="Our Team" />
        {representatives.length === 0 ? (
          <p className="mt-8 text-sm text-neutral-500">
            Diplomatic Section leadership and representatives will be listed here as they are appointed.
          </p>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {representatives.map((r) => (
              <div key={r.id} className="rounded-xl border border-neutral-200 bg-white p-6">
                {r.photoUrl ? (
                  <Image
                    src={profilePhotoUrl(r.id)}
                    alt={r.fullName}
                    width={56}
                    height={56}
                    unoptimized
                    className="h-14 w-14 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-800 text-lg font-semibold text-white">
                    {initials(r.fullName)}
                  </div>
                )}
                <h3 className="mt-4 font-semibold text-brand-950">{r.displayName || r.fullName}</h3>
                <p className="text-sm font-medium text-brand-600">{r.diplomaticAssignment?.role ?? r.title}</p>
                {r.diplomaticAssignment?.country && (
                  <p className="mt-1 text-xs uppercase tracking-wide text-neutral-400">
                    {r.diplomaticAssignment.country}
                  </p>
                )}
                {r.bio && <p className="mt-3 text-sm leading-relaxed text-neutral-600">{r.bio}</p>}
              </div>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
