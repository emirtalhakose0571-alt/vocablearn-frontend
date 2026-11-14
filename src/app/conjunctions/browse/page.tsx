"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import Link from "next/link";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";
import { listAllConjunctionEntries } from "@/lib/api/conjunctions";
import { useRequireAuth } from "@/hooks/useRequireAuth";

const CARD_GRADIENTS = [
  "from-primaryColor to-secondaryColor",
  "from-secondaryColor to-primaryColor",
  "from-primaryColor/80 to-secondaryColor/80",
];

function shuffledIndexes(length: number): number[] {
  const indexes = Array.from({ length }, (_, i) => i);
  for (let i = indexes.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
  }
  return indexes;
}

/** Short group label from a category title, e.g. "ZITLIK BAĞLAÇLARI (-e rağmen · İsim)" -> "ZITLIK BAĞLAÇLARI". */
function groupLabel(categoryTitle: string): string {
  const parenIndex = categoryTitle.indexOf("(");
  return (parenIndex >= 0 ? categoryTitle.slice(0, parenIndex) : categoryTitle).trim();
}

export default function ConjunctionBrowsePage() {
  const { isReady } = useRequireAuth();

  const { data: entries, isLoading, isError } = useQuery({
    queryKey: ["conjunction-entries"],
    queryFn: () => listAllConjunctionEntries(),
    enabled: isReady,
  });

  const [order, setOrder] = useState<number[] | null>(null);
  const [index, setIndex] = useState(0);

  const displayOrder = useMemo(() => {
    if (!entries) return [];
    return order ?? entries.map((_, i) => i);
  }, [entries, order]);

  if (!isReady || isLoading) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-contentColor">Yükleniyor...</div>
      </PageWrapper>
    );
  }

  if (isError || !entries || entries.length === 0) {
    return (
      <PageWrapper>
        <div className="py-24 text-center text-secondaryColor3">Bağlaçlar yüklenemedi.</div>
      </PageWrapper>
    );
  }

  const current = entries[displayOrder[index]];

  function goTo(nextIndex: number) {
    setIndex(((nextIndex % entries!.length) + entries!.length) % entries!.length);
  }

  function shuffle() {
    setOrder(shuffledIndexes(entries!.length));
    setIndex(0);
  }

  function resetOrder() {
    setOrder(null);
    setIndex(0);
  }

  return (
    <PageWrapper>
      <section className="py-16">
        <div className="container mx-auto max-w-2xl">
          <Link
            href="/conjunctions"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primaryColor hover:underline"
          >
            ← Bağlaçlara Dön
          </Link>

          <div className="mt-4 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-headingColor">Tüm Bağlaçlar</h1>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={shuffle}
                className="rounded-full border border-primaryColor px-4 py-1.5 text-sm font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
              >
                🔀 Karıştır
              </button>
              {order && (
                <button
                  type="button"
                  onClick={resetOrder}
                  className="rounded-full border border-gray-200 px-4 py-1.5 text-sm font-semibold text-contentColor transition-colors hover:border-gray-300"
                >
                  Sırala
                </button>
              )}
            </div>
          </div>

          <p className="mt-2 text-sm font-medium text-contentColor">
            Kart {index + 1} / {entries.length}
          </p>

          <div className="mt-6">
            <span className="inline-block rounded-full bg-primaryColor/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primaryColor">
              {groupLabel(current.categoryTitle)}
            </span>

            <div
              className={`mt-3 rounded-3xl bg-gradient-to-br ${CARD_GRADIENTS[index % CARD_GRADIENTS.length]} p-10 text-center shadow-lg`}
            >
              <p className="text-3xl font-bold text-white">{current.englishTerm}</p>
              <p className="mt-3 text-lg text-white/90">{current.turkishMeaning || "—"}</p>
            </div>

            {current.exampleSentence && (
              <p className="mt-5 rounded-xl bg-gray-50 p-4 text-sm italic text-contentColor">
                {current.exampleSentence}
              </p>
            )}

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                className="rounded-full border border-gray-200 px-6 py-2 font-semibold text-headingColor transition-colors hover:border-primaryColor hover:text-primaryColor"
              >
                ← Önceki
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                className="rounded-full bg-primaryColor px-6 py-2 font-semibold text-white transition-colors hover:bg-primaryColor/90"
              >
                Sonraki →
              </button>
            </div>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
