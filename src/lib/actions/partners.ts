"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { put, del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { requirePortalSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const MAX_LOGO_BYTES = 5 * 1024 * 1024;

const schema = z.object({
  name: z.string().trim().min(2, "Please enter a partner name."),
  website: z.string().trim().optional(),
  sortOrder: z.string().trim().optional(),
});

export type PartnerFormState = {
  status: "idle" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

export async function createPartner(
  _prevState: PartnerFormState,
  formData: FormData,
): Promise<PartnerFormState> {
  const session = await requirePortalSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: PartnerFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const file = formData.get("logo");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Please choose a logo image to upload." };
  }
  if (file.size > MAX_LOGO_BYTES) {
    return { status: "error", message: `"${file.name}" exceeds the 5MB logo limit.` };
  }

  const blob = await put(`partners/${crypto.randomUUID()}-${file.name}`, file, { access: "private" });

  const partner = await prisma.partner.create({
    data: {
      name: parsed.data.name,
      website: parsed.data.website || null,
      sortOrder: parsed.data.sortOrder ? Number(parsed.data.sortOrder) : 0,
      logoUrl: blob.url,
    },
  });

  await logAudit({
    action: "partner.created",
    entityType: "Partner",
    entityId: partner.id,
    summary: `Partner "${partner.name}" added`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/partners");
  revalidatePath("/");
  revalidatePath("/partner");
  return { status: "idle" };
}

export async function reorderPartners(orderedIds: string[]) {
  const session = await requirePortalSession();

  await prisma.$transaction(
    orderedIds.map((id, index) => prisma.partner.update({ where: { id }, data: { sortOrder: index } })),
  );

  await logAudit({
    action: "partner.reordered",
    entityType: "Partner",
    summary: `Partner display order updated (${orderedIds.length} partners)`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/partners");
  revalidatePath("/");
  revalidatePath("/partner");
}

export async function deletePartner(id: string) {
  const session = await requirePortalSession();
  const partner = await prisma.partner.findUnique({ where: { id } });
  if (!partner) return;

  await del(partner.logoUrl).catch(() => {});
  await prisma.partner.delete({ where: { id } });

  await logAudit({
    action: "partner.deleted",
    entityType: "Partner",
    entityId: id,
    summary: `Partner "${partner.name}" removed`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/partners");
  revalidatePath("/");
  revalidatePath("/partner");
}
