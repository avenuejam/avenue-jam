"use client";

import { useState } from "react";

export function ExpandableText({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setExpanded((v) => !v)}
      className="block w-full cursor-pointer text-left"
      aria-expanded={expanded}
    >
      <span className={expanded ? "whitespace-pre-wrap" : "line-clamp-2"}>{text}</span>
      {!expanded && text.length > 80 && (
        <span className="mt-0.5 block text-xs font-medium text-brand-600">Show more</span>
      )}
      {expanded && <span className="mt-0.5 block text-xs font-medium text-brand-600">Show less</span>}
    </button>
  );
}
