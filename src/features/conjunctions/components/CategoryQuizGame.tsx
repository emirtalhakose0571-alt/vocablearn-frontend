"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import Link from "next/link";
import { generateCategoryQuiz, submitCategoryQuiz } from "@/features/conjunctions/categoryQuizApi";
import type { ExerciseResultDto } from "@/features/exercise/types";

const QUESTION_COUNT = 10;
const QUERY_KEY = ["category-quiz"];

/**
 * Cross-category quiz ("Hangisi SEBEP bağlacı DEĞİLDİR?") -- structurally
 * close to MultipleChoiceGame, but can't reuse it as-is: that component's
 * submit call is hardwired to the per-category /api/{entityKind}/{entityId}
 * route, while this quiz spans every category and posts to its own
 * /api/conjunctions/category-quiz endpoint instead.
 */
export default function CategoryQuizGame() {
  const queryClient = useQueryClient();
  const { data: quiz, isLoading, isFetching, isError } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => generateCategoryQuiz(QUESTION_COUNT),
    // Each fetch issues a new server-side session: never refetch under the user\'s hands.
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });

  const [selected, setSelected] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ExerciseResultDto | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      submitCategoryQuiz({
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
    queryClient.resetQueries({ queryKey: QUERY_KEY });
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
        href="/conjunctions"
        className="inline-flex items-center gap-1 text-sm font-semibold text-primaryColor hover:underline"
      >
        ← Bağlaçlara Dön
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-headingColor">
          <span aria-hidden>🧭</span>
          Bağlaç Testi
        </h1>
        <span className="text-sm font-medium text-contentColor">{items.length} soru</span>
      </div>
      <p className="text-sm text-contentColor">
        Her bağlacın hangi gruba ait olduğunu hatırlamaya çalış -- şıklar farklı gruplardan karışık geliyor.
      </p>

      {items.length === 0 && (
        <p className="text-contentColor">Test için yeterli bağlaç bulunamadı.</p>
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
              href="/conjunctions"
              className="rounded-full border border-primaryColor px-6 py-2 font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
            >
              Bağlaçlara Dön
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
