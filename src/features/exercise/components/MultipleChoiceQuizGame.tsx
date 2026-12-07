"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Link from "next/link";
import type { CategoryQuizDto } from "@/features/exercise/categoryQuizTypes";
import type { ExerciseResultDto, ExerciseSubmissionDto } from "@/features/exercise/types";

interface Props {
  queryKey: string[];
  generate: (count: number) => Promise<CategoryQuizDto>;
  submit: (submission: ExerciseSubmissionDto) => Promise<ExerciseResultDto>;
  questionCount?: number;
  icon: string;
  title: string;
  instructions: string;
  backHref: string;
  backLabel: string;
  emptyMessage: string;
}

/**
 * Generic "pick the right option out of 4" quiz runner, shared by any
 * cross-category quiz whose backend shape is {@link CategoryQuizDto} --
 * extracted from the conjunctions-only CategoryQuizGame so the modals
 * category-quiz and translation-quiz can reuse the same UI instead of
 * duplicating this screen twice more.
 */
export default function MultipleChoiceQuizGame({
  queryKey,
  generate,
  submit,
  questionCount = 10,
  icon,
  title,
  instructions,
  backHref,
  backLabel,
  emptyMessage,
}: Props) {
  const queryClient = useQueryClient();
  const { data: quiz, isLoading, isFetching, isError } = useQuery({
    queryKey,
    queryFn: () => generate(questionCount),
    // Each fetch issues a new server-side session: never refetch under the user\'s hands.
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ExerciseResultDto | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      submit({
        answers: Object.entries(selected).map(([itemId, selectedOptionId]) => ({ itemId, selectedOptionId })),
        matchAnswers: [],
        typingAnswers: [],
        sessionId: quiz?.sessionId,
      }),
    onSuccess: setResult,
  });

  function retry() {
    setResult(null);
    setSelected({});
    // Reset (not just invalidate): the old, already submitted session must not stay on screen while the new one loads.
    queryClient.resetQueries({ queryKey });
  }

  if (isLoading || isFetching) {
    return <p className="py-24 text-center text-contentColor">Yükleniyor...</p>;
  }

  if (isError || !quiz) {
    return <p className="py-24 text-center text-secondaryColor3">Test yüklenemedi.</p>;
  }

  const items = quiz.items;
  const resultsByItem = Object.fromEntries((result?.itemResults ?? []).map((r) => [r.itemId, r]));
  const answeredCount = Object.keys(selected).length;
  const allAnswered = items.length > 0 && answeredCount === items.length;

  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1 text-sm font-semibold text-primaryColor hover:underline"
      >
        ← {backLabel}
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-headingColor">
          <span aria-hidden>{icon}</span>
          {title}
        </h1>
        <span className="text-sm font-medium text-contentColor">{items.length} soru</span>
      </div>
      <p className="text-sm text-contentColor">{instructions}</p>

      {items.length === 0 && <p className="text-contentColor">{emptyMessage}</p>}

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
                <p className="text-sm font-semibold leading-snug text-headingColor">{item.prompt}</p>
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

      {result && (
        <div className="rounded-xl border border-primaryColor/20 bg-gradient-to-br from-primaryColor/10 to-secondaryColor/10 p-8 text-center">
          <p className="text-5xl">{result.scorePercentage >= 70 ? "🎉" : result.scorePercentage >= 40 ? "👍" : "💪"}</p>
          <p className="mt-3 text-2xl font-bold text-headingColor">
            {result.correctCount}/{result.totalCount} doğru (%{result.scorePercentage})
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className="rounded-full bg-primaryColor px-6 py-2 font-semibold text-white transition-colors hover:bg-primaryColor/90"
            >
              Yeni Test
            </button>
            <Link
              href={backHref}
              className="rounded-full border border-primaryColor px-6 py-2 font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
            >
              {backLabel}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
