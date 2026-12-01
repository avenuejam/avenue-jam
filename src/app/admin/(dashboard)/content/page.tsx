import type { Metadata } from "next";
import { requirePortalSession } from "@/lib/auth";
import { getAllContentBlocks } from "@/lib/data/content";
import { ContentBlockEditor } from "@/components/admin/ContentBlockEditor";

export const metadata: Metadata = { title: "Site Content" };

export const dynamic = "force-dynamic";

export default async function SiteContentPage() {
  await requirePortalSession();
  const blocks = await getAllContentBlocks();

  const byPage = new Map<string, typeof blocks>();
  for (const block of blocks) {
    const list = byPage.get(block.page) ?? [];
    list.push(block);
    byPage.set(block.page, list);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Site Content</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Edit specific public-site text blocks without touching source code. Save a draft, review it below, then
        publish when ready. This covers select homepage and Diplomatic Section copy — most page content (programs,
        chapters, leadership bios) is managed through its own dedicated section.
      </p>

      {[...byPage.entries()].map(([page, items]) => (
        <div key={page} className="mt-10">
          <h2 className="text-lg font-semibold text-neutral-900">{page}</h2>
          <div className="mt-4 space-y-6">
            {items.map((block) => (
              <ContentBlockEditor
                key={block.key}
                contentKey={block.key}
                label={block.label}
                value={block.value}
                draftValue={block.draftValue}
                fallback={block.fallback}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
