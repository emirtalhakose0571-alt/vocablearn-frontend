"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import { listQuizSets } from "@/lib/api/quizzes";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function QuizzesPage() {
  const { isReady } = useRequireAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["quiz-sets"],
    queryFn: () => listQuizSets(),
    enabled: isReady,
  });

  if (!isReady) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <section className="py-24">
        <div className="container">
          <h1 className="mb-2 text-4xl font-bold text-headingColor">Quiz</h1>
          <p className="mb-10 text-contentColor">
            Gerçek sınavlarda çıkmış sorularla kendini test et. Her kart ayrı bir sınav seti -- zamanla yeni
            setler eklenecek.
          </p>

          {isLoading && <p className="text-contentColor">Yükleniyor...</p>}
          {isError && <p className="text-secondaryColor3">Quiz setleri yüklenemedi.</p>}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data?.map((quizSet) => (
              <Link
                key={quizSet.id}
                href={`/quizzes/${quizSet.id}`}
                className="block rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-secondaryColor">
                  📝 Sınav Seti
                </span>
                <h2 className="mt-2 text-lg font-bold leading-snug text-headingColor">{quizSet.title}</h2>
                {quizSet.description && (
                  <p className="mt-2 text-xs italic text-contentColor2">{quizSet.description}</p>
                )}
                <p className="mt-3 text-sm text-contentColor">{quizSet.questionCount} soru</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
