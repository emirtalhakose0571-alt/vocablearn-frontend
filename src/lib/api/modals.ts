import { apiClient } from "./client";
import type { ModalCategoryDetailDto, ModalCategorySummaryDto } from "@/types/modal";

export function listModalCategories(): Promise<ModalCategorySummaryDto[]> {
  return apiClient.get<ModalCategorySummaryDto[]>("/api/modals");
}

export function getModalCategory(id: number): Promise<ModalCategoryDetailDto> {
  return apiClient.get<ModalCategoryDetailDto>(`/api/modals/${id}`);
}
