import { apiClient } from "./client";
import type { QuestionSubmissionDto, QuestionSubmissionResultDto } from "@/types/question";

export function submitQuestions(
  passageId: number,
  submission: QuestionSubmissionDto,
): Promise<QuestionSubmissionResultDto> {
  return apiClient.post<QuestionSubmissionResultDto>(`/api/passages/${passageId}/questions/submit`, submission);
}
