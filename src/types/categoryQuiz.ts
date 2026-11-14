import type { ExerciseOptionDto } from "./exercise";

/** Cross-category "which of these IS/ISN'T a [group] conjunction?" quiz -- see CategoryQuizGenerator. */
export interface CategoryQuizQuestionDto {
  itemId: string;
  prompt: string;
  options: ExerciseOptionDto[];
}

export interface CategoryQuizDto {
  items: CategoryQuizQuestionDto[];
}
