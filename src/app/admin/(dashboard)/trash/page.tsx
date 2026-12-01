import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireOrgManagementSession } from "@/lib/auth";
import { Table } from "@/components/admin/Table";
import { AdminSection } from "@/components/admin/AdminSection";
import { DIVISION_LABELS } from "@/lib/divisionLabels";
import { restoreApplication, permanentlyDeleteApplication } from "@/lib/actions/applications";
import {
  restoreDiplomaticApplication,
  permanentlyDeleteDiplomaticApplication,
} from "@/lib/actions/diplomaticApplications";
import {
  restoreContactSubmission,
  deleteContactSubmission,
  restoreVolunteerApplication,
  deleteVolunteerApplication,
  restorePartnershipRequest,
  deletePartnershipRequest,
  restoreSpeakerRequest,
  deleteSpeakerRequest,
  restoreInterviewRequest,
  deleteInterviewRequest,
} from "@/lib/actions/submissions";
import { restoreProfile, permanentlyDeleteProfile } from "@/lib/actions/profiles";

export const metadata: Metadata = { title: "Trash" };

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function RestoreDeleteActions({ onRestore, onDelete }: { onRestore: () => Promise<void>; onDelete: () => Promise<void> }) {
  return (
    <div className="flex gap-3">
      <form action={onRestore}>
        <button type="submit" className="text-brand-700 hover:underline">
          Restore
        </button>
      </form>
      <form action={onDelete}>
        <button type="submit" className="text-red-600 hover:underline">
          Delete Permanently
        </button>
      </form>
    </div>
  );
}

