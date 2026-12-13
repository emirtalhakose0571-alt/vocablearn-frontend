"use client";

import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { submitExercise } from "@/features/exercise/api";
import type { ExerciseItemResultDto, ExerciseResultDto } from "@/features/exercise/types";
import { MATCH_ROUND_SIZE, type MatchPairItemDto } from "@/features/exercise/types";
import GameShell from "@/features/exercise/games/GameShell";
import type { GameEngineProps } from "@/features/exercise/games/gameRegistry";

/** Left and right ids are opaque; the server keeps each round's pairs inside the same index range on both sides. */
function chunkIntoRounds(leftItems: MatchPairItemDto[], rightItems: MatchPairItemDto[]) {
  const rounds: { left: MatchPairItemDto[]; right: MatchPairItemDto[] }[] = [];
  for (let start = 0; start < leftItems.length; start += MATCH_ROUND_SIZE) {
    rounds.push({
      left: leftItems.slice(start, start + MATCH_ROUND_SIZE),
      right: rightItems.slice(start, start + MATCH_ROUND_SIZE),
    });
  }
  return rounds;
}

export default function MatchingGame({ entityKind, entityId, exercise }: GameEngineProps) {
  const rounds = useMemo(
    () => chunkIntoRounds(exercise.matchLeftItems ?? [], exercise.matchRightItems ?? []),
    [exercise],
  );
  const totalWords = exercise.matchLeftItems?.length ?? 0;

  const [roundIndex, setRoundIndex] = useState(0);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [roundResult, setRoundResult] = useState<ExerciseResultDto | null>(null);
  const [allItemResults, setAllItemResults] = useState<ExerciseItemResultDto[]>([]);
  const [finalResult, setFinalResult] = useState<ExerciseResultDto | null>(null);

  const round = rounds[roundIndex];
  const isLastRound = roundIndex === rounds.length - 1;
  const matchedRightIds = new Set(Object.values(pairs));
  const allMatchedThisRound = round && round.left.every((item) => pairs[item.id] !== undefined);

  const mutation = useMutation({
    mutationFn: () =>
      submitExercise(entityKind, entityId, "MATCHING", {
        answers: [],
        matchAnswers: Object.entries(pairs).map(([leftId, rightId]) => ({ leftId, rightId })),
        typingAnswers: [],
        sessionId: exercise.sessionId ?? undefined,
      }),
    onSuccess: (result) => {
      setRoundResult(result);
      const combined = [...allItemResults, ...result.itemResults];
      setAllItemResults(combined);
      if (isLastRound) {
        const correctCount = combined.filter((r) => r.correct).length;
        setFinalResult({
          correctCount,
          totalCount: combined.length,
          scorePercentage: combined.length === 0 ? 0 : Math.round((correctCount / combined.length) * 100),
          itemResults: combined,
        });
      }
    },
  });

  function handleRightClick(rightId: string) {
    if (roundResult || !selectedLeftId || matchedRightIds.has(rightId)) return;
    setPairs((prev) => ({ ...prev, [selectedLeftId]: rightId }));
    setSelectedLeftId(null);
  }

  function nextRound() {
    setRoundIndex((i) => i + 1);
    setPairs({});
    setSelectedLeftId(null);
    setRoundResult(null);
  }

  function retryAll() {
    setFinalResult(null);
    setAllItemResults([]);
    setRoundIndex(0);
    setPairs({});
    setSelectedLeftId(null);
    setRoundResult(null);
  }

  const resultsByLeft = Object.fromEntries((roundResult?.itemResults ?? []).map((r) => [r.itemId, r]));

  return (
    <GameShell
      entityKind={entityKind}
      entityId={entityId}
      title="Eşleştirme"
      icon="🧩"
      totalItems={totalWords}
      result={finalResult}
      progress={rounds.length > 0 ? Math.round((roundIndex / rounds.length) * 100) : 0}
      onRetry={retryAll}
    >
      {totalWords === 0 && <p className="text-contentColor">Bu bölüm için eşleştirilecek içerik bulunamadı.</p>}

      {!finalResult && round && (
        <>
          <p className="text-sm font-medium text-contentColor">
            Tur {roundIndex + 1} / {rounds.length} — önce bir İngilizce kelime seç, sonra Türkçe karşılığına tıkla.
          </p>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              {round.left.map((item) => {
                const isMatched = pairs[item.id] !== undefined;
                const itemResult = resultsByLeft[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={!!roundResult || isMatched}
                    onClick={() => setSelectedLeftId(item.id)}
                    className={`block w-full rounded-xl border-2 px-4 py-3 text-left font-medium transition-all ${
                      itemResult
                        ? itemResult.correct
                          ? "border-green-500 bg-green-50 text-green-700"
                          : "border-red-400 bg-red-50 text-red-600"
                        : selectedLeftId === item.id
                          ? "scale-[1.02] border-primaryColor bg-primaryColor/10 shadow-md"
                          : isMatched
                            ? "border-gray-200 bg-gray-50 text-contentColor2"
                            : "border-gray-200 bg-white hover:border-primaryColor/50 hover:bg-primaryColor/5"
                    }`}
                  >
                    {item.text}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              {round.right.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={!!roundResult || matchedRightIds.has(item.id)}
                  onClick={() => handleRightClick(item.id)}
                  className={`block w-full rounded-xl border-2 px-4 py-3 text-left font-medium transition-all ${
                    matchedRightIds.has(item.id)
                      ? "border-gray-200 bg-gray-50 text-contentColor2"
                      : "border-gray-200 bg-white hover:border-secondaryColor/50 hover:bg-secondaryColor/5"
                  }`}
                >
                  {item.text}
                </button>
              ))}
            </div>
          </div>

          {!roundResult && (
            <button
              type="button"
              disabled={!allMatchedThisRound || mutation.isPending}
              onClick={() => mutation.mutate()}
              className="rounded-full bg-primaryColor px-6 py-3 font-semibold text-white transition-opacity disabled:opacity-40"
            >
              {mutation.isPending ? "Kontrol ediliyor..." : "Turu Bitir"}
            </button>
          )}

          {roundResult && !isLastRound && (
            <div className="rounded-xl border border-primaryColor/20 bg-primaryColor/5 p-5 text-center">
              <p className="font-semibold text-headingColor">
                Tur {roundIndex + 1} tamamlandı: {roundResult.correctCount}/{roundResult.totalCount} doğru
              </p>
              <button
                type="button"
                onClick={nextRound}
                className="mt-3 rounded-full bg-primaryColor px-6 py-2 font-semibold text-white"
              >
                Sonraki Tur →
              </button>
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}
