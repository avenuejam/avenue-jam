import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  approveDiplomaticApplication,
  declineDiplomaticApplication,
  archiveDiplomaticApplication,
} from "@/lib/actions/diplomaticApplications";
import { ApplicationCard } from "@/components/admin/ApplicationCard";

export const metadata: Metadata = { title: "Diplomatic Section Applications" };

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

const STATUS_STYLES: Record<string, string> = {
  SUBMITTED: "bg-amber-50 text-amber-800 border-amber-200",
  UNDER_REVIEW: "bg-blue-50 text-blue-800 border-blue-200",
  APPROVED: "bg-green-50 text-green-800 border-green-200",
  DECLINED: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

export default async function DiplomaticApplicationsPage() {
  const applications = await prisma.diplomaticApplication.findMany({
    where: { archivedAt: null },
    orderBy: { createdAt: "desc" },
    include: { reviewedBy: true },
  });

  const pending = applications.filter((a) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW");
  const reviewed = applications.filter((a) => a.status === "APPROVED" || a.status === "DECLINED");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Diplomatic Section Applications</h1>
      <p className="mt-1 text-sm text-neutral-500">Program applications and expressions of interest.</p>

      <h2 className="mt-10 text-lg font-semibold text-neutral-900">Awaiting Review ({pending.length})</h2>
      {pending.length === 0 && <p className="mt-4 text-sm text-neutral-500">Nothing to review.</p>}
      <div className="mt-4 space-y-3">
        {pending.map((a) => (
          <ApplicationCard
            key={a.id}
            title={a.applicantName}
            subtitle={`${a.schoolOrOrganization || "—"}${a.country ? ` — ${a.country}` : ""}`}
            status={a.status.replace("_", " ")}
            statusClass={STATUS_STYLES[a.status]}
            submittedLabel={formatDate(a.createdAt)}
            approveAction={approveDiplomaticApplication.bind(null, a.id)}
            declineAction={declineDiplomaticApplication.bind(null, a.id)}
            fields={[
              { label: "Email", value: a.email },
              { label: "Program of interest", value: a.programInterest },
              { label: "Motivation", value: a.motivation, fullWidth: true },
              { label: "Submitted", value: formatDate(a.createdAt) },
            ]}
          />
        ))}
      </div>

      <h2 className="mt-12 text-lg font-semibold text-neutral-900">Reviewed ({reviewed.length})</h2>
      <div className="mt-4 space-y-3">
        {reviewed.map((a) => (
          <div key={a.id} className="rounded-lg border border-neutral-200 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-neutral-800">{a.applicantName}</span>
              <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[a.status]}`}>
                {a.status}
              </span>
            </div>
            <p className="mt-1 text-neutral-500">
              Reviewed {a.reviewedAt ? formatDate(a.reviewedAt) : "—"}
              {a.reviewedBy ? ` by ${a.reviewedBy.name}` : ""}
              {a.reviewNote ? ` — "${a.reviewNote}"` : ""}
            </p>
            <form action={archiveDiplomaticApplication.bind(null, a.id)} className="mt-2">
              <button type="submit" className="text-xs text-neutral-500 hover:underline">
                Archive
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
