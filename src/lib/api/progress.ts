import { apiClient } from "./client";
import type { ProgressDto } from "@/types/progress";

export function getMyProgress(): Promise<ProgressDto> {
  return apiClient.get<ProgressDto>("/api/progress/me");
}
