import { apiClient } from "@/core/api/client";
import type { ExerciseDto, ExerciseResultDto, ExerciseSubmissionDto, ExerciseType } from "@/features/exercise/types";

/** Which content domain the exercise belongs to -- same Strategy games, different backend base path. */
export type ExerciseEntityKind = "passages" | "conjunctions";

export function getExercise(
  entityKind: ExerciseEntityKind,
  entityId: number,
  type: ExerciseType,
): Promise<ExerciseDto> {
  return apiClient.get<ExerciseDto>(`/api/${entityKind}/${entityId}/exercises/${type}`);
}

export function submitExercise(
  entityKind: ExerciseEntityKind,
  entityId: number,
  type: ExerciseType,
  submission: ExerciseSubmissionDto,
): Promise<ExerciseResultDto> {
  return apiClient.post<ExerciseResultDto>(`/api/${entityKind}/${entityId}/exercises/${type}/submit`, submission);
}
