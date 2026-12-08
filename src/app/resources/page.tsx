"use client";

import { useState } from "react";
import PageWrapper from "@/core/layout/PageWrapper";
import { useRequireAuth } from "@/core/auth/useRequireAuth";
import ResourcePanel from "@/features/resources/components/ResourcePanel";
import { RESOURCE_TABS, type ResourceTab } from "@/features/resources/types";

export default function ResourcesPage() {
  const { isReady } = useRequireAuth();
  const [tab, setTab] = useState<ResourceTab>("YDS");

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
        <div className="container">
          <h1 className="mb-2 text-4xl font-bold text-headingColor">Kaynaklar</h1>
          <p className="mb-8 text-contentColor">
            Her sınav sekmesinde yerleşik içeriği gör, kendi PDF&apos;lerini ekle ya da sil. Eklenen içerik
            alıştırmalara, hata analizine ve aralıklı tekrara otomatik katılır.
          </p>

          <div role="tablist" className="mb-8 flex flex-wrap gap-2 border-b border-gray-100 pb-3">
            {RESOURCE_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                  tab === t.id
                    ? "border-primaryColor bg-primaryColor text-white"
                    : "border-gray-200 text-contentColor hover:border-primaryColor/50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <ResourcePanel key={tab} tab={tab} />
        </div>
      </section>
    </PageWrapper>
  );
}
