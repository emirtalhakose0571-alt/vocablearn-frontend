import { apiClient } from "@/core/api/client";
import type { QuizSetDetailDto, QuizSetSummaryDto } from "@/features/quizzes/types";

export function listQuizSets(): Promise<QuizSetSummaryDto[]> {
  return apiClient.get<QuizSetSummaryDto[]>("/api/quizzes");
}

export function getQuizSet(id: number): Promise<QuizSetDetailDto> {
  return apiClient.get<QuizSetDetailDto>(`/api/quizzes/${id}`);
}
