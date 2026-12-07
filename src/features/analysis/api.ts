import { apiClient } from "@/core/api/client";
import type { ProgressDto } from "@/features/analysis/types";

export function getMyProgress(): Promise<ProgressDto> {
  return apiClient.get<ProgressDto>("/api/progress/me");
}
