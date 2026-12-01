"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { permanentlyDeleteProfile } from "@/lib/actions/profiles";
import { Button } from "@/components/Button";

export function DeleteProfileConfirm({ profileId, fullName }: { profileId: string; fullName: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
      <h2 className="font-semibold text-red-900">This will permanently delete &quot;{fullName}&quot;&apos;s profile</h2>
      <p className="mt-2 text-sm text-red-800">
        This removes the profile entirely, including from the public Leadership/Directory pages. It does not
        delete any linked staff login — only the public profile record. This cannot be undone.
      </p>
      <div className="mt-5 flex gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await permanentlyDeleteProfile(profileId);
              router.push("/admin/directory");
            })
          }
          className="border-red-600 text-red-700 hover:bg-red-100"
        >
          {pending ? "Deleting..." : "Permanently Delete Profile"}
        </Button>
        <Button href="/admin/directory" variant="ghost">
          Cancel
        </Button>
      </div>
    </div>
  );
}
