"use client";

import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import CategoryQuizGame from "@/components/conjunctions/CategoryQuizGame";
import { useRequireAuth } from "@/hooks/useRequireAuth";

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
