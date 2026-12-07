"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { submitQuestions } from "@/features/passages/questionsApi";
import { ApiError } from "@/core/api/client";
import { highlightKnownOptions } from "@/features/passages/lib/highlightKnownOptions";
import type { ComprehensionQuestionDto, VocabularyWordDto } from "@/features/passages/types";
import type { QuestionResultDto } from "@/features/passages/questionTypes";

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

export default function ComprehensionQuiz({
  passageId,
  questions,
  vocabulary,
}: {
  passageId: number;
  questions: ComprehensionQuestionDto[];
  vocabulary: VocabularyWordDto[];
}) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [results, setResults] = useState<Record<number, QuestionResultDto> | null>(null);
  const [authRequired, setAuthRequired] = useState(false);

  const mutation = useMutation({
    mutationFn: () =>
      submitQuestions(passageId, {
        answers: Object.entries(selected).map(([questionId, selectedOptionIndex]) => ({
          questionId: Number(questionId),
          selectedOptionIndex,
        })),
      }),
    onSuccess: (data) => {
      setAuthRequired(false);
      setResults(Object.fromEntries(data.results.map((r) => [r.questionId, r])));
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 401) {
        setAuthRequired(true);
      }
    },
  });

  const allAnswered = questions.every((q) => selected[q.id] !== undefined);

  return (
    <div className="mt-10 space-y-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <h3 className="text-2xl font-bold text-headingColor">Soruları Cevapla</h3>

      {questions.map((question) => {
        const knownFlags =
          question.questionType === "VOCAB_IN_CONTEXT" ? highlightKnownOptions(question.options, vocabulary) : null;
        const result = results?.[question.id];

        return (
          <div key={question.id} className="space-y-3">
            <p className="font-semibold text-headingColor">{question.text}</p>
            <div className="space-y-2">
              {question.options.map((option, index) => {
                const isSelected = selected[question.id] === index;
                const isKnown = knownFlags?.[index];
                const isCorrectOption = result && index === result.correctOptionIndex;
                const isWrongSelection = result && isSelected && !result.correct;

                return (
                  <button
                    key={index}
                    type="button"
                    disabled={!!results}
                    onClick={() => setSelected((prev) => ({ ...prev, [question.id]: index }))}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-2 text-left transition-colors ${
                      isCorrectOption
                        ? "border-green-500 bg-green-50"
                        : isWrongSelection
                          ? "border-red-400 bg-red-50"
                          : isSelected
                            ? "border-primaryColor bg-primaryColor/5"
                            : "border-gray-200 hover:border-primaryColor/50"
                    }`}
                  >
                    <span className="font-bold text-contentColor2">{OPTION_LETTERS[index]})</span>
                    <span className="flex-1">{option}</span>
                    {isKnown && (
                      <span className="rounded-full bg-secondaryColor/10 px-2 py-0.5 text-xs font-medium text-secondaryColor">
                        öğrendiğin kelime
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {authRequired && (
        <p className="text-sm text-secondaryColor3">
          Cevaplarını kontrol edip kaydetmek için giriş yapmalısın.
        </p>
      )}

      {!results && (
        <button
          type="button"
          disabled={!allAnswered || mutation.isPending}
          onClick={() => mutation.mutate()}
          className="rounded-full bg-primaryColor px-6 py-3 font-semibold text-white disabled:opacity-40"
        >
          {mutation.isPending ? "Kontrol ediliyor..." : "Cevapları Kontrol Et"}
        </button>
      )}

      {results && (
        <p className="font-semibold text-headingColor">
          {Object.values(results).filter((r) => r.correct).length}/{questions.length} doğru
        </p>
      )}
    </div>
  );
}
