export interface SentenceDto {
  order: number;
  english: string;
  turkish: string;
}

export interface ParagraphDto {
  order: number;
  sentences: SentenceDto[];
}

export interface VocabularyWordDto {
  id: number;
  order: number;
  englishTerm: string;
  turkishMeaning: string;
  exampleSentence: string | null;
}

export type QuestionType = "MAIN_IDEA" | "DETAIL" | "VOCAB_IN_CONTEXT";

export interface ComprehensionQuestionDto {
  id: number;
  order: number;
  questionType: QuestionType;
  text: string;
  options: string[];
}

export interface PassageSummaryDto {
  id: number;
  order: number;
  title: string;
  level: string;
  vocabularyCount: number;
}

export interface PassageDetailDto {
  id: number;
  order: number;
  title: string;
  level: string;
  paragraphs: ParagraphDto[];
  vocabulary: VocabularyWordDto[];
  questions: ComprehensionQuestionDto[];
}
