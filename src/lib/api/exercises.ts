import { apiClient } from "./client";
import type { ExerciseDto, ExerciseResultDto, ExerciseSubmissionDto, ExerciseType } from "@/types/exercise";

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
