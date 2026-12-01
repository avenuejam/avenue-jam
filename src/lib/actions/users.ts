"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserManagementSession, CHAPTER_LEADERSHIP_ROLES, REGIONAL_LEADERSHIP_ROLES } from "@/lib/auth";
import { REGION_NAMES } from "@/lib/regions";
import { logAudit } from "@/lib/audit";

const ASSIGNABLE_ROLES = [
  "NATIONAL_ADMINISTRATOR",
  "EXECUTIVE_DIRECTOR",
  "EXECUTIVE_BOARD_MEMBER",
  "COMMUNICATIONS_OFFICER",
  "DIRECTOR_OF_NATIONAL_CENTRAL_OPERATIONS",
  "STATE_LEAD",
  "SPECIAL_REGIONAL_COORDINATOR",
  "CHAPTER_PRESIDENT",
  "VICE_PRESIDENT",
  "SECRETARY",
  "TREASURER",
  "PROGRAMS_CURRICULUM_OFFICER",
  "RECRUITMENT_OUTREACH_OFFICER",
  "DIPLOMATIC_DIRECTOR",
  "DIPLOMATIC_DEPUTY_DIRECTOR",
  "DIPLOMATIC_CHIEF_OF_STAFF",
  "DIPLOMATIC_DIRECTOR_OF_INTERNATIONAL_AFFAIRS",
  "DIPLOMATIC_NATIONAL_REPRESENTATIVE",
  "DIPLOMATIC_SPECIAL_REPRESENTATIVE",
  "DIPLOMATIC_REGIONAL_REPRESENTATIVE",
  "DIPLOMATIC_DELEGATION_COORDINATOR",
  "DIPLOMATIC_AFFAIRS_OFFICER",
] as const;

const schema = z
  .object({
    name: z.string().trim().min(2, "Please enter a name."),
    email: z.string().trim().email("Please enter a valid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    role: z.enum(ASSIGNABLE_ROLES),
    chapterId: z.string().trim().optional(),
    regionAssignment: z.string().trim().optional(),
  })
  .refine(
    (data) => !CHAPTER_LEADERSHIP_ROLES.includes(data.role) || !!data.chapterId,
    { message: "Please select a chapter for this role.", path: ["chapterId"] },
  )
  .refine(
    (data) => !REGIONAL_LEADERSHIP_ROLES.includes(data.role) || REGION_NAMES.includes(data.regionAssignment ?? ""),
    { message: "Please select a region for this role.", path: ["regionAssignment"] },
  );

export type UserFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "password" | "role" | "chapterId" | "regionAssignment", string>>;
};

const editSchema = z
  .object({
    name: z.string().trim().min(2, "Please enter a name."),
    email: z.string().trim().email("Please enter a valid email address."),
    password: z.union([z.string().length(0), z.string().min(6, "Password must be at least 6 characters.")]),
    role: z.enum(ASSIGNABLE_ROLES),
    chapterId: z.string().trim().optional(),
    regionAssignment: z.string().trim().optional(),
  })
  .refine(
    (data) => !CHAPTER_LEADERSHIP_ROLES.includes(data.role) || !!data.chapterId,
    { message: "Please select a chapter for this role.", path: ["chapterId"] },
  )
  .refine(
    (data) => !REGIONAL_LEADERSHIP_ROLES.includes(data.role) || REGION_NAMES.includes(data.regionAssignment ?? ""),
    { message: "Please select a region for this role.", path: ["regionAssignment"] },
  );

