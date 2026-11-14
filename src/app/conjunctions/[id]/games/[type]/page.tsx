"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import { getExercise } from "@/lib/api/exercises";
import { findGameRoute, GAME_ENGINE_REGISTRY } from "@/components/games/gameRegistry";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function ConjunctionGamePage() {
  const params = useParams<{ id: string; type: string }>();
  const categoryId = Number(params.id);
  const route = findGameRoute(params.type);
  const { isReady } = useRequireAuth();

  const { data: exercise, isLoading, isError } = useQuery({
    queryKey: ["exercise", "conjunctions", categoryId, route?.exerciseType],
    queryFn: () => getExercise("conjunctions", categoryId, route!.exerciseType),
    enabled: isReady && Number.isFinite(categoryId) && !!route,
  });

  if (!route) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-secondaryColor3">Bilinmeyen oyun türü.</div>
      </PageWrapper>
    );
  }

  if (!isReady || isLoading) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  if (isError || !exercise) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-secondaryColor3">Oyun yüklenemedi.</div>
      </PageWrapper>
    );
  }

  const GameEngine = GAME_ENGINE_REGISTRY[exercise.exerciseType];

  return (
    <PageWrapper>
      <section className="py-16">
        <div className="container mx-auto max-w-3xl">
          <GameEngine entityKind="conjunctions" entityId={categoryId} exercise={exercise} />
        </div>
      </section>
    </PageWrapper>
  );
}
