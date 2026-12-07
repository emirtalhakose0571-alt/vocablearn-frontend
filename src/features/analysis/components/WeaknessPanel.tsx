"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { APP_MODULES } from "@/core/modules";
import { getConfusions, getWeakConcepts, getWeakSkills } from "@/features/analysis/api";
import type { WeaknessStatus } from "@/features/analysis/types";

const STATUS_STYLE: Record<WeaknessStatus, { label: string; className: string }> = {
  WEAK: { label: "Zayıf", className: "bg-red-100 text-red-700" },
  OK: { label: "Orta", className: "bg-yellow-100 text-yellow-800" },
  STRONG: { label: "İyi", className: "bg-green-100 text-green-700" },
  INSUFFICIENT_DATA: { label: "Az veri", className: "bg-gray-100 text-gray-600" },
};

function StatusBadge({ status }: { status: WeaknessStatus }) {
  const style = STATUS_STYLE[status];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${style.className}`}>{style.label}</span>;
}

function ScoreBar({ score }: { score: number }) {
  const color = score >= 45 ? "bg-red-500" : score >= 25 ? "bg-yellow-500" : "bg-green-500";
  return (
    <div className="mt-2 h-2 w-full rounded-full bg-gray-100">
      <div className={`h-2 rounded-full ${color}`} style={{ width: `${Math.min(100, Math.max(4, score))}%` }} />
    </div>
  );
}

/** Aşama 2 view: weakest topics, words/forms and confused pairs, from the analysis module. */
export default function WeaknessPanel({ enabled }: { enabled: boolean }) {
  const skills = useQuery({ queryKey: ["analysis", "weak-skills"], queryFn: () => getWeakSkills(8, 3), enabled });
  const concepts = useQuery({ queryKey: ["analysis", "weak-concepts"], queryFn: () => getWeakConcepts(10), enabled });
  const confusions = useQuery({ queryKey: ["analysis", "confusions"], queryFn: () => getConfusions(8), enabled });

  const nothingYet =
    skills.data?.length === 0 && concepts.data?.length === 0 && confusions.data?.length === 0;

  // Link only when the Aşama 3 module is switched on in the registry.
  const practice = APP_MODULES.find((m) => m.id === "adaptive" && m.enabled);

  return (
    <section className="mb-12">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold text-headingColor">Hata Analizi</h2>
        {practice && (
          <Link
            href={practice.path}
            className="rounded-lg bg-primaryColor px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Zayıf konularını çalış →
          </Link>
        )}
      </div>
      <p className="mb-6 text-sm text-contentColor">
        Puan ne kadar yüksekse o konu o kadar zayıf. Son cevaplar daha ağır basar; uzun süre çalışmadığın konular yavaşça
        nötre döner.
      </p>

      {nothingYet && (
        <p className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-contentColor">
          Henüz yeterli cevap yok. Alıştırma ve soru çözdükçe zayıf konuların burada görünecek.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {!!skills.data?.length && (
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-bold text-headingColor">Zayıf konular</h3>
            <ul className="space-y-4">
              {skills.data.map((skill) => (
                <li key={skill.skillKey}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-headingColor">{skill.label}</p>
                      {skill.parentLabel && <p className="text-xs text-contentColor">{skill.parentLabel}</p>}
                    </div>
                    <StatusBadge status={skill.status} />
                  </div>
                  <ScoreBar score={skill.score} />
                  <p className="mt-1 text-xs text-contentColor">
                    {skill.incorrectCount} yanlış / {skill.attempts} cevap · puan {skill.score}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!!concepts.data?.length && (
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-bold text-headingColor">Zorlandığın kelime ve yapılar</h3>
            <ul className="space-y-3">
              {concepts.data.map((concept) => (
                <li key={concept.conceptKey} className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-headingColor">{concept.term}</p>
                    <p className="text-xs text-contentColor">
                      {concept.meaning ? `${concept.meaning} · ` : ""}
                      {concept.skillLabel}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-contentColor">
                    {concept.incorrectCount}/{concept.attempts} yanlış
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!!confusions.data?.length && (
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <h3 className="mb-4 font-bold text-headingColor">Karıştırdığın kavramlar</h3>
            <ul className="space-y-3">
              {confusions.data.map((pair) => (
                <li key={`${pair.a.conceptKey}|${pair.b.conceptKey}`}>
                  <p className="text-sm font-semibold text-headingColor">
                    {pair.a.term} <span className="text-contentColor">↔</span> {pair.b.term}
                  </p>
                  <p className="text-xs text-contentColor">
                    {[pair.a.meaning, pair.b.meaning].filter(Boolean).join(" / ") ||
                      [pair.a.skillLabel, pair.b.skillLabel].filter(Boolean).join(" / ")}
                    {" · "}
                    {pair.count} kez
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
