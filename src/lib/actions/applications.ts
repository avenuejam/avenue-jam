"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession, requireRegionAssignment } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { stateMatchesRegion } from "@/lib/regions";
import { logAudit } from "@/lib/audit";

async function uniqueChapterSlug(base: string) {
  const baseSlug = slugify(base) || "chapter";
  let candidate = baseSlug;
  let suffix = 2;
  while (await prisma.chapter.findUnique({ where: { slug: candidate } })) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export async function approveApplication(id: string, formData: FormData) {
  const session = await requireAdminSession();
  const reviewNote = (formData.get("reviewNote") as string | null)?.trim() || null;

  const application = await prisma.chapterApplication.findUnique({ where: { id } });
  if (!application) return;

  const slug = await uniqueChapterSlug(application.proposedChapterName);

  await prisma.$transaction([
    prisma.chapter.create({
      data: {
        slug,
        name: application.proposedChapterName,
        schoolOrOrg: application.schoolOrOrganization,
        city: application.city,
        state: application.state,
        region: application.state,
        status: "PENDING",
        president: application.applicantName,
        officers: "[]",
        advisor: application.advisorName,
        advisorEmail: application.advisorEmail,
        summary: application.motivation,
      },
    }),
    prisma.chapterApplication.update({
      where: { id },
      data: {
        status: "APPROVED",
        reviewNote,
        reviewedAt: new Date(),
        reviewedById: session.user.id,
      },
    }),
  ]);

  await logAudit({
    action: "application.approved",
    entityType: "ChapterApplication",
    entityId: id,
    summary: `Chapter application "${application.proposedChapterName}" approved`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/applications");
  revalidatePath("/admin/chapters");
  revalidatePath("/chapters");
  revalidatePath("/");
}

export async function declineApplication(id: string, formData: FormData) {
  const session = await requireAdminSession();
  const reviewNote = (formData.get("reviewNote") as string | null)?.trim() || null;

  const application = await prisma.chapterApplication.update({
    where: { id },
    data: {
      status: "DECLINED",
      reviewNote,
      reviewedAt: new Date(),
      reviewedById: session.user.id,
    },
  });

  await logAudit({
    action: "application.declined",
    entityType: "ChapterApplication",
    entityId: id,
    summary: `Chapter application "${application.proposedChapterName}" declined`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/applications");
}

/**
 * Regional counterpart of requireAdminSession's application review — re-
 * verifies the application actually falls within the caller's region
 * server-side, since the /admin/region UI's filtering isn't a security
 * boundary on its own. Returns the caller's regionAssignment on success.
 */
async function requireApplicationInOwnRegion(applicationState: string) {
  const { session, regionAssignment } = await requireRegionAssignment();
  if (!stateMatchesRegion(applicationState, regionAssignment)) {
    throw new Error("This application is outside your assigned region.");
  }
  return { session, regionAssignment };
}

export async function approveApplicationRegional(id: string, formData: FormData) {
  const application = await prisma.chapterApplication.findUnique({ where: { id } });
  if (!application) return;

  const { session, regionAssignment } = await requireApplicationInOwnRegion(application.state);
  const reviewNote = (formData.get("reviewNote") as string | null)?.trim() || null;

  const slug = await uniqueChapterSlug(application.proposedChapterName);

  await prisma.$transaction([
    prisma.chapter.create({
      data: {
        slug,
        name: application.proposedChapterName,
        schoolOrOrg: application.schoolOrOrganization,
        city: application.city,
        state: application.state,
        region: regionAssignment,
        status: "PENDING",
        president: application.applicantName,
        officers: "[]",
        advisor: application.advisorName,
        advisorEmail: application.advisorEmail,
        summary: application.motivation,
      },
    }),
    prisma.chapterApplication.update({
      where: { id },
      data: {
        status: "APPROVED",
        reviewNote,
        reviewedAt: new Date(),
        reviewedById: session.user.id,
      },
    }),
  ]);

  await logAudit({
    action: "application.approved",
    entityType: "ChapterApplication",
    entityId: id,
    summary: `Chapter application "${application.proposedChapterName}" approved (regional)`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/region/applications");
  revalidatePath("/admin/region/chapters");
  revalidatePath("/chapters");
  revalidatePath("/");
}

export async function declineApplicationRegional(id: string, formData: FormData) {
  const application = await prisma.chapterApplication.findUnique({ where: { id } });
  if (!application) return;

  const { session } = await requireApplicationInOwnRegion(application.state);
  const reviewNote = (formData.get("reviewNote") as string | null)?.trim() || null;

  await prisma.chapterApplication.update({
    where: { id },
    data: {
      status: "DECLINED",
      reviewNote,
      reviewedAt: new Date(),
      reviewedById: session.user.id,
    },
  });

  await logAudit({
    action: "application.declined",
    entityType: "ChapterApplication",
    entityId: id,
    summary: `Chapter application "${application.proposedChapterName}" declined (regional)`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/region/applications");
}

// --- Lifecycle: archive / restore / permanently delete ---

export async function archiveApplication(id: string) {
  const session = await requireAdminSession();
  const application = await prisma.chapterApplication.update({ where: { id }, data: { archivedAt: new Date() } });

  await logAudit({
    action: "application.archived",
    entityType: "ChapterApplication",
    entityId: id,
    summary: `Chapter application "${application.proposedChapterName}" archived`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/applications");
  revalidatePath("/admin/trash");
}

export async function restoreApplication(id: string) {
  const session = await requireAdminSession();
  const application = await prisma.chapterApplication.update({ where: { id }, data: { archivedAt: null } });

  await logAudit({
    action: "application.restored",
    entityType: "ChapterApplication",
    entityId: id,
    summary: `Chapter application "${application.proposedChapterName}" restored from the archive`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/applications");
  revalidatePath("/admin/trash");
}

export async function permanentlyDeleteApplication(id: string) {
  const session = await requireAdminSession();
  const application = await prisma.chapterApplication.findUnique({ where: { id } });
  if (!application) return;

  await prisma.chapterApplication.delete({ where: { id } });

  await logAudit({
    action: "application.deleted",
    entityType: "ChapterApplication",
    entityId: id,
    summary: `Chapter application "${application.proposedChapterName}" permanently deleted`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/trash");
}
