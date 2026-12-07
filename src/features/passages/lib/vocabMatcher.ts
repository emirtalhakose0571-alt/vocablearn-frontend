import type { VocabularyWordDto } from "@/features/passages/types";

export interface TextSegment {
  text: string;
  vocabWord: VocabularyWordDto | null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** "intervene in/ with" -> "intervene in" (the ETL keeps alternates joined by "/"; only the first form is matched). */
function primaryTerm(englishTerm: string): string {
  return englishTerm.split("/")[0].trim();
}

/**
 * Splits `text` into plain and vocabulary-matched segments so the UI can
 * wrap matched spans in a hover tooltip. Multi-word terms are matched before
 * single words so e.g. "take action" isn't partially matched by "action"
 * alone if both happened to be in the list.
 */
export function matchVocabInText(text: string, vocabulary: VocabularyWordDto[]): TextSegment[] {
  if (vocabulary.length === 0 || !text) {
    return [{ text, vocabWord: null }];
  }

  const termsByLowercase = new Map<string, VocabularyWordDto>();
  for (const word of vocabulary) {
    const term = primaryTerm(word.englishTerm).toLowerCase();
    if (term && !termsByLowercase.has(term)) {
      termsByLowercase.set(term, word);
    }
  }

  const sortedTerms = Array.from(termsByLowercase.keys()).sort((a, b) => b.length - a.length);
  if (sortedTerms.length === 0) {
    return [{ text, vocabWord: null }];
  }

  const pattern = new RegExp(`\\b(${sortedTerms.map(escapeRegExp).join("|")})\\b`, "gi");

  const segments: TextSegment[] = [];
  let lastIndex = 0;
  for (const match of text.matchAll(pattern)) {
    const matchIndex = match.index ?? 0;
    if (matchIndex > lastIndex) {
      segments.push({ text: text.slice(lastIndex, matchIndex), vocabWord: null });
    }
    const vocabWord = termsByLowercase.get(match[0].toLowerCase()) ?? null;
    segments.push({ text: match[0], vocabWord });
    lastIndex = matchIndex + match[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), vocabWord: null });
  }
  return segments;
}
