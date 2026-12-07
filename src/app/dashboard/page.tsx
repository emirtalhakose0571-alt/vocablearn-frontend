"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import PageWrapper from "@/core/layout/PageWrapper";
import { getMyProgress } from "@/features/analysis/api";
import { ApiError } from "@/core/api/client";
import { useRequireAuth } from "@/core/auth/useRequireAuth";
import WeaknessPanel from "@/features/analysis/components/WeaknessPanel";

export default function DashboardPage() {
  const { user, isReady } = useRequireAuth();

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ["progress", "me"],
    queryFn: getMyProgress,
    enabled: isReady,
    retry: (count, error) => !(error instanceof ApiError && error.status === 401),
  });

  if (!isReady || !user || progressLoading || !progress) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  const masteryPercent =
    progress.totalWords === 0 ? 0 : Math.round((progress.masteredWords / progress.totalWords) * 100);
  const questionAccuracy =
    progress.questionsAnswered === 0
      ? 0
      : Math.round((progress.questionsCorrect / progress.questionsAnswered) * 100);

  return (
    <PageWrapper>
      <section className="py-16">
        <div className="container mx-auto">
          <h1 className="mb-2 text-3xl font-bold text-headingColor">Merhaba, {user.displayName}</h1>
          <p className="mb-10 text-contentColor">İlerlemen aşağıda.</p>

          <div className="mb-12 grid gap-6 sm:grid-cols-3">
            <StatCard label="Öğrenilen Kelime" value={`${progress.masteredWords}/${progress.totalWords}`} sub={`%${masteryPercent}`} />
            <StatCard label="Çözülen Soru" value={String(progress.questionsAnswered)} sub={`%${questionAccuracy} doğru`} />
            <StatCard label="Toplam Parça" value={String(progress.passages.length)} />
          </div>

          <WeaknessPanel enabled={isReady} />

          <h2 className="mb-4 text-xl font-bold text-headingColor">Parça Bazında İlerleme</h2>
          <div className="space-y-3">
            {progress.passages.map((passage) => {
              const wordPercent =
                passage.totalWords === 0 ? 0 : Math.round((passage.masteredWords / passage.totalWords) * 100);
              return (
                <Link
                  key={passage.passageId}
                  href={`/passages/${passage.passageId}`}
                  className="block rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-headingColor">{passage.title}</span>
                    <span className="text-sm text-contentColor">
                      {passage.masteredWords}/{passage.totalWords} kelime
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
                    <div
                      className="h-2 rounded-full bg-primaryColor"
                      style={{ width: `${wordPercent}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-contentColor">{label}</p>
      <p className="mt-1 text-3xl font-bold text-headingColor">{value}</p>
      {sub && <p className="mt-1 text-sm text-secondaryColor">{sub}</p>}
    </div>
  );
}
