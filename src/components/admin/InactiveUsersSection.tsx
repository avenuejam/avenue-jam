"use client";

import { useActionState, useState } from "react";
import { deleteStaffUsers, setStaffUserActive, type DeleteUsersState } from "@/lib/actions/users";
import { Table } from "@/components/admin/Table";
import { Button } from "@/components/Button";

const initialState: DeleteUsersState = { status: "idle" };

type InactiveUser = { id: string; name: string; email: string; role: string };

export function InactiveUsersSection({ users }: { users: InactiveUser[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(deleteStaffUsers, initialState);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const selectedUsers = users.filter((u) => selected.has(u.id));

  if (users.length === 0) {
    return <p className="mt-4 text-sm text-neutral-500">No deactivated accounts.</p>;
  }

  if (state.status === "success") {
    return (
      <div className="mt-4 rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800">
        {state.message}
      </div>
    );
  }

  if (confirming) {
    return (
      <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-6">
        <h3 className="font-semibold text-red-900">Permanently delete {selectedUsers.length} account(s)?</h3>
        <ul className="mt-3 space-y-1 text-sm text-red-800">
          {selectedUsers.map((u) => (
            <li key={u.id}>
              • {u.name} ({u.email})
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-red-800">
          This cannot be undone. Each account&apos;s public leadership profile, if any, is preserved — only the
          login is removed.
        </p>
        {state.status === "error" && state.message && (
          <div className="mt-3 rounded-md border border-red-300 bg-white p-3 text-sm text-red-700">
            {state.message}
          </div>
        )}
        <form action={formAction} className="mt-4 flex gap-3">
          {selectedUsers.map((u) => (
            <input key={u.id} type="hidden" name="userIds" value={u.id} />
          ))}
          <Button
            type="submit"
            variant="outline"
            disabled={pending}
            className="border-red-600 text-red-700 hover:bg-red-100"
          >
            {pending ? "Deleting..." : "Confirm Permanent Deletion"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <Table
        columns={[
          { key: "select", label: "" },
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
          { key: "role", label: "Role" },
          { key: "actions", label: "" },
        ]}
        rows={users.map((u) => ({
          select: (
            <input
              type="checkbox"
              checked={selected.has(u.id)}
              onChange={() => toggle(u.id)}
              className="rounded border-neutral-300"
            />
          ),
          name: u.name,
          email: u.email,
          role: u.role,
          actions: (
            <form action={setStaffUserActive.bind(null, u.id, true)}>
              <button type="submit" className="text-brand-700 hover:underline">
                Reactivate
              </button>
            </form>
          ),
        }))}
      />
      <div className="mt-4">
        <Button
          type="button"
          variant="outline"
          disabled={selected.size === 0}
          onClick={() => setConfirming(true)}
          className="border-red-600 text-red-700 hover:bg-red-50"
        >
          Delete Selected ({selected.size})
        </Button>
      </div>
    </div>
  );
}
