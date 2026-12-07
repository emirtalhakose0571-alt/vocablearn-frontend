"use client";

import PageWrapper from "@/core/layout/PageWrapper";
import { useRequireAuth } from "@/core/auth/useRequireAuth";
import StudySession from "@/features/adaptive/components/StudySession";

export default function PracticePage() {
  const { user, isReady } = useRequireAuth();
  return (
    <PageWrapper>
      <section className="py-12">
        <div className="container mx-auto px-4">
          {!isReady || !user ? (
            <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
          ) : (
            <StudySession />
          )}
        </div>
      </section>
    </PageWrapper>
  );
}
