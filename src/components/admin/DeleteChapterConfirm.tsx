"use client";

import { useActionState } from "react";
import { deleteChapter, type DeleteChapterState } from "@/lib/actions/chapters";
import { Button } from "@/components/Button";

const initialState: DeleteChapterState = { status: "idle" };

export function DeleteChapterConfirm({
  chapterId,
  chapterName,
  leadershipCount,
  eventCount,
}: {
  chapterId: string;
  chapterName: string;
  leadershipCount: number;
  eventCount: number;
}) {
  const [state, formAction, pending] = useActionState(deleteChapter.bind(null, chapterId), initialState);

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
      <h2 className="font-semibold text-red-900">This will permanently delete &quot;{chapterName}&quot;</h2>
      <ul className="mt-3 space-y-1 text-sm text-red-800">
        <li>
          • {leadershipCount} chapter-leadership account{leadershipCount === 1 ? "" : "s"}{" "}
          {leadershipCount === 1 ? "will be" : "will be"} unassigned from this chapter (not deleted).
        </li>
        <li>
          • {eventCount} event{eventCount === 1 ? "" : "s"} belonging to this chapter will be permanently deleted.
        </li>
      </ul>
      <p className="mt-3 text-sm text-red-800">This action cannot be undone.</p>

      <form action={formAction} className="mt-5 space-y-3">
        {state.status === "error" && state.message && (
          <div className="rounded-md border border-red-300 bg-white p-3 text-sm text-red-700">{state.message}</div>
        )}
        <label htmlFor="confirmName" className="text-sm font-medium text-red-900">
          Type <span className="font-mono">{chapterName}</span> to confirm
        </label>
        <input
          id="confirmName"
          name="confirmName"
          required
          className="w-full rounded-md border border-red-300 px-3.5 py-2.5 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100"
        />
        <div className="flex gap-3">
          <Button type="submit" variant="outline" disabled={pending} className="border-red-600 text-red-700 hover:bg-red-100">
            {pending ? "Deleting..." : "Permanently Delete Chapter"}
          </Button>
          <Button href="/admin/chapters" variant="ghost">
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
