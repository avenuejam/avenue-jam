import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { deleteDiplomaticNewsArticle } from "@/lib/actions/news";
import { Table } from "@/components/admin/Table";
import { Button } from "@/components/Button";

export const metadata: Metadata = { title: "Diplomatic Section News" };

export const dynamic = "force-dynamic";

export default async function DiplomaticNewsPage() {
  const articles = await prisma.newsArticle.findMany({
    where: { division: "DIPLOMATIC" },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">News &amp; Announcements</h1>
          <p className="mt-1 text-sm text-neutral-500">{articles.length} total</p>
        </div>
        <Button href="/admin/diplomatic/news/new">New Article</Button>
      </div>

      <div className="mt-6">
        <Table
          columns={[
            { key: "title", label: "Title" },
            { key: "category", label: "Category" },
            { key: "actions", label: "" },
          ]}
          rows={articles.map((a) => ({
            title: a.title,
            category: a.category,
            actions: (
              <div className="flex gap-3">
                <Link href={`/admin/diplomatic/news/${a.id}/edit`} className="text-brand-700 hover:underline">
                  Edit
                </Link>
                <form action={deleteDiplomaticNewsArticle.bind(null, a.id)}>
                  <button type="submit" className="text-red-600 hover:underline">
                    Delete
                  </button>
                </form>
              </div>
            ),
          }))}
        />
      </div>
    </div>
  );
}
