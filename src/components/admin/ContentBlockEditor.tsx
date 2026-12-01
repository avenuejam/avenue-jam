"use client";

import { useActionState } from "react";
import {
  saveContentDraft,
  publishContentBlock,
  revertContentDraft,
  unpublishContentBlock,
  type ContentDraftState,
} from "@/lib/actions/content";
import type { ContentKey } from "@/lib/siteContent";
import { Button } from "@/components/Button";

const initialState: ContentDraftState = { status: "idle" };

export function ContentBlockEditor({
  contentKey,
  label,
  value,
  draftValue,
  fallback,
}: {
  contentKey: ContentKey;
  label: string;
  value: string;
  draftValue: string | null;
  fallback: string;
}) {
  const [state, formAction, pending] = useActionState(saveContentDraft.bind(null, contentKey), initialState);

  return (
    <div className="rounded-xl border border-neutral-200 p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-brand-950">{label}</h3>
        {draftValue && (
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
            Unpublished draft
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-neutral-500">
        Live: {value ? <span className="text-neutral-700">{value}</span> : <em>using default copy — &quot;{fallback}&quot;</em>}
      </p>

      <form action={formAction} className="mt-4 space-y-3">
        {state.status === "error" && state.message && (
          <p className="text-sm text-red-600">{state.message}</p>
        )}
        {state.status === "success" && state.message && (
          <p className="text-sm text-green-700">{state.message}</p>
        )}
        <textarea
          name="value"
          defaultValue={draftValue ?? value ?? ""}
          rows={3}
          className="w-full rounded-md border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Saving..." : "Save Draft"}
        </Button>
      </form>

      {draftValue && (
        <div className="mt-4 rounded-lg bg-neutral-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Draft Preview</p>
          <p className="mt-1 text-sm text-neutral-800">{draftValue}</p>
          <div className="mt-3 flex gap-3">
            <form action={publishContentBlock.bind(null, contentKey)}>
              <button type="submit" className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-500">
                Publish
              </button>
            </form>
            <form action={revertContentDraft.bind(null, contentKey)}>
              <button type="submit" className="text-sm font-medium text-neutral-500 hover:underline">
                Revert Draft
              </button>
            </form>
          </div>
        </div>
      )}

      {value && (
        <form action={unpublishContentBlock.bind(null, contentKey)} className="mt-3">
          <button type="submit" className="text-xs text-neutral-400 hover:underline">
            Unpublish (revert to default copy)
          </button>
        </form>
      )}
    </div>
  );
}
