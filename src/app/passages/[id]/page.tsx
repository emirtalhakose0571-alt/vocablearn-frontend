"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageWrapper from "@/core/layout/PageWrapper";
import PassageReader from "@/features/passages/components/PassageReader";
import ComprehensionQuiz from "@/features/passages/components/ComprehensionQuiz";
import { getPassage } from "@/features/passages/api";
import { GAME_ROUTES } from "@/features/exercise/games/gameRegistry";
import { useRequireAuth } from "@/core/auth/useRequireAuth";

export default function PassageDetailPage() {
  const params = useParams<{ id: string }>();
  const passageId = Number(params.id);
  const { isReady } = useRequireAuth();

  const { data: passage, isLoading, isError } = useQuery({
    queryKey: ["passage", passageId],
    queryFn: () => getPassage(passageId),
    enabled: isReady && Number.isFinite(passageId),
  });

  if (!isReady || isLoading) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  if (isError || !passage) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-secondaryColor3">Parça bulunamadı.</div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <section className="py-16">
        <div className="container mx-auto max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-wide text-secondaryColor">
            Parça {passage.order} · {passage.level}
          </span>
          <h1 className="mt-2 text-4xl font-bold text-headingColor">{passage.title}</h1>

          <div className="mt-6 flex flex-wrap gap-3">
            {GAME_ROUTES.map((game) => (
              <Link
                key={game.routeSegment}
                href={`/passages/${passage.id}/games/${game.routeSegment}`}
                className="rounded-full border border-primaryColor px-5 py-2 text-sm font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
              >
                {game.label}
              </Link>
            ))}
          </div>

          <div className="mt-10 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-bold text-headingColor">Okumadan Önce Öğren</h2>
            <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {passage.vocabulary.map((word) => (
                <div key={word.id} className="flex justify-between gap-3 border-b border-dashed border-gray-100 py-1.5 text-sm">
                  <span className="font-medium text-headingColor">{word.englishTerm}</span>
                  <span className="text-contentColor">{word.turkishMeaning}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10">
            <PassageReader paragraphs={passage.paragraphs} vocabulary={passage.vocabulary} />
          </div>

          <ComprehensionQuiz passageId={passage.id} questions={passage.questions} vocabulary={passage.vocabulary} />
        </div>
      </section>
    </PageWrapper>
  );
}