export default async function TrashPage() {
  await requireOrgManagementSession();

  const [
    chapterApplications,
    diplomaticApplications,
    contactSubmissions,
    volunteerApplications,
    partnershipRequests,
    speakerRequests,
    interviewRequests,
    profiles,
  ] = await Promise.all([
    prisma.chapterApplication.findMany({ where: { archivedAt: { not: null } }, orderBy: { createdAt: "desc" } }),
    prisma.diplomaticApplication.findMany({ where: { archivedAt: { not: null } }, orderBy: { createdAt: "desc" } }),
    prisma.contactSubmission.findMany({ where: { archivedAt: { not: null } }, orderBy: { createdAt: "desc" } }),
    prisma.volunteerApplication.findMany({ where: { archivedAt: { not: null } }, orderBy: { createdAt: "desc" } }),
    prisma.partnershipRequest.findMany({ where: { archivedAt: { not: null } }, orderBy: { createdAt: "desc" } }),
    prisma.speakerRequest.findMany({ where: { archivedAt: { not: null } }, orderBy: { createdAt: "desc" } }),
    prisma.interviewRequest.findMany({ where: { archivedAt: { not: null } }, orderBy: { createdAt: "desc" } }),
    prisma.organizationalProfile.findMany({ where: { status: "ARCHIVED" }, orderBy: { updatedAt: "desc" } }),
  ]);

  const sections = [
    { id: "chapter-apps", label: "Chapter Applications", count: chapterApplications.length },
    { id: "diplomatic-apps", label: "Diplomatic Applications", count: diplomaticApplications.length },
    { id: "profiles", label: "Profiles", count: profiles.length },
    { id: "contact", label: "Contact", count: contactSubmissions.length },
    { id: "volunteer", label: "Volunteer", count: volunteerApplications.length },
    { id: "partnership", label: "Partnership", count: partnershipRequests.length },
    { id: "speaker", label: "Speaker", count: speakerRequests.length },
    { id: "interview", label: "Interview", count: interviewRequests.length },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Trash</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Archived records are recoverable with Restore. Permanently deleting a record cannot be undone.
      </p>

      <nav className="mt-6 flex flex-wrap gap-2 border-b border-neutral-200 pb-6">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="rounded-full border border-neutral-200 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            {s.label} ({s.count})
          </a>
        ))}
      </nav>

      <AdminSection id="chapter-apps" title="Chapter Applications" count={chapterApplications.length}>
        <Table
          columns={[
            { key: "name", label: "Proposed Chapter" },
            { key: "createdAt", label: "Submitted" },
            { key: "actions", label: "" },
          ]}
          rows={chapterApplications.map((a) => ({
            name: a.proposedChapterName,
            createdAt: formatDate(a.createdAt),
            actions: (
              <RestoreDeleteActions
                onRestore={restoreApplication.bind(null, a.id)}
                onDelete={permanentlyDeleteApplication.bind(null, a.id)}
              />
            ),
          }))}
        />
      </AdminSection>

      <AdminSection id="diplomatic-apps" title="Diplomatic Applications" count={diplomaticApplications.length}>
        <Table
          columns={[
            { key: "name", label: "Applicant" },
            { key: "createdAt", label: "Submitted" },
            { key: "actions", label: "" },
          ]}
          rows={diplomaticApplications.map((a) => ({
            name: a.applicantName,
            createdAt: formatDate(a.createdAt),
            actions: (
              <RestoreDeleteActions
                onRestore={restoreDiplomaticApplication.bind(null, a.id)}
                onDelete={permanentlyDeleteDiplomaticApplication.bind(null, a.id)}
              />
            ),
          }))}
        />
      </AdminSection>

      <AdminSection id="profiles" title="Profiles" count={profiles.length}>
        <Table
          columns={[
            { key: "name", label: "Name" },
            { key: "division", label: "Division" },
            { key: "actions", label: "" },
          ]}
          rows={profiles.map((p) => ({
            name: p.fullName,
            division: DIVISION_LABELS[p.division],
            actions: (
              <RestoreDeleteActions
                onRestore={restoreProfile.bind(null, p.id)}
                onDelete={permanentlyDeleteProfile.bind(null, p.id)}
              />
            ),
          }))}
        />
      </AdminSection>

      <AdminSection id="contact" title="Contact" count={contactSubmissions.length}>
        <Table
          columns={[
            { key: "name", label: "Name" },
            { key: "createdAt", label: "Submitted" },
            { key: "actions", label: "" },
          ]}
          rows={contactSubmissions.map((c) => ({
            name: c.name,
            createdAt: formatDate(c.createdAt),
            actions: (
              <RestoreDeleteActions
                onRestore={restoreContactSubmission.bind(null, c.id)}
                onDelete={deleteContactSubmission.bind(null, c.id)}
              />
            ),
          }))}
        />
      </AdminSection>

      <AdminSection id="volunteer" title="Volunteer Applications" count={volunteerApplications.length}>
        <Table
          columns={[
            { key: "name", label: "Name" },
            { key: "createdAt", label: "Submitted" },
            { key: "actions", label: "" },
          ]}
          rows={volunteerApplications.map((v) => ({
            name: v.name,
            createdAt: formatDate(v.createdAt),
            actions: (
              <RestoreDeleteActions
                onRestore={restoreVolunteerApplication.bind(null, v.id)}
                onDelete={deleteVolunteerApplication.bind(null, v.id)}
              />
            ),
          }))}
        />
      </AdminSection>

      <AdminSection id="partnership" title="Partnership Requests" count={partnershipRequests.length}>
        <Table
          columns={[
            { key: "name", label: "Organization" },
            { key: "createdAt", label: "Submitted" },
            { key: "actions", label: "" },
          ]}
          rows={partnershipRequests.map((p) => ({
            name: p.organizationName,
            createdAt: formatDate(p.createdAt),
            actions: (
              <RestoreDeleteActions
                onRestore={restorePartnershipRequest.bind(null, p.id)}
                onDelete={deletePartnershipRequest.bind(null, p.id)}
              />
            ),
          }))}
        />
      </AdminSection>

      <AdminSection id="speaker" title="Speaker Requests" count={speakerRequests.length}>
        <Table
          columns={[
            { key: "name", label: "Requester" },
            { key: "createdAt", label: "Submitted" },
            { key: "actions", label: "" },
          ]}
          rows={speakerRequests.map((s) => ({
            name: s.requesterName,
            createdAt: formatDate(s.createdAt),
            actions: (
              <RestoreDeleteActions
                onRestore={restoreSpeakerRequest.bind(null, s.id)}
                onDelete={deleteSpeakerRequest.bind(null, s.id)}
              />
            ),
          }))}
        />
      </AdminSection>

      <AdminSection id="interview" title="Interview Requests" count={interviewRequests.length}>
        <Table
          columns={[
            { key: "name", label: "Name" },
            { key: "createdAt", label: "Submitted" },
            { key: "actions", label: "" },
          ]}
          rows={interviewRequests.map((i) => ({
            name: i.name,
            createdAt: formatDate(i.createdAt),
            actions: (
              <RestoreDeleteActions
                onRestore={restoreInterviewRequest.bind(null, i.id)}
                onDelete={deleteInterviewRequest.bind(null, i.id)}
              />
            ),
          }))}
        />
      </AdminSection>
    </div>
  );
}
