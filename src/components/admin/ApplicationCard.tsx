import type { ReactNode } from "react";

export function ApplicationCard({
  title,
  subtitle,
  status,
  statusClass,
  submittedLabel,
  fields,
  approveAction,
  declineAction,
}: {
  title: string;
  subtitle?: string;
  status: string;
  statusClass: string;
  submittedLabel: string;
  fields: { label: string; value: ReactNode; fullWidth?: boolean }[];
  approveAction: (formData: FormData) => void | Promise<void>;
  declineAction: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <details className="group rounded-xl border border-neutral-200 open:shadow-sm">
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-neutral-50 group-open:border-b group-open:border-neutral-100">
        <div className="min-w-0">
          <p className="truncate font-semibold text-brand-950">{title}</p>
          {subtitle && <p className="truncate text-sm text-neutral-500">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="whitespace-nowrap text-xs text-neutral-400">{submittedLabel}</span>
          <span className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${statusClass}`}>
            {status}
          </span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 10 10"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-neutral-400 transition-transform group-open:rotate-180"
          >
            <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </div>
      </summary>

      <div className="px-5 py-5">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.label} className={f.fullWidth ? "sm:col-span-2" : undefined}>
              <dt className="text-neutral-500">{f.label}</dt>
              <dd className="mt-0.5 text-neutral-800">{f.value}</dd>
            </div>
          ))}
        </dl>

        <form action={approveAction} className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <input
            type="text"
            name="reviewNote"
            placeholder="Optional review note"
            className="rounded-md border border-neutral-300 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <button
            type="submit"
            className="w-full rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500 sm:w-auto"
          >
            Approve
          </button>
          <button
            type="submit"
            formAction={declineAction}
            className="w-full rounded-md border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 sm:w-auto"
          >
            Decline
          </button>
        </form>
      </div>
    </details>
  );
}
