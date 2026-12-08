import { apiClient } from "@/core/api/client";
import type { ExamCode, ResourceDto } from "@/features/resources/types";

export function listResources(): Promise<ResourceDto[]> {
  return apiClient.get<ResourceDto[]>("/api/resources");
}

/** PDF yükler; sunucu kural tabanlı işler (kelime listesi, okuma metni, şıklı sorular). */
export function uploadResource(file: File, exam: ExamCode, title?: string): Promise<ResourceDto> {
  const form = new FormData();
  form.append("file", file);
  form.append("exam", exam);
  if (title && title.trim()) form.append("title", title.trim());
  return apiClient.upload<ResourceDto>("/api/resources", form);
}

export function deleteResource(id: string): Promise<void> {
  const numericId = id.replace(/^upload-/, "");
  return apiClient.delete<void>(`/api/resources/${numericId}`);
}
