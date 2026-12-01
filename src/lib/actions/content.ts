"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePortalSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { CONTENT_KEYS, type ContentKey } from "@/lib/siteContent";

export type ContentDraftState = {
  status: "idle" | "success" | "error";
  message?: string;
};

function revalidatePublicPaths() {
  // Content keys are few and span only the homepage and Diplomatic
  // overview today, so a broad revalidate is simpler and safer than
  // tracking a per-key path map that would silently go stale as keys are
  // added.
  revalidatePath("/");
  revalidatePath("/diplomatic");
}

export async function saveContentDraft(
  key: ContentKey,
  _prevState: ContentDraftState,
  formData: FormData,
): Promise<ContentDraftState> {
  const session = await requirePortalSession();
  const entry = CONTENT_KEYS.find((c) => c.key === key);
  if (!entry) return { status: "error", message: "Unknown content block." };

  const value = (formData.get("value") as string | null)?.trim() ?? "";
  if (!value) return { status: "error", message: "Draft can't be empty." };

  await prisma.siteContentBlock.upsert({
    where: { key },
    create: { key, label: entry.label, value: "", draftValue: value, updatedById: session.user.id },
    update: { draftValue: value, updatedById: session.user.id },
  });

  revalidatePath("/admin/content");
  return { status: "success", message: "Draft saved." };
}

export async function publishContentBlock(key: ContentKey) {
  const session = await requirePortalSession();
  const block = await prisma.siteContentBlock.findUnique({ where: { key } });
  if (!block?.draftValue) return;

  await prisma.siteContentBlock.update({
    where: { key },
    data: { value: block.draftValue, draftValue: null, updatedById: session.user.id },
  });

  await logAudit({
    action: "content.published",
    entityType: "SiteContentBlock",
    entityId: key,
    summary: `"${block.label}" published`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/content");
  revalidatePublicPaths();
}

export async function revertContentDraft(key: ContentKey) {
  await requirePortalSession();
  await prisma.siteContentBlock.update({ where: { key }, data: { draftValue: null } });
  revalidatePath("/admin/content");
}

export async function unpublishContentBlock(key: ContentKey) {
  const session = await requirePortalSession();
  const entry = CONTENT_KEYS.find((c) => c.key === key);
  const existing = await prisma.siteContentBlock.findUnique({ where: { key } });
  if (!existing?.value) return;

  await prisma.siteContentBlock.update({ where: { key }, data: { value: "" } });

  await logAudit({
    action: "content.unpublished",
    entityType: "SiteContentBlock",
    entityId: key,
    summary: `"${entry?.label ?? key}" unpublished — reverted to default copy`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/content");
  revalidatePublicPaths();
}
