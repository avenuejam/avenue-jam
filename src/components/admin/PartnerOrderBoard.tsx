"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { reorderPartners } from "@/lib/actions/partners";

type Item = { id: string; name: string; logoUrl: string };

export function PartnerOrderBoard({ partners }: { partners: Item[] }) {
  const [order, setOrder] = useState<Item[]>(partners);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();

  if (partners.length === 0) return null;

  function move(from: number, to: number) {
    if (to < 0 || to >= order.length || from === to) return;
    setOrder((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setDirty(true);
  }

  function handleSave() {
    startTransition(async () => {
      await reorderPartners(order.map((p) => p.id));
      setDirty(false);
    });
  }

  function handleReset() {
    setOrder(partners);
    setDirty(false);
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-brand-950">Drag to reorder</h3>
          <p className="mt-0.5 text-xs text-neutral-500">
            This mirrors how logos are laid out on the public Partners page. Drag a tile, or use the arrows that
            appear on hover, then save.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <button
              type="button"
              onClick={handleReset}
              disabled={pending}
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-white"
            >
              Reset
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            disabled={!dirty || pending}
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "Saving…" : dirty ? "Save Order" : "Saved"}
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {order.map((p, i) => (
          <div
            key={p.id}
            draggable
            onDragStart={() => setDragIndex(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIndex !== null) move(dragIndex, i);
              setDragIndex(null);
            }}
            onDragEnd={() => setDragIndex(null)}
            className={`group relative flex h-24 cursor-grab flex-col items-center justify-center gap-1 rounded-lg border bg-white p-3 transition-shadow active:cursor-grabbing ${
              dragIndex === i ? "opacity-40" : "border-neutral-200"
            }`}
          >
            <span className="absolute left-1.5 top-1.5 rounded-full bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-500">
              {i + 1}
            </span>
            <Image
              src={p.logoUrl}
              alt={p.name}
              width={64}
              height={36}
              unoptimized
              className="max-h-9 w-auto object-contain"
            />
            <p className="w-full truncate px-1 text-center text-[11px] text-neutral-500">{p.name}</p>

            <div className="absolute inset-x-0 bottom-1 flex justify-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={() => move(i, i - 1)}
                disabled={i === 0}
                aria-label={`Move ${p.name} earlier`}
                className="rounded bg-neutral-900/80 px-1.5 py-0.5 text-xs text-white disabled:opacity-30"
              >
                &larr;
              </button>
              <button
                type="button"
                onClick={() => move(i, i + 1)}
                disabled={i === order.length - 1}
                aria-label={`Move ${p.name} later`}
                className="rounded bg-neutral-900/80 px-1.5 py-0.5 text-xs text-white disabled:opacity-30"
              >
                &rarr;
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
