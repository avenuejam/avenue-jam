"use client";

import { useActionState, useState } from "react";
import { updateOwnChapterOfficers, type ChapterOfficersFormState } from "@/lib/actions/chapters";
import { Button } from "@/components/Button";

const initialState: ChapterOfficersFormState = { status: "idle" };

let nextRowId = 0;

export function OfficersForm({ officers }: { officers: { name: string; role: string }[] }) {
  const [state, formAction, pending] = useActionState(updateOwnChapterOfficers, initialState);
  const [rows, setRows] = useState(() =>
    (officers.length > 0 ? officers : [{ name: "", role: "" }]).map((o) => ({ id: nextRowId++, ...o })),
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.status === "error" && state.message && (
        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{state.message}</div>
      )}
      {state.status === "success" && state.message && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {state.message}
        </div>
      )}

      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row.id} className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[10rem]">
              <label className="text-sm font-medium text-neutral-800">Name</label>
              <input
                name="officerName"
                defaultValue={row.name}
                placeholder="Jane Doe"
                className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <div className="flex-1 min-w-[10rem]">
              <label className="text-sm font-medium text-neutral-800">Role</label>
              <input
                name="officerRole"
                defaultValue={row.role}
                placeholder="Vice President"
                className="mt-1.5 w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <button
              type="button"
              onClick={() => setRows((r) => r.filter((x) => x.id !== row.id))}
              className="rounded-md border border-neutral-200 px-3 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setRows((r) => [...r, { id: nextRowId++, name: "", role: "" }])}
        className="text-sm font-semibold text-brand-700 hover:underline"
      >
        + Add officer
      </button>

      <div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Saving..." : "Save Officers"}
        </Button>
      </div>
    </form>
  );
}
