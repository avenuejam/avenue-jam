import { redirect } from "next/navigation";
import type { UserRole } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Full operations tier: applications review, raw form submissions, plus
 * everything CONTENT_ROLES can do.
 */
export const ADMIN_ROLES: UserRole[] = [
  "NATIONAL_ADMINISTRATOR",
  "EXECUTIVE_DIRECTOR",
  "EXECUTIVE_BOARD_MEMBER",
  "DIRECTOR_OF_NATIONAL_CENTRAL_OPERATIONS",
];

/**
 * Everyone who can reach the national /admin portal. COMMUNICATIONS_OFFICER
 * is scoped to creating/editing public-facing content (Chapters, News,
 * Events, Resources) only — not applications, submissions, or user
 * management.
 */
export const CONTENT_ROLES: UserRole[] = [...ADMIN_ROLES, "COMMUNICATIONS_OFFICER"];

/** Who can create/deactivate staff accounts. */
export const USER_MANAGEMENT_ROLES: UserRole[] = ["NATIONAL_ADMINISTRATOR", "EXECUTIVE_DIRECTOR"];

/**
 * Chapter leadership: no /admin access at all, just the resource library,
 * scoped to their own chapter (via User.chapterId).
 */
export const CHAPTER_LEADERSHIP_ROLES: UserRole[] = [
  "CHAPTER_PRESIDENT",
  "VICE_PRESIDENT",
  "SECRETARY",
  "TREASURER",
  "PROGRAMS_CURRICULUM_OFFICER",
  "RECRUITMENT_OUTREACH_OFFICER",
];

/** Everyone who can view/download the resource library — national staff and chapter leadership alike. */
export const RESOURCE_LIBRARY_ROLES: UserRole[] = [...CONTENT_ROLES, ...CHAPTER_LEADERSHIP_ROLES];

/**
 * Regional leadership: no national /admin access, own region only (via
 * User.regionAssignment) — applications review and chapter management
 * scoped to their region. See /admin/region.
 */
export const REGIONAL_LEADERSHIP_ROLES: UserRole[] = ["STATE_LEAD", "SPECIAL_REGIONAL_COORDINATOR"];

async function requireRole(allowed: UserRole[], deniedRedirect = "/admin") {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (!allowed.includes(session.user.role)) redirect(deniedRedirect);
  return session;
}

/**
 * Layout-level gate for the national portal. Chapter-leadership roles are
 * bounced to /resources and regional-leadership roles to /admin/region,
 * instead of looping back into /admin's own guard.
 */
export async function requirePortalSession() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (CONTENT_ROLES.includes(session.user.role)) return session;
  if (REGIONAL_LEADERSHIP_ROLES.includes(session.user.role)) redirect("/admin/region");
  redirect("/resources");
}

/**
 * Layout-level gate for the regional portal (/admin/region). National staff
 * get sent back to /admin, chapter leadership to /resources.
 */
export async function requireRegionalSession() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (REGIONAL_LEADERSHIP_ROLES.includes(session.user.role)) return session;
  if (CONTENT_ROLES.includes(session.user.role)) redirect("/admin");
  redirect("/resources");
}

/**
 * Layout-level gate for a chapter leader's own-chapter dashboard
 * (/admin/my-chapter). National staff and regional leadership have no
 * chapterId, so send them to the interface that fits their role instead.
 */
export async function requireChapterDashboardSession() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (CHAPTER_LEADERSHIP_ROLES.includes(session.user.role)) return session;
  if (REGIONAL_LEADERSHIP_ROLES.includes(session.user.role)) redirect("/admin/region");
  if (CONTENT_ROLES.includes(session.user.role)) redirect("/admin");
  redirect("/resources");
}

/**
 * Regional pages need the caller's regionAssignment to scope their queries,
 * which isn't in the JWT session (see src/auth.ts) — fetched from the DB the
 * same way /resources/page.tsx fetches chapterId. Redirects to /admin/region
 * if a regional-leadership account somehow has no assignment set.
 */
export async function requireRegionAssignment() {
  const session = await requireRegionalSession();
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.regionAssignment) redirect("/admin/region");
  return { session, regionAssignment: user.regionAssignment };
}

/**
 * Own-chapter dashboard pages/actions need the caller's chapter, which isn't
 * in the JWT session — fetched from the DB the same way /resources/page.tsx
 * fetches chapterId for display. Redirects to /admin/my-chapter if a
 * chapter-leadership account somehow has no chapter set.
 */
export async function requireOwnChapter() {
  const session = await requireChapterDashboardSession();
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, include: { chapter: true } });
  if (!user?.chapter) redirect("/admin/my-chapter");
  return { session, chapter: user.chapter };
}

/** Applications review, raw form submissions. */
export function requireAdminSession() {
  return requireRole(ADMIN_ROLES);
}

/** Staff account management. */
export function requireUserManagementSession() {
  return requireRole(USER_MANAGEMENT_ROLES);
}

/** Resource library: national staff and chapter leadership. */
export function requireResourceLibrarySession() {
  return requireRole(RESOURCE_LIBRARY_ROLES, "/admin/login");
}
