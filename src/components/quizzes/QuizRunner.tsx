"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { buildBlankHint, countBlanks, describeBlankReason, getQuestionTopicDetails } from "@/lib/grammarPatternHint";
import { TOPIC_NOTES, type TopicId } from "@/lib/topicNotes";
import { renderPromptWithHighlights } from "@/lib/explanationHighlight";
import { useActiveQuestionContext } from "@/lib/activeQuestionContext";
import type { QuizQuestionDto, QuizSetDetailDto } from "@/types/quiz";
import OptikSheet from "@/components/quizzes/OptikSheet";
import Modal from "@/components/shared/others/Modal";

interface Props {
  quizSet: QuizSetDetailDto;
}

/**
 * Sequential exam-question runner: one question at a time, the sentence's
 * Turkish translation reveals on hover (so the learner can check meaning
 * without it being shoved in their face), options grade immediately on
 * click, and a "İpucu" button progressively reveals which options get
 * grammatically eliminated per blank -- see grammarPatternHint.ts.
 */
export default function QuizRunner({ quizSet }: Props) {
  const questions = quizSet.questions;
  const [index, setIndex] = useState(0);
  const [selectedByQuestion, setSelectedByQuestion] = useState<Record<number, string>>({});
  const [hintStepByQuestion, setHintStepByQuestion] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);
  const [notesOpenForQuestion, setNotesOpenForQuestion] = useState<number | null>(null);

  const current: QuizQuestionDto | undefined = questions[index];
  const selected = current ? selectedByQuestion[current.id] : undefined;
  const hintStep = current ? (hintStepByQuestion[current.id] ?? 0) : 0;

  // Newer exam-question sets (cümle tamamlama, çeviri, irrelevant sentences,
  // paragraf tamamlama, restatement) carry a server-authored, question-
  // specific explanation instead of the older client-side grammar-pattern
  // "Konu Tekrarı" panel -- show the "İzah" button/panel for those and skip
  // the grammar-hint machinery entirely so it doesn't guess nonsense for
  // question shapes it was never designed for.
  const hasExplanation = !!current?.explanation;

  // Publish exactly what's on screen so the global "Konu Asistanı" chat
  // widget can answer "bu soruda neden X oldu?" instead of only drawing
  // from the generic grammar-topic PDFs. Cleared on unmount so leaving the
  // quiz page doesn't leave stale context behind for other pages' chats.
  const { setActiveQuestionContext } = useActiveQuestionContext();
  useEffect(() => {
    if (!current) {
      setActiveQuestionContext(null);
      return;
    }
    const optionLines = current.options.map((o) => `${o.letter}) ${o.text}`).join("\n");
    const parts = [
      `Quiz seti: ${quizSet.title}`,
      current.examLabel ? `Sınav: ${current.examLabel}` : null,
      `Soru: ${current.promptText}`,
      optionLines,
      `Doğru cevap: ${current.correctOption}`,
      current.explanation ? `İzah (referans, aynen tekrarlama): ${current.explanation}` : null,
    ].filter(Boolean);
    setActiveQuestionContext(parts.join("\n"));
    return () => setActiveQuestionContext(null);
  }, [current, quizSet.title, setActiveQuestionContext]);

  const blankCount = useMemo(
    () => (current ? countBlanks(current.options, current.correctOption) : 1),
    [current],
  );

  const blankHints = useMemo(() => {
    if (!current) return [];
    const hints = [];
    for (let i = 0; i < Math.min(hintStep, blankCount); i++) {
      const hint = buildBlankHint(current.options, current.correctOption, i, current.promptText);
      if (hint) hints.push(hint);
    }
    return hints;
  }, [current, hintStep, blankCount]);

  const eliminatedLetters = useMemo(() => {
    const set = new Set<string>();
    blankHints.forEach((h) => h.eliminatedLetters.forEach((l) => set.add(l)));
    return set;
  }, [blankHints]);

  const topicDetails = useMemo(() => {
    if (!current) return [];
    return getQuestionTopicDetails(current.options, current.correctOption, current.promptText);
  }, [current]);

  const questionTopics = useMemo(() => {
    const topics = new Set<TopicId>();
    topicDetails.forEach((d) => d.topics.forEach((t) => topics.add(t)));
    return Array.from(topics);
  }, [topicDetails]);

  const notesOpen = !!current && notesOpenForQuestion === current.id;

  // Once the İzah panel is opened, paint the clue (a connector word/the
  // blank, or -- for irrelevant-sentence questions -- the whole odd-one-out
  // sentence) right inside the question text, not just in the side panel.
  const highlightedPrompt = useMemo(() => {
    if (!current) return "";
    return renderPromptWithHighlights(current, notesOpen && hasExplanation);
  }, [current, notesOpen, hasExplanation]);

  function toggleNotes() {
    if (!current) return;
    setNotesOpenForQuestion((prev) => (prev === current.id ? null : current.id));
  }

  /** One topic's note block: a red, question-specific "why this structure" line per matching blank, then the generic recap bullets. */
  function renderTopicBlock(topicId: TopicId) {
    const note = TOPIC_NOTES[topicId];
    const relevantDetails = topicDetails.filter((d) => d.topics.includes(topicId));
    return (
      <div key={topicId}>
        <p className="text-sm font-semibold text-primaryColor">{note.title}</p>
        {relevantDetails.length > 0 && (
          <div className="mt-1 space-y-1">
            {relevantDetails.map((d) => (
              <p key={d.blankIndex} className="text-sm font-semibold text-red-600">
                {describeBlankReason(d, blankCount)}
              </p>
            ))}
          </div>
        )}
        <ul className="mt-1.5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-contentColor">
          {note.bullets.map((bullet, i) => (
            <li key={i}>{bullet}</li>
          ))}
        </ul>
      </div>
    );
  }

  const answeredCount = Object.keys(selectedByQuestion).length;
  const correctCount = questions.filter((q) => selectedByQuestion[q.id] === q.correctOption).length;

  function selectOption(letter: string) {
    if (!current || selected) return;
    setSelectedByQuestion((prev) => ({ ...prev, [current.id]: letter }));
  }

  function revealNextHint() {
    if (!current) return;
    setHintStepByQuestion((prev) => ({
      ...prev,
      [current.id]: Math.min((prev[current.id] ?? 0) + 1, blankCount),
    }));
  }

  function goTo(nextIndex: number) {
    if (nextIndex < 0) return;
    if (nextIndex >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex(nextIndex);
  }

  function restart() {
    setIndex(0);
    setSelectedByQuestion({});
    setHintStepByQuestion({});
    setFinished(false);
  }

  if (questions.length === 0) {
    return <p className="py-24 text-center text-contentColor">Bu set için henüz soru bulunmuyor.</p>;
  }

  if (finished) {
    const total = questions.length;
    const percentage = total === 0 ? 0 : Math.round((correctCount / total) * 100);
    return (
      <div className="mx-auto max-w-md space-y-6 text-center">
        <p className="text-5xl">{percentage >= 70 ? "🎉" : percentage >= 40 ? "👍" : "💪"}</p>
        <p className="text-2xl font-bold text-headingColor">
          {correctCount}/{total} doğru (%{percentage})
        </p>
        <p className="text-sm text-contentColor">{answeredCount} soru cevaplandı.</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={restart}
            className="rounded-full bg-primaryColor px-6 py-2 font-semibold text-white transition-colors hover:bg-primaryColor/90"
          >
            Baştan Başla
          </button>
          <Link
            href="/quizzes"
            className="rounded-full border border-primaryColor px-6 py-2 font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
          >
            Quiz Listesine Dön
          </Link>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/quizzes"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primaryColor hover:underline"
        >
          ← Quiz Listesine Dön
        </Link>
        <span className="text-sm font-medium text-contentColor">
          Soru {index + 1} / {questions.length} &middot; {correctCount}/{answeredCount} doğru
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-primaryColor transition-all"
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="mx-auto w-full max-w-3xl text-left">
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex items-center justify-between">
          {current.examLabel && (
            <span className="rounded-full bg-primaryColor/10 px-3 py-1 text-xs font-semibold text-primaryColor">
              {current.examLabel}
            </span>
          )}
        </div>

        {/* Hover the sentence to reveal its Turkish meaning. */}
        <div className="group relative mt-4 inline-block cursor-help">
          <p className="text-lg font-medium leading-relaxed text-headingColor underline decoration-dotted decoration-2 underline-offset-4">
            {highlightedPrompt}
          </p>
          {current.turkishTranslation && (
            <div className="pointer-events-none absolute left-0 top-full z-10 mt-2 w-full min-w-[280px] max-w-xl scale-95 rounded-xl bg-headingColor px-4 py-3 text-sm text-white opacity-0 shadow-lg transition-all group-hover:scale-100 group-hover:opacity-100">
              {current.turkishTranslation}
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-1">
          {current.options.map((option) => {
            const isSelected = selected === option.letter;
            const isCorrectOption = selected && option.letter === current.correctOption;
            const isWrongSelection = isSelected && option.letter !== current.correctOption;
            const isEliminated = !selected && eliminatedLetters.has(option.letter);
            return (
              <button
                key={option.letter}
                type="button"
                disabled={!!selected}
                onClick={() => selectOption(option.letter)}
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${
                  isCorrectOption
                    ? "border-green-500 bg-green-50 font-semibold text-green-700"
                    : isWrongSelection
                      ? "border-red-400 bg-red-50 text-red-600"
                      : isEliminated
                        ? "border-gray-100 text-gray-300 line-through"
                        : "border-gray-200 hover:border-primaryColor/50 hover:bg-primaryColor/5"
                }`}
              >
                <span className="font-bold">{option.letter})</span>
                <span>{option.text}</span>
                {isEliminated && <span className="ml-auto text-xs">✕ elendi</span>}
              </button>
            );
          })}
        </div>

        {selected && (
          <p
            className={`mt-4 text-sm font-semibold ${
              selected === current.correctOption ? "text-green-600" : "text-red-500"
            }`}
          >
            {selected === current.correctOption
              ? "Doğru! ✓"
              : `Yanlış. Doğru cevap: ${current.correctOption}) ${
                  current.options.find((o) => o.letter === current.correctOption)?.text ?? ""
                }`}
          </p>
        )}

        {!hasExplanation && blankHints.length > 0 && (
          <div className="mt-4 space-y-2 rounded-xl bg-primaryColor/5 p-4 text-sm text-contentColor">
            {/* Same sentence-builder the Konu Tekrarı panel uses (describeBlankReason) --
                one source of truth so this box can never contradict itself (e.g. claiming
                "all options share this shape" right next to "these options get eliminated
                for being a different shape"). */}
            {blankHints.map((hint, i) => (
              <p key={i}>
                {describeBlankReason(
                  {
                    blankIndex: hint.blankIndex,
                    pattern: hint.correctPattern,
                    cue: hint.cue,
                    topics: [],
                    eliminatedLetters: hint.eliminatedLetters,
                    eliminatedPatterns: hint.eliminatedPatterns,
                  },
                  blankCount,
                )}
              </p>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {!hasExplanation && (
            <button
              type="button"
              onClick={revealNextHint}
              disabled={hintStep >= blankCount}
              className="rounded-full border border-secondaryColor px-4 py-2 text-xs font-semibold text-secondaryColor transition-colors hover:bg-secondaryColor hover:text-white disabled:opacity-40"
            >
              💡 {hintStep >= blankCount ? "Tüm ipuçları gösterildi" : "İpucu Göster"}
            </button>
          )}
          {hasExplanation ? (
            <button
              type="button"
              onClick={toggleNotes}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                notesOpen
                  ? "border-primaryColor bg-primaryColor text-white"
                  : "border-primaryColor text-primaryColor hover:bg-primaryColor hover:text-white"
              }`}
            >
              🧠 İzah
            </button>
          ) : (
            questionTopics.length > 0 && (
              <button
                type="button"
                onClick={toggleNotes}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  notesOpen
                    ? "border-primaryColor bg-primaryColor text-white"
                    : "border-primaryColor text-primaryColor hover:bg-primaryColor hover:text-white"
                }`}
              >
                📘 Konu Tekrarı
              </button>
            )
          )}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={index === 0}
          className="rounded-full border border-gray-200 px-5 py-2.5 text-sm font-semibold text-contentColor transition-colors hover:border-primaryColor hover:text-primaryColor disabled:opacity-40"
        >
          ← Önceki
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          className="rounded-full bg-primaryColor px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:bg-primaryColor/90"
        >
          {index === questions.length - 1 ? "Bitir" : "Sonraki →"}
        </button>
      </div>
      </div>

      <Modal open={notesOpen && hasExplanation} onClose={toggleNotes} title="🧠 İzah">
        <p className="text-sm leading-relaxed text-contentColor">{current.explanation}</p>
      </Modal>

      <Modal
        open={notesOpen && !hasExplanation}
        onClose={toggleNotes}
        title="📘 Konu Tekrarı"
        widthClassName="max-w-[80vw]"
      >
        <div className="space-y-5">{questionTopics.map((topicId) => renderTopicBlock(topicId))}</div>
      </Modal>

      <OptikSheet
        questions={questions}
        currentIndex={index}
        selectedByQuestion={selectedByQuestion}
        onJump={setIndex}
      />
    </div>
  );
}
