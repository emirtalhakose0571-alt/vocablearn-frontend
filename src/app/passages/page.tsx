"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import { listPassages } from "@/lib/api/passages";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function PassagesPage() {
  const { isReady } = useRequireAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["passages"],
    queryFn: () => listPassages(),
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
          <h1 className="mb-10 text-4xl font-bold text-headingColor">Okuma Parçaları</h1>

          {isLoading && <p className="text-contentColor">Yükleniyor...</p>}
          {isError && <p className="text-secondaryColor3">Parçalar yüklenemedi.</p>}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data?.map((passage) => (
              <Link
                key={passage.id}
                href={`/passages/${passage.id}`}
                className="block rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-secondaryColor">
                  Parça {passage.order} · {passage.level}
                </span>
                <h2 className="mt-2 text-xl font-bold text-headingColor">{passage.title}</h2>
                <p className="mt-2 text-sm text-contentColor">{passage.vocabularyCount} kelime</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
