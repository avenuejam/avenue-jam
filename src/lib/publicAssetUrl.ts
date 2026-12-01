/**
 * Partner logos and profile photos are public-facing images, but the
 * project's Vercel Blob store only allows private-access blobs. These
 * routes stream the private blob back with no auth check (the content
 * itself isn't sensitive — only the storage mode is "private").
 */
export function partnerLogoUrl(id: string) {
  return `/api/public-assets/partner/${id}`;
}

export function profilePhotoUrl(id: string) {
  return `/api/public-assets/profile/${id}`;
}
