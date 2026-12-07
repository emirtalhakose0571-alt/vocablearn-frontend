import { apiClient } from "@/core/api/client";
import type {
  ConjunctionCategoryDetailDto,
  ConjunctionCategorySummaryDto,
  ConjunctionEntryWithCategoryDto,
} from "@/features/conjunctions/types";

export function listConjunctionCategories(): Promise<ConjunctionCategorySummaryDto[]> {
  return apiClient.get<ConjunctionCategorySummaryDto[]>("/api/conjunctions");
}

export function getConjunctionCategory(id: number): Promise<ConjunctionCategoryDetailDto> {
  return apiClient.get<ConjunctionCategoryDetailDto>(`/api/conjunctions/${id}`);
}

export function listAllConjunctionEntries(): Promise<ConjunctionEntryWithCategoryDto[]> {
  return apiClient.get<ConjunctionEntryWithCategoryDto[]>("/api/conjunctions/entries");
}
