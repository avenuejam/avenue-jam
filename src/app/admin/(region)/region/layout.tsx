import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireRegionAssignment } from "@/lib/auth";
import { RegionNav } from "@/components/admin/RegionNav";
import { AnnouncementBanner } from "@/components/admin/AnnouncementBanner";

export const metadata: Metadata = {
  title: "Regional Portal",
  robots: { index: false, follow: false },
};

export default async function RegionLayout({ children }: { children: ReactNode }) {
  const { session, regionAssignment } = await requireRegionAssignment();

  return (
    <div>
      <RegionNav userName={session.user.name ?? session.user.email ?? "Regional Lead"} regionName={regionAssignment} />
      <AnnouncementBanner audiences={["ALL_STAFF", "REGIONAL"]} />
      {children}
    </div>
  );
}
