import { apiClient } from "@/core/api/client";
import type { CategoryQuizDto } from "@/features/exercise/categoryQuizTypes";
import type { ExerciseResultDto, ExerciseSubmissionDto } from "@/features/exercise/types";

/** Cross-category "hangi türe ait?" quiz -- see ModalCategoryQuizGenerator. */
export function generateModalCategoryQuiz(count: number): Promise<CategoryQuizDto> {
  return apiClient.get<CategoryQuizDto>(`/api/modals/category-quiz?count=${count}`);
}

export function submitModalCategoryQuiz(submission: ExerciseSubmissionDto): Promise<ExerciseResultDto> {
  return apiClient.post<ExerciseResultDto>("/api/modals/category-quiz/submit", submission);
}

/** General (cross-category) İngilizce-Türkçe çeviri quiz -- see ModalTranslationQuizService. */
export function generateModalTranslationQuiz(count: number): Promise<CategoryQuizDto> {
  return apiClient.get<CategoryQuizDto>(`/api/modals/translation-quiz?count=${count}`);
}

export function submitModalTranslationQuiz(submission: ExerciseSubmissionDto): Promise<ExerciseResultDto> {
  return apiClient.post<ExerciseResultDto>("/api/modals/translation-quiz/submit", submission);
}
