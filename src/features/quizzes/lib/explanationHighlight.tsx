import type { ReactNode } from "react";
import type { QuizQuestionDto } from "@/features/quizzes/types";

/**
 * When the "İzah" panel is open, paint the words/phrases in the question
 * text that actually drive the answer, so the learner can see the clue in
 * context instead of only reading the Turkish explanation off to the side.
 *
 * Two strategies, chosen by question shape:
 *  - "Irrelevant sentence" questions (options are literally I/II/III/IV/V):
 *    the clue isn't a word, it's a whole sentence -- highlight the entire
 *    (I)/(II)/.../(V)-marked sentence that matches correctOption.
 *  - Everything else (cümle tamamlama, çeviri, paragraf tamamlama,
 *    restatement): highlight the logical-connector words/phrases (and the
 *    "----" blank itself) that the izah text is built around.
 */

const CONNECTOR_PHRASES = [
  "even though",
  "not only",
  "but also",
  "even if",
  "as a result",
  "for this reason",
  "in spite of",
  "in other words",
  "on the other hand",
  "rather than",
  "for example",
  "for instance",
  "provided that",
  "as long as",
  "such that",
  "so that",
  "although",
  "though",
  "whereas",
  "however",
  "despite",
  "nevertheless",
  "nonetheless",
  "therefore",
  "consequently",
  "furthermore",
  "moreover",
  "besides",
  "similarly",
  "likewise",
  "instead",
  "unless",
  "because",
  "since",
  "while",
  "hence",
  "thus",
  "but",
  "yet",
  "so",
  "if",
];

// Longest phrase first so e.g. "even though" wins over a bare "though".
const SORTED_PHRASES = [...CONNECTOR_PHRASES].sort((a, b) => b.length - a.length);
const ESCAPED_PHRASES = SORTED_PHRASES.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const CONNECTOR_RE = new RegExp(`(\\b(?:${ESCAPED_PHRASES.join("|")})\\b|----)`, "gi");

function highlightConnectors(text: string): ReactNode[] {
  const parts = text.split(CONNECTOR_RE);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded bg-amber-200/80 px-0.5 font-semibold text-headingColor">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

const ROMAN_BY_LETTER: Record<string, string> = { A: "I", B: "II", C: "III", D: "IV", E: "V" };

function isIrrelevantSentenceQuestion(question: QuizQuestionDto): boolean {
  return question.options.every((o) => o.text === ROMAN_BY_LETTER[o.letter]);
}

function highlightCorrectSentence(text: string, correctOption: string): ReactNode[] {
  const roman = ROMAN_BY_LETTER[correctOption];
  if (!roman) return [text];

  const markerRe = /\(([IVX]+)\)/g;
  let match: RegExpExecArray | null;
  let targetStart = -1;
  let targetMarkerEnd = -1;
  let nextStart = text.length;

  while ((match = markerRe.exec(text)) !== null) {
    if (match[1] === roman && targetStart === -1) {
      targetStart = match.index;
      targetMarkerEnd = markerRe.lastIndex;
    } else if (targetStart !== -1) {
      nextStart = match.index;
      break;
    }
  }

  if (targetStart === -1) return [text];

  return [
    <span key="before">{text.slice(0, targetStart)}</span>,
    <mark key="match" className="rounded bg-amber-200/80 px-0.5 font-semibold text-headingColor">
      {text.slice(targetStart, nextStart).trim()}
    </mark>,
    <span key="after"> {text.slice(nextStart)}</span>,
  ];

  // (targetMarkerEnd is intentionally unused beyond documenting the parse --
  // we highlight from the marker itself, e.g. "(III) Thus, ...", so the
  // roman numeral tag is visibly part of what's being pointed at.)
  void targetMarkerEnd;
}

export function renderPromptWithHighlights(question: QuizQuestionDto, active: boolean): ReactNode {
  if (!active) return question.promptText;

  if (isIrrelevantSentenceQuestion(question)) {
    return highlightCorrectSentence(question.promptText, question.correctOption);
  }

  return highlightConnectors(question.promptText);
}
