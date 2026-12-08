"use client";

import { useEffect, useMemo, useState } from "react";
import type { QuizQuestionDto } from "@/features/quizzes/types";

const PAGE_SIZE = 20;
const EXAM_FILTERS = ["HEPSİ", "YDS", "YÖKDİL", "YDT", "HARİCİ"] as const;
type ExamFilter = (typeof EXAM_FILTERS)[number];

function getExamType(label: string | null): ExamFilter | "DİĞER" {
  if (!label) return "DİĞER";
  const upper = label.toUpperCase();
  if (upper.includes("HARİCİ") || upper.includes("HARICI")) return "HARİCİ";
  if (upper.includes("YÖKDİL")) return "YÖKDİL";
  if (upper.includes("YDT")) return "YDT";
  if (upper.includes("YDS")) return "YDS";
  return "DİĞER";
}

interface Props {
  questions: QuizQuestionDto[];
  currentIndex: number;
  selectedByQuestion: Record<number, string>;
  onJump: (index: number) => void;
}

/**
 * Fixed "optical answer sheet" docked to the right edge of the viewport.
 * Lets the learner jump straight to any question in a 117-question set
 * without paging through the sequential runner, paginated 20-at-a-time
 * and filterable by exam type since the full list is too long for one view.
 */
export default function OptikSheet({ questions, currentIndex, selectedByQuestion, onJump }: Props) {
  const [filter, setFilter] = useState<ExamFilter>("HEPSİ");
  const [page, setPage] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  const indexed = useMemo(
    () => questions.map((q, i) => ({ q, i, examType: getExamType(q.examLabel) })),
    [questions],
  );

  const availableFilters = useMemo(() => {
    const present = new Set(indexed.map((item) => item.examType));
    return EXAM_FILTERS.filter((f) => f === "HEPSİ" || present.has(f));
  }, [indexed]);

  const filtered = useMemo(
    () => (filter === "HEPSİ" ? indexed : indexed.filter((item) => item.examType === filter)),
    [indexed, filter],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage(0);
  }, [filter]);

  useEffect(() => {
    if (page >= totalPages) setPage(totalPages - 1);
  }, [page, totalPages]);

  useEffect(() => {
    const pos = filtered.findIndex((item) => item.i === currentIndex);
    if (pos === -1) return;
    setPage(Math.floor(pos / PAGE_SIZE));
  }, [currentIndex, filtered]);

  const pageItems = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="fixed right-0 top-1/2 z-40 hidden -translate-y-1/2 rounded-l-xl border border-primaryColor bg-primaryColor px-2 py-4 text-xs font-semibold text-white shadow-lg lg:block"
      >
        Optik
      </button>
    );
  }

  return (
    <div className="fixed right-0 top-1/2 z-40 hidden max-h-[85vh] w-[300px] -translate-y-1/2 flex-col rounded-l-2xl border border-gray-200 bg-white p-4 shadow-xl lg:flex">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-headingColor">Optik Cevap Kağıdı</p>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="rounded-full px-2 text-xs text-contentColor2 hover:text-primaryColor"
        >
          ✕
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {availableFilters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              filter === f
                ? "border-primaryColor bg-primaryColor text-white"
                : "border-gray-200 text-contentColor hover:border-primaryColor/50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-1 overflow-y-auto pr-1">
        {pageItems.map(({ q, i }) => {
          const answer = selectedByQuestion[q.id];
          const isCurrent = i === currentIndex;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onJump(i)}
              title={q.examLabel ?? undefined}
              className={`flex w-full items-center gap-1.5 rounded-lg px-1.5 py-1 transition-colors ${
                isCurrent ? "bg-primaryColor/10 ring-1 ring-primaryColor" : "hover:bg-gray-50"
              }`}
            >
              <span
                className={`w-5 shrink-0 text-left text-[11px] font-semibold ${
                  isCurrent ? "text-primaryColor" : "text-contentColor"
                }`}
              >
                {i + 1}
              </span>
              <span className="flex gap-1">
                {q.options.map((option) => {
                  const isSelectedLetter = answer === option.letter;
                  const isCorrectLetter = option.letter === q.correctOption;
                  let bubbleClass = "border-gray-300 text-gray-400";
                  if (answer) {
                    if (isSelectedLetter && isCorrectLetter) {
                      bubbleClass = "border-green-500 bg-green-500 text-white";
                    } else if (isSelectedLetter && !isCorrectLetter) {
                      bubbleClass = "border-red-500 bg-red-500 text-white";
                    } else if (isCorrectLetter) {
                      bubbleClass = "border-green-500 text-green-600";
                    }
                  }
                  return (
                    <span
                      key={option.letter}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[9px] font-bold ${bubbleClass}`}
                    >
                      {option.letter}
                    </span>
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>

      {pageItems.length === 0 && (
        <p className="mt-3 text-center text-xs text-contentColor2">Bu filtrede soru yok.</p>
      )}

      <div className="mt-3 flex items-center justify-between text-xs text-contentColor">
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={page === 0}
          className="rounded-full border border-gray-200 px-2 py-1 font-semibold disabled:opacity-40"
        >
          ←
        </button>
        <span>
          Sayfa {page + 1} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          disabled={page >= totalPages - 1}
          className="rounded-full border border-gray-200 px-2 py-1 font-semibold disabled:opacity-40"
        >
          →
        </button>
      </div>
    </div>
  );
}
