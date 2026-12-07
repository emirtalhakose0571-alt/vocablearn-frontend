"use client";

import { useState } from "react";
import type { AdaptiveItemDto, ItemFeedbackDto } from "@/features/adaptive/types";

interface Props {
  item: AdaptiveItemDto;
  pairs: Record<string, string>;
  onChange: (pairs: Record<string, string>) => void;
  feedback: ItemFeedbackDto | null;
}

/** Tap a left item, then its partner on the right. Tapping a matched left item clears it. */
export default function MatchItem({ item, pairs, onChange, feedback }: Props) {
  const [activeLeft, setActiveLeft] = useState<string | null>(null);
  const left = item.left ?? [];
  const right = item.right ?? [];
  const usedRight = new Set(Object.values(pairs));
  const rightText = Object.fromEntries(right.map((r) => [r.id, r.text]));
  const correctRight = Object.fromEntries((feedback?.correctPairs ?? []).map((p) => [p.leftId, p.rightId]));
  const pairOk = Object.fromEntries((feedback?.pairResults ?? []).map((p) => [p.leftId, p.correct]));

  function pickLeft(id: string) {
    if (feedback) return;
    if (pairs[id]) {
      const next = { ...pairs };
      delete next[id];
      onChange(next);
    }
    setActiveLeft(id);
  }

  function pickRight(id: string) {
    if (feedback || !activeLeft || usedRight.has(id)) return;
    onChange({ ...pairs, [activeLeft]: id });
    setActiveLeft(null);
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        {left.map((l) => {
          const matched = pairs[l.id];
          let style = "border-gray-200 bg-white";
          if (feedback) style = pairOk[l.id] ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50";
          else if (activeLeft === l.id) style = "border-primaryColor bg-primaryColor/10";
          else if (matched) style = "border-primaryColor/50 bg-gray-50";
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => pickLeft(l.id)}
              className={`block w-full rounded-lg border-2 px-4 py-3 text-left ${style}`}
            >
              <span className="font-semibold text-headingColor">{l.text}</span>
              {matched && <span className="block text-sm text-contentColor">→ {rightText[matched]}</span>}
              {feedback && !pairOk[l.id] && (
                <span className="block text-sm text-green-700">Doğrusu: {rightText[correctRight[l.id]]}</span>
              )}
            </button>
          );
        })}
      </div>
      <div className="space-y-2">
        {right.map((r) => (
          <button
            key={r.id}
            type="button"
            disabled={!!feedback || usedRight.has(r.id)}
            onClick={() => pickRight(r.id)}
            className={`block w-full rounded-lg border-2 px-4 py-3 text-left ${
              usedRight.has(r.id) ? "border-gray-100 bg-gray-50 text-gray-400" : "border-gray-200 bg-white hover:border-primaryColor"
            }`}
          >
            {r.text}
          </button>
        ))}
      </div>
    </div>
  );
}
