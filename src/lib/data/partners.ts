import { prisma } from "@/lib/prisma";

export function getPartners() {
  return prisma.partner.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
}
