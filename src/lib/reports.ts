import { prisma } from "@/lib/prisma";

export type DateRange = { from?: Date; to?: Date };

function rangeWhere(range: DateRange, field = "createdAt") {
  if (!range.from && !range.to) return {};
  return { [field]: { ...(range.from ? { gte: range.from } : {}), ...(range.to ? { lte: range.to } : {}) } };
}

export async function getChapterGrowthReport(range: DateRange) {
  const chapters = await prisma.chapter.findMany({
    where: rangeWhere(range),
    orderBy: { createdAt: "asc" },
    select: { name: true, region: true, status: true, createdAt: true },
  });

  const byMonth = new Map<string, number>();
  for (const chapter of chapters) {
    const month = chapter.createdAt.toISOString().slice(0, 7);
    byMonth.set(month, (byMonth.get(month) ?? 0) + 1);
  }

  return {
    rows: chapters,
    byMonth: [...byMonth.entries()].map(([month, count]) => ({ month, count })),
  };
}

export async function getApplicationVolumeReport(range: DateRange) {
  const applications = await prisma.chapterApplication.findMany({
    where: rangeWhere(range),
    orderBy: { createdAt: "asc" },
    select: { proposedChapterName: true, state: true, status: true, createdAt: true, reviewedAt: true },
  });

  const byStatus = applications.reduce<Record<string, number>>((acc, a) => {
    acc[a.status] = (acc[a.status] ?? 0) + 1;
    return acc;
  }, {});

  return { rows: applications, byStatus };
}

export async function getAppointmentsReport(range: DateRange) {
  const appointments = await prisma.appointment.findMany({
    where: rangeWhere(range, "startDate"),
    orderBy: { startDate: "desc" },
    include: { profile: { select: { fullName: true } } },
  });

  return {
    rows: appointments.map((a) => ({
      profileName: a.profile.fullName,
      title: a.title,
      division: a.division,
      startDate: a.startDate,
      current: a.current,
    })),
  };
}

function csvEscape(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function toCsv(headers: string[], rows: Record<string, unknown>[]): string {
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => csvEscape(row[h])).join(","));
  }
  return lines.join("\n");
}
