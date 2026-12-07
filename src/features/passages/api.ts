import { apiClient } from "@/core/api/client";
import type { PassageDetailDto, PassageSummaryDto } from "@/features/passages/types";

export function listPassages(level?: string): Promise<PassageSummaryDto[]> {
  const query = level ? `?level=${encodeURIComponent(level)}` : "";
  return apiClient.get<PassageSummaryDto[]>(`/api/passages${query}`);
}

export function getPassage(id: number): Promise<PassageDetailDto> {
  return apiClient.get<PassageDetailDto>(`/api/passages/${id}`);
}
