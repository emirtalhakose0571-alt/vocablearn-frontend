export type ExerciseType = "MULTIPLE_CHOICE" | "FILL_BLANK" | "MATCHING" | "TYPING";

export interface ExerciseOptionDto {
  optionId: string;
  text: string;
}

export interface ExerciseItemDto {
  itemId: string;
  prompt: string;
  options: ExerciseOptionDto[];
}

export interface MatchPairItemDto {
  id: string;
  text: string;
}

/** Discriminated by exerciseType: MULTIPLE_CHOICE/FILL_BLANK/TYPING use `items`, MATCHING uses the match* fields. */
export interface ExerciseDto {
  exerciseType: ExerciseType;
  items: ExerciseItemDto[] | null;
  matchLeftItems: MatchPairItemDto[] | null;
  matchRightItems: MatchPairItemDto[] | null;
  /** Server-issued session holding the answer key; send it back with every submit. */
  sessionId: string | null;
}

/** Matching pairs per round. The backend orders both lists so that round k is items [k*6, k*6+6) on each side. */
export const MATCH_ROUND_SIZE = 6;

export interface ExerciseAnswerDto {
  itemId: string;
  selectedOptionId: string;
}

export interface MatchAnswerDto {
  leftId: string;
  rightId: string;
}

export interface TypingAnswerDto {
  itemId: string;
  typedText: string;
}

export interface ExerciseSubmissionDto {
  answers: ExerciseAnswerDto[];
  matchAnswers: MatchAnswerDto[];
  typingAnswers: TypingAnswerDto[];
  /** Required by the category quizzes (server-issued sessions). */
  sessionId?: string;
}

export interface ExerciseItemResultDto {
  itemId: string;
  correct: boolean;
  correctOptionId: string;
}

export interface ExerciseResultDto {
  correctCount: number;
  totalCount: number;
  scorePercentage: number;
  itemResults: ExerciseItemResultDto[];
}
