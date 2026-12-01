import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireDiplomaticSession } from "@/lib/auth";
import { DiplomaticNav } from "@/components/admin/DiplomaticNav";
import { AnnouncementBanner } from "@/components/admin/AnnouncementBanner";

export const metadata: Metadata = {
  title: "Diplomatic Section",
  robots: { index: false, follow: false },
};

export default async function DiplomaticLayout({ children }: { children: ReactNode }) {
  const session = await requireDiplomaticSession();

  return (
    <div>
      <DiplomaticNav userName={session.user.name ?? session.user.email ?? "Diplomatic Staff"} />
      <AnnouncementBanner audiences={["ALL_STAFF", "DIPLOMATIC"]} />
      {children}
    </div>
  );
}
