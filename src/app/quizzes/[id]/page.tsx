"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import PageWrapper from "@/core/layout/PageWrapper";
import QuizRunner from "@/features/quizzes/components/QuizRunner";
import { getQuizSet } from "@/features/quizzes/api";
import { useRequireAuth } from "@/core/auth/useRequireAuth";

export default function QuizSetPage() {
  const params = useParams<{ id: string }>();
  const quizSetId = Number(params.id);
  const { isReady } = useRequireAuth();

  const { data: quizSet, isLoading, isError } = useQuery({
    queryKey: ["quiz-set", quizSetId],
    queryFn: () => getQuizSet(quizSetId),
    enabled: isReady && Number.isFinite(quizSetId),
  });

  if (!isReady || isLoading) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  if (isError || !quizSet) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-secondaryColor3">Quiz seti bulunamadı.</div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <section className="py-16">
        <div className="mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-10">
          <h1 className="mb-6 text-2xl font-bold text-headingColor">{quizSet.title}</h1>
          <QuizRunner quizSet={quizSet} />
        </div>
      </section>
    </PageWrapper>
  );
}
