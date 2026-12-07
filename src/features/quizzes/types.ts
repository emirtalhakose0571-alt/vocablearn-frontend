export interface QuizOptionDto {
  letter: string;
  text: string;
}

export interface QuizQuestionDto {
  id: number;
  order: number;
  examLabel: string | null;
  promptText: string;
  turkishTranslation: string | null;
  options: QuizOptionDto[];
  correctOption: string;
  explanation: string | null;
}

export interface QuizSetSummaryDto {
  id: number;
  order: number;
  title: string;
  description: string | null;
  questionCount: number;
}

export interface QuizSetDetailDto {
  id: number;
  order: number;
  title: string;
  description: string | null;
  questions: QuizQuestionDto[];
}

export interface QuizAnswerResultDto {
  questionId: number;
  correct: boolean;
  correctOption: string;
  skillKeys: string[];
}

export interface QuizAnswerSubmissionResultDto {
  results: QuizAnswerResultDto[];
  correctCount: number;
  totalCount: number;
}
