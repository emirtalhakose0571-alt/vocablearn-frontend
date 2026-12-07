import type { ExerciseOptionDto } from "@/features/exercise/types";

/** Cross-category "which of these IS/ISN'T a [group] conjunction?" quiz -- see CategoryQuizGenerator. */
export interface CategoryQuizQuestionDto {
  itemId: string;
  prompt: string;
  options: ExerciseOptionDto[];
}

export interface CategoryQuizDto {
  items: CategoryQuizQuestionDto[];
  /** Server-side answer key; send it back with the submission. */
  sessionId: string;
}
