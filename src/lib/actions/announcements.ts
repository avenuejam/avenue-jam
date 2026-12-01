"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireOrgManagementSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const AUDIENCES = ["ALL_STAFF", "EXECUTIVE", "REGIONAL", "DIPLOMATIC", "CHAPTER"] as const;

const schema = z.object({
  title: z.string().trim().min(2, "Please enter a title."),
  body: z.string().trim().min(2, "Please enter the announcement text."),
  expiresAt: z.string().trim().optional(),
});

export type AnnouncementFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

export async function createAnnouncement(
  _prevState: AnnouncementFormState,
  formData: FormData,
): Promise<AnnouncementFormState> {
  const session = await requireOrgManagementSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: AnnouncementFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const audiences = AUDIENCES.filter((a) => formData.get(a) === "true");
  if (audiences.length === 0) {
    return { status: "error", message: "Select at least one audience." };
  }

  const announcement = await prisma.internalAnnouncement.create({
    data: {
      title: parsed.data.title,
      body: parsed.data.body,
      audiences,
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
      createdById: session.user.id,
    },
  });

  await logAudit({
    action: "announcement.created",
    entityType: "InternalAnnouncement",
    entityId: announcement.id,
    summary: `Announcement "${announcement.title}" published to ${audiences.join(", ")}`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/announcements");
  return { status: "idle" };
}

export async function deleteAnnouncement(id: string) {
  const session = await requireOrgManagementSession();
  const announcement = await prisma.internalAnnouncement.findUnique({ where: { id } });
  if (!announcement) return;

  await prisma.internalAnnouncement.delete({ where: { id } });

  await logAudit({
    action: "announcement.deleted",
    entityType: "InternalAnnouncement",
    entityId: id,
    summary: `Announcement "${announcement.title}" removed`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/announcements");
}
