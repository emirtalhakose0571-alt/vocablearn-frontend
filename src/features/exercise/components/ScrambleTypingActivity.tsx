"use client";

import { useMemo, useState } from "react";
import { scrambleWord } from "@/core/lib/scrambleWord";

export interface ScrambleEntry {
  id: number;
  englishTerm: string;
  turkishMeaning: string;
}

interface Props {
  entries: ScrambleEntry[];
  /** Noun used in the progress/placeholder copy, e.g. "Bağlaç" or "Modal". */
  itemLabel?: string;
}

type Feedback = { correct: boolean } | null;

function normalize(value: string) {
  return value.trim().toLowerCase();
}

/**
 * Sequential "write the scrambled conjunction from its meaning" drill for a
 * category's entry list. Runs entirely client-side against data already on
 * the page -- entries are quizzed in their given (category) order, not
 * shuffled, and the Turkish meaning stays visible the whole time so it gets
 * reinforced on every repetition rather than only being shown once.
 */
export default function ScrambleTypingActivity({ entries, itemLabel = "Bağlaç" }: Props) {
  const [index, setIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const current = entries[index];
  const isFinished = index >= entries.length;

  // eslint-disable-next-line react-hooks/exhaustive-deps -- stable per item, not per keystroke
  const scrambled = useMemo(() => (current ? scrambleWord(current.englishTerm) : ""), [current?.id]);

  function handleSubmit() {
    if (!current || !typedText.trim() || feedback) return;
    const isCorrect = normalize(typedText) === normalize(current.englishTerm);
    if (isCorrect) setCorrectCount((c) => c + 1);
    setFeedback({ correct: isCorrect });

    window.setTimeout(() => {
      setFeedback(null);
      setTypedText("");
      setIndex((i) => i + 1);
    }, 1400);
  }

  function restart() {
    setIndex(0);
    setTypedText("");
    setFeedback(null);
    setCorrectCount(0);
  }

  if (entries.length === 0) return null;

  return (
    <div className="mt-10 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-2">
        <span className="text-xl">✍️</span>
        <h2 className="text-lg font-bold text-headingColor">Yazarak Öğren</h2>
      </div>
      <p className="mt-1 text-sm text-contentColor">
        Türkçe anlamına ve karışık harflere bakarak doğru şekilde yaz.
      </p>

      {!isFinished ? (
        <div className="mx-auto mt-6 max-w-md">
          <p className="text-center text-sm font-medium text-contentColor">
            {itemLabel} {index + 1} / {entries.length}
          </p>

          <div className="mt-3 rounded-3xl bg-gradient-to-br from-secondaryColor to-primaryColor p-8 text-center shadow-lg">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Türkçe Anlamı</p>
            <p className="mt-2 text-2xl font-bold text-white">{current.turkishMeaning}</p>
          </div>

          <p className="mt-4 text-center text-sm text-contentColor">
            Karışık harfler:{" "}
            <span className="font-mono font-semibold tracking-widest text-primaryColor">{scrambled}</span>
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="mt-6"
          >
            <input
              type="text"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              disabled={!!feedback}
              autoFocus
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder="İngilizcesini yaz..."
              className={`w-full rounded-xl border-2 px-4 py-3 text-center text-lg font-semibold focus:outline-none ${
                feedback
                  ? feedback.correct
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-red-400 bg-red-50 text-red-600"
                  : "border-gray-200 focus:border-primaryColor"
              }`}
            />

            {feedback && (
              <p className={`mt-3 text-center font-semibold ${feedback.correct ? "text-green-600" : "text-red-500"}`}>
                {feedback.correct ? "Doğru! ✓" : `Doğrusu: ${current.englishTerm}`}
              </p>
            )}

            {!feedback && (
              <button
                type="submit"
                disabled={!typedText.trim()}
                className="mt-4 w-full rounded-full bg-primaryColor px-6 py-3 font-semibold text-white transition-opacity disabled:opacity-40"
              >
                Kontrol Et
              </button>
            )}
          </form>
        </div>
      ) : (
        <div className="mx-auto mt-6 max-w-md text-center">
          <p className="text-3xl font-bold text-headingColor">
            {correctCount} / {entries.length}
          </p>
          <p className="mt-1 text-sm text-contentColor">doğru</p>
          <button
            type="button"
            onClick={restart}
            className="mt-6 rounded-full border border-primaryColor px-6 py-2.5 text-sm font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
          >
            Tekrar Dene
          </button>
        </div>
      )}
    </div>
  );
}
