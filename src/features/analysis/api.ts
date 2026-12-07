import { apiClient } from "@/core/api/client";
import type { ConceptWeaknessDto, ConfusionDto, ProgressDto, SkillWeaknessDto } from "@/features/analysis/types";

export function getMyProgress(): Promise<ProgressDto> {
  return apiClient.get<ProgressDto>("/api/progress/me");
}

export function getWeakSkills(limit = 8, minAttempts = 3): Promise<SkillWeaknessDto[]> {
  return apiClient.get<SkillWeaknessDto[]>(`/api/analysis/weaknesses?limit=${limit}&minAttempts=${minAttempts}`);
}

export function getSkillTree(): Promise<SkillWeaknessDto[]> {
  return apiClient.get<SkillWeaknessDto[]>("/api/analysis/skills");
}

export function getWeakConcepts(limit = 10, kind?: string): Promise<ConceptWeaknessDto[]> {
  const kindParam = kind ? `&kind=${encodeURIComponent(kind)}` : "";
  return apiClient.get<ConceptWeaknessDto[]>(`/api/analysis/concepts/weak?limit=${limit}${kindParam}`);
}

export function getConfusions(limit = 8): Promise<ConfusionDto[]> {
  return apiClient.get<ConfusionDto[]>(`/api/analysis/confusions?limit=${limit}`);
}
