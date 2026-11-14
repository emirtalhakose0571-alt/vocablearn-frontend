import { apiClient } from "./client";
import type { QuizSetDetailDto, QuizSetSummaryDto } from "@/types/quiz";

export function listQuizSets(): Promise<QuizSetSummaryDto[]> {
  return apiClient.get<QuizSetSummaryDto[]>("/api/quizzes");
}

export function getQuizSet(id: number): Promise<QuizSetDetailDto> {
  return apiClient.get<QuizSetDetailDto>(`/api/quizzes/${id}`);
}
