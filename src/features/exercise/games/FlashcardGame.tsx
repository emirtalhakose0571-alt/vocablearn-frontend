"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { submitExercise } from "@/features/exercise/api";
import type { ExerciseResultDto } from "@/features/exercise/types";
import GameShell from "@/features/exercise/games/GameShell";
import type { GameEngineProps } from "@/features/exercise/games/gameRegistry";

const CARD_GRADIENTS = [
  "from-primaryColor to-secondaryColor",
  "from-secondaryColor to-primaryColor",
  "from-primaryColor/80 to-secondaryColor/80",
];

/**
 * One-card-at-a-time flashcard quiz: the prompt is a sentence with the word
 * blanked out, flip to pick the right term from 4 colorful chips. Replaces
 * the plain "fill in the blank" list view with something more game-like.
 * Correctness (selectedOptionId === itemId) is visible locally the same way
 * it is for MULTIPLE_CHOICE -- see ExerciseServiceImpl's id-equality scheme
 * -- so cards can flip and confirm instantly without waiting on the server;
 * the full set is still submitted at the end for grading/mastery tracking.
 */
export default function FlashcardGame({ entityKind, entityId, exercise }: GameEngineProps) {
  const items = exercise.items ?? [];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<ExerciseResultDto | null>(null);

  const mutation = useMutation({
    mutationFn: (finalAnswers: Record<string, string>) =>
      submitExercise(entityKind, entityId, "FILL_BLANK", {
        answers: Object.entries(finalAnswers).map(([itemId, selectedOptionId]) => ({ itemId, selectedOptionId })),
        matchAnswers: [],
        typingAnswers: [],
      }),
    onSuccess: setResult,
  });

  const current = items[index];
  const isLastCard = index === items.length - 1;

  function pick(optionId: string) {
    if (revealed || !current) return;
    const nextAnswers = { ...answers, [current.itemId]: optionId };
    setAnswers(nextAnswers);
    setRevealed(true);

    window.setTimeout(() => {
      if (isLastCard) {
        mutation.mutate(nextAnswers);
      } else {
        setIndex((i) => i + 1);
        setRevealed(false);
      }
    }, 900);
  }

  return (
    <GameShell
      entityKind={entityKind}
      entityId={entityId}
      title="Kelime Kartları"
      icon="🃏"
      totalItems={items.length}
      result={result}
      progress={items.length > 0 ? Math.round((index / items.length) * 100) : 0}
      onRetry={() => {
        setResult(null);
        setAnswers({});
        setIndex(0);
        setRevealed(false);
      }}
    >
      {items.length === 0 && (
        <p className="text-contentColor">Bu bölüm için bu oyuna yetecek içerik bulunamadı.</p>
      )}

      {!result && current && (
        <div className="mx-auto max-w-lg">
          <p className="mb-3 text-center text-sm font-medium text-contentColor">
            Kart {index + 1} / {items.length}
          </p>

          <div
            className={`rounded-3xl bg-gradient-to-br ${CARD_GRADIENTS[index % CARD_GRADIENTS.length]} p-8 text-center shadow-lg transition-transform duration-300 ${revealed ? "scale-[1.02]" : ""}`}
          >
            <p className="text-xl font-semibold leading-relaxed text-white">{current.prompt}</p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {current.options.map((option) => {
              const isSelected = answers[current.itemId] === option.optionId;
              const isCorrectOption = option.optionId === current.itemId;
              const showState = revealed && (isSelected || isCorrectOption);
              return (
                <button
                  key={option.optionId}
                  type="button"
                  disabled={revealed}
                  onClick={() => pick(option.optionId)}
                  className={`rounded-2xl border-2 px-4 py-4 text-base font-semibold transition-all ${
                    showState
                      ? isCorrectOption
                        ? "border-green-500 bg-green-50 text-green-700"
                        : "border-red-400 bg-red-50 text-red-600"
                      : "border-gray-200 bg-white text-headingColor hover:border-primaryColor/50 hover:bg-primaryColor/5"
                  }`}
                >
                  {option.text}
                  {showState && isCorrectOption && " ✓"}
                  {showState && !isCorrectOption && isSelected && " ✗"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {mutation.isPending && <p className="text-center text-contentColor">Kontrol ediliyor...</p>}
    </GameShell>
  );
}
