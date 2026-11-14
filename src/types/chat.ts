export interface ChatRequestDto {
  question: string;
  context?: string | null;
}

export interface ChatResponseDto {
  answer: string;
}
