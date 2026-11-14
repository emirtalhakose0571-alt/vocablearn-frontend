export interface QuestionAnswerDto {
  questionId: number;
  selectedOptionIndex: number;
}

export interface QuestionSubmissionDto {
  answers: QuestionAnswerDto[];
}

export interface QuestionResultDto {
  questionId: number;
  correct: boolean;
  selectedOptionIndex: number;
  correctOptionIndex: number;
}

export interface QuestionSubmissionResultDto {
  results: QuestionResultDto[];
  correctCount: number;
  totalCount: number;
}
