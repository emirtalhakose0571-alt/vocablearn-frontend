"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import ScrambleTypingActivity from "@/components/conjunctions/ScrambleTypingActivity";
import { getConjunctionCategory } from "@/lib/api/conjunctions";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export default function ConjunctionCategoryPage() {
  const params = useParams<{ id: string }>();
  const categoryId = Number(params.id);
  const { isReady } = useRequireAuth();

  const { data: category, isLoading, isError } = useQuery({
    queryKey: ["conjunction-category", categoryId],
    queryFn: () => getConjunctionCategory(categoryId),
    enabled: isReady && Number.isFinite(categoryId),
  });

  if (!isReady || isLoading) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  if (isError || !category) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-secondaryColor3">Konu bulunamadı.</div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <section className="py-16">
        <div className="container mx-auto max-w-4xl">
          <Link
            href="/conjunctions"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primaryColor hover:underline"
          >
            ← Bağlaçlara Dön
          </Link>

          <span className="mt-4 block text-xs font-semibold uppercase tracking-wide text-secondaryColor">
            Konu {category.order}
          </span>
          <h1 className="mt-2 text-3xl font-bold leading-snug text-headingColor sm:text-4xl">{category.title}</h1>
          {category.usageNote && <p className="mt-3 text-contentColor">{category.usageNote}</p>}

          <ScrambleTypingActivity entries={category.entries} />

          <div className="mt-10 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-primaryColor/5">
                <tr>
                  <th className="px-5 py-3 font-semibold text-headingColor">İngilizce</th>
                  <th className="px-5 py-3 font-semibold text-headingColor">Türkçe</th>
                  <th className="px-5 py-3 font-semibold text-headingColor">Örnek Cümle</th>
                </tr>
              </thead>
              <tbody>
                {category.entries.map((entry) => (
                  <tr key={entry.id} className="border-t border-gray-100 align-top">
                    <td className="whitespace-nowrap px-5 py-3 font-semibold text-primaryColor">
                      {entry.englishTerm}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-contentColor">{entry.turkishMeaning}</td>
                    <td className="px-5 py-3 text-contentColor2">
                      {entry.exampleSentence ?? <span className="italic text-gray-300">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
