"use client";

import PageWrapper from "@/core/layout/PageWrapper";
import MultipleChoiceQuizGame from "@/features/exercise/components/MultipleChoiceQuizGame";
import { generateModalTranslationQuiz, submitModalTranslationQuiz } from "@/features/modals/quizApi";
import { useRequireAuth } from "@/core/auth/useRequireAuth";

export default function ModalTranslationQuizPage() {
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
            queryKey={["modal-translation-quiz"]}
            generate={generateModalTranslationQuiz}
            submit={submitModalTranslationQuiz}
            icon="🔤"
            title="İngilizce-Türkçe Çeviri Testi"
            instructions="Bütün konulardan karışık gelen modallerin Türkçe anlamını seç -- genel test, tek bir konuyla sınırlı değil."
            backHref="/modals"
            backLabel="Modallara Dön"
            emptyMessage="Test için yeterli modal bulunamadı."
          />
        </div>
      </section>
    </PageWrapper>
  );
}
