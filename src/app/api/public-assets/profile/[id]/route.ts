import { get } from "@vercel/blob";
import { prisma } from "@/lib/prisma";

/**
 * Public, unauthenticated by design — profile photos are meant to be visible
 * to every site visitor. The private Blob URL stays server-side; only this
 * stream reaches the client. See src/lib/publicAssetUrl.ts.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await prisma.organizationalProfile.findUnique({ where: { id } });
  if (!profile?.photoUrl) return new Response("Not found", { status: 404 });

  const result = await get(profile.photoUrl, { access: "private" });
  if (!result?.stream) return new Response("File unavailable", { status: 502 });

  return new Response(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
