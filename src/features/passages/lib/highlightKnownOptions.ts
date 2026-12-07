import type { VocabularyWordDto } from "@/features/passages/types";

/**
 * For VOCAB_IN_CONTEXT questions ("closest in meaning to..."), marks which
 * answer choices are words the passage already taught -- a hint ÖSYM-style
 * synonym questions benefit from, since the correct choice is often a
 * synonym of a word from the "Okumadan Önce Öğren" list.
 */
export function highlightKnownOptions(options: string[], vocabulary: VocabularyWordDto[]): boolean[] {
  const knownTerms = new Set(vocabulary.map((word) => word.englishTerm.split("/")[0].trim().toLowerCase()));
  return options.map((option) => knownTerms.has(option.trim().toLowerCase()));
}
