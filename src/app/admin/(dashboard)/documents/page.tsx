import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { requireOrgManagementSession } from "@/lib/auth";
import { deleteDocument } from "@/lib/actions/documents";
import { Table } from "@/components/admin/Table";
import { DocumentUploadForm } from "@/components/admin/DocumentUploadForm";

export const metadata: Metadata = { title: "Internal Documents" };

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export default async function DocumentsPage() {
  await requireOrgManagementSession();
  const documents = await prisma.internalDocument.findMany({
    include: { uploadedBy: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Internal Documents</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Private document library for organizational administration. Each file is only downloadable by roles
        granted access at upload.
      </p>

      <div className="mt-6">
        {documents.length === 0 ? (
          <p className="rounded-xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">
            No documents uploaded yet.
          </p>
        ) : (
          <Table
            columns={[
              { key: "title", label: "Title" },
              { key: "category", label: "Category" },
              { key: "uploadedBy", label: "Uploaded By" },
              { key: "createdAt", label: "Date" },
              { key: "actions", label: "" },
            ]}
            rows={documents.map((d) => ({
              title: (
                <a href={`/api/documents/${d.id}`} className="text-brand-700 hover:underline">
                  {d.title}
                </a>
              ),
              category: d.category.replace(/_/g, " "),
              uploadedBy: d.uploadedBy?.name ?? "—",
              createdAt: formatDate(d.createdAt),
              actions: (
                <form action={deleteDocument.bind(null, d.id)}>
                  <button type="submit" className="text-red-600 hover:underline">
                    Delete
                  </button>
                </form>
              ),
            }))}
          />
        )}
      </div>

      <h2 className="mt-12 text-lg font-semibold text-neutral-900">Upload Document</h2>
      <div className="mt-4">
        <DocumentUploadForm />
      </div>
    </div>
  );
}
