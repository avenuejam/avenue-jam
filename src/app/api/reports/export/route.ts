import type { NextRequest } from "next/server";
import { requireOrgManagementSession } from "@/lib/auth";
import { getChapterGrowthReport, getApplicationVolumeReport, getAppointmentsReport, toCsv } from "@/lib/reports";

export async function GET(request: NextRequest) {
  await requireOrgManagementSession();

  const type = request.nextUrl.searchParams.get("type");
  const from = request.nextUrl.searchParams.get("from");
  const to = request.nextUrl.searchParams.get("to");
  const range = { from: from ? new Date(from) : undefined, to: to ? new Date(to) : undefined };

  let csv: string;
  let filename: string;

  switch (type) {
    case "chapter-growth": {
      const { rows } = await getChapterGrowthReport(range);
      csv = toCsv(
        ["name", "region", "status", "createdAt"],
        rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
      );
      filename = "chapter-growth.csv";
      break;
    }
    case "applications": {
      const { rows } = await getApplicationVolumeReport(range);
      csv = toCsv(
        ["proposedChapterName", "state", "status", "createdAt", "reviewedAt"],
        rows.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
          reviewedAt: r.reviewedAt?.toISOString() ?? "",
        })),
      );
      filename = "application-volume.csv";
      break;
    }
    case "appointments": {
      const { rows } = await getAppointmentsReport(range);
      csv = toCsv(
        ["profileName", "title", "division", "startDate", "current"],
        rows.map((r) => ({ ...r, startDate: r.startDate.toISOString() })),
      );
      filename = "leadership-appointments.csv";
      break;
    }
    default:
      return new Response("Unknown report type", { status: 400 });
  }

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
