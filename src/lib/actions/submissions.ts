"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

/**
 * Lifecycle actions (archive/restore/permanently delete) for the five
 * simple form-submission models. Each archive is recoverable via
 * /admin/trash; permanent deletion actually removes the row — there is no
 * further recovery after that.
 */

async function logAndRevalidate(action: string, entityType: string, id: string, summary: string, actorId: string) {
  await logAudit({ action, entityType, entityId: id, summary, actorId });
  revalidatePath("/admin/submissions");
  revalidatePath("/admin/trash");
}

export async function archiveContactSubmission(id: string) {
  const session = await requireAdminSession();
  await prisma.contactSubmission.update({ where: { id }, data: { archivedAt: new Date() } });
  await logAndRevalidate("contactSubmission.archived", "Contact submission", id, "Contact submission archived", session.user.id);
}
export async function restoreContactSubmission(id: string) {
  const session = await requireAdminSession();
  await prisma.contactSubmission.update({ where: { id }, data: { archivedAt: null } });
  await logAndRevalidate("contactSubmission.restored", "Contact submission", id, "Contact submission restored", session.user.id);
}
export async function deleteContactSubmission(id: string) {
  const session = await requireAdminSession();
  await prisma.contactSubmission.delete({ where: { id } });
  await logAndRevalidate("contactSubmission.deleted", "Contact submission", id, "Contact submission permanently deleted", session.user.id);
}

export async function archiveVolunteerApplication(id: string) {
  const session = await requireAdminSession();
  await prisma.volunteerApplication.update({ where: { id }, data: { archivedAt: new Date() } });
  await logAndRevalidate("volunteerApplication.archived", "Volunteer application", id, "Volunteer application archived", session.user.id);
}
export async function restoreVolunteerApplication(id: string) {
  const session = await requireAdminSession();
  await prisma.volunteerApplication.update({ where: { id }, data: { archivedAt: null } });
  await logAndRevalidate("volunteerApplication.restored", "Volunteer application", id, "Volunteer application restored", session.user.id);
}
export async function deleteVolunteerApplication(id: string) {
  const session = await requireAdminSession();
  await prisma.volunteerApplication.delete({ where: { id } });
  await logAndRevalidate("volunteerApplication.deleted", "Volunteer application", id, "Volunteer application permanently deleted", session.user.id);
}

export async function archivePartnershipRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.partnershipRequest.update({ where: { id }, data: { archivedAt: new Date() } });
  await logAndRevalidate("partnershipRequest.archived", "Partnership request", id, "Partnership request archived", session.user.id);
}
export async function restorePartnershipRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.partnershipRequest.update({ where: { id }, data: { archivedAt: null } });
  await logAndRevalidate("partnershipRequest.restored", "Partnership request", id, "Partnership request restored", session.user.id);
}
export async function deletePartnershipRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.partnershipRequest.delete({ where: { id } });
  await logAndRevalidate("partnershipRequest.deleted", "Partnership request", id, "Partnership request permanently deleted", session.user.id);
}

export async function archiveSpeakerRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.speakerRequest.update({ where: { id }, data: { archivedAt: new Date() } });
  await logAndRevalidate("speakerRequest.archived", "Speaker request", id, "Speaker request archived", session.user.id);
}
export async function restoreSpeakerRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.speakerRequest.update({ where: { id }, data: { archivedAt: null } });
  await logAndRevalidate("speakerRequest.restored", "Speaker request", id, "Speaker request restored", session.user.id);
}
export async function deleteSpeakerRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.speakerRequest.delete({ where: { id } });
  await logAndRevalidate("speakerRequest.deleted", "Speaker request", id, "Speaker request permanently deleted", session.user.id);
}

export async function archiveInterviewRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.interviewRequest.update({ where: { id }, data: { archivedAt: new Date() } });
  await logAndRevalidate("interviewRequest.archived", "Interview request", id, "Interview request archived", session.user.id);
}
export async function restoreInterviewRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.interviewRequest.update({ where: { id }, data: { archivedAt: null } });
  await logAndRevalidate("interviewRequest.restored", "Interview request", id, "Interview request restored", session.user.id);
}
export async function deleteInterviewRequest(id: string) {
  const session = await requireAdminSession();
  await prisma.interviewRequest.delete({ where: { id } });
  await logAndRevalidate("interviewRequest.deleted", "Interview request", id, "Interview request permanently deleted", session.user.id);
}
