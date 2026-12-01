"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePortalSession, requireRegionAssignment, requireOwnChapter, requireAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const schema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Please enter a slug.")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(2, "Please enter a chapter name."),
  schoolOrOrg: z.string().trim().min(2, "Please enter a school or organization."),
  city: z.string().trim().min(1, "Please enter a city."),
  state: z.string().trim().min(2, "Please enter a state."),
  region: z.string().trim().min(2, "Please enter a region."),
  status: z.enum(["ACTIVE", "PENDING", "INACTIVE"]),
  president: z.string().trim().min(2, "Please enter a president."),
  officers: z.string().trim().refine((val) => {
    if (val === "") return true;
    try {
      JSON.parse(val);
      return true;
    } catch {
      return false;
    }
  }, "Officers must be valid JSON, e.g. [{\"name\":\"Jane Doe\",\"role\":\"Vice President\"}]"),
  advisor: z.string().trim().min(2, "Please enter an advisor."),
  advisorEmail: z.string().trim().email("Please enter a valid advisor email address."),
  foundedYear: z.string().trim().optional(),
  summary: z.string().trim().min(10, "Please enter a summary (at least 10 characters)."),
});

export type ChapterFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

function toChapterData(parsed: z.infer<typeof schema>) {
  return {
    slug: parsed.slug,
    name: parsed.name,
    schoolOrOrg: parsed.schoolOrOrg,
    city: parsed.city,
    state: parsed.state,
    region: parsed.region,
    status: parsed.status,
    president: parsed.president,
    officers: parsed.officers || "[]",
    advisor: parsed.advisor,
    advisorEmail: parsed.advisorEmail,
    foundedYear: parsed.foundedYear ? Number(parsed.foundedYear) : null,
    summary: parsed.summary,
  };
}