export async function createStaffUser(
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const session = await requireUserManagementSession();

  const parsed = schema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: UserFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as "name" | "email" | "password" | "role" | "chapterId" | "regionAssignment"] =
        issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return {
      status: "error",
      message: "A user with that email already exists.",
      fieldErrors: { email: "This email is already registered." },
    };
  }

  const isChapterRole = CHAPTER_LEADERSHIP_ROLES.includes(parsed.data.role);
  const isRegionalRole = REGIONAL_LEADERSHIP_ROLES.includes(parsed.data.role);
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const created = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      passwordHash,
      chapterId: isChapterRole ? parsed.data.chapterId : null,
      regionAssignment: isRegionalRole ? parsed.data.regionAssignment : null,
    },
  });

  await logAudit({
    action: "user.created",
    entityType: "User",
    entityId: created.id,
    summary: `${created.name} created as ${created.role}`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/users");
  return { status: "success", message: `${parsed.data.name} can now log in at /admin/login.` };
}

export async function updateStaffUser(
  id: string,
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  const session = await requireUserManagementSession();

  const parsed = editSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: UserFormState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path[0] as "name" | "email" | "password" | "role" | "chapterId" | "regionAssignment"] =
        issue.message;
    }
    return { status: "error", message: "Please correct the errors below.", fieldErrors };
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing && existing.id !== id) {
    return {
      status: "error",
      message: "A user with that email already exists.",
      fieldErrors: { email: "This email is already registered." },
    };
  }

  const isChapterRole = CHAPTER_LEADERSHIP_ROLES.includes(parsed.data.role);
  const isRegionalRole = REGIONAL_LEADERSHIP_ROLES.includes(parsed.data.role);

  const updated = await prisma.user.update({
    where: { id },
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role,
      chapterId: isChapterRole ? parsed.data.chapterId : null,
      regionAssignment: isRegionalRole ? parsed.data.regionAssignment : null,
      ...(parsed.data.password ? { passwordHash: await bcrypt.hash(parsed.data.password, 12) } : {}),
    },
  });

  await logAudit({
    action: "user.updated",
    entityType: "User",
    entityId: updated.id,
    summary: `${updated.name}'s account updated${parsed.data.password ? " (password reset)" : ""}`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/users");
  return { status: "success", message: `${updated.name}'s account was updated.` };
}

export async function setStaffUserActive(id: string, active: boolean) {
  const session = await requireUserManagementSession();
  const user = await prisma.user.update({ where: { id }, data: { active } });

  await logAudit({
    action: active ? "user.reactivated" : "user.deactivated",
    entityType: "User",
    entityId: user.id,
    summary: `${user.name} ${active ? "reactivated" : "deactivated"}`,
    actorId: session.user.id,
  });

  revalidatePath("/admin/users");
}

export type DeleteUsersState = {
  status: "idle" | "error" | "success";
  message?: string;
};

/**
 * Permanently deletes one or more staff accounts. Restricted to
 * USER_MANAGEMENT_ROLES (National Administrator / Executive Director) and
 * only ever operates on already-deactivated accounts — an active account
 * must be deactivated first, which immediately revokes sign-in access and
 * gives a reversible pause before anything permanent happens.
 *
 * This never deletes the account's OrganizationalProfile (public
 * leadership record) — User.profile uses onDelete: SetNull, so the
 * historical profile survives with its userId cleared.
 */
export async function deleteStaffUsers(
  _prevState: DeleteUsersState,
  formData: FormData,
): Promise<DeleteUsersState> {
  const session = await requireUserManagementSession();

  const ids = formData.getAll("userIds").map(String).filter(Boolean);
  if (ids.length === 0) {
    return { status: "error", message: "No accounts selected." };
  }

  const users = await prisma.user.findMany({ where: { id: { in: ids } } });
  const stillActive = users.filter((u) => u.active);
  if (stillActive.length > 0) {
    return {
      status: "error",
      message: `${stillActive.map((u) => u.name).join(", ")} must be deactivated before being permanently deleted.`,
    };
  }

  if (ids.includes(session.user.id)) {
    return { status: "error", message: "You can't delete your own account." };
  }

  await prisma.user.deleteMany({ where: { id: { in: ids } } });

  for (const user of users) {
    await logAudit({
      action: "user.deleted",
      entityType: "User",
      entityId: user.id,
      summary: `${user.name} (${user.email}) permanently deleted`,
      actorId: session.user.id,
    });
  }

  revalidatePath("/admin/users");
  return { status: "success", message: `${users.length} account${users.length === 1 ? "" : "s"} permanently deleted.` };
}
