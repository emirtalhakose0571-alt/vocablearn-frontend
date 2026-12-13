"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import PageWrapper from "@/core/layout/PageWrapper";
import { getExercise } from "@/features/exercise/api";
import { findGameRoute, GAME_ENGINE_REGISTRY } from "@/features/exercise/games/gameRegistry";
import { useRequireAuth } from "@/core/auth/useRequireAuth";

export default function ConjunctionGamePage() {
  const params = useParams<{ id: string; type: string }>();
  const categoryId = Number(params.id);
  const route = findGameRoute(params.type);
  const { isReady } = useRequireAuth();

  const { data: exercise, isLoading, isError } = useQuery({
    queryKey: ["exercise", "conjunctions", categoryId, route?.exerciseType],
    queryFn: () => getExercise("conjunctions", categoryId, route!.exerciseType),
    // Each fetch issues a new server-side session: never refetch under the user's hands.
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    enabled: isReady && Number.isFinite(categoryId) && !!route,
  });

  if (!route) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-secondaryColor3">Bilinmeyen alıştırma türü.</div>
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
        <div className="py-24 text-center text-secondaryColor3">Alıştırma yüklenemedi.</div>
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
