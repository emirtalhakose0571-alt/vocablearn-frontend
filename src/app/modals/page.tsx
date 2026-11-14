"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import { listModalCategories } from "@/lib/api/modals";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function ModalsPage() {
  const { isReady } = useRequireAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["modal-categories"],
    queryFn: () => listModalCategories(),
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
          <h1 className="mb-2 text-4xl font-bold text-headingColor">Modals</h1>
          <p className="mb-6 text-contentColor">
            YÖK DİL / YDS&apos;de sık çıkan modal fiilleri konu başlıklarına göre öğren ve tablo üzerinden tekrar et.
          </p>

          <div className="mb-10 flex flex-wrap gap-3">
            <Link
              href="/modals/translation-quiz"
              className="rounded-full bg-primaryColor px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primaryColor/90"
            >
              🔤 İngilizce-Türkçe Çeviri Testi
            </Link>
            <Link
              href="/modals/quiz"
              className="rounded-full border border-primaryColor px-5 py-2.5 text-sm font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
            >
              🧭 Modal Testi (Hangi Türe Ait?)
            </Link>
          </div>

          {isLoading && <p className="text-contentColor">Yükleniyor...</p>}
          {isError && <p className="text-secondaryColor3">Modallar yüklenemedi.</p>}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data?.map((category) => (
              <Link
                key={category.id}
                href={`/modals/${category.id}`}
                className="block rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-secondaryColor">
                  Konu {category.order}
                </span>
                <h2 className="mt-2 text-lg font-bold leading-snug text-headingColor">{category.title}</h2>
                {category.usageNote && (
                  <p className="mt-2 text-xs italic text-contentColor2">{category.usageNote}</p>
                )}
                <p className="mt-3 text-sm text-contentColor">{category.entryCount} modal</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
