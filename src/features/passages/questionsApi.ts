import { apiClient } from "@/core/api/client";
import type { QuestionSubmissionDto, QuestionSubmissionResultDto } from "@/features/passages/questionTypes";

export function submitQuestions(
  passageId: number,
  submission: QuestionSubmissionDto,
): Promise<QuestionSubmissionResultDto> {
  return apiClient.post<QuestionSubmissionResultDto>(`/api/passages/${passageId}/questions/submit`, submission);
}
