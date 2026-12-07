"use client";

import PageWrapper from "@/core/layout/PageWrapper";
import MultipleChoiceQuizGame from "@/features/exercise/components/MultipleChoiceQuizGame";
import { generateModalCategoryQuiz, submitModalCategoryQuiz } from "@/features/modals/quizApi";
import { useRequireAuth } from "@/core/auth/useRequireAuth";

export default function ModalCategoryQuizPage() {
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
          <MultipleChoiceQuizGame
            queryKey={["modal-category-quiz"]}
            generate={generateModalCategoryQuiz}
            submit={submitModalCategoryQuiz}
            icon="🧭"
            title="Modal Testi (Hangi Türe Ait?)"
            instructions="Her modalın hangi türe (yetenek, tavsiye, izin, zorunluluk vb.) ait olduğunu hatırlamaya çalış -- şıklar farklı türlerden karışık geliyor."
            backHref="/modals"
            backLabel="Modallara Dön"
            emptyMessage="Test için yeterli modal bulunamadı."
          />
        </div>
      </section>
    </PageWrapper>
  );
}
