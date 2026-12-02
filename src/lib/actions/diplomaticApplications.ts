"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireDiplomaticSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { isSpamSubmission } from "@/lib/honeypot";

const submitSchema = z.object({
  applicantName: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  schoolOrOrganization: z.string().trim().optional(),
  country: z.string().trim().optional(),
  programInterest: z.string().trim().min(2, "Please select a program of interest."),
  motivation: z.string().trim().min(20, "Please share a bit more (at least 20 characters)."),
});

export type DiplomaticApplicationState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof submitSchema>, string>>;
};

export async function submitDiplomaticApplication(
  _prevState: DiplomaticApplicationState,
  formData: FormData,
): Promise<DiplomaticApplicationState> {
  if (isSpamSubmission(formData)) {
    return {
      status: "success",
      message: "Thank you! Your application has been submitted to the Diplomatic Section for review.",
    };
  }

  const parsed = submitSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: DiplomaticApplicationState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof submitSchema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  await prisma.diplomaticApplication.create({
    data: {
      applicantName: parsed.data.applicantName,
      email: parsed.data.email,
      schoolOrOrganization: parsed.data.schoolOrOrganization || null,
      country: parsed.data.country || null,
      programInterest: parsed.data.programInterest,
      motivation: parsed.data.motivation,
    },
  });

  return {
    status: "success",
    message: "Thank you! Your application has been submitted to the Diplomatic Section for review.",
  };
}

export async function approveDiplomaticApplication(id: string, formData: FormData) {
  const session = await requireDiplomaticSession();
  const reviewNote = (formData.get("reviewNote") as string | null)?.trim() || null;

  const application = await prisma.diplomaticApplication.update({
    where: { id },
    data: { status: "APPROVED", reviewNote, reviewedAt: new Date(), reviewedById: session.user.id },
  });

  await logAudit({
    action: "diplomatic.application.approved",
    entityType: "DiplomaticApplication",
    entityId: id,
    summary: `Diplomatic Section application from ${application.applicantName} approved`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/applications");
}

export async function declineDiplomaticApplication(id: string, formData: FormData) {
  const session = await requireDiplomaticSession();
  const reviewNote = (formData.get("reviewNote") as string | null)?.trim() || null;

  const application = await prisma.diplomaticApplication.update({
    where: { id },
    data: { status: "DECLINED", reviewNote, reviewedAt: new Date(), reviewedById: session.user.id },
  });

  await logAudit({
    action: "diplomatic.application.declined",
    entityType: "DiplomaticApplication",
    entityId: id,
    summary: `Diplomatic Section application from ${application.applicantName} declined`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/applications");
}

export async function archiveDiplomaticApplication(id: string) {
  const session = await requireDiplomaticSession();
  await prisma.diplomaticApplication.update({ where: { id }, data: { archivedAt: new Date() } });

  await logAudit({
    action: "diplomatic.application.archived",
    entityType: "DiplomaticApplication",
    entityId: id,
    summary: "Diplomatic Section application archived",
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/applications");
  revalidatePath("/admin/trash");
}

export async function restoreDiplomaticApplication(id: string) {
  const session = await requireDiplomaticSession();
  await prisma.diplomaticApplication.update({ where: { id }, data: { archivedAt: null } });

  await logAudit({
    action: "diplomatic.application.restored",
    entityType: "DiplomaticApplication",
    entityId: id,
    summary: "Diplomatic Section application restored from the archive",
    actorId: session.user.id,
  });

  revalidatePath("/admin/diplomatic/applications");
  revalidatePath("/admin/trash");
}

export async function permanentlyDeleteDiplomaticApplication(id: string) {
  const session = await requireDiplomaticSession();
  const application = await prisma.diplomaticApplication.findUnique({ where: { id } });
  if (!application) return;

  await prisma.diplomaticApplication.delete({ where: { id } });

  await logAudit({
    action: "diplomatic.application.deleted",
    entityType: "DiplomaticApplication",
    entityId: id,
    summary: `Diplomatic Section application from ${application.applicantName} permanently deleted`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/trash");
}
