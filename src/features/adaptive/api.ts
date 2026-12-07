import { apiClient } from "@/core/api/client";
import type {
  AdaptiveSessionDto,
  AdaptiveSummaryDto,
  AnswerResultDto,
  ItemAnswerDto,
} from "@/features/adaptive/types";

export function getAdaptiveSummary(): Promise<AdaptiveSummaryDto> {
  return apiClient.get<AdaptiveSummaryDto>("/api/adaptive/summary");
}

export function createSession(size: number): Promise<AdaptiveSessionDto> {
  return apiClient.post<AdaptiveSessionDto>("/api/adaptive/sessions", { size });
}

export function getSession(sessionId: string): Promise<AdaptiveSessionDto> {
  return apiClient.get<AdaptiveSessionDto>(`/api/adaptive/sessions/${sessionId}`);
}

export function answerItem(sessionId: string, answer: ItemAnswerDto): Promise<AnswerResultDto> {
  return apiClient.post<AnswerResultDto>(`/api/adaptive/sessions/${sessionId}/answers`, { answers: [answer] });
}
