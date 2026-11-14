"use client";

import Link from "next/link";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import TopicTree from "@/components/topics/TopicTree";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function TopicsPage() {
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
      <section className="py-24">
        <div className="container">
          <h1 className="mb-2 text-4xl font-bold text-headingColor">🌳 Konu Ağacı</h1>
          <p className="mb-6 max-w-3xl text-contentColor">
            Tense, Modals, Passive Voice, Gerund &amp; Infinitive ve Reductions&apos;ı bütünden parçaya doğru
            keşfet: önce ana konu (gövde), sonra alt kural (dal), sonra tek satırlık sınav bilgisi (yaprak).
          </p>

          <div className="mb-8 flex flex-wrap gap-3">
            <Link
              href="/quizzes"
              className="rounded-full bg-primaryColor px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primaryColor/90"
            >
              📝 Quiz&apos;e Git
            </Link>
          </div>

          <TopicTree />
        </div>
      </section>
    </PageWrapper>
  );
}
