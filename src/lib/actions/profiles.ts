"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { requireOrgManagementSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5MB

const DIVISIONS = [
  "EXECUTIVE_OFFICE",
  "EXECUTIVE_BOARD",
  "NATIONAL_CENTRAL_OPERATIONS",
  "GEOGRAPHIC_LEADERSHIP",
  "DIPLOMATIC_SECTION",
  "CHAPTER_LEADERSHIP",
] as const;

const schema = z.object({
  fullName: z.string().trim().min(2, "Please enter a full name."),
  displayName: z.string().trim().optional(),
  title: z.string().trim().min(2, "Please enter a title or position."),
  division: z.enum(DIVISIONS),
  department: z.string().trim().optional(),
  region: z.string().trim().optional(),
  countryOrState: z.string().trim().optional(),
  bio: z.string().trim().optional(),
  email: z.string().trim().email("Please enter a valid email address.").optional().or(z.literal("")),
  publicContact: z.string().trim().optional(),
  appointedAt: z.string().trim().optional(),
  leadershipCategory: z.string().trim().optional(),
  sortOrder: z.string().trim().optional(),
  publicVisible: z.enum(["true", "false"]).optional(),
  featuredOnHomepage: z.enum(["true", "false"]).optional(),
  userId: z.string().trim().optional(),
});

export type ProfileFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof schema>, string>>;
};

function toProfileData(parsed: z.infer<typeof schema>) {
  return {
    fullName: parsed.fullName,
    displayName: parsed.displayName || null,
    title: parsed.title,
    division: parsed.division,
    department: parsed.department || null,
    region: parsed.region || null,
    countryOrState: parsed.countryOrState || null,
    bio: parsed.bio || null,
    email: parsed.email || null,
    publicContact: parsed.publicContact || null,
    appointedAt: parsed.appointedAt ? new Date(parsed.appointedAt) : null,
    leadershipCategory: parsed.leadershipCategory || null,
    sortOrder: parsed.sortOrder ? Number(parsed.sortOrder) : 0,
    publicVisible: parsed.publicVisible === "true",
    featuredOnHomepage: parsed.featuredOnHomepage === "true",
    userId: parsed.userId || null,
  };
}

async function uploadPhotoIfPresent(formData: FormData): Promise<string | undefined> {
  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return undefined;
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error(`"${file.name}" exceeds the 5MB photo limit.`);
  }
  const blob = await put(`profiles/${crypto.randomUUID()}-${file.name}`, file, { access: "private" });
  return blob.url;
}

export async function createProfile(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const session = await requireOrgManagementSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: ProfileFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  let photoUrl: string | null = null;
  try {
    photoUrl = (await uploadPhotoIfPresent(formData)) ?? null;
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Could not upload photo." };
  }

  const created = await prisma.organizationalProfile.create({
    data: { ...toProfileData(parsed.data), photoUrl },
  });

  // Seeds the appointment history (src/app/admin/reports reads from this):
  // the current position is recorded as of appointedAt (or today if unset).
  // Later position changes aren't tracked yet — see README.md's Phase 4
  // section for what's deferred.
  await prisma.appointment.create({
    data: {
      profileId: created.id,
      title: created.title,
      division: created.division,
      startDate: created.appointedAt ?? new Date(),
      current: true,
    },
  });

  await logAudit({
    action: "profile.created",
    entityType: "OrganizationalProfile",
    entityId: created.id,
    summary: `Profile created for ${created.fullName} (${created.title})`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/directory");
  revalidatePath("/about/leadership");
  revalidatePath("/about/directory");
  revalidatePath("/diplomatic/leadership");
  redirect("/admin/directory");
}

export async function updateProfile(
  id: string,
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const session = await requireOrgManagementSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: ProfileFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as keyof z.infer<typeof schema>] = issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.organizationalProfile.findUnique({ where: { id } });
  if (!existing) return { status: "error", message: "Profile not found." };

  let photoUrl: string | undefined;
  try {
    photoUrl = await uploadPhotoIfPresent(formData);
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Could not upload photo." };
  }

  const updated = await prisma.organizationalProfile.update({
    where: { id },
    data: { ...toProfileData(parsed.data), ...(photoUrl ? { photoUrl } : {}) },
  });

  await logAudit({
    action: "profile.updated",
    entityType: "OrganizationalProfile",
    entityId: updated.id,
    summary: `Profile updated for ${updated.fullName}`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/directory");
  revalidatePath("/about/leadership");
  revalidatePath("/about/directory");
  revalidatePath("/diplomatic/leadership");
  redirect("/admin/directory");
}

export async function setProfilePublicVisible(id: string, publicVisible: boolean) {
  const session = await requireOrgManagementSession();
  const profile = await prisma.organizationalProfile.update({ where: { id }, data: { publicVisible } });

  await logAudit({
    action: publicVisible ? "profile.published" : "profile.unpublished",
    entityType: "OrganizationalProfile",
    entityId: profile.id,
    summary: `${profile.fullName}'s profile ${publicVisible ? "published" : "unpublished"}`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/directory");
  revalidatePath("/about/leadership");
  revalidatePath("/about/directory");
  revalidatePath("/diplomatic/leadership");
}

export async function archiveProfile(id: string) {
  const session = await requireOrgManagementSession();
  const profile = await prisma.organizationalProfile.update({
    where: { id },
    data: { status: "ARCHIVED", publicVisible: false },
  });

  await logAudit({
    action: "profile.archived",
    entityType: "OrganizationalProfile",
    entityId: profile.id,
    summary: `${profile.fullName}'s profile archived`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/directory");
  revalidatePath("/admin/trash");
  revalidatePath("/about/leadership");
  revalidatePath("/about/directory");
  revalidatePath("/diplomatic/leadership");
}

export async function restoreProfile(id: string) {
  const session = await requireOrgManagementSession();
  const profile = await prisma.organizationalProfile.update({ where: { id }, data: { status: "ACTIVE" } });

  await logAudit({
    action: "profile.restored",
    entityType: "OrganizationalProfile",
    entityId: profile.id,
    summary: `${profile.fullName}'s profile restored from the archive`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/directory");
  revalidatePath("/admin/trash");
  revalidatePath("/about/leadership");
  revalidatePath("/about/directory");
  revalidatePath("/diplomatic/leadership");
}

export async function permanentlyDeleteProfile(id: string) {
  const session = await requireOrgManagementSession();
  const profile = await prisma.organizationalProfile.findUnique({ where: { id } });
  if (!profile) return;

  await prisma.organizationalProfile.delete({ where: { id } });

  await logAudit({
    action: "profile.deleted",
    entityType: "OrganizationalProfile",
    entityId: id,
    summary: `${profile.fullName}'s profile permanently deleted`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/trash");
  revalidatePath("/admin/directory");
  revalidatePath("/about/leadership");
  revalidatePath("/about/directory");
  revalidatePath("/diplomatic/leadership");
}