export async function createChapter(
  _prevState: ChapterFormState,
  formData: FormData,
): Promise<ChapterFormState> {
  const session = await requirePortalSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: ChapterFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.chapter.findUnique({ where: { slug: parsed.data.slug } });
  if (existing) {
    return {
      status: "error",
      message: "A chapter with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  const created = await prisma.chapter.create({ data: toChapterData(parsed.data) });
  await logAudit({
    action: "chapter.created",
    entityType: "Chapter",
    entityId: created.id,
    summary: `Chapter "${created.name}" created`,
    actorId: session.user.id,
  });
  revalidatePath("/admin/chapters");
  revalidatePath("/chapters");
  revalidatePath("/");
  redirect("/admin/chapters");
}

export async function updateChapter(
  id: string,
  _prevState: ChapterFormState,
  formData: FormData,
): Promise<ChapterFormState> {
  const session = await requirePortalSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: ChapterFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.chapter.findUnique({ where: { slug: parsed.data.slug } });
  if (existing && existing.id !== id) {
    return {
      status: "error",
      message: "A chapter with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  const updated = await prisma.chapter.update({ where: { id }, data: toChapterData(parsed.data) });
  await logAudit({
    action: "chapter.updated",
    entityType: "Chapter",
    entityId: updated.id,
    summary: `Chapter "${updated.name}" updated`,
    actorId: session.user.id,
  });
  revalidatePath("/admin/chapters");
  revalidatePath("/chapters");
  revalidatePath(`/chapters/${parsed.data.slug}`);
  revalidatePath("/");
  redirect("/admin/chapters");
}

/**
 * Permanent chapter deletion is restricted to ADMIN_ROLES — tighter than
 * create/edit (CONTENT_ROLES) — per the brief: regional and chapter
 * leadership must never be able to delete a chapter outright.
 */
export async function getChapterDeletionImpact(id: string) {
  await requireAdminSession();
  const [chapter, leadershipCount, eventCount] = await Promise.all([
    prisma.chapter.findUnique({ where: { id } }),
    prisma.user.count({ where: { chapterId: id } }),
    prisma.event.count({ where: { chapterId: id } }),
  ]);
  return { chapter, leadershipCount, eventCount };
}

export type DeleteChapterState = {
  status: "idle" | "error";
  message?: string;
};

export async function deleteChapter(
  id: string,
  _prevState: DeleteChapterState,
  formData: FormData,
): Promise<DeleteChapterState> {
  const session = await requireAdminSession();

  const chapter = await prisma.chapter.findUnique({ where: { id } });
  if (!chapter) return { status: "error", message: "Chapter not found." };

  const confirmName = (formData.get("confirmName") as string | null)?.trim() ?? "";
  if (confirmName !== chapter.name) {
    return { status: "error", message: "Type the chapter's exact name to confirm deletion." };
  }

  const [leadershipCount, eventCount] = await Promise.all([
    prisma.user.count({ where: { chapterId: id } }),
    prisma.event.count({ where: { chapterId: id } }),
  ]);

  await prisma.$transaction([
    prisma.user.updateMany({ where: { chapterId: id }, data: { chapterId: null } }),
    prisma.event.deleteMany({ where: { chapterId: id } }),
    prisma.chapter.delete({ where: { id } }),
  ]);

  await logAudit({
    action: "chapter.deleted",
    entityType: "Chapter",
    entityId: id,
    summary: `Chapter "${chapter.name}" permanently deleted (${leadershipCount} leadership account(s) unassigned, ${eventCount} event(s) removed)`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/chapters");
  revalidatePath("/chapters");
  revalidatePath("/");
  redirect("/admin/chapters");
}

/**
 * Regional counterpart of updateChapter: verifies the chapter being edited
 * currently belongs to the caller's region, and pins the region field
 * server-side to the caller's own assignment regardless of what the form
 * submits — a regional leader can't reassign a chapter out of their own
 * scope this way.
 */
export async function updateChapterRegional(
  id: string,
  _prevState: ChapterFormState,
  formData: FormData,
): Promise<ChapterFormState> {
  const { regionAssignment } = await requireRegionAssignment();

  const existing = await prisma.chapter.findUnique({ where: { id } });
  if (!existing || existing.region !== regionAssignment) {
    return { status: "error", message: "This chapter is outside your assigned region." };
  }

  const parsed = schema.safeParse({ ...Object.fromEntries(formData.entries()), region: regionAssignment });
  if (!parsed.success) {
    const fieldErrors: ChapterFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const slugTaken = await prisma.chapter.findUnique({ where: { slug: parsed.data.slug } });
  if (slugTaken && slugTaken.id !== id) {
    return {
      status: "error",
      message: "A chapter with that slug already exists.",
      fieldErrors: { slug: "This slug is taken." },
    };
  }

  await prisma.chapter.update({ where: { id }, data: toChapterData(parsed.data) });
  revalidatePath("/admin/region/chapters");
  revalidatePath("/chapters");
  revalidatePath(`/chapters/${parsed.data.slug}`);
  revalidatePath("/");
  redirect("/admin/region/chapters");
}

// --- Chapter-leadership self-service (own chapter only) ---
//
// Deliberately excludes slug, status, state, and region — those stay
// national/regional-admin-only so a chapter can't self-promote to ACTIVE or
// move itself out of the region its leadership oversees it in.

const profileSchema = z.object({
  name: z.string().trim().min(2, "Please enter a chapter name."),
  city: z.string().trim().min(1, "Please enter a city."),
  president: z.string().trim().min(2, "Please enter a president."),
  advisor: z.string().trim().min(2, "Please enter an advisor."),
  advisorEmail: z.string().trim().email("Please enter a valid advisor email address."),
  foundedYear: z.string().trim().optional(),
  summary: z.string().trim().min(10, "Please enter a summary (at least 10 characters)."),
});

export type ChapterProfileFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof profileSchema>, string>>;
};

export async function updateOwnChapterProfile(
  _prevState: ChapterProfileFormState,
  formData: FormData,
): Promise<ChapterProfileFormState> {
  const { chapter } = await requireOwnChapter();

  const parsed = profileSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: ChapterProfileFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof profileSchema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  await prisma.chapter.update({
    where: { id: chapter.id },
    data: {
      name: parsed.data.name,
      city: parsed.data.city,
      president: parsed.data.president,
      advisor: parsed.data.advisor,
      advisorEmail: parsed.data.advisorEmail,
      foundedYear: parsed.data.foundedYear ? Number(parsed.data.foundedYear) : null,
      summary: parsed.data.summary,
    },
  });

  revalidatePath("/admin/my-chapter");
  revalidatePath("/chapters");
  revalidatePath(`/chapters/${chapter.slug}`);
  revalidatePath("/");
  return { status: "success", message: "Chapter profile updated." };
}

export type ChapterOfficersFormState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function updateOwnChapterOfficers(
  _prevState: ChapterOfficersFormState,
  formData: FormData,
): Promise<ChapterOfficersFormState> {
  const { chapter } = await requireOwnChapter();

  const names = formData.getAll("officerName").map((v) => String(v).trim());
  const roles = formData.getAll("officerRole").map((v) => String(v).trim());

  const officers: { name: string; role: string }[] = [];
  for (let i = 0; i < Math.max(names.length, roles.length); i++) {
    const name = names[i] ?? "";
    const role = roles[i] ?? "";
    if (!name && !role) continue;
    if (!name || !role) {
      return { status: "error", message: "Each officer needs both a name and a role." };
    }
    officers.push({ name, role });
  }

  await prisma.chapter.update({ where: { id: chapter.id }, data: { officers: JSON.stringify(officers) } });

  revalidatePath("/admin/my-chapter/officers");
  revalidatePath(`/chapters/${chapter.slug}`);
  return { status: "success", message: "Officer roster updated." };
}
