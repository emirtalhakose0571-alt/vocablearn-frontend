"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/core/api/client";
import { answerItem, createSession, getAdaptiveSummary, getSession } from "@/features/adaptive/api";
import type {
  AdaptiveItemDto,
  AdaptiveReason,
  AdaptiveSessionDto,
  ItemFeedbackDto,
} from "@/features/adaptive/types";
import ChoiceItem from "@/features/adaptive/components/ChoiceItem";
import FeedbackCard from "@/features/adaptive/components/FeedbackCard";
import MatchItem from "@/features/adaptive/components/MatchItem";

const STORAGE_KEY = "adaptive.sessionId";
const SIZES = [10, 15, 20];

export const REASON_LABELS: Record<AdaptiveReason, string> = {
  DUE: "Tekrar",
  WEAK: "Zayıf konu",
  NEW: "Yeni",
  EXAM: "Çıkmış soru",
};

const REASON_STYLES: Record<AdaptiveReason, string> = {
  DUE: "bg-amber-100 text-amber-800",
  WEAK: "bg-red-100 text-red-800",
  NEW: "bg-blue-100 text-blue-800",
  EXAM: "bg-purple-100 text-purple-800",
};

/** Intro → one item at a time with instant feedback → summary. Resumes an unfinished session after a reload. */
export default function StudySession() {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<AdaptiveSessionDto | null>(null);
  const [feedbackById, setFeedbackById] = useState<Record<string, ItemFeedbackDto>>({});
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [score, setScore] = useState({ correct: 0, answered: 0 });
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState(15);
  const [finished, setFinished] = useState(false);

  const summary = useQuery({ queryKey: ["adaptive", "summary"], queryFn: getAdaptiveSummary, enabled: !session });

  function start(s: AdaptiveSessionDto) {
    const done: Record<string, ItemFeedbackDto> = {};
    s.items.forEach((i) => {
      if (i.feedback) done[i.itemId] = i.feedback;
    });
    const firstOpen = s.items.findIndex((i) => !i.answered);
    setSession(s);
    setFeedbackById(done);
    setIndex(firstOpen === -1 ? s.items.length - 1 : firstOpen);
    setScore({ correct: s.correctUnits, answered: s.answeredUnits });
    setFinished(s.completed);
    setSelected(null);
    setPairs({});
    setError(null);
    sessionStorage.setItem(STORAGE_KEY, s.sessionId);
  }

  function reset(message: string | null = null) {
    sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setFinished(false);
    setError(message);
    queryClient.invalidateQueries({ queryKey: ["adaptive", "summary"] });
  }

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    getSession(saved)
      .then((s) => {
        // A completed session is still shown (its summary) if the user reloaded before "Sonuçları Gör".
        if (!s.completed && new Date(s.expiresAt) < new Date()) {
          sessionStorage.removeItem(STORAGE_KEY);
        } else {
          start(s);
        }
      })
      .catch(() => sessionStorage.removeItem(STORAGE_KEY));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = useMutation({
    mutationFn: () => createSession(size),
    onSuccess: start,
    onError: () => setError("Oturum başlatılamadı, tekrar dene."),
  });

  const answer = useMutation({
    mutationFn: (item: AdaptiveItemDto) =>
      answerItem(
        session!.sessionId,
        item.type === "MATCHING"
          ? { itemId: item.itemId, pairs: Object.entries(pairs).map(([leftId, rightId]) => ({ leftId, rightId })) }
          : { itemId: item.itemId, selectedOptionId: selected ?? undefined },
      ),
    onSuccess: (result) => {
      const fb = result.feedback[0];
      setFeedbackById((prev) => ({ ...prev, [fb.itemId]: fb }));
      setScore({ correct: result.correctUnits, answered: result.answeredUnits });
      if (result.completed) {
        queryClient.invalidateQueries({ queryKey: ["analysis"] });
        queryClient.invalidateQueries({ queryKey: ["progress", "me"] });
      }
    },
    onError: (e, item) => {
      if (!(e instanceof ApiError)) {
        setError("Cevap gönderilemedi, tekrar dene.");
      } else if (e.message.includes("süresi")) {
        reset("Oturumun süresi doldu.");
      } else if (e.status === 404) {
        reset("Oturum bulunamadı.");
      } else if (e.status === 400 || e.status === 409) {
        // The answer may have been stored already (lost response, double click): re-sync from the server.
        resync(item.itemId);
      } else {
        setError("Cevap gönderilemedi, tekrar dene.");
      }
    },
  });

  function resync(itemId: string) {
    if (!session) return;
    getSession(session.sessionId)
      .then((s) => {
        start(s);
        // Stay on the item that was just answered so its feedback shows; "Sonraki" moves on as usual.
        const at = s.items.findIndex((i) => i.itemId === itemId);
        if (at >= 0 && s.items[at].answered) {
          setIndex(at);
          setFinished(false);
        }
      })
      .catch(() => reset("Oturum bulunamadı."));
  }

  if (!session) {
    const s = summary.data;
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold text-headingColor">Kişisel Çalışma</h1>
        <p className="text-contentColor">
          Sorular senin hatalarına göre seçilir: tekrar zamanı gelenler, zayıf konuların, yeni kelimeler ve çıkmış
          sorular. Çeldiriciler daha önce karıştırdığın kavramlardan gelir.
        </p>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {s && (
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Bugün tekrar edilecek" value={s.dueToday} sub={s.backlog > s.dueToday ? `Birikmiş: ${s.backlog}` : undefined} />
            <Stat label="Bugün tekrar edilen" value={s.reviewedToday} sub={`Günlük sınır ${s.dailyCap}`} />
            <Stat label="Yeni öğrenilecek" value={s.newAvailable} />
          </div>
        )}
        {s && s.focusSkills.length > 0 && (
          <div>
            <p className="mb-2 font-semibold text-headingColor">Odak konuların</p>
            <div className="flex flex-wrap gap-2">
              {s.focusSkills.map((f) => (
                <span key={f.skillKey} className="rounded-full bg-red-50 px-3 py-1 text-sm text-red-800">
                  {f.label} · {f.score}
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-3">
          <span className="text-sm text-contentColor">Soru sayısı:</span>
          {SIZES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setSize(n)}
              className={`rounded-full border px-4 py-1 text-sm ${size === n ? "border-primaryColor bg-primaryColor text-white" : "border-gray-300"}`}
            >
              {n}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={create.isPending}
          onClick={() => create.mutate()}
          className="rounded-lg bg-primaryColor px-6 py-3 font-semibold text-white disabled:opacity-50"
        >
          {create.isPending ? "Hazırlanıyor..." : "Çalışmaya Başla"}
        </button>
      </div>
    );
  }

  if (session.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 text-center">
        <p className="text-contentColor">Şu an sorulacak bir şey bulunamadı.</p>
        <button type="button" onClick={() => reset()} className="rounded-lg bg-primaryColor px-6 py-3 font-semibold text-white">
          Geri Dön
        </button>
      </div>
    );
  }

  if (finished) {
    return <SessionSummary session={session} feedbackById={feedbackById} score={score} onRestart={() => reset()} />;
  }

  const item = session.items[index];
  const feedback = feedbackById[item.itemId] ?? null;
  const isLast = index === session.items.length - 1;
  const canCheck = item.type === "MATCHING" ? Object.keys(pairs).length === (item.left?.length ?? 0) : selected !== null;

  function next() {
    if (isLast) {
      setFinished(true);
      sessionStorage.removeItem(STORAGE_KEY);
      queryClient.invalidateQueries({ queryKey: ["adaptive", "summary"] });
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setPairs({});
    setError(null);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <div className="mb-1 flex justify-between text-sm text-contentColor">
          <span>
            {score.answered}/{session.totalUnits}
          </span>
          <span>{score.correct} doğru</span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-100">
          <div
            className="h-2 rounded-full bg-primaryColor transition-all"
            style={{ width: `${(score.answered / Math.max(1, session.totalUnits)) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${REASON_STYLES[item.reason]}`}>
          {item.type === "READING" && item.reason === "EXAM" ? "Okuma parçası" : REASON_LABELS[item.reason]}
        </span>
        {item.skillLabel && <span className="text-sm text-contentColor">{item.skillLabel}</span>}
      </div>
      <p className="text-sm font-medium text-contentColor">{item.instruction}</p>

      {item.type === "MATCHING" ? (
        <MatchItem key={item.itemId} item={item} pairs={pairs} onChange={setPairs} feedback={feedback} />
      ) : (
        <ChoiceItem item={item} selected={feedback?.selectedOptionId ?? selected} onSelect={setSelected} feedback={feedback} />
      )}

      {feedback && <FeedbackCard item={item} feedback={feedback} />}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="flex justify-end">
        {feedback ? (
          <button type="button" onClick={next} className="rounded-lg bg-primaryColor px-6 py-3 font-semibold text-white">
            {isLast ? "Sonuçları Gör" : "Sonraki"}
          </button>
        ) : (
          <button
            type="button"
            disabled={!canCheck || answer.isPending}
            onClick={() => answer.mutate(item)}
            className="rounded-lg bg-primaryColor px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            {answer.isPending ? "Kontrol ediliyor..." : "Kontrol Et"}
          </button>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
      <p className="text-sm text-contentColor">{label}</p>
      <p className="text-2xl font-bold text-headingColor">{value}</p>
      {sub && <p className="text-xs text-contentColor">{sub}</p>}
    </div>
  );
}

function SessionSummary({
  session,
  feedbackById,
  score,
  onRestart,
}: {
  session: AdaptiveSessionDto;
  feedbackById: Record<string, ItemFeedbackDto>;
  score: { correct: number; answered: number };
  onRestart: () => void;
}) {
  const percent = session.totalUnits === 0 ? 0 : Math.round((score.correct / session.totalUnits) * 100);
  const byReason: Record<string, { correct: number; total: number }> = {};
  function add(reason: AdaptiveReason, correct: boolean) {
    const r = (byReason[reason] ??= { correct: 0, total: 0 });
    r.correct += correct ? 1 : 0;
    r.total += 1;
  }
  for (const item of session.items) {
    const fb = feedbackById[item.itemId];
    if (item.type === "MATCHING") {
      const ok = Object.fromEntries((fb?.pairResults ?? []).map((p) => [p.leftId, p.correct]));
      for (const l of item.left ?? []) add(l.reason ?? item.reason, !!ok[l.id]);
    } else {
      add(item.reason, !!fb?.correct);
    }
  }
  const missed = session.items.filter((i) => feedbackById[i.itemId] && !feedbackById[i.itemId].correct);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold text-headingColor">Oturum bitti</h1>
      <p className="text-xl text-headingColor">
        {score.correct}/{session.totalUnits} doğru (%{percent})
      </p>
      <div className="grid gap-3 sm:grid-cols-4">
        {(Object.keys(REASON_LABELS) as AdaptiveReason[])
          .filter((r) => byReason[r])
          .map((r) => (
            <div key={r} className="rounded-xl border border-gray-100 bg-white p-3 text-center shadow-sm">
              <p className="text-xs text-contentColor">{REASON_LABELS[r]}</p>
              <p className="text-lg font-bold text-headingColor">
                {byReason[r].correct}/{byReason[r].total}
              </p>
            </div>
          ))}
      </div>
      {missed.length > 0 && (
        <div>
          <p className="mb-2 font-semibold text-headingColor">Kaçırdıkların</p>
          <ul className="space-y-2">
            {missed.map((i) => {
              const e = feedbackById[i.itemId].explanation;
              return (
                <li key={i.itemId} className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm">
                  {i.type === "MATCHING" ? (
                    <span>Eşleştirme: {(i.left ?? []).map((l) => l.text).join(", ")}</span>
                  ) : (
                    <span>
                      <strong>{e?.term}</strong>
                      {e?.meaning && i.type !== "EXAM" && i.type !== "READING" ? ` = ${e.meaning}` : ""}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-contentColor">Kaçırdıkların 10 dakika sonra tekrar olarak geri gelecek.</p>
        </div>
      )}
      <div className="flex gap-3">
        <button type="button" onClick={onRestart} className="rounded-lg bg-primaryColor px-6 py-3 font-semibold text-white">
          Yeni Oturum
        </button>
        <Link href="/dashboard" className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-headingColor">
          Panele Dön
        </Link>
      </div>
    </div>
  );
}
