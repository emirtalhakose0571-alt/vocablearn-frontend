import { apiClient } from "./client";
import type { ChatRequestDto, ChatResponseDto } from "@/types/chat";

export function askChat(request: ChatRequestDto): Promise<ChatResponseDto> {
  return apiClient.post<ChatResponseDto>("/api/chat", request);
}
