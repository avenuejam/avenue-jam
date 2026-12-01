"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { put, del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { requireOrgManagementSession, ADMIN_ROLES, CONTENT_ROLES, REGIONAL_LEADERSHIP_ROLES, CHAPTER_LEADERSHIP_ROLES, DIPLOMATIC_ALL_ROLES } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const MAX_FILE_BYTES = 25 * 1024 * 1024;

/**
 * Role-group checkboxes shown on the upload form, expanded into real roles
 * on save. Not exported — a "use server" file may only export async
 * functions; see src/components/admin/DocumentUploadForm.tsx for the
 * matching (independently defined) checkbox labels.
 */
const VISIBILITY_GROUPS = {
  nationalStaff: CONTENT_ROLES,
  regionalLeadership: REGIONAL_LEADERSHIP_ROLES,
  chapterLeadership: CHAPTER_LEADERSHIP_ROLES,
  diplomaticSection: DIPLOMATIC_ALL_ROLES,
} as const;

const CATEGORIES = [
  "GOVERNANCE",
  "EXECUTIVE_BOARD",
  "NATIONAL_OPERATIONS",
  "DIPLOMATIC_SECTION",
  "REGIONAL_LEADERSHIP",
  "CHAPTERS",
  "POLICIES",
  "REPORTS",
  "INSTITUTIONAL_PARTNERSHIPS",
] as const;

const schema = z.object({
  title: z.string().trim().min(2, "Please enter a title."),
  description: z.string().trim().optional(),
  category: z.enum(CATEGORIES),
});

export type DocumentFormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

export async function uploadDocument(
  _prevState: DocumentFormState,
  formData: FormData,
): Promise<DocumentFormState> {
  const session = await requireOrgManagementSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: DocumentFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Please choose a file to upload." };
  }
  if (file.size > MAX_FILE_BYTES) {
    return { status: "error", message: `"${file.name}" exceeds the 25MB upload limit.` };
  }

  const visibleToRoles = Object.entries(VISIBILITY_GROUPS)
    .filter(([group]) => formData.get(group) === "true")
    .flatMap(([, roles]) => roles);
  // Always visible to national admins regardless of selection — they manage the library.
  const roles = Array.from(new Set([...visibleToRoles, ...ADMIN_ROLES]));

  const blob = await put(`documents/${crypto.randomUUID()}-${file.name}`, file, { access: "private" });

  const document = await prisma.internalDocument.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description || null,
      category: parsed.data.category,
      fileUrl: blob.url,
      fileName: file.name,
      visibleToRoles: roles,
      uploadedById: session.user.id,
    },
  });

  await logAudit({
    action: "document.uploaded",
    entityType: "InternalDocument",
    entityId: document.id,
    summary: `Document "${document.title}" uploaded`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/documents");
  return { status: "success", message: `"${document.title}" uploaded.` };
}

export async function deleteDocument(id: string) {
  const session = await requireOrgManagementSession();
  const document = await prisma.internalDocument.findUnique({ where: { id } });
  if (!document) return;

  await del(document.fileUrl).catch(() => {});
  await prisma.internalDocument.delete({ where: { id } });

  await logAudit({
    action: "document.deleted",
    entityType: "InternalDocument",
    entityId: id,
    summary: `Document "${document.title}" deleted`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/documents");
}
