import { apiClient } from "@/core/api/client";
import type { CategoryQuizDto } from "@/features/exercise/categoryQuizTypes";
import type { ExerciseResultDto, ExerciseSubmissionDto } from "@/features/exercise/types";

export function generateCategoryQuiz(count: number): Promise<CategoryQuizDto> {
  return apiClient.get<CategoryQuizDto>(`/api/conjunctions/category-quiz?count=${count}`);
}

export function submitCategoryQuiz(submission: ExerciseSubmissionDto): Promise<ExerciseResultDto> {
  return apiClient.post<ExerciseResultDto>("/api/conjunctions/category-quiz/submit", submission);
}
