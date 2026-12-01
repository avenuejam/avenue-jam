import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Section } from "@/components/Section";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Diplomatic Section News",
  description: "News and announcements from the AVENUE JAM Diplomatic Section.",
};

export default async function DiplomaticNewsPage() {
  const articles = await prisma.newsArticle.findMany({
    where: { division: "DIPLOMATIC" },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <>
      <PageHero
        eyebrow="AVENUE JAM Diplomatic Section"
        title="News & Announcements"
        description="Updates from the Diplomatic Section."
      />

      <Section>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              className="flex flex-col rounded-xl border border-neutral-200 bg-white p-6 hover:shadow-md"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{article.category}</p>
              <h2 className="mt-2 font-semibold text-brand-950">{article.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-600 line-clamp-3">{article.excerpt}</p>
              <p className="mt-4 text-xs text-neutral-500">
                {new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(article.publishedAt)}
              </p>
            </Link>
          ))}

          {articles.length === 0 && (
            <p className="col-span-full py-10 text-center text-neutral-500">
              No Diplomatic Section news has been published yet.
            </p>
          )}
        </div>
      </Section>
    </>
  );
}
