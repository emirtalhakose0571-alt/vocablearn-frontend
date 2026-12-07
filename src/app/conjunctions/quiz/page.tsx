"use client";

import PageWrapper from "@/core/layout/PageWrapper";
import CategoryQuizGame from "@/features/conjunctions/components/CategoryQuizGame";
import { useRequireAuth } from "@/core/auth/useRequireAuth";

export default function ConjunctionQuizPage() {
  const { isReady } = useRequireAuth();

  if (!isReady) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <section className="py-16">
        <div className="container mx-auto max-w-3xl">
          <CategoryQuizGame />
        </div>
      </section>
    </PageWrapper>
  );
}
