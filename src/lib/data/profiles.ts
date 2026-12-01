import { prisma } from "@/lib/prisma";

export function getActiveProfiles() {
  return prisma.organizationalProfile.findMany({
    where: { status: "ACTIVE" },
    orderBy: [{ division: "asc" }, { sortOrder: "asc" }, { fullName: "asc" }],
  });
}

export function getPublicProfiles() {
  return prisma.organizationalProfile.findMany({
    where: { status: "ACTIVE", publicVisible: true },
    orderBy: [{ division: "asc" }, { sortOrder: "asc" }, { fullName: "asc" }],
  });
}

export function getArchivedProfiles() {
  return prisma.organizationalProfile.findMany({
    where: { status: "ARCHIVED" },
    orderBy: { updatedAt: "desc" },
  });
}

export function getProfileById(id: string) {
  return prisma.organizationalProfile.findUnique({ where: { id } });
}
