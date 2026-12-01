import { prisma } from "@/lib/prisma";
import { CONTENT_KEYS, type ContentKey } from "@/lib/siteContent";

/** Published value for a content key, falling back to the registry's default copy if unset. */
export async function getContentValue(key: ContentKey): Promise<string> {
  const entry = CONTENT_KEYS.find((c) => c.key === key)!;
  const block = await prisma.siteContentBlock.findUnique({ where: { key } });
  return block?.value?.trim() ? block.value : entry.fallback;
}

export async function getAllContentBlocks() {
  const rows = await prisma.siteContentBlock.findMany({ where: { key: { in: CONTENT_KEYS.map((c) => c.key) } } });
  const byKey = new Map(rows.map((r) => [r.key, r]));
  return CONTENT_KEYS.map((entry) => ({
    ...entry,
    value: byKey.get(entry.key)?.value ?? "",
    draftValue: byKey.get(entry.key)?.draftValue ?? null,
  }));
}
