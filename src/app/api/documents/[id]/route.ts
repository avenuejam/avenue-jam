import { get } from "@vercel/blob";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

/**
 * The actual access-control boundary for internal documents: the private
 * Blob URL never reaches the client — only this authenticated route does,
 * gated per-document by InternalDocument.visibleToRoles, mirroring
 * /api/resources/[id]/route.ts for lesson downloads.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const document = await prisma.internalDocument.findUnique({ where: { id } });
  if (!document) return new Response("Not found", { status: 404 });

  const session = await auth();
  if (!session?.user) redirect("/admin/login");
  if (!document.visibleToRoles.includes(session.user.role)) {
    return new Response("Forbidden", { status: 403 });
  }

  const result = await get(document.fileUrl, { access: "private" });
  if (!result || !result.stream) {
    return new Response("File unavailable", { status: 502 });
  }

  const safeFileName = document.fileName.replace(/"/g, "");

  return new Response(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeFileName}"`,
    },
  });
}
