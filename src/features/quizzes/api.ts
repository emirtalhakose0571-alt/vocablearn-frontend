import { apiClient } from "@/core/api/client";
import type {
  QuizAnswerSubmissionResultDto,
  QuizSetDetailDto,
  QuizSetSummaryDto,
} from "@/features/quizzes/types";

export function listQuizSets(): Promise<QuizSetSummaryDto[]> {
  return apiClient.get<QuizSetSummaryDto[]>("/api/quizzes");
}

export function getQuizSet(id: number): Promise<QuizSetDetailDto> {
  return apiClient.get<QuizSetDetailDto>(`/api/quizzes/${id}`);
}

/** Reports past-exam answers so the analysis module can learn from mistakes (grading stays client-side for instant feedback). */
export function submitQuizAnswers(
  quizSetId: number,
  answers: { questionId: number; selectedOption: string }[],
): Promise<QuizAnswerSubmissionResultDto> {
  return apiClient.post<QuizAnswerSubmissionResultDto>(`/api/quizzes/${quizSetId}/answers`, { answers });
}
