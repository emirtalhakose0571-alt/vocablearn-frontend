"use client";

import { useMutation } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { submitExercise } from "@/features/exercise/api";
import { scrambleWord } from "@/core/lib/scrambleWord";
import type { ExerciseResultDto } from "@/features/exercise/types";
import GameShell from "@/features/exercise/games/GameShell";
import type { GameEngineProps } from "@/features/exercise/games/gameRegistry";

const MAX_ATTEMPTS = 4;
const HINT_AFTER_ATTEMPTS = 2;

type Feedback = { correct: boolean; correctSpelling: string; attemptsExhausted: boolean };

/**
 * "Yazarak Öğren" -- shows the Turkish meaning, the learner types the
 * English word from memory (active recall) instead of picking it out of a
 * list. After two wrong attempts a scrambled-letters hint appears; after
 * MAX_ATTEMPTS the correct spelling is revealed and play moves on. Each
 * attempt is graded server-side individually (see TypingExerciseGrader);
 * only the first attempt (or a hint request) on a word counts toward the
 * error analysis, retries are feedback only.
 */
export default function TypingGame({ entityKind, entityId, exercise }: GameEngineProps) {
  const items = exercise.items ?? [];
  const [index, setIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [lastKnownSpelling, setLastKnownSpelling] = useState("");
  const [hintRevealed, setHintRevealed] = useState(false);
  const [outcomes, setOutcomes] = useState<Record<string, boolean>>({});
  const [finalResult, setFinalResult] = useState<ExerciseResultDto | null>(null);

  const current = items[index];
  const isLastItem = index === items.length - 1;

  const mutation = useMutation({
    mutationFn: (text: string) =>
      submitExercise(entityKind, entityId, "TYPING", {
        answers: [],
        matchAnswers: [],
        typingAnswers: [{ itemId: current.itemId, typedText: text }],
        sessionId: exercise.sessionId ?? undefined,
      }),
    onSuccess: (result) => {
      const itemResult = result.itemResults[0];
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setLastKnownSpelling(itemResult.correctOptionId);

      if (itemResult.correct) {
        finishItem(true, itemResult.correctOptionId);
      } else if (nextAttempts >= MAX_ATTEMPTS) {
        finishItem(false, itemResult.correctOptionId, true);
      } else {
        setFeedback({ correct: false, correctSpelling: itemResult.correctOptionId, attemptsExhausted: false });
        // Not the final attempt yet -- clear the feedback so the input/button
        // re-enable and the learner can try again on the same word.
        window.setTimeout(() => {
          setFeedback(null);
          setTypedText("");
        }, 1100);
      }
    },
  });

  // Reveals the scrambled hint on demand, even with zero wrong attempts yet.
  // The correct spelling isn't known client-side (unlike MC/matching, TYPING
  // has no options to derive it from), so this still has to ask the server
  // -- which means, as a first attempt, it counts as a miss in the analysis
  // and toward the attempt cap. hintRevealed just prevents spamming it for the same word.
  const hintMutation = useMutation({
    mutationFn: () =>
      submitExercise(entityKind, entityId, "TYPING", {
        answers: [],
        matchAnswers: [],
        typingAnswers: [{ itemId: current.itemId, typedText: "" }],
        sessionId: exercise.sessionId ?? undefined,
      }),
    onSuccess: (result) => {
      const itemResult = result.itemResults[0];
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setLastKnownSpelling(itemResult.correctOptionId);
      setHintRevealed(true);

      if (nextAttempts >= MAX_ATTEMPTS) {
        finishItem(false, itemResult.correctOptionId, true);
      }
    },
  });

  function requestHint() {
    if (!current || feedback || mutation.isPending || hintMutation.isPending || hintRevealed) return;
    hintMutation.mutate();
  }

  function finishItem(correct: boolean, correctSpelling: string, attemptsExhausted = false) {
    setFeedback({ correct, correctSpelling, attemptsExhausted });
    const nextOutcomes = { ...outcomes, [current.itemId]: correct };
    setOutcomes(nextOutcomes);

    window.setTimeout(() => {
      if (isLastItem) {
        const correctCount = Object.values(nextOutcomes).filter(Boolean).length;
        setFinalResult({
          correctCount,
          totalCount: items.length,
          scorePercentage: items.length === 0 ? 0 : Math.round((correctCount / items.length) * 100),
          itemResults: Object.entries(nextOutcomes).map(([itemId, isCorrect]) => ({
            itemId,
            correct: isCorrect,
            correctOptionId: "",
          })),
        });
      } else {
        setIndex((i) => i + 1);
        setTypedText("");
        setAttempts(0);
        setFeedback(null);
        setLastKnownSpelling("");
        setHintRevealed(false);
      }
    }, 1400);
  }

  function handleSubmit() {
    if (!current || !typedText.trim() || mutation.isPending || feedback) return;
    mutation.mutate(typedText);
  }

  function retryAll() {
    setFinalResult(null);
    setOutcomes({});
    setIndex(0);
    setTypedText("");
    setAttempts(0);
    setFeedback(null);
    setLastKnownSpelling("");
    setHintRevealed(false);
  }

  const showHint = (attempts >= HINT_AFTER_ATTEMPTS || hintRevealed) && feedback === null && !!lastKnownSpelling;
  const hintAvailable = !hintRevealed && !feedback;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- stable per hint-shown-moment, not per keystroke
  const scrambledHint = useMemo(() => scrambleWord(lastKnownSpelling), [lastKnownSpelling]);

  return (
    <GameShell
      entityKind={entityKind}
      entityId={entityId}
      title="Yazarak Öğren"
      icon="✍️"
      totalItems={items.length}
      result={finalResult}
      progress={items.length > 0 ? Math.round((index / items.length) * 100) : 0}
      onRetry={retryAll}
    >
      {items.length === 0 && <p className="text-contentColor">Bu bölüm için içerik bulunamadı.</p>}

      {!finalResult && current && (
        <div className="mx-auto max-w-md">
          <p className="mb-3 text-center text-sm font-medium text-contentColor">
            Kelime {index + 1} / {items.length}
          </p>

          <div className="rounded-3xl bg-gradient-to-br from-secondaryColor to-primaryColor p-8 text-center shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Bu kelimenin İngilizcesi ne?</p>
            <p className="mt-2 text-2xl font-bold text-white">{current.prompt}</p>
          </div>

          {showHint ? (
            <p className="mt-4 text-center text-sm text-contentColor">
              İpucu (harfler karışık):{" "}
              <span className="font-mono font-semibold tracking-widest text-primaryColor">{scrambledHint}</span>
            </p>
          ) : (
            hintAvailable && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={requestHint}
                  disabled={hintMutation.isPending}
                  className="text-sm font-semibold text-secondaryColor hover:underline disabled:opacity-40"
                >
                  💡 {hintMutation.isPending ? "İpucu alınıyor..." : "İpucu Göster"}
                </button>
              </div>
            )
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="mt-6"
          >
            <input
              type="text"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              disabled={!!feedback || mutation.isPending}
              autoFocus
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="İngilizce kelimeyi yaz..."
              className={`w-full rounded-xl border-2 px-4 py-3 text-center text-lg font-semibold focus:outline-none ${
                feedback
                  ? feedback.correct
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-red-400 bg-red-50 text-red-600"
                  : "border-gray-200 focus:border-primaryColor"
              }`}
            />

            {feedback && (
              <p
                className={`mt-3 text-center font-semibold ${feedback.correct ? "text-green-600" : "text-red-500"}`}
              >
                {feedback.correct
                  ? "Doğru! ✓"
                  : feedback.attemptsExhausted
                    ? `Doğru cevap: ${feedback.correctSpelling}`
                    : "Tekrar dene ✗"}
              </p>
            )}

            {!feedback && (
              <button
                type="submit"
                disabled={!typedText.trim() || mutation.isPending}
                className="mt-4 w-full rounded-full bg-primaryColor px-6 py-3 font-semibold text-white transition-opacity disabled:opacity-40"
              >
                {mutation.isPending ? "Kontrol ediliyor..." : "Kontrol Et"}
              </button>
            )}
          </form>

          {attempts > 0 && !feedback && (
            <p className="mt-3 text-center text-xs text-contentColor2">{attempts}. deneme</p>
          )}
        </div>
      )}
    </GameShell>
  );
}
