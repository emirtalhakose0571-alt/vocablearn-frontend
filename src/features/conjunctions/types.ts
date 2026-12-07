import type { ExerciseType } from "@/features/exercise/types";

export interface ConjunctionEntryDto {
  id: number;
  order: number;
  englishTerm: string;
  turkishMeaning: string;
  exampleSentence: string | null;
}

export interface ConjunctionCategorySummaryDto {
  id: number;
  order: number;
  title: string;
  usageNote: string | null;
  entryCount: number;
}

export interface ConjunctionCategoryDetailDto {
  id: number;
  order: number;
  title: string;
  usageNote: string | null;
  entries: ConjunctionEntryDto[];
  /** Which games are meaningful for this category's data shape -- see ConjunctionMapper.availableExerciseTypes. */
  availableExerciseTypes: ExerciseType[];
}

/** Flat entry + its category's title, for the "browse all in sequence" card view. */
export interface ConjunctionEntryWithCategoryDto {
  id: number;
  englishTerm: string;
  turkishMeaning: string;
  exampleSentence: string | null;
  categoryId: number;
  categoryTitle: string;
}
