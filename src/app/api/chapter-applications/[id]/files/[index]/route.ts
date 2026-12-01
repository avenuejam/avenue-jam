import { redirect } from "next/navigation";
import { get } from "@vercel/blob";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ADMIN_ROLES, REGIONAL_LEADERSHIP_ROLES } from "@/lib/auth";
import { stateMatchesRegion } from "@/lib/regions";

/**
 * The actual access-control boundary for chapter-application uploads: the
 * private Blob URL never reaches the client directly — only this
 * authenticated route does, mirroring /api/resources/[id]/route.ts for
 * lesson downloads. National admins see everything; regional leaders only
 * applications within their own assigned region (same check as
 * requireApplicationInOwnRegion in src/lib/actions/applications.ts).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; index: string }> },
) {
  const { id, index } = await params;
  const application = await prisma.chapterApplication.findUnique({ where: { id } });
  if (!application?.fileUploads) {
    return new Response("Not found", { status: 404 });
  }

  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const isAdmin = ADMIN_ROLES.includes(session.user.role);
  let isRegionalForThisApplication = false;
  if (!isAdmin && REGIONAL_LEADERSHIP_ROLES.includes(session.user.role)) {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    isRegionalForThisApplication =
      !!user?.regionAssignment && stateMatchesRegion(application.state, user.regionAssignment);
  }

  if (!isAdmin && !isRegionalForThisApplication) {
    return new Response("Forbidden", { status: 403 });
  }

  let files: { url: string; fileName: string }[];
  try {
    files = JSON.parse(application.fileUploads);
  } catch {
    return new Response("Not found", { status: 404 });
  }

  const file = files[Number(index)];
  if (!file) {
    return new Response("Not found", { status: 404 });
  }

  const result = await get(file.url, { access: "private" });
  if (!result || !result.stream) {
    return new Response("File unavailable", { status: 502 });
  }

  const safeFileName = file.fileName.replace(/"/g, "");

  return new Response(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeFileName}"`,
    },
  });
}
