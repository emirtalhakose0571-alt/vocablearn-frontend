import { apiClient } from "./client";
import type { CategoryQuizDto } from "@/types/categoryQuiz";
import type { ExerciseResultDto, ExerciseSubmissionDto } from "@/types/exercise";

export function generateCategoryQuiz(count: number): Promise<CategoryQuizDto> {
  return apiClient.get<CategoryQuizDto>(`/api/conjunctions/category-quiz?count=${count}`);
}

export function submitCategoryQuiz(submission: ExerciseSubmissionDto): Promise<ExerciseResultDto> {
  return apiClient.post<ExerciseResultDto>("/api/conjunctions/category-quiz/submit", submission);
}
