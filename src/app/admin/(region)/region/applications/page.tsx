import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireRegionAssignment } from "@/lib/auth";
import { stateMatchesRegion, getRegion } from "@/lib/regions";
import { approveApplicationRegional, declineApplicationRegional } from "@/lib/actions/applications";
import { ApplicationCard } from "@/components/admin/ApplicationCard";

export const metadata: Metadata = { title: "Regional Applications" };

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function parseUploads(fileUploads: string | null): { fileName: string }[] {
  if (!fileUploads) return [];
  try {
    return JSON.parse(fileUploads);
  } catch {
    return [];
  }
}

const STATUS_STYLES: Record<string, string> = {
  SUBMITTED: "bg-amber-50 text-amber-800 border-amber-200",
  UNDER_REVIEW: "bg-blue-50 text-blue-800 border-blue-200",
  APPROVED: "bg-green-50 text-green-800 border-green-200",
  DECLINED: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

export default async function RegionApplicationsPage() {
  const { regionAssignment } = await requireRegionAssignment();
  const region = getRegion(regionAssignment);

  const allApplications = await prisma.chapterApplication.findMany({
    where: { archivedAt: null },
    orderBy: { createdAt: "desc" },
    include: { reviewedBy: true },
  });
  const applications = allApplications.filter((a) => stateMatchesRegion(a.state, regionAssignment));

  const pending = applications.filter((a) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW");
  const reviewed = applications.filter((a) => a.status === "APPROVED" || a.status === "DECLINED");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Applications — {regionAssignment}</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Approving creates a Chapter record (status: Pending) in your region from the application&apos;s details.
      </p>
      {region?.type === "SPECIAL_REGION" && (
        <p className="mt-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Applications only record city/state, not metro area, so this list shows every pending application from{" "}
          {region.homeState} — not only {regionAssignment}. Double-check the city before approving.
        </p>
      )}

      <h2 className="mt-10 text-lg font-semibold text-neutral-900">Awaiting Review ({pending.length})</h2>
      {pending.length === 0 && <p className="mt-4 text-sm text-neutral-500">Nothing to review.</p>}
      <div className="mt-4 space-y-3">
        {pending.map((a) => {
          const uploads = parseUploads(a.fileUploads);
          return (
            <ApplicationCard
              key={a.id}
              title={a.proposedChapterName}
              subtitle={`${a.schoolOrOrganization} — ${a.city}, ${a.state}`}
              status={a.status.replace("_", " ")}
              statusClass={STATUS_STYLES[a.status]}
              submittedLabel={formatDate(a.createdAt)}
              approveAction={approveApplicationRegional.bind(null, a.id)}
              declineAction={declineApplicationRegional.bind(null, a.id)}
              fields={[
                { label: "Applicant", value: `${a.applicantName} (${a.email})` },
                { label: "Advisor", value: `${a.advisorName} (${a.advisorEmail})` },
                { label: "Motivation", value: a.motivation, fullWidth: true },
                { label: "Leadership experience", value: a.leadershipExperience, fullWidth: true },
                { label: "Submitted", value: formatDate(a.createdAt) },
                ...(uploads.length > 0
                  ? [
                      {
                        label: "Uploaded files",
                        fullWidth: true,
                        value: (
                          <div className="flex flex-wrap gap-3">
                            {uploads.map((file, i) => (
                              <a
                                key={i}
                                href={`/api/chapter-applications/${a.id}/files/${i}`}
                                className="text-brand-700 hover:underline"
                              >
                                {file.fileName}
                              </a>
                            ))}
                          </div>
                        ),
                      },
                    ]
                  : []),
              ]}
            />
          );
        })}
      </div>

      <h2 className="mt-12 text-lg font-semibold text-neutral-900">Reviewed ({reviewed.length})</h2>
      <div className="mt-4 space-y-3">
        {reviewed.map((a) => (
          <div key={a.id} className="rounded-lg border border-neutral-200 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-neutral-800">{a.proposedChapterName}</span>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[a.status]}`}>
                {a.status}
              </span>
            </div>
            <p className="mt-1 text-neutral-500">
              Reviewed {a.reviewedAt ? formatDate(a.reviewedAt) : "—"}
              {a.reviewedBy ? ` by ${a.reviewedBy.name}` : ""}
              {a.reviewNote ? ` — "${a.reviewNote}"` : ""}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
