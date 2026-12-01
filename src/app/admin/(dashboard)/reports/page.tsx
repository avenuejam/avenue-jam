import type { Metadata } from "next";
import { requireOrgManagementSession } from "@/lib/auth";
import { getChapterGrowthReport, getApplicationVolumeReport, getAppointmentsReport } from "@/lib/reports";
import { Table } from "@/components/admin/Table";

export const metadata: Metadata = { title: "Reports" };

export const dynamic = "force-dynamic";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  await requireOrgManagementSession();
  const { from, to } = await searchParams;
  const range = { from: from ? new Date(from) : undefined, to: to ? new Date(to) : undefined };
  const query = new URLSearchParams({ ...(from ? { from } : {}), ...(to ? { to } : {}) }).toString();

  const [chapterGrowth, applicationVolume, appointments] = await Promise.all([
    getChapterGrowthReport(range),
    getApplicationVolumeReport(range),
    getAppointmentsReport(range),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-neutral-900">Reports</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Chapter growth, application volume and outcomes, and leadership appointments. Covers the whole organization
        unless a date range is set.
      </p>

      <form className="mt-6 flex flex-wrap items-end gap-3" method="get">
        <div>
          <label htmlFor="from" className="text-sm font-medium text-neutral-800">
            From
          </label>
          <input
            id="from"
            name="from"
            type="date"
            defaultValue={from}
            className="mt-1.5 rounded-md border border-neutral-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="to" className="text-sm font-medium text-neutral-800">
            To
          </label>
          <input
            id="to"
            name="to"
            type="date"
            defaultValue={to}
            className="mt-1.5 rounded-md border border-neutral-300 px-3.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
        >
          Filter
        </button>
      </form>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">Chapter Growth ({chapterGrowth.rows.length})</h2>
        <a href={`/api/reports/export?type=chapter-growth&${query}`} className="text-sm font-semibold text-brand-700 hover:underline">
          Export CSV
        </a>
      </div>
      <div className="mt-3">
        <Table
          columns={[
            { key: "month", label: "Month" },
            { key: "count", label: "Chapters Created" },
          ]}
          rows={chapterGrowth.byMonth.map((m) => ({ month: m.month, count: m.count }))}
        />
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">
          Application Volume & Outcomes ({applicationVolume.rows.length})
        </h2>
        <a href={`/api/reports/export?type=applications&${query}`} className="text-sm font-semibold text-brand-700 hover:underline">
          Export CSV
        </a>
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        {Object.entries(applicationVolume.byStatus).map(([status, count]) => (
          <div key={status} className="rounded-lg border border-neutral-200 px-4 py-3">
            <p className="text-2xl font-bold text-brand-950">{count}</p>
            <p className="text-xs uppercase tracking-wide text-neutral-500">{status.replace("_", " ")}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">Leadership Appointments ({appointments.rows.length})</h2>
        <a href={`/api/reports/export?type=appointments&${query}`} className="text-sm font-semibold text-brand-700 hover:underline">
          Export CSV
        </a>
      </div>
      <div className="mt-3">
        <Table
          columns={[
            { key: "profileName", label: "Name" },
            { key: "title", label: "Title" },
            { key: "division", label: "Division" },
            { key: "startDate", label: "Appointed" },
          ]}
          rows={appointments.rows.map((a) => ({
            profileName: a.profileName,
            title: a.title,
            division: a.division,
            startDate: formatDate(a.startDate),
          }))}
        />
      </div>
    </div>
  );
}
