import Image from "next/image";
import type { Metadata } from "next";
import { getPartners } from "@/lib/data/partners";
import { deletePartner } from "@/lib/actions/partners";
import { Table } from "@/components/admin/Table";
import { PartnerForm } from "@/components/admin/PartnerForm";
import { PartnerOrderBoard } from "@/components/admin/PartnerOrderBoard";
import { partnerLogoUrl } from "@/lib/publicAssetUrl";

export const metadata: Metadata = { title: "Partners & Sponsors" };

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage() {
  const partners = await getPartners();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Partners &amp; Sponsors</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Logos shown on the homepage and{" "}
        <a href="/partner" className="text-brand-700 hover:underline">
          Become a Partner
        </a>{" "}
        page, in addition to AVENUE JAM&apos;s existing real partner logos.
      </p>

      <div className="mt-6">
        {partners.length === 0 ? (
          <p className="rounded-xl border border-neutral-200 p-8 text-center text-sm text-neutral-500">
            No additional partners added yet.
          </p>
        ) : (
          <>
            <PartnerOrderBoard
              partners={partners.map((p) => ({ id: p.id, name: p.name, logoUrl: partnerLogoUrl(p.id) }))}
            />
            <div className="mt-8">
              <Table
                columns={[
                  { key: "logo", label: "Logo" },
                  { key: "order", label: "Order" },
                  { key: "name", label: "Name" },
                  { key: "website", label: "Website" },
                  { key: "actions", label: "" },
                ]}
                rows={partners.map((p) => ({
                  logo: (
                    <Image
                      src={partnerLogoUrl(p.id)}
                      alt={p.name}
                      width={48}
                      height={48}
                      unoptimized
                      className="h-12 w-12 object-contain"
                    />
                  ),
                  order: p.sortOrder,
                  name: p.name,
                  website: p.website ?? "—",
                  actions: (
                    <form action={deletePartner.bind(null, p.id)}>
                      <button type="submit" className="text-red-600 hover:underline">
                        Remove
                      </button>
                    </form>
                  ),
                }))}
              />
            </div>
          </>
        )}
      </div>

      <h2 className="mt-12 text-lg font-semibold text-neutral-900">Add Partner</h2>
      <div className="mt-4">
        <PartnerForm existingPartners={partners.map((p) => ({ name: p.name, sortOrder: p.sortOrder }))} />
      </div>
    </div>
  );
}
