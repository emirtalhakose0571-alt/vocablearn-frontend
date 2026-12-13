"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { submitExercise } from "@/features/exercise/api";
import type { ExerciseResultDto } from "@/features/exercise/types";
import GameShell from "@/features/exercise/games/GameShell";
import type { GameEngineProps } from "@/features/exercise/games/gameRegistry";

export default function MultipleChoiceGame({ entityKind, entityId, exercise }: GameEngineProps) {
  const items = exercise.items ?? [];
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ExerciseResultDto | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      submitExercise(entityKind, entityId, "MULTIPLE_CHOICE", {
        answers: Object.entries(selected).map(([itemId, selectedOptionId]) => ({ itemId, selectedOptionId })),
        matchAnswers: [],
        typingAnswers: [],
        sessionId: exercise.sessionId ?? undefined,
      }),
    onSuccess: setResult,
  });

  const resultsByItem = Object.fromEntries((result?.itemResults ?? []).map((r) => [r.itemId, r]));
  const answeredCount = Object.keys(selected).length;
  const allAnswered = items.length > 0 && answeredCount === items.length;

  return (
    <GameShell
      entityKind={entityKind}
      entityId={entityId}
      title="Çoktan Seçmeli"
      icon="🧠"
      totalItems={items.length}
      result={result}
      progress={items.length > 0 ? Math.round((answeredCount / items.length) * 100) : 0}
      onRetry={() => {
        setResult(null);
        setSelected({});
      }}
    >
      {items.length === 0 && (
        <p className="text-contentColor">Bu bölüm için bu alıştırmaya yetecek içerik bulunamadı.</p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {items.map((item, index) => {
          const itemResult = resultsByItem[item.itemId];
          const isSelectedItem = selected[item.itemId] !== undefined;
          return (
            <div
              key={item.itemId}
              className={`rounded-2xl border bg-white p-5 shadow-sm transition-shadow ${
                itemResult
                  ? itemResult.correct
                    ? "border-green-200"
                    : "border-red-200"
                  : isSelectedItem
                    ? "border-primaryColor/40 shadow-md"
                    : "border-gray-100"
              }`}
            >
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primaryColor/10 text-xs font-bold text-primaryColor">
                  {index + 1}
                </span>
                <p className="text-lg font-semibold text-headingColor">{item.prompt}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {item.options.map((option) => {
                  const isSelected = selected[item.itemId] === option.optionId;
                  const isCorrectOption = itemResult && option.optionId === itemResult.correctOptionId;
                  const isWrongSelection = itemResult && isSelected && !itemResult.correct;
                  return (
                    <button
                      key={option.optionId}
                      type="button"
                      disabled={!!result}
                      onClick={() => setSelected((prev) => ({ ...prev, [item.itemId]: option.optionId }))}
                      className={`rounded-xl border px-3 py-2 text-left text-sm transition-all ${
                        isCorrectOption
                          ? "border-green-500 bg-green-50 font-semibold text-green-700"
                          : isWrongSelection
                            ? "border-red-400 bg-red-50 text-red-600"
                            : isSelected
                              ? "border-primaryColor bg-primaryColor/10 font-semibold text-primaryColor"
                              : "border-gray-200 hover:border-primaryColor/50 hover:bg-primaryColor/5"
                      }`}
                    >
                      {option.text}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!result && items.length > 0 && (
        <button
          type="button"
          disabled={!allAnswered || mutation.isPending}
          onClick={() => mutation.mutate()}
          className="rounded-full bg-primaryColor px-6 py-3 font-semibold text-white transition-opacity disabled:opacity-40"
        >
          {mutation.isPending ? "Kontrol ediliyor..." : `Bitir (${answeredCount}/${items.length})`}
        </button>
      )}
    </GameShell>
  );
}
